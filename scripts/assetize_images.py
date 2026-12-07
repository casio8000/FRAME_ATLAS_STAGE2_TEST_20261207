#!/usr/bin/env python3
"""
FRAME ATLAS Stage 1 — Local Image Assetization, Integrity & Backup Tool
- Preserves all record IDs, source URLs, and rights metadata.
- By default downloads ONLY entries with localPreservationAllowed=True (never bypasses rights).
- Verifies image magic bytes, computes SHA-256, and updates assets/image-asset-registry.json/.js.
"""
import argparse
import datetime
import hashlib
import json
import os
import shutil
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
REG_JSON = os.path.join(ROOT, 'assets', 'image-asset-registry.json')
REG_JS = os.path.join(ROOT, 'assets', 'image-asset-registry.js')
BACKUP_ROOT = os.path.join(ROOT, 'backups', 'image-registry')


def detect_image_format(data: bytes):
    if len(data) < 12:
        return None
    if data[:3] == b'\xff\xd8\xff':
        return 'JPG'
    if data[:8] == b'\x89PNG\r\n\x1a\n':
        return 'PNG'
    if data[:6] in (b'GIF87a', b'GIF89a'):
        return 'GIF'
    if data[:4] == b'RIFF' and data[8:12] == b'WEBP':
        return 'WEBP'
    if b'<svg' in data[:512].lower():
        return 'SVG'
    return None


def create_backup():
    ts = datetime.datetime.now().strftime('%Y%m%d_%H%M%S')
    bdir = os.path.join(BACKUP_ROOT, ts)
    os.makedirs(bdir, exist_ok=True)
    if os.path.exists(REG_JSON):
        shutil.copy2(REG_JSON, os.path.join(bdir, 'image-asset-registry.json'))
    if os.path.exists(REG_JS):
        shutil.copy2(REG_JS, os.path.join(bdir, 'image-asset-registry.js'))
    return bdir


LOCAL_INDEX_JS = os.path.join(ROOT, 'assets', 'image-asset-local-index.js')


def save_registry(payload):
    with open(REG_JSON, 'w', encoding='utf-8') as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    with open(REG_JS, 'w', encoding='utf-8') as f:
        f.write('/* Auto-generated Stage 1 Image Asset Registry */\nwindow.FRAME_ATLAS_IMAGE_ASSET_REGISTRY = ')
        json.dump(payload, f, ensure_ascii=False)
        f.write(';\n')
    local_only = [
        a for a in payload.get('assets', [])
        if a.get('localPreservationAllowed') is True and a.get('localFileExists') is True and a.get('fileIntegrityStatus') == 'VERIFIED_LOCAL_FILE'
    ]
    idx_payload = {
        'version': 'stage1.1-local-index-v1',
        'generatedAt': datetime.datetime.now().isoformat(),
        'allowedAssetIds': [a.get('assetId') for a in local_only],
        'assets': local_only,
    }
    with open(LOCAL_INDEX_JS, 'w', encoding='utf-8') as f:
        f.write('/* Auto-generated Stage 1.1 Lightweight Verified Local Image Index */\nwindow.FRAME_ATLAS_IMAGE_LOCAL_INDEX = ')
        json.dump(idx_payload, f, ensure_ascii=False, indent=2)
        f.write(';\n')


def verify_integrity(payload):
    assets = payload.get('assets', [])
    ok, missing, corrupt = 0, 0, 0
    sha_map = {}
    for a in assets:
        lp = os.path.join(ROOT, a['localPath'].replace('/', os.sep))
        if not os.path.exists(lp):
            a['localFileExists'] = False
            a['fileIntegrityStatus'] = 'PENDING_RIGHTS_AND_LOCAL_SAVE'
            missing += 1
            continue
        data = open(lp, 'rb').read()
        fmt = detect_image_format(data)
        digest = hashlib.sha256(data).hexdigest()
        if not fmt:
            a['localFileExists'] = True
            a['fileIntegrityStatus'] = 'CORRUPTED_OR_INVALID_IMAGE'
            corrupt += 1
            continue
        if a.get('sha256') and a['sha256'] != digest:
            a['fileIntegrityStatus'] = 'CHECKSUM_MISMATCH'
            corrupt += 1
            continue
        a['localFileExists'] = True
        a['fileFormat'] = fmt
        a['bytes'] = len(data)
        a['sha256'] = digest
        a['fileIntegrityStatus'] = 'VERIFIED_LOCAL_FILE'
        sha_map.setdefault(digest, []).append(a['assetId'])
        ok += 1
    dup_files = {h: ids for h, ids in sha_map.items() if len(ids) > 1}
    return {'verifiedLocal': ok, 'pendingOrMissing': missing, 'corruptOrMismatch': corrupt, 'duplicateFileHashGroups': len(dup_files)}


def download_permitted(payload, include_unverified=False, limit=0):
    assets = payload.get('assets', [])
    downloaded, skipped_rights, failed = 0, 0, 0
    for a in assets:
        if limit and downloaded >= limit:
            break
        if not include_unverified and not a.get('localPreservationAllowed'):
            skipped_rights += 1
            continue
        lp = os.path.join(ROOT, a['localPath'].replace('/', os.sep))
        if os.path.exists(lp) and a.get('fileIntegrityStatus') == 'VERIFIED_LOCAL_FILE':
            continue
        os.makedirs(os.path.dirname(lp), exist_ok=True)
        try:
            req = urllib.request.Request(a['originalUrl'], headers={'User-Agent': 'FRAME-ATLAS-Assetizer/1.0'})
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = resp.read()
            fmt = detect_image_format(data)
            if not fmt:
                a['fileIntegrityStatus'] = 'CORRUPTED_OR_NON_IMAGE_RESPONSE'
                failed += 1
                continue
            with open(lp, 'wb') as f:
                f.write(data)
            a['localFileExists'] = True
            a['fileFormat'] = fmt
            a['bytes'] = len(data)
            a['sha256'] = hashlib.sha256(data).hexdigest()
            a['fileIntegrityStatus'] = 'VERIFIED_LOCAL_FILE'
            downloaded += 1
        except Exception as exc:
            a['lastDownloadError'] = str(exc)
            failed += 1
    return {'downloaded': downloaded, 'skippedByRightsPolicy': skipped_rights, 'failed': failed}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--verify', action='store_true', help='Verify local files against registry')
    ap.add_argument('--download-permitted', action='store_true', help='Download rights-permitted images locally')
    ap.add_argument('--include-unverified', action='store_true', help='Also download unverified-rights images (only with explicit user authorization)')
    ap.add_argument('--limit', type=int, default=0)
    ap.add_argument('--restore', type=str, default='', help='Restore registry from backup directory')
    args = ap.parse_args()

    if args.restore:
        src_json = os.path.join(args.restore, 'image-asset-registry.json')
        src_js = os.path.join(args.restore, 'image-asset-registry.js')
        if os.path.exists(src_json):
            shutil.copy2(src_json, REG_JSON)
        if os.path.exists(src_js):
            shutil.copy2(src_js, REG_JS)
        print('Restored registry from:', args.restore)
        return

    with open(REG_JSON, 'r', encoding='utf-8') as f:
        payload = json.load(f)

    bdir = create_backup()
    print('Pre-run backup created:', bdir)

    if args.download_permitted:
        dl = download_permitted(payload, include_unverified=args.include_unverified, limit=args.limit)
        print('Download summary:', json.dumps(dl, ensure_ascii=False))

    ver = verify_integrity(payload)
    payload['summary']['assetCounts']['localFilesVerified'] = ver['verifiedLocal']
    payload['summary']['assetCounts']['pendingLocalFiles'] = ver['pendingOrMissing']
    save_registry(payload)
    print('Integrity check:', json.dumps(ver, ensure_ascii=False))


if __name__ == '__main__':
    main()

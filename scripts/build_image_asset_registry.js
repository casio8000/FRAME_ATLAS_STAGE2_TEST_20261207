#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');

function ensureDir(rel) {
  const full = path.join(ROOT, rel);
  fs.mkdirSync(full, { recursive: true });
  return full;
}

['assets/images/editorial', 'assets/images/shoot-cases', 'assets/images/places', 'assets/images/fallback', 'backups/image-registry'].forEach(ensureDir);

const fakeEl = () => ({
  textContent: '',
  innerHTML: '',
  style: {},
  classList: { add() {}, remove() {}, toggle() {} },
  addEventListener() {},
  querySelector: () => null,
  querySelectorAll: () => [],
  appendChild() {}
});

const ctx = {
  window: null,
  document: {
    documentElement: { classList: { add() {}, remove() {} } },
    getElementById: () => fakeEl(),
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {},
    head: { appendChild: () => {} },
    createElement: () => fakeEl()
  },
  location: { href: 'http://127.0.0.1/', origin: 'http://127.0.0.1', protocol: 'http:', search: '', pathname: '/', hash: '' },
  localStorage: { getItem: () => null, setItem: () => {} },
  addEventListener: () => {},
  URL,
  URLSearchParams,
  Request: function (u) { this.url = u; },
  TextDecoder,
  crypto: { subtle: crypto.webcrypto.subtle },
  fetch: async () => ({
    ok: true,
    status: 200,
    async arrayBuffer() {
      const b = fs.readFileSync(path.join(ROOT, 'assets/editorial-reference-runtime-v14.20-r01.json'));
      return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
    }
  }),
  console,
  setTimeout,
  clearTimeout,
  Math,
  JSON,
  Map,
  Set,
  Array,
  Object,
  String,
  Number,
  Boolean,
  Promise,
  Error,
  RegExp,
  Date
};
ctx.window = ctx;
ctx.self = ctx;
vm.createContext(ctx);

const scriptFiles = [
  'places-200.js',
  'places-additions.js',
  'assets/image-library.js',
  'assets/photo-cover-overrides-stage21.js',
  'assets/photo-cover-overrides-stage22-r08.js',
  'assets/photo-cover-overrides-stage23-r09-5-verified-additions.js',
  'assets/photo-cover-overrides-stage23-r09-6-review-hold.js',
  'assets/photo-cover-address-assignment-stage23-r09-7.js',
  'assets/place-image-repairs-r09-14-7.js',
  'assets/photo-external-fallbacks-r09-14-5.js',
  'assets/place-image-selection-r09-14-6.js',
  'assets/place-image-repairs-r09-14-10.js',
  'assets/place-image-workflow-repair-r10.js',
  'assets/place-image-stability-r12.js',
  'assets/place-image-r14-fixes.js',
  'assets/actual-shoot-cases.js',
  'assets/shoot-location-references.js',
  'assets/editorial-reference-meta.js',
  'assets/editorial-reference-library.js',
  'assets/editorial-gallery-data-loader-v14.20.js',
  'assets/r15-image-recovery.js'
];

for (const f of scriptFiles) {
  const fp = path.join(ROOT, f);
  if (fs.existsSync(fp)) {
    vm.runInContext(fs.readFileSync(fp, 'utf8'), ctx, { filename: f });
  }
}

function isEditorialEligible(r) {
  const k = new Set(r.referenceKindTagIds || []);
  const allowed = k.has('tax-kind-fashion-editorial') || k.has('tax-kind-brand-campaign') || k.has('tax-kind-photographer-portfolio');
  const body = [r.title, r.credit, r.study, r.technique, r.visualDescription, r.classificationEvidence, r.sourceAuditNotes, r.kind].filter(Boolean).join(' ');
  const styleEvidence = /(model|모델|인물|착장|의상|스타일링|포즈|dress|coat|garment|outfit|wearing|look|실루엣|fashion|campaign|editorial|lookbook|패션 화보|드레스|수트)/i.test(body) || r.editorialEvidenceStatus === 'verified-by-source-kind';
  const hasConfirmed = Array.isArray(r.confirmedPlaceIds) && r.confirmedPlaceIds.length > 0;
  return r.recordStatus === 'active' && allowed && styleEvidence && r.placeHeroImageEligible !== true && (r.autoAssignToPlaces !== true || hasConfirmed);
}

function isHttp(u) {
  return typeof u === 'string' && /^https?:\/\//i.test(u.trim());
}

function safeSlug(s) {
  return String(s || 'item').replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64) || 'item';
}

function inferExtFromUrl(u) {
  try {
    const p = new URL(u).pathname.toLowerCase();
    const m = p.match(/\.(jpg|jpeg|png|webp|gif|svg|avif)(?:$|\?)/i);
    if (m) return '.' + (m[1] === 'jpeg' ? 'jpg' : m[1]);
  } catch (_) {}
  return '.jpg';
}

const REMOTELY_VERIFIED_COMMONS_URLS = new Set([
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Oil-tank-culture-park.jpg/960px-Oil-tank-culture-park.jpg',
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/79/Yeouido_SeMA_Bunker.jpg/960px-Yeouido_SeMA_Bunker.jpg',
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/MMCA_Seoul.jpg/960px-MMCA_Seoul.jpg'
]);

function normalizeRights(rawRights, url) {
  const txt = String(rawRights || '').trim();
  const low = txt.toLowerCase();
  const cleanUrl = String(url || '').trim();
  if (/cc\s*by|cc0|public\s*domain|wikimedia|open\s*license|공공누리\s*1유형/i.test(low)) {
    if (REMOTELY_VERIFIED_COMMONS_URLS.has(cleanUrl)) {
      return { rightsStatus: 'PERMITTED_WITH_ATTRIBUTION', rightsDetail: txt, localPreservationAllowed: true };
    }
    return { rightsStatus: 'PENDING_REMOTE_LICENSE_RECHECK', rightsDetail: txt + ' [원격 원문 재확인 보류]', localPreservationAllowed: false };
  }
  if (/unknown|unverified|미확인|별도 확인|제한|unavailable/i.test(low) || !txt) {
    return { rightsStatus: 'UNVERIFIED_EXTERNAL_ONLY', rightsDetail: txt || 'rights-unverified', localPreservationAllowed: false };
  }
  return { rightsStatus: 'RESTRICTED_REVIEW_REQUIRED', rightsDetail: txt, localPreservationAllowed: false };
}

setTimeout(async () => {
  const edData = await ctx.FRAME_ATLAS_EDITORIAL_DATA_READY;
  const edAll = edData.references || [];
  const edActive = edAll.filter(isEditorialEligible);

  const places200 = (ctx.FRAME_ATLAS_DATA && Array.isArray(ctx.FRAME_ATLAS_DATA.places)) ? ctx.FRAME_ATLAS_DATA.places : [];
  const placesAdd = Array.isArray(ctx.FRAME_ATLAS_ADDITIONS) ? ctx.FRAME_ATLAS_ADDITIONS : [];
  const placesAll = [...places200, ...placesAdd];

  const shootCases = Array.isArray(ctx.FRAME_ATLAS_ACTUAL_SHOOT_CASES) ? ctx.FRAME_ATLAS_ACTUAL_SHOOT_CASES : [];
  const shootRefs = Array.isArray(ctx.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES) ? ctx.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES : [];
  const imgLib = ctx.FRAME_ATLAS_IMAGE_LIBRARY || {};

  const assets = [];
  const recordLinks = [];
  const urlToAssetIds = new Map();

  function addAsset({ assetId, recordId, recordScope, imageType, url, sourcePageUrl, sourceName, rightsRaw, fallbackUrls, localDir }) {
    const cleanUrl = String(url || '').trim();
    if (!isHttp(cleanUrl)) return null;
    const ext = inferExtFromUrl(cleanUrl);
    const shortHash = crypto.createHash('sha1').update(cleanUrl).digest('hex').slice(0, 10);
    const localRelPath = `${localDir}/${safeSlug(recordId)}__${shortHash}${ext}`;
    const localAbsPath = path.join(ROOT, localRelPath);
    const exists = fs.existsSync(localAbsPath);
    let bytes = null;
    let sha256 = null;
    if (exists) {
      const buf = fs.readFileSync(localAbsPath);
      bytes = buf.length;
      sha256 = crypto.createHash('sha256').update(buf).digest('hex');
    }
    const rights = normalizeRights(rightsRaw, cleanUrl);
    const dedupeKey = crypto.createHash('sha256').update(cleanUrl).digest('hex').slice(0, 16);
    if (!urlToAssetIds.has(cleanUrl)) urlToAssetIds.set(cleanUrl, []);
    urlToAssetIds.get(cleanUrl).push(assetId);

    const cleanFallbacks = [...new Set((fallbackUrls || []).map(u => String(u || '').trim()).filter(u => isHttp(u) && u !== cleanUrl))];

    const entry = {
      assetId,
      recordId,
      recordScope,
      imageType,
      sourceName: sourceName || '',
      sourcePageUrl: sourcePageUrl || '',
      originalUrl: cleanUrl,
      fallbackUrls: cleanFallbacks,
      localPath: localRelPath,
      localFileExists: exists,
      fileFormat: ext.replace('.', '').toUpperCase(),
      bytes,
      sha256,
      rightsStatus: rights.rightsStatus,
      rightsDetail: rights.rightsDetail,
      localPreservationAllowed: rights.localPreservationAllowed,
      fileIntegrityStatus: exists ? 'VERIFIED_LOCAL_FILE' : 'PENDING_RIGHTS_AND_LOCAL_SAVE',
      urlGroupKey: dedupeKey
    };
    assets.push(entry);
    return entry;
  }

  const coverOverrides = ctx.FRAME_ATLAS_PHOTO_COVER_OVERRIDES || {};
  // 1. Places (637)
  let placeMissingPrimary = 0;
  for (const p of placesAll) {
    const lib = imgLib[p.id] || {};
    const ov = coverOverrides[p.id] || {};
    const ovUrl = typeof ov === 'string' ? ov : (ov.coverImage || ov.selectedCoverImage || ov.imageUrl || ov.url || ov.src || (ov.cover && ov.cover.src) || '');
    const primary = (lib.cover && lib.cover.src) || ovUrl || p.selectedCoverImage || p.coverImage || p.photoUrl || p.imageUrl || '';
    const rawCands = [
      ovUrl,
      p.coverImage,
      p.selectedCoverImage,
      ...(Array.isArray(ov.imageCandidates) ? ov.imageCandidates.map(c => (typeof c === 'string' ? c : c && (c.src || c.imageUrl || c.url))) : []),
      ...(Array.isArray(p.imageCandidates) ? p.imageCandidates.map(c => (typeof c === 'string' ? c : c && (c.src || c.imageUrl || c.url))) : []),
      ...(Array.isArray(lib.candidates) ? lib.candidates.map(c => c && (c.imageUrl || c.src || c.url)) : [])
    ].filter(isHttp);
    const fallbacks = [...new Set(rawCands.filter(u => u !== primary))];

    if (!isHttp(primary)) {
      placeMissingPrimary++;
    } else {
      addAsset({
        assetId: `AST-PL-${p.id}-PRIMARY`,
        recordId: p.id,
        recordScope: 'place',
        imageType: 'PLACE_COVER',
        url: primary,
        sourcePageUrl: (lib.cover && lib.cover.sourcePageUrl) || p.selectedCoverSourceUrl || p.officialUrl || '',
        sourceName: (lib.cover && lib.cover.sourceName) || p.coverImageSource || '',
        rightsRaw: (lib.cover && (lib.cover.rights || lib.cover.rightsLabel)) || p.imageRightsStatus || '',
        fallbackUrls: fallbacks,
        localDir: 'assets/images/places'
      });
    }
    fallbacks.forEach((fbUrl, idx) => {
      // Alternate/fallback URLs must not inherit primary's license unless explicitly verified on that URL's own metadata
      const matchedCand = (Array.isArray(lib.candidates) ? lib.candidates : []).find(c => c && (c.imageUrl || c.src || c.url) === fbUrl);
      const altRights = (matchedCand && (matchedCand.rights || matchedCand.rightsLabel)) || 'fallback-rights-unverified';
      const altSourcePage = (matchedCand && matchedCand.sourcePageUrl) || p.officialUrl || '';
      const altSourceName = (matchedCand && matchedCand.sourceName) || p.coverImageSource || '';
      addAsset({
        assetId: `AST-PL-${p.id}-ALT-${idx + 1}`,
        recordId: p.id,
        recordScope: 'place',
        imageType: 'FALLBACK',
        url: fbUrl,
        sourcePageUrl: altSourcePage,
        sourceName: altSourceName,
        rightsRaw: altRights,
        fallbackUrls: [],
        localDir: 'assets/images/fallback'
      });
    });
    recordLinks.push({
      recordId: p.id,
      recordScope: 'place',
      title: p.name,
      primaryUrl: isHttp(primary) ? primary : null,
      fallbackCount: fallbacks.length,
      primaryAssetId: isHttp(primary) ? `AST-PL-${p.id}-PRIMARY` : null
    });
  }

  // 2. Editorial (354 active)
  let edMissingPrimary = 0;
  for (const r of edActive) {
    const primary = r.imageUrl || '';
    const rawAlts = [...(r.imageUrls || []), ...((r.imageSources || []).map(x => x && x.url))].filter(isHttp);
    const fallbacks = [...new Set(rawAlts.filter(u => u !== primary))];
    if (!isHttp(primary)) edMissingPrimary++;
    else {
      addAsset({
        assetId: `AST-ED-${r.id}-PRIMARY`,
        recordId: r.id,
        recordScope: 'editorial',
        imageType: 'EDITORIAL',
        url: primary,
        sourcePageUrl: r.sourceUrl || r.sourceCreditUrl || '',
        sourceName: r.publication || r.credit || '',
        rightsRaw: r.imageRightsStatus || r.rightsStatus || 'editorial-external-reference',
        fallbackUrls: fallbacks,
        localDir: 'assets/images/editorial'
      });
    }
    fallbacks.forEach((fbUrl, idx) => {
      addAsset({
        assetId: `AST-ED-${r.id}-ALT-${idx + 1}`,
        recordId: r.id,
        recordScope: 'editorial',
        imageType: 'FALLBACK',
        url: fbUrl,
        sourcePageUrl: r.sourceUrl || r.sourceCreditUrl || '',
        sourceName: r.publication || '',
        rightsRaw: 'editorial-external-fallback',
        fallbackUrls: [],
        localDir: 'assets/images/fallback'
      });
    });
    recordLinks.push({
      recordId: r.id,
      recordScope: 'editorial',
      title: r.title,
      primaryUrl: isHttp(primary) ? primary : null,
      fallbackCount: fallbacks.length,
      primaryAssetId: isHttp(primary) ? `AST-ED-${r.id}-PRIMARY` : null
    });
  }

  // 3. Shoot Cases (92)
  for (const sc of shootCases) {
    const groups = [
      ['ACTUAL_SHOOT_IMAGE', sc.actualShootImageAssets || []],
      ['PLACE_REFERENCE_IMAGE', sc.placeImageAssets || []],
      ['OFFICIAL_POSTER', sc.officialPosterAssets || []],
      ['VIDEO_THUMBNAIL', sc.videoThumbnailAssets || []]
    ];
    let linkedIds = [];
    for (const [role, arr] of groups) {
      arr.forEach((a, idx) => {
        if (!a) return;
        const u = a.imageUrl || a.url;
        if (!isHttp(u)) return;
        const aid = a.assetId || `AST-SC-${sc.id}-${role}-${idx + 1}`;
        addAsset({
          assetId: aid,
          recordId: sc.id,
          recordScope: 'shoot-case',
          imageType: role,
          url: u,
          sourcePageUrl: a.sourcePageUrl || a.sourceUrl || '',
          sourceName: a.placeName || sc.workTitle || '',
          rightsRaw: a.rightsStatus || 'unknown',
          fallbackUrls: a.alternateImageUrls || [],
          localDir: 'assets/images/shoot-cases'
        });
        linkedIds.push(aid);
      });
    }
    if (isHttp(sc.placeImageUrl) && !assets.some(x => x.recordId === sc.id && x.originalUrl === sc.placeImageUrl)) {
      const aid = `AST-SC-${sc.id}-PLACE-URL`;
      addAsset({
        assetId: aid,
        recordId: sc.id,
        recordScope: 'shoot-case',
        imageType: 'PLACE_REFERENCE_IMAGE',
        url: sc.placeImageUrl,
        sourcePageUrl: sc.placeImageSourceUrl || '',
        sourceName: sc.workTitle || '',
        rightsRaw: 'unknown',
        fallbackUrls: [],
        localDir: 'assets/images/shoot-cases'
      });
      linkedIds.push(aid);
    }
    recordLinks.push({
      recordId: sc.id,
      recordScope: 'shoot-case',
      title: sc.workTitle || sc.title || sc.id,
      linkedAssetCount: linkedIds.length,
      linkedAssetIds: linkedIds
    });
  }

  // 4. Shoot Location References (179)
  for (const sr of shootRefs) {
    const linkedIds = [];
    if (isHttp(sr.referenceImageUrl)) {
      const aid = `AST-SR-${sr.refId}-PRIMARY`;
      addAsset({
        assetId: aid,
        recordId: sr.refId,
        recordScope: 'shoot-location-ref',
        imageType: sr.referenceImageType || 'PLACE_REFERENCE_IMAGE',
        url: sr.referenceImageUrl,
        sourcePageUrl: sr.referenceImageSourceUrl || '',
        sourceName: sr.placeName || '',
        rightsRaw: 'unknown',
        fallbackUrls: [],
        localDir: 'assets/images/places'
      });
      linkedIds.push(aid);
    }
    (sr.referenceImageAssets || []).forEach((a, idx) => {
      if (!a) return;
      const u = a.imageUrl || a.url;
      if (!isHttp(u)) return;
      const aid = a.assetId || `AST-SR-${sr.refId}-ASSET-${idx + 1}`;
      addAsset({
        assetId: aid,
        recordId: sr.refId,
        recordScope: 'shoot-location-ref',
        imageType: a.imageType || a.type || 'PLACE_REFERENCE_IMAGE',
        url: u,
        sourcePageUrl: a.sourcePageUrl || a.sourceUrl || '',
        sourceName: a.caption || sr.placeName || '',
        rightsRaw: a.rightsStatus || 'unknown',
        fallbackUrls: [],
        localDir: 'assets/images/places'
      });
      linkedIds.push(aid);
    });
    recordLinks.push({
      recordId: sr.refId,
      recordScope: 'shoot-location-ref',
      title: sr.placeName || sr.refId,
      linkedAssetCount: linkedIds.length,
      linkedAssetIds: linkedIds
    });
  }

  const duplicateUrlGroups = [...urlToAssetIds.entries()]
    .filter(([, ids]) => ids.length > 1)
    .map(([url, ids]) => ({ url, count: ids.length, assetIds: ids }));

  const summary = {
    generatedAt: new Date().toISOString(),
    baseline: 'FRAME_ATLAS_B_v14.32_IMAGE_AUDIT_FIX_20261207 (A 기준본)',
    recordCounts: {
      placesTotal: placesAll.length,
      placesMissingPrimaryUrl: placeMissingPrimary,
      editorialAll: edAll.length,
      editorialActive: edActive.length,
      editorialActiveMissingPrimaryUrl: edMissingPrimary,
      shootCasesTotal: shootCases.length,
      shootLocationRefsTotal: shootRefs.length
    },
    assetCounts: {
      totalRegistryEntries: assets.length,
      uniqueExternalUrls: urlToAssetIds.size,
      duplicateUrlGroupsCount: duplicateUrlGroups.length,
      localFilesVerified: assets.filter(a => a.localFileExists).length,
      pendingLocalFiles: assets.filter(a => !a.localFileExists).length,
      permittedWithAttribution: assets.filter(a => a.localPreservationAllowed).length,
      unverifiedOrRestrictedRights: assets.filter(a => !a.localPreservationAllowed).length
    }
  };

  const registryPayload = { summary, assets, recordLinks, duplicateUrlGroups };
  fs.writeFileSync(path.join(ROOT, 'assets/image-asset-registry.json'), JSON.stringify(registryPayload, null, 2), 'utf8');
  fs.writeFileSync(
    path.join(ROOT, 'assets/image-asset-registry.js'),
    '/* Auto-generated Stage 1 Image Asset Registry (do not edit IDs manually) */\nwindow.FRAME_ATLAS_IMAGE_ASSET_REGISTRY = ' + JSON.stringify(registryPayload) + ';\n',
    'utf8'
  );
  fs.writeFileSync(path.join(ROOT, 'STAGE1_ASSETIZATION_AUDIT_20261207.json'), JSON.stringify({ summary, duplicateUrlGroupsCount: duplicateUrlGroups.length }, null, 2), 'utf8');

  console.log(JSON.stringify(summary, null, 2));
}, 200);

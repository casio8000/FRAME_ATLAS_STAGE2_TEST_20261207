/* FRAME ATLAS Stage 1.1 — Local-First Image Asset Runtime, Lightweight Index + Async Registry Loader */
(function (root) {
  'use strict';
  if (!root) return;

  var FAIL_LOG_KEY = 'fa_image_asset_failures_v1';
  var BACKUP_KEY = 'fa_image_asset_registry_backup_v1';
  var ALLOWED_LOCAL_IDS = {
    'AST-PL-fa3-001-ALT-5': true,
    'AST-PL-fa3-004-ALT-3': true,
    'AST-PL-fa3-012-ALT-2': true
  };
  var fullRegistryPromise = null;

  function getLocalIndex() {
    return root.FRAME_ATLAS_IMAGE_LOCAL_INDEX || { version: 'stage1.1-local-index-v1', assets: [] };
  }

  function getRegistry() {
    if (root.FRAME_ATLAS_IMAGE_ASSET_REGISTRY && Array.isArray(root.FRAME_ATLAS_IMAGE_ASSET_REGISTRY.assets)) {
      return root.FRAME_ATLAS_IMAGE_ASSET_REGISTRY;
    }
    var idx = getLocalIndex();
    return { summary: { localIndexOnly: true }, assets: idx.assets || [], recordLinks: [], duplicateUrlGroups: [] };
  }

  function loadFullRegistryAsync() {
    if (root.FRAME_ATLAS_IMAGE_ASSET_REGISTRY && Array.isArray(root.FRAME_ATLAS_IMAGE_ASSET_REGISTRY.assets)) {
      return Promise.resolve(root.FRAME_ATLAS_IMAGE_ASSET_REGISTRY);
    }
    if (fullRegistryPromise) return fullRegistryPromise;
    if (typeof root.fetch !== 'function') {
      return Promise.resolve(getRegistry());
    }
    fullRegistryPromise = root.fetch('assets/image-asset-registry.json', { cache: 'no-cache' })
      .then(function (resp) {
        if (!resp || !resp.ok) throw new Error('HTTP ' + (resp ? resp.status : 'unknown'));
        return resp.json();
      })
      .then(function (data) {
        if (data && Array.isArray(data.assets)) {
          root.FRAME_ATLAS_IMAGE_ASSET_REGISTRY = data;
          return data;
        }
        return getRegistry();
      })
      .catch(function () {
        return getRegistry();
      });
    return fullRegistryPromise;
  }

  function readFailures() {
    try {
      var raw = root.localStorage && root.localStorage.getItem(FAIL_LOG_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function writeFailures(list) {
    try {
      if (root.localStorage) root.localStorage.setItem(FAIL_LOG_KEY, JSON.stringify(list.slice(-500)));
    } catch (_) {}
  }

  function recordFailure(recordId, url, reason) {
    var list = readFailures();
    list.push({
      recordId: String(recordId || ''),
      url: String(url || ''),
      reason: String(reason || 'load-error'),
      at: new Date().toISOString()
    });
    writeFailures(list);
    return list.length;
  }

  function isPermittedVerifiedLocal(a) {
    return !!(
      a &&
      ALLOWED_LOCAL_IDS[a.assetId] &&
      a.localPreservationAllowed === true &&
      a.localFileExists === true &&
      a.fileIntegrityStatus === 'VERIFIED_LOCAL_FILE' &&
      a.localPath
    );
  }

  function getVerifiedLocalAssetsForRecord(recordId) {
    var id = String(recordId || '');
    var idxAssets = (getLocalIndex().assets || []).filter(function (a) {
      return a && a.recordId === id && isPermittedVerifiedLocal(a);
    });
    if (idxAssets.length) return idxAssets;
    return (getRegistry().assets || []).filter(function (a) {
      return a && a.recordId === id && isPermittedVerifiedLocal(a);
    });
  }

  function hasVerifiedLocalAsset(recordId) {
    return getVerifiedLocalAssetsForRecord(recordId).length > 0;
  }

  function findAssetsByRecord(recordId) {
    var reg = getRegistry();
    var id = String(recordId || '');
    return (reg.assets || []).filter(function (a) { return a && a.recordId === id; });
  }

  function prioritizeLocalCandidates(recordId, candidateItems, resolveUrlFn) {
    var items = Array.isArray(candidateItems) ? candidateItems : [];
    var verified = getVerifiedLocalAssetsForRecord(recordId);
    if (!verified.length) return items;

    var resolve = typeof resolveUrlFn === 'function' ? resolveUrlFn : function (u) { return String(u || ''); };
    var out = [];
    var inserted = Object.create(null);

    items.forEach(function (item) {
      if (!item) return;
      var itemSrc = String(item.src || item.imageUrl || '').trim();
      if (root.FRAME_ATLAS_IMAGE_POLICY && root.FRAME_ATLAS_IMAGE_POLICY.isBlockedImageUrl(itemSrc)) return;
      for (var i = 0; i < verified.length; i++) {
        var v = verified[i];
        if (!inserted[v.assetId] && itemSrc && itemSrc === String(v.originalUrl || '').trim()) {
          var localResolved = resolve(v.localPath);
          if (localResolved) {
            inserted[v.assetId] = true;
            out.push(Object.assign({}, item, {
              src: localResolved,
              imageUrl: localResolved,
              role: item.role || 'fallback_candidate',
              imageType: v.imageType || 'FALLBACK',
              sourceName: item.sourceName || v.sourceName || '',
              sourcePageUrl: item.sourcePageUrl || v.sourcePageUrl || '',
              rights: item.rights || v.rightsDetail || '',
              localAssetId: v.assetId,
              localAssetPath: v.localPath,
              localAssetVerified: true,
              storage: 'local-asset'
            }));
          }
        }
      }
      out.push(item);
    });

    // If an allowed verified local asset was not already matched in items, append it as fallback_candidate (never as actual shoot case)
    verified.forEach(function (v) {
      if (inserted[v.assetId]) return;
      var localResolved = resolve(v.localPath);
      if (!localResolved) return;
      inserted[v.assetId] = true;
      out.push({
        src: localResolved,
        imageUrl: localResolved,
        title: (v.sourceName || '검증된 로컬 참고사진') + ' (로컬 보존본)',
        sourcePageUrl: v.sourcePageUrl || '',
        sourceName: v.sourceName || '',
        placeMatch: 'confirmed',
        rights: v.rightsDetail || '',
        rightsLabel: 'license-attribution-required',
        role: 'fallback_candidate',
        imageType: v.imageType || 'FALLBACK',
        localAssetId: v.assetId,
        localAssetPath: v.localPath,
        localAssetVerified: true,
        storage: 'local-asset'
      });
    });

    return out;
  }

  function getOrderedCandidates(recordId, externalFallbacks) {
    var verified = getVerifiedLocalAssetsForRecord(recordId);
    var matched = findAssetsByRecord(recordId);
    var ordered = [];
    var seen = Object.create(null);
    function push(u) {
      var s = String(u || '').trim();
      if (!s || seen[s]) return;
      seen[s] = true;
      ordered.push(s);
    }
    verified.forEach(function (a) { push(a.localPath); });
    matched.forEach(function (a) { if (a.originalUrl) push(a.originalUrl); });
    matched.forEach(function (a) { (a.fallbackUrls || []).forEach(push); });
    (externalFallbacks || []).forEach(push);
    return ordered;
  }

  function runRegistryIntegrityCheck() {
    var reg = getRegistry();
    var assets = reg.assets || [];
    var verifiedLocal = 0;
    var pendingLocal = 0;
    var missingHashOnLocal = 0;
    assets.forEach(function (a) {
      if (a.localFileExists && a.fileIntegrityStatus === 'VERIFIED_LOCAL_FILE') {
        verifiedLocal++;
        if (!a.sha256) missingHashOnLocal++;
      } else {
        pendingLocal++;
      }
    });
    return {
      totalAssets: assets.length,
      verifiedLocal: verifiedLocal,
      pendingLocal: pendingLocal,
      missingHashOnLocal: missingHashOnLocal,
      duplicateUrlGroups: (reg.duplicateUrlGroups || []).length,
      recordedFailures: readFailures().length,
      checkedAt: new Date().toISOString()
    };
  }

  function runRegistryIntegrityCheckAsync() {
    return loadFullRegistryAsync().then(function () {
      return runRegistryIntegrityCheck();
    });
  }

  function createBackupSnapshot() {
    var reg = getRegistry();
    var snap = {
      version: 'stage1.1-asset-backup-v1',
      createdAt: new Date().toISOString(),
      summary: reg.summary || {},
      assetsCount: (reg.assets || []).length,
      failures: readFailures()
    };
    try {
      if (root.localStorage) root.localStorage.setItem(BACKUP_KEY, JSON.stringify(snap));
    } catch (_) {}
    return snap;
  }

  function restoreBackupSnapshot(snap) {
    if (!snap || typeof snap !== 'object') return false;
    if (Array.isArray(snap.failures)) writeFailures(snap.failures);
    return true;
  }

  function registerNewImageAsset(entry) {
    if (!entry || !entry.recordId || !entry.originalUrl) return null;
    var reg = getRegistry();
    reg.assets = reg.assets || [];
    var assetId = entry.assetId || ('AST-NEW-' + entry.recordId + '-' + Date.now());
    var rec = Object.assign({
      assetId: assetId,
      recordId: entry.recordId,
      recordScope: entry.recordScope || 'place',
      imageType: entry.imageType || 'PLACE_COVER',
      sourceName: entry.sourceName || '',
      sourcePageUrl: entry.sourcePageUrl || '',
      originalUrl: entry.originalUrl,
      fallbackUrls: Array.isArray(entry.fallbackUrls) ? entry.fallbackUrls : [],
      localPath: entry.localPath || '',
      localFileExists: !!entry.localFileExists,
      fileFormat: entry.fileFormat || '',
      bytes: entry.bytes || null,
      sha256: entry.sha256 || null,
      rightsStatus: entry.rightsStatus || 'UNVERIFIED_EXTERNAL_ONLY',
      localPreservationAllowed: !!entry.localPreservationAllowed,
      fileIntegrityStatus: entry.localFileExists ? 'VERIFIED_LOCAL_FILE' : 'PENDING_RIGHTS_AND_LOCAL_SAVE'
    }, entry, { assetId: assetId });
    reg.assets.push(rec);
    return rec;
  }

  function hookErrorLogger() {
    if (typeof root.handleImageError === 'function' && !root.handleImageError.__faStage1Logged) {
      var prev = root.handleImageError;
      var wrapped = function (img) {
        if (img) {
          var rid = (img.dataset && (img.dataset.recordId || img.dataset.placeId)) || '';
          var src = (img.getAttribute && img.getAttribute('src')) || img.currentSrc || img.src || '';
          recordFailure(rid, src, 'image-load-error');
        }
        return prev.apply(this, arguments);
      };
      wrapped.__faStage1Logged = true;
      root.handleImageError = wrapped;
    }
  }

  hookErrorLogger();
  if (root.document && root.document.addEventListener) {
    root.document.addEventListener('DOMContentLoaded', hookErrorLogger);
  }

  root.FRAME_ATLAS_IMAGE_ASSET_MANAGER = {
    version: 'stage1.1-v1.1',
    getLocalIndex: getLocalIndex,
    getRegistry: getRegistry,
    loadFullRegistryAsync: loadFullRegistryAsync,
    getVerifiedLocalAssetsForRecord: getVerifiedLocalAssetsForRecord,
    hasVerifiedLocalAsset: hasVerifiedLocalAsset,
    prioritizeLocalCandidates: prioritizeLocalCandidates,
    findAssetsByRecord: findAssetsByRecord,
    getOrderedCandidates: getOrderedCandidates,
    recordFailure: recordFailure,
    getFailures: readFailures,
    runRegistryIntegrityCheck: runRegistryIntegrityCheck,
    runRegistryIntegrityCheckAsync: runRegistryIntegrityCheckAsync,
    createBackupSnapshot: createBackupSnapshot,
    restoreBackupSnapshot: restoreBackupSnapshot,
    registerNewImageAsset: registerNewImageAsset
  };
})(typeof window !== 'undefined' ? window : null);

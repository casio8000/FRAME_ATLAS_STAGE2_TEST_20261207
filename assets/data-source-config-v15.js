/* FRAME ATLAS v15.25 — GitHub Program + Cloudflare Data Separation Config
 * Public catalog/editorial/shoot-case/image data endpoint manager.
 * Never reads, writes, or transmits personal records (localStorage/IndexedDB).
 */
(function (root) {
  'use strict';
  var STORAGE_KEY = 'fa3CloudflareDataBaseUrl_v15';
  var MANIFEST_PATH = 'DATA_MANIFEST.json';
  var EXPECTED_PLACE_COUNT = 638;
  var REQUIRED_PLACE_IDS = ['fa3-new-311'];

  function sanitizeBaseUrl(raw) {
    var val = String(raw == null ? '' : raw).trim().replace(/\/+$/, '');
    if (!val) return { ok: false, reason: 'Cloudflare 데이터 서버 주소를 입력하세요.' };
    if (val.length > 500) return { ok: false, reason: '주소가 너무 깁니다.' };
    var parsed;
    try {
      parsed = new URL(val);
    } catch (_e) {
      return { ok: false, reason: 'https:// 형식의 올바른 주소를 입력하세요.' };
    }
    if (parsed.protocol !== 'https:') {
      return { ok: false, reason: '보안을 위해 HTTPS 주소만 사용할 수 있습니다.' };
    }
    if (!parsed.hostname || parsed.username || parsed.password) {
      return { ok: false, reason: '호스트 정보가 올바르지 않습니다.' };
    }
    if (parsed.search || parsed.hash) {
      return { ok: false, reason: '쿼리 문자열이나 해시를 주소에 포함하지 마세요.' };
    }
    var clean = parsed.origin + (parsed.pathname === '/' ? '' : parsed.pathname.replace(/\/+$/, ''));
    return { ok: true, value: clean };
  }

  function readStoredBaseUrl() {
    try {
      var raw = root.localStorage ? root.localStorage.getItem(STORAGE_KEY) : '';
      if (!raw) return '';
      var check = sanitizeBaseUrl(raw);
      return check.ok ? check.value : '';
    } catch (_e) {
      return '';
    }
  }

  function syncGlobalBase(url) {
    try {
      root.FRAME_ATLAS_DATA_BASE_URL = url || '';
    } catch (_e) {}
  }

  var currentBaseUrl = readStoredBaseUrl();
  if (currentBaseUrl) {
    syncGlobalBase(currentBaseUrl);
  } else if (typeof root.FRAME_ATLAS_DATA_BASE_URL === 'string' && root.FRAME_ATLAS_DATA_BASE_URL.trim()) {
    var preCheck = sanitizeBaseUrl(root.FRAME_ATLAS_DATA_BASE_URL);
    currentBaseUrl = preCheck.ok ? preCheck.value : '';
  }

  function getDataBaseUrl() {
    return currentBaseUrl;
  }

  function setDataBaseUrl(raw) {
    if (!root.__faAdminGuard || typeof root.__faAdminGuard.requireUnlocked !== 'function' || !root.__faAdminGuard.requireUnlocked('원격 데이터 서버 주소 저장')) {
      return { ok: false, reason: '관리자 모드 잠금 상태에서는 데이터 서버 주소를 저장할 수 없습니다.' };
    }
    var checked = sanitizeBaseUrl(raw);
    if (!checked.ok) return checked;
    try {
      if (root.localStorage) root.localStorage.setItem(STORAGE_KEY, checked.value);
    } catch (_e) {
      return { ok: false, reason: '브라우저 저장소에 데이터 서버 주소를 저장하지 못했습니다.' };
    }
    currentBaseUrl = checked.value;
    saveTestState(null);
    syncGlobalBase(currentBaseUrl);
    return { ok: true, baseUrl: currentBaseUrl, mode: 'cloudflare-url-saved', stateCode: 'url-saved-untested' };
  }

  function clearDataBaseUrl() {
    if (!root.__faAdminGuard || typeof root.__faAdminGuard.requireUnlocked !== 'function' || !root.__faAdminGuard.requireUnlocked('원격 데이터 서버 주소 초기화')) {
      return { ok: false, reason: '관리자 모드 잠금 상태에서는 데이터 서버 주소를 초기화할 수 없습니다.' };
    }
    try {
      if (root.localStorage) root.localStorage.removeItem(STORAGE_KEY);
    } catch (_e) {
      return { ok: false, reason: '저장된 데이터 서버 주소를 초기화하지 못했습니다.' };
    }
    currentBaseUrl = '';
    saveTestState(null);
    syncGlobalBase('');
    return { ok: true, baseUrl: '', mode: 'github-local-integrated', stateCode: 'url-unset' };
  }

  function resolveDataUrl(relativePath) {
    var clean = String(relativePath || '').replace(/^\/+/, '');
    if (!clean) return '';
    if (!currentBaseUrl) return clean;
    return currentBaseUrl + '/' + clean;
  }

  var TEST_STATE_KEY = 'fa3CloudflareLastTest_v15';
  function readTestState() {
    try {
      var raw = root.localStorage ? root.localStorage.getItem(TEST_STATE_KEY) : '';
      return raw ? JSON.parse(raw) : null;
    } catch (_e) { return null; }
  }
  function saveTestState(st) {
    try {
      if (root.localStorage) {
        if (!st) root.localStorage.removeItem(TEST_STATE_KEY);
        else root.localStorage.setItem(TEST_STATE_KEY, JSON.stringify(st));
      }
    } catch (_e) {}
  }

  function getModeSummary() {
    if (!currentBaseUrl) {
      return {
        mode: 'github-local-integrated',
        stateCode: 'url-unset',
        label: '1. GitHub / 로컬 통합 운영 (URL 미설정)',
        baseUrl: ''
      };
    }
    var st = readTestState();
    if (!st || st.baseUrl !== currentBaseUrl) {
      return {
        mode: 'cloudflare-url-saved',
        stateCode: 'url-saved-untested',
        label: '2. Cloudflare URL 저장됨 (연결 테스트 미실행)',
        baseUrl: currentBaseUrl
      };
    }
    if (st.ok === false) {
      return {
        mode: 'cloudflare-test-failed',
        stateCode: st.stateCode || 'test-failed',
        label: '연결 테스트 실패 (' + (st.message || '오류') + ')',
        baseUrl: currentBaseUrl,
        testedAt: st.at || ''
      };
    }
    if (st.runtimeLoadedFromCloudflare === true || root.__FA_REMOTE_DATA_ACTIVE__ === true) {
      return {
        mode: 'cloudflare-split-active',
        stateCode: 'split-active',
        label: '5. 실제 앱 데이터 공급 경로 Cloudflare 전환 확인됨',
        baseUrl: currentBaseUrl,
        testedAt: st.at || ''
      };
    }
    if (st.idsVerified === true) {
      return {
        mode: 'cloudflare-ids-verified',
        stateCode: 'ids-verified',
        label: '4. 필수 장소 ID 확인됨 (실제 앱 데이터는 로컬 로딩 상태)',
        baseUrl: currentBaseUrl,
        testedAt: st.at || ''
      };
    }
    return {
      mode: 'cloudflare-manifest-ok',
      stateCode: 'manifest-verified',
      label: '3. 원격 manifest 응답 확인됨 (ID·전환 확인 전)',
      baseUrl: currentBaseUrl,
      testedAt: st.at || ''
    };
  }

  function parseAdditionsRecords(rawText) {
    var text = String(rawText || '').trim();
    if (!text) return { ok: false, reason: '원격 places-additions.js 내용이 비어 있습니다.' };
    var stripped = text
      .replace(/^\s*(?:window\.|globalThis\.|self\.)?FRAME_ATLAS_ADDITIONS\s*=\s*/i, '')
      .replace(/;\s*$/, '')
      .trim();
    var arr = null;
    try {
      arr = JSON.parse(stripped);
    } catch (_jsonErr) {
      try {
        var sandbox = {};
        var fn = new Function('window', 'globalThis', 'self', text + '; return window.FRAME_ATLAS_ADDITIONS || globalThis.FRAME_ATLAS_ADDITIONS;');
        arr = fn(sandbox, sandbox, sandbox);
      } catch (evalErr) {
        return { ok: false, reason: '원격 places-additions.js 구문 파싱 실패: ' + String(evalErr && evalErr.message || evalErr) };
      }
    }
    if (!Array.isArray(arr)) {
      return { ok: false, reason: '원격 places-additions.js 구조가 배열이 아닙니다.' };
    }
    var idSet = {};
    var duplicateIds = [];
    var invalidRecords = 0;
    for (var i = 0; i < arr.length; i++) {
      var item = arr[i];
      if (!item || typeof item !== 'object' || !String(item.id || '').trim() || !String(item.name || '').trim()) {
        invalidRecords++;
        continue;
      }
      var pid = String(item.id).trim();
      if (idSet[pid]) duplicateIds.push(pid);
      else idSet[pid] = true;
    }
    return {
      ok: true,
      totalRecords: arr.length,
      uniqueCount: Object.keys(idSet).length,
      idSet: idSet,
      duplicateIds: duplicateIds,
      invalidRecords: invalidRecords
    };
  }

  async function verifyRemoteRequiredIds(targetBase, manifestData, signal) {
    var manifestRequired = Array.isArray(manifestData && manifestData.requiredPlaceIds)
      ? manifestData.requiredPlaceIds.map(function (id) { return String(id || '').trim(); })
      : null;
    var manifestCheck = {
      presentInManifest: !!manifestRequired,
      missingIds: []
    };
    if (manifestRequired) {
      manifestCheck.missingIds = REQUIRED_PLACE_IDS.filter(function (id) {
        return manifestRequired.indexOf(id) === -1;
      });
      if (manifestCheck.missingIds.length) {
        return {
          ok: false,
          verificationStatus: 'NOT VERIFIED',
          manifestCheck: manifestCheck,
          remoteRecordCheck: null,
          missingIds: manifestCheck.missingIds,
          message: '원격 DATA_MANIFEST.json에 필수 장소 ID(' + manifestCheck.missingIds.join(', ') + ')가 누락되었습니다.'
        };
      }
    }

    var additionsUrl = targetBase ? (targetBase + '/places-additions.js') : 'places-additions.js';
    try {
      var addRes = await fetch(additionsUrl, { cache: 'no-store', signal: signal });
      if (!addRes.ok) {
        return {
          ok: false,
          verificationStatus: 'NOT VERIFIED',
          url: additionsUrl,
          manifestCheck: manifestCheck,
          remoteRecordCheck: null,
          message: '원격 places-additions.js 확인 실패 (HTTP ' + addRes.status + ')'
        };
      }
      var addText = await addRes.text();
      var parsed = parseAdditionsRecords(addText);
      if (!parsed.ok) {
        return {
          ok: false,
          verificationStatus: 'NOT VERIFIED',
          url: additionsUrl,
          manifestCheck: manifestCheck,
          remoteRecordCheck: { ok: false, reason: parsed.reason },
          message: parsed.reason
        };
      }
      var missingInRemote = REQUIRED_PLACE_IDS.filter(function (id) {
        return !parsed.idSet[id];
      });
      var remoteRecordCheck = {
        ok: missingInRemote.length === 0 && parsed.duplicateIds.length === 0 && parsed.invalidRecords === 0,
        totalRecords: parsed.totalRecords,
        uniqueCount: parsed.uniqueCount,
        missingIds: missingInRemote,
        duplicateIds: parsed.duplicateIds,
        invalidRecords: parsed.invalidRecords
      };
      if (!remoteRecordCheck.ok) {
        var issues = [];
        if (missingInRemote.length) issues.push('누락 ID: ' + missingInRemote.join(', '));
        if (parsed.duplicateIds.length) issues.push('중복 ID: ' + parsed.duplicateIds.join(', '));
        if (parsed.invalidRecords) issues.push('잘못된 레코드: ' + parsed.invalidRecords + '건');
        return {
          ok: false,
          verificationStatus: 'NOT VERIFIED',
          url: additionsUrl,
          manifestCheck: manifestCheck,
          remoteRecordCheck: remoteRecordCheck,
          missingIds: missingInRemote,
          duplicateIds: parsed.duplicateIds,
          invalidRecords: parsed.invalidRecords,
          message: '원격 장소 레코드 검증 실패 (' + issues.join(' · ') + ')'
        };
      }
      return {
        ok: true,
        verificationStatus: 'VERIFIED',
        verifiedPlaceIds: REQUIRED_PLACE_IDS.slice(),
        manifestCheck: manifestCheck,
        remoteRecordCheck: remoteRecordCheck
      };
    } catch (err) {
      return {
        ok: false,
        verificationStatus: 'NOT VERIFIED',
        url: additionsUrl,
        manifestCheck: manifestCheck,
        remoteRecordCheck: null,
        message: '원격 장소 ID 검증 불가 (오프라인 또는 네트워크 오류): ' + String(err && err.message || err || '연결 실패')
      };
    }
  }

  async function testDataConnection(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var timeoutMs = Math.max(1500, Number(opts.timeoutMs) || 8000);
    var targetBase = currentBaseUrl;
    if (opts.baseUrl !== undefined && String(opts.baseUrl).trim() !== '') {
      var baseCheck = sanitizeBaseUrl(opts.baseUrl);
      if (!baseCheck.ok) {
        return {
          ok: false,
          verificationStatus: 'NOT VERIFIED',
          stateCode: 'invalid-url',
          message: baseCheck.reason
        };
      }
      targetBase = baseCheck.value;
    }

    var manifestUrl = targetBase ? (targetBase + '/' + MANIFEST_PATH) : MANIFEST_PATH;
    var ac = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ac ? setTimeout(function () { ac.abort(); }, timeoutMs) : null;
    var started = Date.now();
    try {
      var res = await fetch(manifestUrl, { cache: 'no-store', signal: ac ? ac.signal : undefined });
      if (!res.ok) {
        if (targetBase && targetBase === currentBaseUrl) {
          saveTestState({ ok: false, stateCode: 'http-error', baseUrl: targetBase, at: new Date().toISOString(), message: 'HTTP ' + res.status });
        }
        return {
          ok: false,
          verificationStatus: 'NOT VERIFIED',
          stateCode: 'http-error',
          status: res.status,
          url: manifestUrl,
          message: 'HTTP ' + res.status + ' 응답을 받았습니다.'
        };
      }
      var data = await res.json();
      var counts = (data && data.datasetCounts) || {};
      var valid = data && data.app === 'FRAME_ATLAS_3' && Number(counts.places) >= EXPECTED_PLACE_COUNT && Number(counts.shootCases) === 92;
      if (!valid) {
        if (targetBase && targetBase === currentBaseUrl) {
          saveTestState({ ok: false, stateCode: 'manifest-mismatch', baseUrl: targetBase, at: new Date().toISOString(), message: '638장소/92사례 불일치' });
        }
        return {
          ok: false,
          verificationStatus: 'NOT VERIFIED',
          stateCode: 'manifest-mismatch',
          url: manifestUrl,
          message: 'DATA_MANIFEST.json 형식 또는 핵심 수량(' + EXPECTED_PLACE_COUNT + '장소/92사례)이 일치하지 않습니다.'
        };
      }

      if (opts.verifyRemoteIds === false) {
        if (targetBase && targetBase === currentBaseUrl) {
          saveTestState({
            ok: true,
            manifestVerified: true,
            idsVerified: false,
            runtimeLoadedFromCloudflare: root.__FA_REMOTE_DATA_ACTIVE__ === true,
            baseUrl: targetBase,
            at: new Date().toISOString()
          });
        }
        return {
          ok: true,
          verificationStatus: 'VERIFIED',
          stateCode: 'manifest-verified',
          url: manifestUrl,
          latencyMs: Date.now() - started,
          mode: targetBase ? 'cloudflare-manifest-ok' : 'github-local-integrated',
          totalDataFiles: Number(data.totalDataFiles) || 0,
          totalDataBytes: Number(data.totalDataBytes) || 0,
          datasetCounts: counts,
          programBuild: data.programBuild || ''
        };
      }

      var idCheck = await verifyRemoteRequiredIds(targetBase, data, ac ? ac.signal : undefined);
      if (!idCheck.ok) {
        if (targetBase && targetBase === currentBaseUrl) {
          saveTestState({
            ok: false,
            manifestVerified: true,
            idsVerified: false,
            stateCode: 'ids-verification-failed',
            baseUrl: targetBase,
            at: new Date().toISOString(),
            message: idCheck.message
          });
        }
        return {
          ok: false,
          verificationStatus: 'NOT VERIFIED',
          stateCode: 'ids-verification-failed',
          url: idCheck.url || manifestUrl,
          manifestCheck: idCheck.manifestCheck,
          remoteRecordCheck: idCheck.remoteRecordCheck,
          missingIds: idCheck.missingIds || [],
          duplicateIds: idCheck.duplicateIds || [],
          message: idCheck.message
        };
      }

      var runtimeRemote = !!(targetBase && (opts.confirmRuntimeLoaded === true || root.__FA_REMOTE_DATA_ACTIVE__ === true));
      var resultStateCode = !targetBase ? 'url-unset' : (runtimeRemote ? 'split-active' : 'ids-verified');
      if (targetBase && targetBase === currentBaseUrl) {
        saveTestState({
          ok: true,
          manifestVerified: true,
          idsVerified: true,
          runtimeLoadedFromCloudflare: runtimeRemote,
          baseUrl: targetBase,
          at: new Date().toISOString()
        });
      }
      return {
        ok: true,
        verificationStatus: 'VERIFIED',
        stateCode: resultStateCode,
        verifiedPlaceIds: idCheck.verifiedPlaceIds,
        manifestCheck: idCheck.manifestCheck,
        remoteRecordCheck: idCheck.remoteRecordCheck,
        runtimeLoadedFromCloudflare: runtimeRemote,
        url: manifestUrl,
        latencyMs: Date.now() - started,
        mode: !targetBase ? 'github-local-integrated' : (runtimeRemote ? 'cloudflare-split-active' : 'cloudflare-ids-verified'),
        totalDataFiles: Number(data.totalDataFiles) || 0,
        totalDataBytes: Number(data.totalDataBytes) || 0,
        datasetCounts: counts,
        programBuild: data.programBuild || ''
      };
    } catch (err) {
      return {
        ok: false,
        verificationStatus: 'NOT VERIFIED',
        stateCode: 'network-error',
        url: manifestUrl,
        message: String(err && err.message || err || '연결 확인 실패')
      };
    } finally {
      if (timer !== null) clearTimeout(timer);
    }
  }

  function verifyLoadedCatalogIntegrity() {
    var basePlaces = (root.FRAME_ATLAS_DATA && Array.isArray(root.FRAME_ATLAS_DATA.places)) ? root.FRAME_ATLAS_DATA.places : [];
    var addPlaces = Array.isArray(root.FRAME_ATLAS_ADDITIONS) ? root.FRAME_ATLAS_ADDITIONS : [];
    var all = basePlaces.concat(addPlaces);

    var catalogIdSet = {};
    var duplicateCatalogIds = [];
    for (var i = 0; i < all.length; i++) {
      var cid = all[i] && all[i].id ? String(all[i].id).trim() : '';
      if (!cid) continue;
      if (catalogIdSet[cid]) duplicateCatalogIds.push(cid);
      else catalogIdSet[cid] = true;
    }

    var distPlaces = (root.FRAME_ATLAS_NATIONAL_DISTRIBUTION && Array.isArray(root.FRAME_ATLAS_NATIONAL_DISTRIBUTION.places))
      ? root.FRAME_ATLAS_NATIONAL_DISTRIBUTION.places : [];
    var distIdSet = {};
    var duplicateDistributionIds = [];
    for (var j = 0; j < distPlaces.length; j++) {
      var did = distPlaces[j] && distPlaces[j].id ? String(distPlaces[j].id).trim() : '';
      if (!did) continue;
      if (distIdSet[did]) duplicateDistributionIds.push(did);
      else distIdSet[did] = true;
    }

    var ledger = root.FRAME_ATLAS_FINAL_MAP_COORDINATES || {};
    var ledgerKeys = Object.keys(ledger);
    var ledgerIdSet = {};
    var unmappedCoordIds = [];
    for (var k = 0; k < ledgerKeys.length; k++) {
      var lid = ledgerKeys[k];
      ledgerIdSet[lid] = true;
      var entry = ledger[lid];
      var lat = entry && entry.lat;
      var lng = entry && entry.lng;
      if (typeof lat !== 'number' || typeof lng !== 'number' || !isFinite(lat) || !isFinite(lng)) {
        unmappedCoordIds.push(lid);
      }
    }

    var catalogKeys = Object.keys(catalogIdSet);
    var distKeys = Object.keys(distIdSet);
    var missingInDistribution = catalogKeys.filter(function (id) { return !distIdSet[id]; });
    var extraInDistribution = distKeys.filter(function (id) { return !catalogIdSet[id]; });
    var missingInLedger = catalogKeys.filter(function (id) { return !ledgerIdSet[id]; });
    var extraInLedger = ledgerKeys.filter(function (id) { return !catalogIdSet[id]; });
    var missingRequiredIds = REQUIRED_PLACE_IDS.filter(function (id) {
      return !catalogIdSet[id] || !distIdSet[id] || !ledgerIdSet[id];
    });

    var ok = catalogKeys.length === EXPECTED_PLACE_COUNT &&
      distKeys.length === EXPECTED_PLACE_COUNT &&
      ledgerKeys.length === EXPECTED_PLACE_COUNT &&
      !duplicateCatalogIds.length &&
      !duplicateDistributionIds.length &&
      !missingInDistribution.length &&
      !extraInDistribution.length &&
      !missingInLedger.length &&
      !extraInLedger.length &&
      !missingRequiredIds.length;

    return {
      ok: ok,
      expectedCount: EXPECTED_PLACE_COUNT,
      requiredPlaceIds: REQUIRED_PLACE_IDS.slice(),
      catalogCount: all.length,
      catalogUniqueCount: catalogKeys.length,
      distributionCount: distPlaces.length,
      distributionUniqueCount: distKeys.length,
      ledgerCount: ledgerKeys.length,
      duplicateCatalogIds: duplicateCatalogIds,
      duplicateDistributionIds: duplicateDistributionIds,
      missingInDistribution: missingInDistribution,
      extraInDistribution: extraInDistribution,
      missingInLedger: missingInLedger,
      extraInLedger: extraInLedger,
      unmappedCoordIds: unmappedCoordIds,
      missingRequiredIds: missingRequiredIds,
      verificationStatus: ok ? 'VERIFIED' : 'FAILED'
    };
  }

  async function fetchDataJson(relativePath, options) {
    var opts = options && typeof options === 'object' ? options : {};
    var timeoutMs = Math.max(1500, Number(opts.timeoutMs) || 10000);
    var primary = resolveDataUrl(relativePath);
    var cleanLocal = String(relativePath || '').replace(/^\/+/, '');
    var ac = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ac ? setTimeout(function () { ac.abort(); }, timeoutMs) : null;
    try {
      var res = await fetch(primary, { cache: opts.cache || 'default', signal: ac ? ac.signal : undefined });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      if (currentBaseUrl && primary !== cleanLocal) {
        try { root.__FA_REMOTE_DATA_ACTIVE__ = true; } catch (_e) {}
      }
      return { ok: true, url: primary, fallbackUsed: false, data: await res.json() };
    } catch (err) {
      if (primary !== cleanLocal && cleanLocal) {
        var localRes = await fetch(cleanLocal, { cache: opts.cache || 'default' });
        if (localRes.ok) {
          return { ok: true, url: cleanLocal, fallbackUsed: true, primaryError: String(err && err.message || err), data: await localRes.json() };
        }
      }
      throw err;
    } finally {
      if (timer !== null) clearTimeout(timer);
    }
  }

  root.FRAME_ATLAS_DATA_CONFIG = {
    STORAGE_KEY: STORAGE_KEY,
    MANIFEST_PATH: MANIFEST_PATH,
    EXPECTED_PLACE_COUNT: EXPECTED_PLACE_COUNT,
    REQUIRED_PLACE_IDS: REQUIRED_PLACE_IDS.slice(),
    sanitizeBaseUrl: sanitizeBaseUrl,
    getDataBaseUrl: getDataBaseUrl,
    setDataBaseUrl: setDataBaseUrl,
    clearDataBaseUrl: clearDataBaseUrl,
    resolveDataUrl: resolveDataUrl,
    getModeSummary: getModeSummary,
    testDataConnection: testDataConnection,
    verifyLoadedCatalogIntegrity: verifyLoadedCatalogIntegrity,
    fetchDataJson: fetchDataJson
  };
})(typeof window !== 'undefined' ? window : globalThis);

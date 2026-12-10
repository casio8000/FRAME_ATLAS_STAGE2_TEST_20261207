/* FRAME ATLAS v15.25 — GitHub Program + Cloudflare Data Separation Config
 * Public catalog/editorial/shoot-case/image data endpoint manager.
 * Never reads, writes, or transmits personal records (localStorage/IndexedDB).
 */
(function (root) {
  'use strict';
  var STORAGE_KEY = 'fa3CloudflareDataBaseUrl_v15';
  var MANIFEST_PATH = 'DATA_MANIFEST.json';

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
    return { ok: true, baseUrl: currentBaseUrl, mode: 'cloudflare-split' };
  }

  function clearDataBaseUrl() {
    try {
      if (root.localStorage) root.localStorage.removeItem(STORAGE_KEY);
    } catch (_e) {
      return { ok: false, reason: '저장된 데이터 서버 주소를 초기화하지 못했습니다.' };
    }
    currentBaseUrl = '';
    saveTestState(null);
    syncGlobalBase('');
    return { ok: true, baseUrl: '', mode: 'github-local-integrated' };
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
        label: 'URL 미설정 · GitHub / 로컬 통합 모드',
        baseUrl: ''
      };
    }
    var st = readTestState();
    if (!st || st.baseUrl !== currentBaseUrl) {
      return {
        mode: 'cloudflare-configured-untested',
        stateCode: 'url-saved-untested',
        label: 'URL 저장됨 · 연결 테스트 미실행',
        baseUrl: currentBaseUrl
      };
    }
    if (st.ok === false) {
      return {
        mode: 'cloudflare-test-failed',
        stateCode: 'test-failed',
        label: '연결 테스트 실패 (' + (st.message || '오류') + ')',
        baseUrl: currentBaseUrl,
        testedAt: st.at || ''
      };
    }
    if (st.splitVerified) {
      return {
        mode: 'cloudflare-split-verified',
        stateCode: 'split-verified',
        label: '실제 데이터 분리 운영 확인됨',
        baseUrl: currentBaseUrl,
        testedAt: st.at || ''
      };
    }
    return {
      mode: 'cloudflare-response-ok',
      stateCode: 'response-ok',
      label: '실제 응답 확인됨 (분리 운영 전환 전)',
      baseUrl: currentBaseUrl,
      testedAt: st.at || ''
    };
  }

  async function testDataConnection(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var timeoutMs = Math.max(1500, Number(opts.timeoutMs) || 8000);
    var targetBase = opts.baseUrl ? (sanitizeBaseUrl(opts.baseUrl).value || '') : currentBaseUrl;
    var manifestUrl = targetBase ? (targetBase + '/' + MANIFEST_PATH) : MANIFEST_PATH;
    var ac = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ac ? setTimeout(function () { ac.abort(); }, timeoutMs) : null;
    var started = Date.now();
    try {
      var res = await fetch(manifestUrl, { cache: 'no-store', signal: ac ? ac.signal : undefined });
      if (!res.ok) {
        if (targetBase && targetBase === currentBaseUrl) saveTestState({ ok: false, baseUrl: targetBase, at: new Date().toISOString(), message: 'HTTP ' + res.status });
        return {
          ok: false,
          status: res.status,
          url: manifestUrl,
          message: 'HTTP ' + res.status + ' 응답을 받았습니다.'
        };
      }
      var data = await res.json();
      var counts = (data && data.datasetCounts) || {};
      var valid = data && data.app === 'FRAME_ATLAS_3' && Number(counts.places) === 637 && Number(counts.shootCases) === 92;
      if (!valid) {
        return {
          ok: false,
          url: manifestUrl,
          message: 'DATA_MANIFEST.json 형식 또는 핵심 수량(637장소/92사례)이 일치하지 않습니다.'
        };
      }
      if (targetBase && targetBase === currentBaseUrl) saveTestState({ ok: true, splitVerified: true, baseUrl: targetBase, at: new Date().toISOString() });
      return {
        ok: true,
        url: manifestUrl,
        latencyMs: Date.now() - started,
        mode: targetBase ? 'cloudflare-split' : 'github-local-integrated',
        totalDataFiles: Number(data.totalDataFiles) || 0,
        totalDataBytes: Number(data.totalDataBytes) || 0,
        datasetCounts: counts,
        programBuild: data.programBuild || ''
      };
    } catch (err) {
      return {
        ok: false,
        url: manifestUrl,
        message: String(err && err.message || err || '연결 확인 실패')
      };
    } finally {
      if (timer !== null) clearTimeout(timer);
    }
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
    sanitizeBaseUrl: sanitizeBaseUrl,
    getDataBaseUrl: getDataBaseUrl,
    setDataBaseUrl: setDataBaseUrl,
    clearDataBaseUrl: clearDataBaseUrl,
    resolveDataUrl: resolveDataUrl,
    getModeSummary: getModeSummary,
    testDataConnection: testDataConnection,
    fetchDataJson: fetchDataJson
  };
})(typeof window !== 'undefined' ? window : globalThis);

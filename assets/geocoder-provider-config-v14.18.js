/* FRAME ATLAS v14.20 geocoder provider switch.
 * Default remains user-triggered Nominatim for low-volume individual lookups.
 * Optional Kakao REST use is only through an HTTPS Cloudflare Worker proxy.
 * The REST key belongs in a Cloudflare secret, never in this browser package.
 */
(function(root){
  'use strict';
  var STORAGE_KEY = 'fa3GeocoderWorkerEndpoint_v14_20';
  var DEFAULTS = {
    enabled: true,
    providerId: 'nominatim-jsonv2',
    providerName: 'OpenStreetMap Nominatim',
    endpoint: 'https://nominatim.openstreetmap.org/search',
    kakaoProxyEndpoint: '/api/geocode/address',
    minimumIntervalMs: 1500,
    attributionText: '© OpenStreetMap contributors · 주소 검색: Nominatim',
    attributionUrl: 'https://operations.osmfoundation.org/policies/nominatim/',
    policyLabel: 'Nominatim 이용 정책',
    policyUrl: 'https://operations.osmfoundation.org/policies/nominatim/',
    kakaoPolicyLabel: 'Kakao Local API 개발 문서',
    kakaoPolicyUrl: 'https://developers.kakao.com/docs/latest/ko/local/dev-guide#address-coord'
  };
  var config = Object.assign({}, DEFAULTS, root.FRAME_ATLAS_GEOCODER_CONFIG || {});

  function validateWorkerEndpoint(value) {
    var raw = String(value == null ? '' : value).trim();
    if (!raw) return { ok: false, reason: 'Worker 주소를 입력하세요.' };
    if (raw.length > 500) return { ok: false, reason: '주소가 너무 깁니다.' };
    var parsed;
    try { parsed = new URL(raw); } catch (_error) { return { ok: false, reason: 'https:// 형식의 전체 Worker 주소를 입력하세요.' }; }
    if (parsed.protocol !== 'https:') return { ok: false, reason: '보안을 위해 HTTPS 주소만 사용할 수 있습니다.' };
    if (!parsed.hostname || parsed.username || parsed.password) return { ok: false, reason: '호스트 정보가 올바르지 않습니다.' };
    if (parsed.port && parsed.port !== '443') return { ok: false, reason: '기본 HTTPS 포트(443)만 허용합니다.' };
    if (parsed.pathname !== '/api/geocode/address') return { ok: false, reason: 'Worker 경로는 /api/geocode/address 여야 합니다.' };
    if (parsed.search || parsed.hash) return { ok: false, reason: '쿼리 문자열이나 해시를 주소에 포함하지 마세요.' };
    return { ok: true, value: parsed.origin + parsed.pathname };
  }

  function applyWorkerEndpoint(endpoint) {
    config.providerId = 'kakao-rest-proxy-jsonv2';
    config.providerName = 'Kakao Local API (Cloudflare Worker)';
    config.kakaoProxyEndpoint = endpoint;
    config.kakaoPolicyLabel = 'Kakao Local API 개발 문서';
    config.kakaoPolicyUrl = 'https://developers.kakao.com/docs/latest/ko/local/dev-guide#address-coord';
  }
  function restoreDefaults() {
    config.providerId = DEFAULTS.providerId;
    config.providerName = DEFAULTS.providerName;
    config.endpoint = DEFAULTS.endpoint;
    config.kakaoProxyEndpoint = DEFAULTS.kakaoProxyEndpoint;
    config.attributionText = DEFAULTS.attributionText;
    config.attributionUrl = DEFAULTS.attributionUrl;
    config.policyLabel = DEFAULTS.policyLabel;
    config.policyUrl = DEFAULTS.policyUrl;
  }
  function getWorkerEndpoint() {
    return config.providerId === 'kakao-rest-proxy-jsonv2' ? String(config.kakaoProxyEndpoint || '') : '';
  }
  function setWorkerEndpoint(value) {
    if (!root.__faAdminGuard || typeof root.__faAdminGuard.requireUnlocked !== 'function' || !root.__faAdminGuard.requireUnlocked('지오코더 Worker 주소 저장')) {
      return { ok: false, reason: '관리자 모드 잠금 상태에서는 Worker 주소를 저장할 수 없습니다.' };
    }
    var checked = validateWorkerEndpoint(value);
    if (!checked.ok) return checked;
    try { root.localStorage.setItem(STORAGE_KEY, checked.value); }
    catch (_error) { return { ok: false, reason: '이 브라우저에 설정을 저장하지 못했습니다. 브라우저 저장 권한을 확인하세요.' }; }
    applyWorkerEndpoint(checked.value);
    return { ok: true, endpoint: checked.value, persisted: true };
  }
  function clearWorkerEndpoint() {
    try { root.localStorage.removeItem(STORAGE_KEY); }
    catch (_error) { return { ok: false, reason: '저장된 설정을 초기화하지 못했습니다. 브라우저 저장 권한을 확인하세요.' }; }
    restoreDefaults();
    return { ok: true, endpoint: '', persisted: true };
  }

  config.validateWorkerEndpoint = validateWorkerEndpoint;
  config.getWorkerEndpoint = getWorkerEndpoint;
  config.setWorkerEndpoint = setWorkerEndpoint;
  config.clearWorkerEndpoint = clearWorkerEndpoint;
  config.buildSearchUrl = function(query) {
    var kakaoProxy = this.providerId === 'kakao-rest-proxy-jsonv2';
    var target = kakaoProxy ? this.kakaoProxyEndpoint : this.endpoint;
    var base = root && root.location && root.location.href ? root.location.href : 'https://frame-atlas.invalid/';
    var u = new URL(target, base);
    if (kakaoProxy) {
      u.searchParams.set('query', query);
    } else {
      u.searchParams.set('format', 'jsonv2');
      u.searchParams.set('addressdetails', '1');
      u.searchParams.set('limit', '5');
      u.searchParams.set('countrycodes', 'kr');
      u.searchParams.set('accept-language', 'ko');
      u.searchParams.set('q', query);
    }
    return u.href;
  };
  config.normalizeResults = function(payload) {
    if (Array.isArray(payload)) return payload;
    if (payload && Array.isArray(payload.results)) return payload.results;
    return [];
  };

  config.buildHealthUrl = function() {
    var endpoint = this.getWorkerEndpoint();
    if (!endpoint) return '';
    var url = new URL(endpoint);
    url.pathname = '/api/geocode/health';
    url.search = '';
    url.hash = '';
    return url.href;
  };

  config.testWorkerConnection = async function(options) {
    var opts = options || {};
    var endpoint = this.buildHealthUrl();
    if (!endpoint) return { ok: false, code: 'worker_not_configured', message: 'Worker 주소가 설정되지 않았습니다.' };
    var fetcher = opts.fetch || root.fetch;
    if (typeof fetcher !== 'function') return { ok: false, code: 'fetch_unavailable', message: '브라우저 fetch 기능을 사용할 수 없습니다.' };
    var timeoutMs = Math.max(1000, Math.min(15000, Number(opts.timeoutMs) || 5000));
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timeout = controller ? setTimeout(function(){ controller.abort(); }, timeoutMs) : null;
    try {
      var response = await fetcher(endpoint, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'origin',
        signal: controller ? controller.signal : undefined
      });
      var payload = null;
      try { payload = await response.json(); } catch (_error) { payload = null; }
      if (payload && payload.status === 'not_ready') {
        return { ok: false, code: 'worker_bindings_missing', status: response.status, missing: Array.isArray(payload.missing) ? payload.missing : [], payload: payload };
      }
      if (!response.ok) {
        var code = payload && typeof payload.error === 'string' ? payload.error : 'worker_http_error';
        return { ok: false, code: code, status: response.status, payload: payload };
      }
      if (!payload || payload.status !== 'ready') return { ok: false, code: 'worker_health_invalid', status: response.status, payload: payload };
      if (payload.apiKeyConfigured !== true || payload.rateLimiterConfigured !== true) {
        return { ok: false, code: 'worker_bindings_missing', status: response.status, payload: payload };
      }
      return { ok: true, code: 'worker_ready', status: response.status, provider: String(payload.provider || 'Kakao Local API'), apiKeyConfigured: true, rateLimiterConfigured: true };
    } catch (error) {
      var timedOut = !!(error && (error.name === 'AbortError' || /abort|timeout/i.test(String(error.message || ''))));
      return { ok: false, code: timedOut ? 'worker_timeout' : 'worker_unreachable', message: timedOut ? '연결 확인 시간 초과' : 'Worker 응답을 읽지 못했습니다. 네트워크 또는 CORS 허용 Origin을 확인하세요.' };
    } finally {
      if (timeout !== null) clearTimeout(timeout);
    }
  };

  try {
    var saved = root.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      var checked = validateWorkerEndpoint(saved);
      if (checked.ok) applyWorkerEndpoint(checked.value);
    }
  } catch (_error) { /* file:// and privacy modes may deny storage; keep safe defaults. */ }
  root.FRAME_ATLAS_GEOCODER_CONFIG = config;
})(typeof window !== 'undefined' ? window : globalThis);

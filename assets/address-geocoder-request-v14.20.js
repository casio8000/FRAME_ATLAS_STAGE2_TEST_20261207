/* FRAME ATLAS v14.20: bounded, abortable browser -> geocoder Worker request. */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.FRAME_ATLAS_GEOCODER_REQUEST = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';
  async function fetchJson(url, init, options) {
    var opts = options || {};
    var timeoutMs = Math.max(1000, Math.min(30000, Number(opts.timeoutMs) || 12000));
    var fetcher = typeof opts.fetch === 'function' ? opts.fetch : (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
    if (!fetcher) throw new Error('ADDRESS_GEOCODER_FETCH_UNAVAILABLE');
    if (typeof AbortController !== 'function') throw new Error('ADDRESS_GEOCODER_ABORT_UNAVAILABLE');
    var controller = new AbortController();
    var timedOut = false;
    var timeout = setTimeout(function () { timedOut = true; controller.abort(); }, timeoutMs);
    try {
      var response = await fetcher(url, Object.assign({}, init || {}, { signal: controller.signal }));
      var payload = null;
      if (response && response.ok) payload = await response.json();
      return { response: response, payload: payload };
    } catch (error) {
      if (timedOut) {
        var timeoutError = new Error('ADDRESS_GEOCODER_TIMEOUT');
        timeoutError.code = 'ADDRESS_GEOCODER_TIMEOUT';
        throw timeoutError;
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }
  return { fetchJson: fetchJson };
});

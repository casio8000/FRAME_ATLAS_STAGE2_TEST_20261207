/* FRAME ATLAS v14.20: guarded TMAP destination deep links.
 * A coordinate is used only when it has an explicit provenance accepted by the app:
 * exact address match (facility/building point), reviewed map, onsite, or catalog.
 * Unknown coordinates fall back to a place-name/address search. The TMAP URL scheme
 * still requires Android/iPhone device verification before it can be called tested.
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.FRAME_ATLAS_MAP_NAVIGATION = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';
  function cleanName(value) {
    return String(value == null ? '' : value)
      .replace(/[\u0000-\u001f\u007f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 180);
  }
  function trustedPoint(point) {
    if (!point || typeof point !== 'object') return null;
    var confidence = String(point.confidence || '').trim();
    var type = String(point.type || '').trim();
    var trusted = type === 'exact_address_match' || ['address', 'map', 'onsite', 'catalog'].includes(confidence) ;
    if (!trusted) return null;
    var lat = Number(point.lat);
    var lng = Number(point.lng != null ? point.lng : point.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    // FRAME ATLAS is a Republic of Korea venue catalogue; reject coordinates outside its map scope.
    if (lat < 33 || lat > 39.5 || lng < 124 || lng > 132) return null;
    return { lat: lat, lng: lng };
  }
  function buildTmapDestination(name, point) {
    var destination = cleanName(name);
    if (!destination) return { ok: false, mode: 'none', url: '', query: '' };
    var coord = trustedPoint(point);
    var params = new URLSearchParams();
    if (coord) {
      params.set('goalname', destination);
      params.set('goalx', String(coord.lng));
      params.set('goaly', String(coord.lat));
      return { ok: true, mode: 'route', url: 'tmap://route?' + params.toString(), query: destination, coordinate: coord };
    }
    params.set('name', destination);
    return { ok: true, mode: 'search', url: 'tmap://search?' + params.toString(), query: destination, coordinate: null };
  }
  return { cleanName: cleanName, trustedPoint: trustedPoint, buildTmapDestination: buildTmapDestination };
});

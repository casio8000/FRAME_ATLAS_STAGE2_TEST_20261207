/* FRAME ATLAS 3.0 v14.18 — strict address matching for map-only coordinates.
 * Address pins are building/facility address references, never inferred shooting entrances.
 * This module intentionally rejects area labels and requires an exact geocoder match.
 */
(function(root, factory){
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.FRAME_ATLAS_ADDRESS_MAP = api;
})(typeof window !== 'undefined' ? window : globalThis, function(){
  'use strict';
  const BROAD = /(일대|주변|인근|구간|일원|권역|근처|일부|일대구간|정확한\s*주소|주소\s*미확인|미확인|위치\s*미확인|현장\s*확인\s*필요|상세\s*주소\s*확인|주소\s*확인\s*필요)/i;
  const NOTE = /\s*[（(][^）)]*(?:시설\s*공식\s*주소|촬영\s*위치|촬영\s*구역|촬영점|입구|출입점|현장\s*확인|별도\s*확인|주차\s*위치|대표\s*위치|개별\s*골목|구역\s*대표|실제\s*출입구|실제\s*촬영)[^）)]*[）)]\s*/g;
  // Includes compact road/building notation, numbered sub-roads (e.g. 도산대로45길),
  // numbered street districts (e.g. 을지로 1가), and underground addresses.
  const ROAD_RE = /(?:^|\s)([^\s,，]+?(?:번길|대로|로|길))(?:\s*(\d+가|\d+길|\d+번길))?\s*(?:지하\s*)?(\d+(?:-\d+)?)(?:\s*(?:번지|번))?(?=$|\s|[,(])/;
  const LOT_RE = /(?:^|\s)([^\s,，]+?(?:읍|면|동|리))\s+(산\s*)?(\d+(?:-\d+)?)(?:\s*번지)?(?=$|\s|[,(])/;
  const LOT_RE_LEGAL_DONG = /(?:^|\s)([^\s,，]+?(?:읍|면|동(?:\d+가)?|리))\s+(산\s*)?(\d+(?:-\d+)?)(?:\s*번지)?(?=$|\s|[,(])/;
  function compact(s){ return String(s || '').normalize('NFKC').toLocaleLowerCase('ko-KR').replace(/[\s·,，.()（）\-]/g,''); }
  function cleanAddress(raw){
    let s=String(raw||'').normalize('NFKC').trim();
    if(!s || /^(미확인|주소\s*확인\s*필요|위치\s*미확인|미등록)$/i.test(s)) return '';
    s=s.split(/\s*[|｜]\s*/)[0].trim();
    s=s.replace(NOTE,' ').trim();
    s=s.replace(/\s*[·—]\s*(?:정확\s*주소|정확한\s*위치|상세\s*위치|진입점|출입점|현장\s*확인|위치\s*미확인).*$/i,'').trim();
    return s;
  }
  function adminHints(prefix){
    return String(prefix||'').normalize('NFKC').trim().split(/\s+/)
      .filter(token=>/(?:시|군|구|읍|면|동(?:\d+가)?|리)$/.test(token) && !/(?:특별시|광역시|특별자치도|도)$/.test(token));
  }
  function parseAddress(raw, options){
    const clean=cleanAddress(raw);
    if(!clean) return null;
    const road=clean.match(ROAD_RE);
    if(road){
      const roadName=(road[1]+(road[2]||'')).trim();
      const number=road[3];
      if(!roadName || !number) return null;
      const start=road.index||0;
      const prefix=clean.slice(0,start);
      if(BROAD.test(prefix)) return null;
      const query=clean.slice(0,start+road[0].length).trim();
      const hints=adminHints(prefix);
      if(!hints.length) return null;
      return {kind:'road',query,roadName,number,underground:/\s지하\s*\d/.test(query),adminHints:hints,key:compact(clean)};
    }
    const lot=clean.match(options&&options.allowNumberedDong?LOT_RE_LEGAL_DONG:LOT_RE);
    if(lot){
      const admin=lot[1].trim(),mountain=!!lot[2],number=lot[3];
      if(!admin || !number) return null;
      const start=lot.index||0;
      const prefix=clean.slice(0,start);
      if(BROAD.test(prefix)) return null;
      const query=clean.slice(0,start+lot[0].length).trim();
      const hints=adminHints(prefix);
      if(!hints.length) return null;
      return {kind:'lot',query,admin,number,mountain,adminHints:[...hints,admin],key:compact(clean)};
    }
    return null;
  }
  function validLatLng(record){
    const lat=Number(record && record.lat), lng=Number(record && (record.lon!==undefined?record.lon:record.lng));
    return Number.isFinite(lat)&&Number.isFinite(lng)&&lat>=33&&lat<=39.5&&lng>=124&&lng<=132 ? {lat,lng} : null;
  }
  function exactAddressMatch(target, result){
    if(!target || !result || String(result.country_code||'').toLowerCase()!=='kr') return false;
    const ll=validLatLng(result); if(!ll) return false;
    const a=result.address||{};
    // house_name is not a building number; never use it as a substitute.
    const number=compact(a.house_number||'');
    const wantedNumber=compact((target.mountain?'산':'')+target.number);
    if(number!==wantedNumber) return false;
    // Kakao provides an explicit underground flag. When present, require it to
    // agree with the submitted address; Nominatim responses without the field
    // retain the existing strict road/number/admin comparison.
    const undergroundFlag=String(a.underground_yn||'').trim().toUpperCase();
    if(target.kind==='road' && (undergroundFlag==='Y'||undergroundFlag==='N') && (undergroundFlag==='Y')!==!!target.underground) return false;
    const returnedAdmin=[a.state_district,a.county,a.city_district,a.municipality,a.city,a.town,a.village,a.suburb,a.neighbourhood,a.hamlet,a.state].filter(Boolean).map(compact);
    const hints=Array.isArray(target.adminHints)?target.adminHints:[];
    if(!hints.length || !hints.every(h=>returnedAdmin.includes(compact(h)))) return false;
    if(target.kind==='road'){
      const returnedRoad=[a.road,a.pedestrian,a.residential,a.footway,a.path].filter(Boolean).map(compact);
      return returnedRoad.includes(compact(target.roadName));
    }
    return returnedAdmin.includes(compact(target.admin));
  }
  function selectExactResult(target, results, providerName){
    if(!target || !Array.isArray(results)) return null;
    const provider=String(providerName||'OpenStreetMap Nominatim');
    for(const r of results){ if(exactAddressMatch(target,r)){ const ll=validLatLng(r); return {lat:ll.lat,lng:ll.lng,matchedAddress:String(r.display_name||target.query),addressKey:target.key,provider:provider,matchKind:target.kind}; } }
    return null;
  }
  return {cleanAddress,parseAddress,validLatLng,exactAddressMatch,selectExactResult,normalizeKey:compact};
});

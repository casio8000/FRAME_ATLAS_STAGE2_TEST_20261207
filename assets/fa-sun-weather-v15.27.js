/* FRAME ATLAS v15.27 — 빛(태양 위치) 시뮬레이터 + 기상청 날씨 바로가기
 *
 * - 장소 상세 화면의 #shootPlanPanel 바로 아래(없으면 .detail-main 끝)에 #sunWeatherPanel 을 삽입한다.
 * - 태양 위치: Jean Meeus, "Astronomical Algorithms" 25장(태양 위치)·12장(항성시) 및 NOAA 표준식.
 *   한국천문연구원(KASI) 계산기도 같은 문헌을 참고문헌으로 밝히고 있으며, 외부 라이브러리·네트워크 없이 오프라인으로 동작한다.
 * - v15.27-r2: 한국천문연구원 링크 버튼 제거(텍스트 표기만), 선택 날짜·장소 날씨 검색 버튼 추가, 다크모드 입력칸 보강.
 * - 시간대는 한국 표준시(UTC+9) 고정. 고도는 대기굴절을 적용하지 않은 기하학적 고도,
 *   일출·일몰은 태양 상단 가장자리 + 대기굴절 기준 고도 -0.8333°(표준값)를 사용한다.
 * - 기존 index.html 은 수정하지 않는다. window.renderDetail 을 감싸 상세 화면이 그려진 뒤에 패널만 덧붙인다.
 */
(function(){
'use strict';
if(window.__faSunWeatherLoaded)return;
window.__faSunWeatherLoaded=true;

var VERSION='v15.27-r2';
var RAD=Math.PI/180;
var HOUR=3600000, MIN=60000, KST_OFFSET=9*HOUR;
var DELTA_T_SEC=69;               /* TT-UT, 2026년경 약 69초 */
var H0_RISE_SET=-0.8333;          /* 일출·일몰 기준 고도(°) */
var GOLD_LOW=-4, GOLD_HIGH=6;     /* 골든아워: 태양 고도 -4° ~ 6° */

var LINKS={
  kma:'https://www.weather.go.kr/',
  naverSearch:'https://search.naver.com/search.naver?query='
};
var FORECAST_DAYS=10;               /* 기상청 상세 예보 제공 범위(오늘 기준 약 10일) */
var FAR_DATE_NOTE='기상청 상세 예보는 오늘 기준 약 10일 이내만 제공되며, 먼 날짜는 과거/주간 참고 화면이 열립니다.';

var DIR16=['북','북북동','북동','동북동','동','동남동','남동','남남동','남','남남서','남서','서남서','서','서북서','북서','북북서'];

/* ------------------------------------------------------------------ 천문 계산 */
function clamp(x,a,b){return x<a?a:(x>b?b:x);}
function norm360(x){x=x%360;return x<0?x+360:x;}
function pad(n){return n<10?'0'+n:''+n;}

function sunEquatorial(jdUT){
  var jde=jdUT+DELTA_T_SEC/86400;
  var T=(jde-2451545.0)/36525;
  var L0=norm360(280.46646+36000.76983*T+0.0003032*T*T);
  var M=norm360(357.52911+35999.05029*T-0.0001537*T*T);
  var Mr=M*RAD;
  var C=(1.914602-0.004817*T-0.000014*T*T)*Math.sin(Mr)
       +(0.019993-0.000101*T)*Math.sin(2*Mr)
       +0.000289*Math.sin(3*Mr);
  var trueLong=L0+C;
  var omega=125.04-1934.136*T;
  var lambda=trueLong-0.00569-0.00478*Math.sin(omega*RAD);          /* 겉보기 황경(장동·광행차 보정) */
  var eps0=23+(26+(21.448-T*(46.815+T*(0.00059-T*0.001813)))/60)/60; /* 평균 황도경사 */
  var eps=eps0+0.00256*Math.cos(omega*RAD);
  var ra=norm360(Math.atan2(Math.cos(eps*RAD)*Math.sin(lambda*RAD),Math.cos(lambda*RAD))/RAD);
  var dec=Math.asin(Math.sin(eps*RAD)*Math.sin(lambda*RAD))/RAD;
  return {ra:ra,dec:dec};
}
function gmstDeg(jdUT){
  var T=(jdUT-2451545.0)/36525;
  return norm360(280.46061837+360.98564736629*(jdUT-2451545.0)+0.000387933*T*T-T*T*T/38710000);
}
/* ms: UTC epoch ms, lat/lon: 도(동경 +) → {az: 북=0 시계방향, alt: 기하학적 고도, ha: 시간각(-180..180)} */
function sunAzAlt(ms,lat,lon){
  var jd=ms/86400000+2440587.5;
  var eq=sunEquatorial(jd);
  var H=norm360(gmstDeg(jd)+lon-eq.ra);
  var Hr=H*RAD, la=lat*RAD, de=eq.dec*RAD;
  var sinAlt=Math.sin(la)*Math.sin(de)+Math.cos(la)*Math.cos(de)*Math.cos(Hr);
  var alt=Math.asin(clamp(sinAlt,-1,1))/RAD;
  var az=norm360(Math.atan2(Math.sin(Hr),Math.cos(Hr)*Math.sin(la)-Math.tan(de)*Math.cos(la))/RAD+180);
  return {az:az,alt:alt,ha:H>180?H-360:H};
}
function bisect(g,lo,hi){
  var glo=g(lo), ghi=g(hi);
  if(!(isFinite(glo)&&isFinite(ghi))||(glo>0)===(ghi>0))return null;
  for(var i=0;i<48;i++){
    var mid=(lo+hi)/2, gm=g(mid);
    if((gm>0)===(glo>0)){lo=mid;glo=gm;}else{hi=mid;}
  }
  return (lo+hi)/2;
}
function kstMidnightMs(y,m,d){return Date.UTC(y,m-1,d,0,0,0)-KST_OFFSET;}

/* 하루치 요약: 일출·남중·일몰·골든아워 */
function solarDay(y,m,d,lat,lon){
  var t0=kstMidnightMs(y,m,d);
  var t=t0+(12+(135-lon)/15)*HOUR;                    /* 평균태양 남중 근사 */
  for(var i=0;i<6;i++){t-=sunAzAlt(t,lat,lon).ha/15*HOUR;}
  var transit=t, transitAlt=sunAzAlt(transit,lat,lon).alt;
  function altMinus(target){return function(x){return sunAzAlt(x,lat,lon).alt-target;};}
  function rising(target){return bisect(altMinus(target),transit-12*HOUR,transit);}
  function setting(target){return bisect(altMinus(target),transit,transit+12*HOUR);}
  var sr=rising(H0_RISE_SET), ss=setting(H0_RISE_SET);
  var gAM1=rising(GOLD_LOW), gAM2=rising(GOLD_HIGH), gPM1=setting(GOLD_HIGH), gPM2=setting(GOLD_LOW);
  return {
    dayStart:t0, transit:transit, transitAlt:transitAlt, transitAz:sunAzAlt(transit,lat,lon).az,
    sunrise:sr, sunset:ss,
    sunriseAz:sr==null?null:sunAzAlt(sr,lat,lon).az,
    sunsetAz:ss==null?null:sunAzAlt(ss,lat,lon).az,
    goldAM:(gAM1!=null&&gAM2!=null)?[gAM1,gAM2]:null,
    goldPM:(gPM1!=null&&gPM2!=null)?[gPM1,gPM2]:null,
    dayLenMin:(sr!=null&&ss!=null)?Math.round((ss-sr)/MIN):null
  };
}

/* ------------------------------------------------------------------ 표시 유틸 */
function roundMin(ms){return Math.round(ms/MIN)*MIN;}
function fmtKst(ms){
  if(ms==null||!isFinite(ms))return '--:--';
  var d=new Date(roundMin(ms)+KST_OFFSET);
  return pad(d.getUTCHours())+':'+pad(d.getUTCMinutes());
}
function dirName(az){return DIR16[Math.round(norm360(az)/22.5)%16];}
function fmtDeg(x,digits){return (Math.round(x*Math.pow(10,digits))/Math.pow(10,digits)).toFixed(digits);}
function fmtAz(az){return dirName(az)+' '+fmtDeg(az,0)+'°';}
function fmtLen(min){return min==null?'--':Math.floor(min/60)+'시간 '+pad(min%60)+'분';}
function esc(s){
  return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});
}
function kstNowParts(){
  var d=new Date(Date.now()+KST_OFFSET);
  return {date:d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate()),min:d.getUTCHours()*60+d.getUTCMinutes()};
}
function parseDate(s){
  var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||''));
  if(!m)return null;
  var y=+m[1], mo=+m[2], d=+m[3];
  if(mo<1||mo>12||d<1||d>31)return null;
  var chk=new Date(Date.UTC(y,mo-1,d));
  if(chk.getUTCMonth()!==mo-1)return null;
  return {y:y,m:mo,d:d};
}
function parseTime(s){
  var m=/^(\d{1,2}):(\d{2})$/.exec(String(s||''));
  if(!m)return null;
  var h=+m[1], mi=+m[2];
  if(h>23||mi>59)return null;
  return h*60+mi;
}
function phaseText(alt){
  if(alt>=GOLD_HIGH)return '주광 (해가 충분히 높음)';
  if(alt>=0)return '골든아워 구간 · 해가 낮게 떠 있음';
  if(alt>=GOLD_LOW)return '골든아워 구간 · 해가 지평선 부근';
  if(alt>=-6)return '박명 · 블루아워 부근';
  return '밤 · 해가 충분히 아래에 있음';
}

/* ------------------------------------------------------------------ 좌표 조회 */
function validKoreaLatLng(lat,lng){
  lat=Number(lat);lng=Number(lng);
  return isFinite(lat)&&isFinite(lng)&&lat>=32&&lat<=39.5&&lng>=123&&lng<=132.5?{lat:lat,lng:lng}:null;
}
function lookupCoordinate(p){
  if(!p)return null;
  var info=null, ll=null;
  try{info=(typeof mapCoordinateInfo==='function')?mapCoordinateInfo(p):null;}catch(_e){info=null;}
  if(info){
    ll=validKoreaLatLng(info.lat,info.lng);
    if(ll)return {lat:ll.lat,lng:ll.lng,label:info.label||'주소 좌표',approx:!!info.area||!!info.approximate};
  }
  ll=validKoreaLatLng(p.lat,p.lng)||validKoreaLatLng(p.latitude,p.longitude);
  if(ll)return {lat:ll.lat,lng:ll.lng,label:'장소 데이터 좌표',approx:false};
  var table=window.FRAME_ATLAS_FINAL_MAP_COORDINATES;   /* 앱에 포함된 정적 좌표표(보조) */
  var row=table&&p.id?table[p.id]:null;
  if(row){
    ll=validKoreaLatLng(row.lat,row.lng);
    if(ll){
      var t=String(row.locationType||'');
      return {lat:ll.lat,lng:ll.lng,label:t?('앱 좌표표 · '+t):'앱 좌표표',approx:!!t&&t!=='확정 좌표'};
    }
  }
  return null;
}
function searchAddress(p){
  var v=(p&&(p.address||p.regionDetail||p.region||p.name))||'';
  return String(v).replace(/\s+/g,' ').trim();
}

/* ------------------------------------------------------------------ 날씨 검색어 */
var RE_METRO=/^(서울|부산|대구|인천|광주|대전|울산|세종)(특별시|광역시|특별자치시)?$/;
var RE_PROV=/^(경기|강원|충북|충남|전북|전남|경북|경남|제주|충청북|충청남|전라북|전라남|경상북|경상남)(도|특별자치도)?$|(도|특별자치도)$/;
var RE_FULL_REGION=/^(서울특별시|부산광역시|대구광역시|인천광역시|광주광역시|대전광역시|울산광역시|세종특별자치시|경기도|강원도|강원특별자치도|충청북도|충청남도|전라북도|전북특별자치도|전라남도|경상북도|경상남도|제주특별자치도)$/;
/* 주소에서 검색하기 좋은 지역명(광역시 약칭 + 시/군/구 + 읍/면/동)을 뽑는다. 못 뽑으면 장소명 */
function regionQuery(p){
  var raw=String((p&&(p.address||p.regionDetail||p.region||p.name))||'');
  var s=raw.replace(/\([^)]*\)/g,' ').replace(/[,;·]/g,' ').replace(/\s+/g,' ').trim();
  var tk=s?s.split(' '):[], out=[], i=0, metro='';
  if(tk.length&&!RE_METRO.test(tk[0])&&!RE_PROV.test(tk[0])){      /* '정동 매표소: 강원특별자치도 …'처럼 앞에 설명이 붙은 주소 */
    for(var k=1;k<tk.length;k++){if(RE_FULL_REGION.test(tk[k])){tk=tk.slice(k);break;}}
  }
  if(tk.length&&RE_METRO.test(tk[0])){metro=tk[0].replace(/(특별자치시|특별시|광역시)$/,'');out.push(metro);i=1;}
  else if(tk.length&&RE_PROV.test(tk[0])&&tk.length>1){i=1;}
  var found=false;
  for(;i<tk.length&&out.length<4;i++){
    var t=tk[i];
    if(/(로|길)$/.test(t)||/^\d/.test(t))break;                 /* 도로명·번지 이후는 사용하지 않음 */
    if(/^[가-힣]{1,}[시군구]$/.test(t)&&t.length>=2){out.push(t);found=true;continue;}
    if(/^[가-힣]+\d*[동읍면가]$/.test(t)&&t.length>=2){out.push(t);found=true;break;}
    break;
  }
  if(found)return out.join(' ');
  if(metro)return metro;                                         /* 세종처럼 구가 없는 광역 단위 */
  var name=String((p&&p.name)||'').replace(/\s+/g,' ').trim();
  if(name)return name;
  return out.length?out.join(' '):s.split(' ').slice(0,2).join(' ');
}
function monthDayLabel(dateStr){
  var d=parseDate(dateStr);
  return d?(d.m+'월 '+d.d+'일'):null;
}
function dayNumber(dateStr){
  var d=parseDate(dateStr);
  return d?Math.floor(Date.UTC(d.y,d.m-1,d.d)/86400000):null;
}
function weatherSearchUrl(p,dateStr){
  var label=monthDayLabel(dateStr)||monthDayLabel(kstNowParts().date);
  var q=regionQuery(p)+' '+label+' 날씨';
  return {url:LINKS.naverSearch+encodeURIComponent(q),query:q};
}
function isOutsideForecast(dateStr){
  var a=dayNumber(dateStr), b=dayNumber(kstNowParts().date);
  if(a==null||b==null)return false;
  var diff=a-b;
  return diff<0||diff>FORECAST_DAYS;
}

/* ------------------------------------------------------------------ 스타일 */
function injectCss(){
  if(document.getElementById('faSunWeatherCss'))return;
  var st=document.createElement('style');st.id='faSunWeatherCss';
  st.textContent=[
  '#sunWeatherPanel{min-width:0;max-width:100%;box-sizing:border-box}',
  '#sunWeatherPanel *{box-sizing:border-box}',
  '#sunWeatherPanel h2{margin:4px 0 6px}',
  '#sunWeatherPanel p{overflow-wrap:anywhere}',
  '#sunWeatherPanel .fa-sw-sub{color:var(--muted);font-size:13px;line-height:1.55;margin:0 0 4px}',
  '#sunWeatherPanel .fa-sw-controls{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;margin:12px 0 4px}',
  '#sunWeatherPanel .fa-sw-field{display:grid;gap:4px;font-size:12px;color:var(--muted);min-width:0}',
  '#sunWeatherPanel .fa-sw-field input[type=date],#sunWeatherPanel .fa-sw-field input[type=time]{min-height:42px;max-width:100%;padding:0 10px;border:1px solid var(--line);border-radius:12px;background:var(--panel);color:var(--ink);font:inherit;font-size:15px}',
  '#sunWeatherPanel .fa-sw-slider{flex:1 1 220px;min-width:0}',
  '#sunWeatherPanel .fa-sw-slider input[type=range]{width:100%;min-height:42px;margin:0;accent-color:var(--accent)}',
  '#sunWeatherPanel .fa-sw-ticks{display:flex;justify-content:space-between;font-size:11px;color:var(--muted);margin-top:-6px}',
  '#sunWeatherPanel .fa-sw-grid{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;margin-top:12px}',
  '#sunWeatherPanel .fa-sw-compass{flex:0 0 330px;max-width:100%;min-width:0}',
  '#sunWeatherPanel .fa-sw-compass svg{display:block;width:100%;max-width:340px;height:auto;margin:0 auto}',
  '#sunWeatherPanel .fa-sw-legend{display:flex;flex-wrap:wrap;gap:4px 12px;justify-content:center;margin-top:6px;font-size:11.5px;color:var(--muted)}',
  '#sunWeatherPanel .fa-sw-legend i{display:inline-block;width:14px;height:0;border-top:3px solid;vertical-align:middle;margin-right:4px;border-radius:2px}',
  '#sunWeatherPanel .fa-sw-legend b.dot{display:inline-block;width:10px;height:10px;border-radius:50%;background:#f5b400;border:1.5px solid var(--ink);vertical-align:middle;margin-right:4px}',
  '#sunWeatherPanel .fa-sw-cards{flex:1 1 320px;display:flex;flex-wrap:wrap;gap:8px;min-width:0}',
  '#sunWeatherPanel .fa-sw-card{flex:1 1 calc(50% - 4px);border:1px solid var(--line);border-radius:14px;padding:10px 12px;background:var(--soft,transparent);color:var(--ink);min-width:0}',
  '#sunWeatherPanel .fa-sw-card.wide{flex-basis:100%}',
  '#sunWeatherPanel .fa-sw-card.now{border-color:var(--accent);border-width:2px}',
  '#sunWeatherPanel .fa-sw-card span{display:block;font-size:11.5px;color:var(--muted);margin-bottom:2px}',
  '#sunWeatherPanel .fa-sw-card b{display:block;font-size:16px;line-height:1.35;color:var(--ink);overflow-wrap:anywhere}',
  '#sunWeatherPanel .fa-sw-card em{display:block;font-style:normal;font-size:12px;color:var(--muted);margin-top:2px;overflow-wrap:anywhere}',
  '#sunWeatherPanel .fa-sw-links{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}',
  '#sunWeatherPanel .fa-sw-btn{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:8px 14px;border:1px solid var(--line);border-radius:12px;background:var(--panel);color:var(--ink);font:inherit;font-size:14px;line-height:1.3;text-decoration:none;cursor:pointer;max-width:100%;text-align:center}',
  '#sunWeatherPanel .fa-sw-btn:hover{border-color:var(--accent)}',
  '#sunWeatherPanel .fa-sw-btn.primary{background:var(--accent);border-color:var(--accent);color:#fff}',
  '#sunWeatherPanel .fa-sw-btn:focus-visible,#sunWeatherPanel input:focus-visible{outline:3px solid var(--accent);outline-offset:2px}',
  '#sunWeatherPanel .fa-sw-addr{margin:8px 0 0;font-size:12px;color:var(--muted);overflow-wrap:anywhere}',
  '#sunWeatherPanel .fa-sw-notice{margin:12px 0 0;padding:12px 14px;border:1px dashed var(--line);border-radius:14px;color:var(--ink);font-size:14px;line-height:1.55;overflow-wrap:anywhere}',
  '#sunWeatherPanel .fa-sw-foot{margin:12px 0 0;font-size:11.5px;line-height:1.6;color:var(--muted)}',
  '#sunWeatherPanel svg .sw-ring{fill:none;stroke:var(--line);stroke-width:1}',
  '#sunWeatherPanel svg .sw-horizon{fill:var(--soft,transparent);stroke:var(--muted);stroke-width:1.5}',
  '#sunWeatherPanel svg .sw-axis{stroke:var(--line);stroke-width:1}',
  '#sunWeatherPanel svg .sw-cardinal{fill:var(--ink);font-size:14px;font-weight:700;text-anchor:middle;dominant-baseline:central}',
  '#sunWeatherPanel svg .sw-cardinal.n{fill:var(--accent)}',
  '#sunWeatherPanel svg .sw-ringtxt{fill:var(--muted);font-size:9px;text-anchor:middle}',
  '#sunWeatherPanel svg .sw-path{fill:none;stroke:var(--muted);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
  '#sunWeatherPanel svg .sw-gold{fill:none;stroke:#e0a100;stroke-width:5;stroke-linecap:round;stroke-linejoin:round}',
  '#sunWeatherPanel svg .sw-ray{stroke:#e0a100;stroke-width:1.5;stroke-dasharray:4 4}',
  '#sunWeatherPanel svg .sw-event{fill:var(--panel);stroke:var(--ink);stroke-width:1.5}',
  '#sunWeatherPanel svg .sw-sun{fill:#f5b400;stroke:var(--ink);stroke-width:2}',
  '#sunWeatherPanel svg .sw-sun.below{fill:var(--panel);stroke:var(--muted);stroke-dasharray:3 3}',
  '#sunWeatherPanel input[type=date],#sunWeatherPanel input[type=time],#sunWeatherPanel input[type=range]{color-scheme:light}',
  'html.dark #sunWeatherPanel input[type=date],body.dark #sunWeatherPanel input[type=date],html.dark #sunWeatherPanel input[type=time],body.dark #sunWeatherPanel input[type=time],html.dark #sunWeatherPanel input[type=range],body.dark #sunWeatherPanel input[type=range]{color-scheme:dark}',
  'html.dark #sunWeatherPanel .fa-sw-field input[type=date],body.dark #sunWeatherPanel .fa-sw-field input[type=date],html.dark #sunWeatherPanel .fa-sw-field input[type=time],body.dark #sunWeatherPanel .fa-sw-field input[type=time]{background:var(--soft);color:var(--ink);border-color:var(--muted)}',
  'html.dark #sunWeatherPanel .fa-sw-btn,body.dark #sunWeatherPanel .fa-sw-btn{border-color:var(--muted)}',
  'html.dark #sunWeatherPanel .fa-sw-btn.primary,body.dark #sunWeatherPanel .fa-sw-btn.primary{border-color:var(--accent);color:#071426}',
  '#sunWeatherPanel .fa-sw-query{margin:8px 0 0;font-size:12px;color:var(--muted);overflow-wrap:anywhere}',
  '#sunWeatherPanel .fa-sw-farnote{margin:6px 0 0;padding:8px 10px;border:1px solid var(--line);border-left:4px solid #e0a100;border-radius:10px;font-size:12.5px;line-height:1.5;color:var(--ink);overflow-wrap:anywhere}',
  '#sunWeatherPanel .fa-sw-farnote[hidden]{display:none}',
  '@media (max-width:720px){#sunWeatherPanel .fa-sw-compass{flex:1 1 100%}#sunWeatherPanel .fa-sw-field{flex:1 1 140px}#sunWeatherPanel .fa-sw-field input{width:100%}#sunWeatherPanel .fa-sw-btn{flex:1 1 100%}}'
  ].join('\n');
  document.head.appendChild(st);
}

/* ------------------------------------------------------------------ 나침반 SVG */
var CX=150, CY=150, R=112;
function polar(az,alt){
  var r=R*(1-Math.max(alt,-6)/90), a=az*RAD;
  return {x:CX+r*Math.sin(a), y:CY-r*Math.cos(a)};
}
function pathPoints(t1,t2,stepMs,lat,lon){
  var pts=[];
  for(var t=t1;t<t2;t+=stepMs){var s=sunAzAlt(t,lat,lon),q=polar(s.az,s.alt);pts.push(q.x.toFixed(1)+','+q.y.toFixed(1));}
  var e=sunAzAlt(t2,lat,lon),qe=polar(e.az,e.alt);pts.push(qe.x.toFixed(1)+','+qe.y.toFixed(1));
  return pts.join(' ');
}
function compassSvg(day,sel,lat,lon){
  var g=[];
  g.push('<circle class="sw-horizon" cx="'+CX+'" cy="'+CY+'" r="'+R+'"/>');
  g.push('<circle class="sw-ring" cx="'+CX+'" cy="'+CY+'" r="'+(R*(1-30/90)).toFixed(1)+'"/>');
  g.push('<circle class="sw-ring" cx="'+CX+'" cy="'+CY+'" r="'+(R*(1-60/90)).toFixed(1)+'"/>');
  g.push('<line class="sw-axis" x1="'+CX+'" y1="'+(CY-R)+'" x2="'+CX+'" y2="'+(CY+R)+'"/>');
  g.push('<line class="sw-axis" x1="'+(CX-R)+'" y1="'+CY+'" x2="'+(CX+R)+'" y2="'+CY+'"/>');
  g.push('<text class="sw-ringtxt" x="'+(CX+3)+'" y="'+(CY-R*(1-30/90)+11).toFixed(1)+'">고도 30°</text>');
  g.push('<text class="sw-ringtxt" x="'+(CX+3)+'" y="'+(CY-R*(1-60/90)+11).toFixed(1)+'">60°</text>');
  var lab=R+19;
  g.push('<text class="sw-cardinal n" x="'+CX+'" y="'+(CY-lab)+'">북</text>');
  g.push('<text class="sw-cardinal" x="'+(CX+lab)+'" y="'+CY+'">동</text>');
  g.push('<text class="sw-cardinal" x="'+CX+'" y="'+(CY+lab)+'">남</text>');
  g.push('<text class="sw-cardinal" x="'+(CX-lab)+'" y="'+CY+'">서</text>');
  if(day.sunrise!=null&&day.sunset!=null){
    g.push('<polyline class="sw-path" points="'+pathPoints(day.sunrise,day.sunset,5*MIN,lat,lon)+'"/>');
  }
  if(day.goldAM)g.push('<polyline class="sw-gold" points="'+pathPoints(day.goldAM[0],day.goldAM[1],2*MIN,lat,lon)+'"/>');
  if(day.goldPM)g.push('<polyline class="sw-gold" points="'+pathPoints(day.goldPM[0],day.goldPM[1],2*MIN,lat,lon)+'"/>');
  [day.sunrise,day.sunset].forEach(function(t){
    if(t==null)return;var s=sunAzAlt(t,lat,lon),q=polar(s.az,0);
    g.push('<circle class="sw-event" cx="'+q.x.toFixed(1)+'" cy="'+q.y.toFixed(1)+'" r="4.5"/>');
  });
  var q=polar(sel.az,sel.alt), below=sel.alt<-6;
  g.push('<line class="sw-ray" x1="'+CX+'" y1="'+CY+'" x2="'+q.x.toFixed(1)+'" y2="'+q.y.toFixed(1)+'"/>');
  g.push('<circle class="sw-sun'+(below?' below':'')+'" cx="'+q.x.toFixed(1)+'" cy="'+q.y.toFixed(1)+'" r="'+(below?7:9)+'"/>');
  g.push('<circle cx="'+CX+'" cy="'+CY+'" r="2.5" fill="currentColor" style="color:var(--muted)"/>');
  var desc='태양 위치 다이어그램. 선택한 시각의 해는 '+fmtAz(sel.az)+', 고도 '+fmtDeg(sel.alt,1)+'도입니다.';
  return '<svg viewBox="0 0 300 300" role="img" aria-label="'+esc(desc)+'" xmlns="http://www.w3.org/2000/svg">'+g.join('')+'</svg>';
}

/* ------------------------------------------------------------------ 패널 */
var selection=null;                      /* 사용자가 고른 날짜·시각(상세 화면을 다시 그려도 유지) */
function ensureSelection(){
  if(!selection){var n=kstNowParts();selection={date:n.date,min:n.min};}
  return selection;
}
function fmtMin(min){return pad(Math.floor(min/60))+':'+pad(min%60);}

function linksHtml(p){
  var addr=searchAddress(p);
  var w=weatherSearchUrl(p,selection?selection.date:kstNowParts().date);
  return ''+
  '<div class="fa-sw-links">'+
   '<a class="fa-sw-btn primary" id="faSwNaver" data-sw-naver="1" href="'+esc(w.url)+'" target="_blank" rel="noopener noreferrer">선택 날짜·장소 날씨 보기</a>'+
   '<button type="button" class="fa-sw-btn" data-sw-copy-open="1">주소 복사 후 기상청 날씨누리 열기</button>'+
   '<a class="fa-sw-btn" href="'+LINKS.kma+'" target="_blank" rel="noopener noreferrer">기상청 날씨누리</a>'+
  '</div>'+
  '<p class="fa-sw-query" id="faSwQuery">검색어: '+esc(w.query)+'</p>'+
  '<p class="fa-sw-farnote" id="faSwFarNote" role="note" hidden>'+esc(FAR_DATE_NOTE)+'</p>'+
  '<p class="fa-sw-addr">'+(addr?'기상청 날씨누리용 복사 주소: '+esc(addr):'복사할 주소 정보가 없습니다. 날씨누리에서 읍면동을 직접 검색하세요.')+'</p>';
}
/* 날짜 입력칸(#faSwDate) 값 → 검색 버튼 주소·검색어·먼 날짜 안내를 갱신 */
function refreshWeather(sec,p){
  var a=sec.querySelector('#faSwNaver'), q=sec.querySelector('#faSwQuery'), note=sec.querySelector('#faSwFarNote');
  var input=sec.querySelector('#faSwDate');
  var d=(input&&parseDate(input.value))?input.value:(selection&&parseDate(selection.date)?selection.date:kstNowParts().date);
  var w=weatherSearchUrl(p,d);
  if(a)a.setAttribute('href',w.url);
  if(q)q.textContent='검색어: '+w.query;
  if(note)note.hidden=!(input&&isOutsideForecast(d));
}

function buildPanel(p){
  var sec=document.createElement('section');
  sec.className='panel';sec.id='sunWeatherPanel';
  sec.setAttribute('aria-label','빛과 날씨');
  var head='<div class="panel-kicker">LIGHT &amp; WEATHER</div><h2>빛(태양 위치)·날씨</h2>';
  var coord=lookupCoordinate(p);
  if(!coord){
    sec.innerHTML=head+
      '<p class="fa-sw-notice">좌표 미등록 — 주소 확인 후 공식 링크를 이용하세요.</p>'+linksHtml(p)+
      '<p class="fa-sw-foot">좌표가 없어 태양 위치는 계산하지 않았습니다. 날씨 검색은 주소 또는 장소명 기준으로 열립니다.</p>';
    wire(sec,p,null);
    refreshWeather(sec,p);
    return sec;
  }
  var s=ensureSelection();
  sec.innerHTML=head+
    '<p class="fa-sw-sub">장소 좌표 기준으로 해의 위치를 계산합니다(인터넷 없이 동작). 날짜와 시각을 바꿔 촬영 시간대의 빛 방향을 미리 확인하세요.</p>'+
    '<div class="fa-sw-controls">'+
      '<label class="fa-sw-field">날짜<input type="date" id="faSwDate" min="1950-01-01" max="2100-12-31" value="'+esc(s.date)+'"></label>'+
      '<label class="fa-sw-field">시각 (한국 표준시)<input type="time" id="faSwTime" step="60" value="'+fmtMin(s.min)+'"></label>'+
      '<button type="button" class="fa-sw-btn" data-sw-now="1">지금</button>'+
      '<div class="fa-sw-slider"><label class="fa-sw-field">시각 슬라이더 (30분 단위)<input type="range" id="faSwSlider" min="0" max="47" step="1" value="'+Math.round(s.min/30)%48+'" aria-label="시각 슬라이더, 30분 단위"></label>'+
      '<div class="fa-sw-ticks" aria-hidden="true"><span>00시</span><span>06시</span><span>12시</span><span>18시</span><span>24시</span></div></div>'+
    '</div>'+
    '<div id="faSwOut" aria-live="polite"></div>'+
    linksHtml(p)+
    '<p class="fa-sw-foot">좌표: '+esc(coord.label)+(coord.approx?' (대표 위치이므로 실제 촬영 지점과 차이가 클 수 있음)':'')+
    ' · 주소 기준점은 실제 출입구·촬영 지점의 현장 실측이 아닙니다. 고도는 대기굴절을 적용하지 않은 기하학적 값이며, 일출·일몰은 표준 기준(고도 −0.8333°)입니다. '+
    '계산 기준: 한국천문연구원 계산기 참고 천문 표준식(오차 1분 미만). 건물·산·나무에 가려지는 실제 일조 시간은 현장 확인이 필요합니다.</p>';
  wire(sec,p,coord);
  update(sec,coord);
  refreshWeather(sec,p);
  return sec;
}

function update(sec,coord){
  var out=sec.querySelector('#faSwOut');
  if(!out)return;
  var s=ensureSelection(), dp=parseDate(s.date);
  if(!dp){out.innerHTML='<p class="fa-sw-notice">날짜를 올바르게 입력하세요.</p>';return;}
  var lat=coord.lat, lon=coord.lng;
  var day=solarDay(dp.y,dp.m,dp.d,lat,lon);
  var selMs=day.dayStart+s.min*MIN;
  var sel=sunAzAlt(selMs,lat,lon);
  var gold=function(a){return a?fmtKst(a[0])+' ~ '+fmtKst(a[1]):'--';};
  out.innerHTML=
    '<div class="fa-sw-grid">'+
      '<div class="fa-sw-compass">'+compassSvg(day,sel,lat,lon)+
        '<div class="fa-sw-legend"><span><b class="dot"></b>선택 시각의 해</span><span><i style="border-color:var(--muted)"></i>일출~일몰 궤적</span><span><i style="border-color:#e0a100"></i>골든아워</span></div>'+
      '</div>'+
      '<div class="fa-sw-cards">'+
        '<div class="fa-sw-card now wide"><span>선택한 시각 '+esc(s.date)+' '+fmtMin(s.min)+'</span><b>방위 '+esc(fmtAz(sel.az))+' · 고도 '+fmtDeg(sel.alt,1)+'°</b><em>'+esc(phaseText(sel.alt))+'</em></div>'+
        '<div class="fa-sw-card"><span>일출</span><b>'+fmtKst(day.sunrise)+'</b><em>'+(day.sunriseAz==null?'':esc(fmtAz(day.sunriseAz)))+'</em></div>'+
        '<div class="fa-sw-card"><span>남중(한낮)</span><b>'+fmtKst(day.transit)+'</b><em>고도 '+fmtDeg(day.transitAlt,1)+'°</em></div>'+
        '<div class="fa-sw-card"><span>일몰</span><b>'+fmtKst(day.sunset)+'</b><em>'+(day.sunsetAz==null?'':esc(fmtAz(day.sunsetAz)))+'</em></div>'+
        '<div class="fa-sw-card"><span>낮의 길이</span><b>'+esc(fmtLen(day.dayLenMin))+'</b><em>일출~일몰</em></div>'+
        '<div class="fa-sw-card"><span>오전 골든아워</span><b>'+gold(day.goldAM)+'</b><em>고도 −4°~6°</em></div>'+
        '<div class="fa-sw-card"><span>오후 골든아워</span><b>'+gold(day.goldPM)+'</b><em>고도 6°~−4°</em></div>'+
      '</div>'+
    '</div>';
}

/* ------------------------------------------------------------------ 클립보드·토스트 */
function say(msg){
  try{if(typeof toast==='function'){toast(msg);return;}}catch(_e){}
  var el=document.getElementById('toast');
  if(el){el.textContent=msg;el.classList.add('show');setTimeout(function(){el.classList.remove('show');},2800);}
}
function legacyCopy(text){
  try{
    var ta=document.createElement('textarea');
    ta.value=text;ta.setAttribute('readonly','');
    ta.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px';
    document.body.appendChild(ta);ta.focus();ta.select();ta.setSelectionRange(0,text.length);
    var ok=document.execCommand&&document.execCommand('copy');
    document.body.removeChild(ta);
    return !!ok;
  }catch(_e){return false;}
}
function copyText(text){
  if(!text)return Promise.resolve(false);
  if(navigator.clipboard&&typeof navigator.clipboard.writeText==='function'){
    return navigator.clipboard.writeText(text).then(function(){return true;},function(){return legacyCopy(text);});
  }
  return Promise.resolve(legacyCopy(text));
}
function copyAndOpenWeather(p){
  var addr=searchAddress(p);
  var done=copyText(addr);                                     /* 사용자 조작 안에서 즉시 시작 */
  try{window.open(LINKS.kma,'_blank','noopener,noreferrer');}catch(_e){}
  done.then(function(ok){
    if(!addr)say('복사할 주소가 없어 날씨누리만 열었습니다. 읍면동을 직접 검색하세요.');
    else if(ok)say('주소를 복사했습니다. 날씨누리 검색창에 붙여넣거나 읍면동명을 입력하세요.');
    else say('주소를 자동 복사하지 못했습니다. 화면의 검색 주소를 직접 복사해 사용하세요.');
  });
}

/* ------------------------------------------------------------------ 이벤트 */
function wire(sec,p,coord){
  sec.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest('[data-sw-copy-open],[data-sw-now],[data-sw-naver]'):null;
    if(!t)return;
    if(t.hasAttribute('data-sw-naver')){refreshWeather(sec,p);return;}      /* 링크 이동 직전에 최신 날짜로 주소 갱신 */
    if(t.hasAttribute('data-sw-copy-open')){copyAndOpenWeather(p);return;}
    if(t.hasAttribute('data-sw-now')&&coord){
      var n=kstNowParts();selection={date:n.date,min:n.min};
      sec.querySelector('#faSwDate').value=n.date;
      sec.querySelector('#faSwTime').value=fmtMin(n.min);
      sec.querySelector('#faSwSlider').value=String(Math.round(n.min/30)%48);
      update(sec,coord);refreshWeather(sec,p);
    }
  });
  if(!coord)return;
  var date=sec.querySelector('#faSwDate'), time=sec.querySelector('#faSwTime'), slider=sec.querySelector('#faSwSlider');
  function onDate(){
    if(parseDate(date.value)){ensureSelection().date=date.value;update(sec,coord);}
    refreshWeather(sec,p);
  }
  date.addEventListener('input',onDate);
  date.addEventListener('change',onDate);
  time.addEventListener('input',function(){
    var m=parseTime(time.value);
    if(m==null)return;
    ensureSelection().min=m;slider.value=String(Math.round(m/30)%48);update(sec,coord);
  });
  slider.addEventListener('input',function(){
    var m=(+slider.value)*30;
    ensureSelection().min=m;time.value=fmtMin(m);update(sec,coord);
  });
}

/* ------------------------------------------------------------------ renderDetail 연동 */
function currentPlace(arg){
  if(arg&&typeof arg==='object')return arg;
  try{
    if(typeof placeById==='function'){
      var id=(typeof arg==='string'&&arg)?arg:(typeof currentId!=='undefined'?currentId:null);
      if(id)return placeById(id);
    }
  }catch(_e){}
  return null;
}
function mount(arg){
  var p=currentPlace(arg);
  if(!p)return;
  var old=document.getElementById('sunWeatherPanel');
  if(old&&old.parentNode)old.parentNode.removeChild(old);
  var anchor=document.getElementById('shootPlanPanel');
  var host=anchor?null:document.querySelector('.detail-main');
  if(!anchor&&!host)return;
  injectCss();
  var sec=buildPanel(p);
  if(anchor)anchor.insertAdjacentElement('afterend',sec);
  else host.appendChild(sec);
}
function install(){
  if(typeof window.renderDetail!=='function'||window.renderDetail.__faSunWeather)return;
  var prev=window.renderDetail;
  var wrapped=function(p){
    var r=prev.apply(this,arguments);
    try{mount(p);}catch(e){try{console.error('[FRAME ATLAS sun-weather]',e);}catch(_e){}}
    return r;
  };
  wrapped.__faSunWeather=true;
  window.renderDetail=wrapped;
}
install();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);
window.addEventListener('load',install);

window.__faSunWeather={version:VERSION,solarDay:solarDay,sunAzAlt:sunAzAlt,lookupCoordinate:lookupCoordinate,dirName:dirName,fmtKst:fmtKst,mount:mount,regionQuery:regionQuery,weatherSearchUrl:weatherSearchUrl,isOutsideForecast:isOutsideForecast};
})();

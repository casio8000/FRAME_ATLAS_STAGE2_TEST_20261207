/* FRAME ATLAS v15.29 — 통합 프로 스카우팅 확장 모듈
 * 1. 홈 화면 '상황별 빠른 추천' (내 주변 가까운 곳 / 비 올 때 실내 대안 / 오후 노을·역광 / 건축·직광)
 * 2. 장소 상세 '현장 답사 빠른 기록' (모바일 카메라 사진 압축 저장 + 한 줄 메모 + 내 촬영 이력)
 * 3. '최근 화보 촬영 사례' 중복 확인 배지 & '빈칸(연락처·대관료·실무조건) 빠른 채움' 연동
 * - 외부 라이브러리 없이 순수 JS로 동작하며, 기존 index.html을 크게 수정하지 않고 1줄로 연결된다.
 */
(function(){
'use strict';
if(window.__faScoutProLoaded)return;
window.__faScoutProLoaded=true;

var VERSION='v15.29-r1';
var FIELD_KEY='fa_field_scout_records_v1';
var EXTRA_KEY='fa_place_extra_specs_v1';

function esc(s){
  return String(s==null?'':s).replace(/[&<>"']/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}

function say(msg){
  try{if(typeof toast==='function'){toast(msg);return;}}catch(_e){}
  var el=document.getElementById('toast');
  if(el){el.textContent=msg;el.classList.add('show');setTimeout(function(){el.classList.remove('show');},2600);}
}

function allPlaces(){
  try{if(typeof PLACES!=='undefined'&&Array.isArray(PLACES))return PLACES;}catch(_e){}
  return Array.isArray(window.PLACES)?window.PLACES:[];
}

function findPlace(id){
  if(!id)return null;
  try{if(typeof placeById==='function'){var p=placeById(id);if(p)return p;}}catch(_e){}
  var list=allPlaces();
  for(var i=0;i<list.length;i++){if(list[i]&&String(list[i].id)===String(id))return list[i];}
  return null;
}

function getCoord(p){
  try{
    if(window.__faSunWeather&&typeof window.__faSunWeather.lookupCoordinate==='function'){
      var c=window.__faSunWeather.lookupCoordinate(p);
      if(c)return c;
    }
    if(typeof mapCoordinateInfo==='function'){
      var m=mapCoordinateInfo(p);
      if(m&&isFinite(m.lat)&&isFinite(m.lng))return {lat:+m.lat,lng:+m.lng};
    }
  }catch(_e){}
  var tbl=window.FRAME_ATLAS_FINAL_MAP_COORDINATES;
  if(tbl&&p&&p.id&&tbl[p.id]&&isFinite(tbl[p.id].lat)&&isFinite(tbl[p.id].lng)){
    return {lat:+tbl[p.id].lat,lng:+tbl[p.id].lng};
  }
  if(p&&isFinite(p.lat)&&isFinite(p.lng))return {lat:+p.lat,lng:+p.lng};
  return null;
}

function haversineKm(lat1,lon1,lat2,lon2){
  var R=6371, rad=Math.PI/180;
  var dLat=(lat2-lat1)*rad, dLon=(lon2-lon1)*rad;
  var a=Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(lat1*rad)*Math.cos(lat2*rad)*Math.sin(dLon/2)*Math.sin(dLon/2);
  return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
}

function getCover(p){
  try{if(typeof coverFor==='function'){var u=coverFor(p);if(u)return u;}}catch(_e){}
  return (p&&(p.selectedCoverImage||p.coverImage||p.image))||'';
}

function getShootCasesFor(p){
  try{
    var rel=window.FRAME_ATLAS_RELATIONS;
    var cases=window.FRAME_ATLAS_ACTUAL_SHOOT_CASES||[];
    if(!rel||!cases.length||!p||!p.id)return [];
    var ids={};
    (rel.forPlace(p.id)||[]).forEach(function(r){
      if(r&&r.subjectType==='shootCase'&&r.role==='FILMED_AT')ids[r.subjectId]=true;
    });
    return cases.filter(function(c){return c&&ids[c.id];});
  }catch(_e){return [];}
}

/* ------------------------------------------------------------------ 저장소 (현장 답사 + 내 촬영 이력 + 빈칸 보완) */
function loadMap(key){
  try{var raw=localStorage.getItem(key);return raw?JSON.parse(raw):{};}catch(_e){return {};}
}
function saveMap(key,obj){
  try{localStorage.setItem(key,JSON.stringify(obj));return true;}catch(_e){return false;}
}
function getFieldData(placeId){
  var all=loadMap(FIELD_KEY);
  var rec=all[String(placeId)];
  return rec&&typeof rec==='object'?rec:{photos:[],notes:[],history:[]};
}
function setFieldData(placeId,rec){
  var all=loadMap(FIELD_KEY);
  all[String(placeId)]=rec;
  return saveMap(FIELD_KEY,all);
}
function getExtraSpec(placeId){
  var all=loadMap(EXTRA_KEY);
  return all[String(placeId)]||{};
}
function setExtraSpec(placeId,spec){
  var all=loadMap(EXTRA_KEY);
  all[String(placeId)]=spec;
  return saveMap(EXTRA_KEY,all);
}

function compressPhoto(file){
  return new Promise(function(resolve,reject){
    if(!file){reject(new Error('파일 없음'));return;}
    var reader=new FileReader();
    reader.onerror=function(){reject(new Error('읽기 실패'));};
    reader.onload=function(){
      var img=new Image();
      img.onerror=function(){reject(new Error('이미지 변환 실패'));};
      img.onload=function(){
        var maxSide=1100;
        var w=img.width, h=img.height;
        if(w>maxSide||h>maxSide){
          if(w>=h){h=Math.round(h*(maxSide/w));w=maxSide;}
          else{w=Math.round(w*(maxSide/h));h=maxSide;}
        }
        var cv=document.createElement('canvas');
        cv.width=w;cv.height=h;
        cv.getContext('2d').drawImage(img,0,0,w,h);
        resolve(cv.toDataURL('image/jpeg',0.76));
      };
      img.src=reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/* ------------------------------------------------------------------ CSS */
function injectCss(){
  if(document.getElementById('faScoutProCss'))return;
  var st=document.createElement('style');
  st.id='faScoutProCss';
  st.textContent=[
    '#faSmartScoutBar{margin:12px 0 18px;padding:14px 16px;border-radius:16px;border:1px solid var(--line);background:var(--panel);box-shadow:var(--shadow)}',
    '.fa-ss-head{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}',
    '.fa-ss-title{font-size:14px;font-weight:800;color:var(--ink)}',
    '.fa-ss-sub{font-size:12px;color:var(--muted)}',
    '.fa-ss-btns{display:flex;flex-wrap:wrap;gap:8px}',
    '.fa-ss-btn{min-height:38px;padding:7px 13px;border-radius:999px;border:1px solid var(--line);background:var(--soft,transparent);color:var(--ink);font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}',
    '.fa-ss-btn.active{background:var(--accent);border-color:var(--accent);color:#fff}',
    '.fa-ss-results{margin-top:12px;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}',
    '.fa-ss-card{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--soft,transparent);display:flex;flex-direction:column}',
    '.fa-ss-thumb{height:120px;background:#EAE3DA;position:relative}',
    '.fa-ss-thumb img{width:100%;height:100%;object-fit:cover;display:block}',
    '.fa-ss-badge{position:absolute;top:8px;left:8px;background:rgba(20,17,19,0.84);color:#F5EFEA;font-size:10.5px;font-weight:700;padding:3px 8px;border-radius:999px}',
    '.fa-ss-dup{position:absolute;bottom:8px;left:8px;background:rgba(112,44,61,0.92);color:#fff;font-size:10.5px;font-weight:700;padding:3px 8px;border-radius:6px}',
    '.fa-ss-cbody{padding:10px 12px;display:grid;gap:6px}',
    '.fa-ss-cname{font-size:13.5px;font-weight:800;color:var(--ink);line-height:1.3}',
    '.fa-ss-cmeta{font-size:11.5px;color:var(--muted)}',
    '.fa-ss-cact{display:flex;gap:6px;margin-top:4px}',
    '#faFieldCapturePanel{min-width:0;max-width:100%}',
    '.fa-fc-dup-banner{margin:8px 0 12px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);border-left:4px solid var(--accent);background:var(--soft,transparent);font-size:12.5px;line-height:1.55;color:var(--ink)}',
    '.fa-fc-grid{display:grid;gap:12px;margin-top:10px}',
    '.fa-fc-box{border:1px solid var(--line);border-radius:12px;padding:12px;background:var(--soft,transparent);display:grid;gap:8px}',
    '.fa-fc-box h3{margin:0;font-size:13.5px;color:var(--ink)}',
    '.fa-fc-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.fa-fc-in,.fa-fc-sel{flex:1 1 160px;min-width:0;min-height:38px;padding:6px 10px;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:var(--ink);font:inherit;font-size:13px}',
    '.fa-fc-photos{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px}',
    '.fa-fc-pcard{border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--panel);position:relative}',
    '.fa-fc-pcard img{width:100%;height:96px;object-fit:cover;display:block}',
    '.fa-fc-pmeta{padding:5px 7px;font-size:11px;color:var(--muted);line-height:1.35}',
    '.fa-fc-del{position:absolute;top:4px;right:4px;background:rgba(20,17,19,0.8);color:#fff;border:none;border-radius:6px;font-size:10px;padding:3px 6px;cursor:pointer}',
    '.fa-fc-list{display:grid;gap:6px}',
    '.fa-fc-item{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;padding:8px 10px;border-radius:9px;border:1px solid var(--line);background:var(--panel);font-size:12.5px;line-height:1.45;color:var(--ink)}',
    '.fa-fc-tag{display:inline-block;padding:2px 7px;border-radius:6px;background:var(--accent);color:#fff;font-size:10.5px;font-weight:700;margin-right:6px}',
    'body.dark #faSmartScoutBar{background:#211A1C;border-color:#3E3035}',
    'body.dark .fa-ss-card,body.dark .fa-fc-box,body.dark .fa-fc-dup-banner{background:#2C2225;border-color:#4D3B42}',
    'body.dark .fa-fc-item,body.dark .fa-fc-pcard,body.dark .fa-fc-in,body.dark .fa-fc-sel{background:#141113;border-color:#3E3035;color:#F5EFEA}'
  ].join('\n');
  document.head.appendChild(st);
}

/* ------------------------------------------------------------------ 1. 홈 상황별 빠른 추천 */
function classifyPlace(p){
  var txt=[p.spaceType,p.category,p.summary,(p.moodTags||[]).join(' '),(p.bestConcepts||[]).join(' ')].join(' ').toLowerCase();
  var isIndoor=/스튜디오|실내|카페|갤러리|미술관|전시장|호텔|로비|공장|창고|아파트|주택|쇼룸|서점|도서관|박물관|아카이브/.test(txt);
  var isOutdoor=/야외|공원|산|바다|해변|옥상|루프탑|한옥|골목|다리|성곽|숲|호수|들판|마당|광장/.test(txt);
  var isBright=/통창|채광|자연광|건축|콘크리트|미니멀|모던|유리|대리석/.test(txt);
  return {indoor:isIndoor,outdoor:isOutdoor,bright:isBright};
}

function renderScoutResults(box,mode,places){
  var out=box.querySelector('#faSsResults');
  if(!out)return;
  if(!places.length){out.innerHTML='<div style="font-size:12.5px;color:var(--muted);padding:6px 0">조건에 맞는 장소를 찾지 못했습니다.</div>';return;}
  out.innerHTML=places.slice(0,8).map(function(entry){
    var p=entry.place||entry, dist=entry.dist;
    var cover=getCover(p);
    var cases=getShootCasesFor(p);
    return '<article class="fa-ss-card">'+
      '<div class="fa-ss-thumb">'+
        (cover?'<img src="'+esc(cover)+'" alt="'+esc(p.name)+'" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">':'')+
        (dist!=null?'<span class="fa-ss-badge">약 '+dist.toFixed(1)+' km</span>':'<span class="fa-ss-badge">'+esc(p.region||'')+'</span>')+
        (cases.length?'<span class="fa-ss-dup">화보 사례 '+cases.length+'건</span>':'')+
      '</div>'+
      '<div class="fa-ss-cbody">'+
        '<div class="fa-ss-cname">'+esc(p.name)+'</div>'+
        '<div class="fa-ss-cmeta">'+esc(p.regionDetail||p.region||p.address||'')+'</div>'+
        '<div class="fa-ss-cact">'+
          '<button type="button" class="btn btn-outline btn-sm" data-ss-open="'+esc(p.id)+'">상세 보기</button>'+
          '<button type="button" class="btn btn-primary btn-sm" data-ss-prop="'+esc(p.id)+'">제안서 담기</button>'+
        '</div>'+
      '</div>'+
    '</article>';
  }).join('');
}

function attachHomeScoutBar(){
  var searchPanel=document.querySelector('.search-panel');
  if(!searchPanel||document.getElementById('faSmartScoutBar'))return;
  injectCss();
  var bar=document.createElement('section');
  bar.id='faSmartScoutBar';
  bar.setAttribute('aria-label','상황별 빠른 장소 추천');
  bar.innerHTML=
    '<div class="fa-ss-head"><div><div class="fa-ss-title">상황별 빠른 장소 추천</div><div class="fa-ss-sub">오늘 날씨나 현장 상황에 맞춰 바로 쓸 후보를 추려봅니다.</div></div></div>'+
    '<div class="fa-ss-btns">'+
      '<button type="button" class="fa-ss-btn" data-ss-mode="near">📍 내 주변 가까운 곳</button>'+
      '<button type="button" class="fa-ss-btn" data-ss-mode="rain">☔ 비 올 때 실내 대안</button>'+
      '<button type="button" class="fa-ss-btn" data-ss-mode="sunset">🌅 오후 노을·야외 무드</button>'+
      '<button type="button" class="fa-ss-btn" data-ss-mode="bright">☀️ 채광·건축 스튜디오</button>'+
      '<button type="button" class="fa-ss-btn" data-ss-mode="clear" style="display:none" id="faSsClearBtn">닫기</button>'+
    '</div>'+
    '<div class="fa-ss-results" id="faSsResults" style="display:none"></div>';

  searchPanel.insertAdjacentElement('afterend',bar);

  bar.addEventListener('click',function(e){
    var openBtn=e.target&&e.target.closest?e.target.closest('[data-ss-open]'):null;
    if(openBtn){
      var id=openBtn.getAttribute('data-ss-open');
      if(typeof openDetail==='function')openDetail(id,openBtn);
      return;
    }
    var propBtn=e.target&&e.target.closest?e.target.closest('[data-ss-prop]'):null;
    if(propBtn){
      var p=findPlace(propBtn.getAttribute('data-ss-prop'));
      if(window.__faClientProposal&&typeof window.__faClientProposal.openProposal==='function'){
        window.__faClientProposal.openProposal(p?[p]:[],{});
      }else{
        say('제안서 모듈이 아직 연결되지 않았습니다.');
      }
      return;
    }
    var mBtn=e.target&&e.target.closest?e.target.closest('[data-ss-mode]'):null;
    if(!mBtn)return;
    var mode=mBtn.getAttribute('data-ss-mode');
    var resEl=bar.querySelector('#faSsResults'), clr=bar.querySelector('#faSsClearBtn');
    bar.querySelectorAll('[data-ss-mode]').forEach(function(b){b.classList.remove('active');});
    if(mode==='clear'){
      resEl.style.display='none';resEl.innerHTML='';clr.style.display='none';
      return;
    }
    mBtn.classList.add('active');
    resEl.style.display='grid';clr.style.display='inline-flex';
    var list=allPlaces();
    if(mode==='near'){
      if(!navigator.geolocation){say('이 기기에서는 위치 확인을 지원하지 않습니다.');return;}
      resEl.innerHTML='<div style="font-size:12.5px;color:var(--muted)">현재 위치를 확인하는 중입니다...</div>';
      navigator.geolocation.getCurrentPosition(function(pos){
        var lat=pos.coords.latitude, lng=pos.coords.longitude;
        var ranked=[];
        list.forEach(function(p){
          var c=getCoord(p);
          if(c)ranked.push({place:p,dist:haversineKm(lat,lng,c.lat,c.lng)});
        });
        ranked.sort(function(a,b){return a.dist-b.dist;});
        renderScoutResults(bar,'near',ranked);
      },function(){
        resEl.innerHTML='<div style="font-size:12.5px;color:var(--muted)">위치 권한이 허용되지 않아 내 주변 정렬을 열지 못했습니다.</div>';
      },{timeout:7000});
      return;
    }
    var filtered=list.filter(function(p){
      var cl=classifyPlace(p);
      if(mode==='rain')return cl.indoor;
      if(mode==='sunset')return cl.outdoor;
      if(mode==='bright')return cl.bright;
      return false;
    });
    renderScoutResults(bar,mode,filtered);
  });
}

/* ------------------------------------------------------------------ 2. 장소 상세: 현장 답사 + 내 촬영 이력 + 중복 알림 + 빈칸 보완 */
function attachDetailScoutPanel(p){
  if(!p)return;
  var old=document.getElementById('faFieldCapturePanel');
  if(old)old.remove();
  var anchor=document.getElementById('sunWeatherPanel')||document.getElementById('shootPlanPanel');
  var host=anchor?null:document.querySelector('.detail-main');
  if(!anchor&&!host)return;
  injectCss();

  var cases=getShootCasesFor(p);
  var dupHtml=cases.length?
    '<div class="fa-fc-dup-banner"><b>최근 화보 촬영 사례 '+cases.length+'건 확인됨</b> — '+
    esc(cases.slice(0,3).map(function(c){return [c.media||c.magazine,c.title||c.subject,c.year].filter(Boolean).join(' · ');}).join(' / '))+
    ' (중복 콘셉트 여부 확인 권장)</div>':'';

  var sec=document.createElement('section');
  sec.className='panel';
  sec.id='faFieldCapturePanel';
  sec.innerHTML=
    '<div class="panel-kicker">FIELD SCOUT &amp; HISTORY</div>'+
    '<h2>현장 답사 빠른 기록 · 내 촬영 이력</h2>'+
    dupHtml+
    '<div class="fa-fc-grid">'+
      '<div class="fa-fc-box">'+
        '<h3>① 현장 테스트 컷 &amp; 한 줄 메모</h3>'+
        '<div class="fa-fc-row">'+
          '<select class="fa-fc-sel" id="faFcTag" aria-label="메모 구분"><option value="빛/시간">빛/시간</option><option value="주차/진입">주차/진입</option><option value="전력/설비">전력/설비</option><option value="소음/대관">소음/대관</option><option value="기타">기타</option></select>'+
          '<input class="fa-fc-in" id="faFcMemo" placeholder="예: 오후 3시 서쪽 역광 강함, 탑차 2대 정문 앞 가능">'+
          '<button type="button" class="btn btn-primary btn-sm" id="faFcAddMemo">메모 저장</button>'+
        '</div>'+
        '<div class="fa-fc-row">'+
          '<label class="btn btn-outline btn-sm" style="cursor:pointer">📷 현장 사진 바로 올리기<input type="file" id="faFcPhotoIn" accept="image/*" capture="environment" style="display:none"></label>'+
          '<span style="font-size:11.5px;color:var(--muted)">아이폰에서 찍어 바로 이 장소에 저장됩니다.</span>'+
        '</div>'+
        '<div class="fa-fc-photos" id="faFcPhotos"></div>'+
        '<div class="fa-fc-list" id="faFcNotes"></div>'+
      '</div>'+
      '<div class="fa-fc-box">'+
        '<h3>② 내 촬영 이력 쌓기 (중복 방지)</h3>'+
        '<div class="fa-fc-row">'+
          '<input class="fa-fc-in" type="date" id="faFcHistDate" aria-label="촬영 날짜">'+
          '<input class="fa-fc-in" id="faFcHistMedia" placeholder="매체/브랜드명 (예: VOGUE 2월호)">'+
          '<button type="button" class="btn btn-outline btn-sm" id="faFcAddHist">이력 추가</button>'+
        '</div>'+
        '<div class="fa-fc-list" id="faFcHistList"></div>'+
      '</div>'+
      '<div class="fa-fc-box">'+
        '<h3>③ 빈칸 빠른 채움 (섭외 연락처 · 대관료 메모)</h3>'+
        '<div class="fa-fc-row">'+
          '<input class="fa-fc-in" id="faFcPhone" placeholder="담당자 연락처 (예: 010-0000-0000)">'+
          '<input class="fa-fc-in" id="faFcFee" placeholder="대관료/조건 (예: 시간당 20만 / 협의)">'+
          '<button type="button" class="btn btn-outline btn-sm" id="faFcSaveExtra">저장</button>'+
        '</div>'+
      '</div>'+
    '</div>';

  if(anchor)anchor.insertAdjacentElement('afterend',sec);
  else host.appendChild(sec);

  var pid=String(p.id);
  function drawField(){
    var d=getFieldData(pid);
    var pEl=sec.querySelector('#faFcPhotos'), nEl=sec.querySelector('#faFcNotes'), hEl=sec.querySelector('#faFcHistList');
    pEl.innerHTML=(d.photos||[]).map(function(ph,i){
      return '<div class="fa-fc-pcard"><img src="'+esc(ph.src)+'" alt="현장 답사 사진"><button type="button" class="fa-fc-del" data-del-photo="'+i+'">삭제</button><div class="fa-fc-pmeta">'+esc(ph.date||'')+'</div></div>';
    }).join('');
    nEl.innerHTML=(d.notes||[]).map(function(nt,i){
      return '<div class="fa-fc-item"><div><span class="fa-fc-tag">'+esc(nt.tag)+'</span>'+esc(nt.text)+' <small style="color:var(--muted)">('+esc(nt.date||'')+')</small></div><button type="button" class="btn btn-outline btn-sm" data-del-note="'+i+'">삭제</button></div>';
    }).join('');
    hEl.innerHTML=(d.history||[]).map(function(ht,i){
      return '<div class="fa-fc-item"><div><b>'+esc(ht.date||'날짜 미정')+'</b> · '+esc(ht.media)+'</div><button type="button" class="btn btn-outline btn-sm" data-del-hist="'+i+'">삭제</button></div>';
    }).join('');
  }
  var ex=getExtraSpec(pid);
  if(ex.phone)sec.querySelector('#faFcPhone').value=ex.phone;
  if(ex.fee)sec.querySelector('#faFcFee').value=ex.fee;
  drawField();

  sec.querySelector('#faFcAddMemo').addEventListener('click',function(){
    var txt=sec.querySelector('#faFcMemo').value.trim();
    if(!txt){say('메모 내용을 먼저 입력해 주세요.');return;}
    var tag=sec.querySelector('#faFcTag').value;
    var d=getFieldData(pid);
    d.notes.unshift({tag:tag,text:txt,date:new Date(Date.now()+9*3600000).toISOString().slice(0,10)});
    setFieldData(pid,d);
    sec.querySelector('#faFcMemo').value='';
    drawField();say('현장 메모를 저장했습니다.');
  });

  sec.querySelector('#faFcPhotoIn').addEventListener('change',function(e){
    var file=e.target.files&&e.target.files[0];
    if(!file)return;
    compressPhoto(file).then(function(dataUrl){
      var d=getFieldData(pid);
      d.photos.unshift({src:dataUrl,date:new Date(Date.now()+9*3600000).toISOString().slice(0,10)});
      if(d.photos.length>6)d.photos=d.photos.slice(0,6);
      if(!setFieldData(pid,d)){say('저장 공간이 부족해 사진을 저장하지 못했습니다.');return;}
      drawField();say('현장 답사 사진을 저장했습니다.');
    },function(){say('사진을 불러오지 못했습니다.');});
    e.target.value='';
  });

  sec.querySelector('#faFcAddHist').addEventListener('click',function(){
    var dt=sec.querySelector('#faFcHistDate').value;
    var md=sec.querySelector('#faFcHistMedia').value.trim();
    if(!md){say('매체 또는 브랜드명을 입력해 주세요.');return;}
    var d=getFieldData(pid);
    d.history.unshift({date:dt,media:md});
    setFieldData(pid,d);
    sec.querySelector('#faFcHistMedia').value='';
    drawField();say('촬영 이력을 추가했습니다.');
  });

  sec.querySelector('#faFcSaveExtra').addEventListener('click',function(){
    var ph=sec.querySelector('#faFcPhone').value.trim();
    var fe=sec.querySelector('#faFcFee').value.trim();
    setExtraSpec(pid,{phone:ph,fee:fe});
    say('연락처·대관료 메모를 저장했습니다.');
  });

  sec.addEventListener('click',function(e){
    var dp=e.target&&e.target.closest?e.target.closest('[data-del-photo]'):null;
    if(dp){var d=getFieldData(pid);d.photos.splice(+dp.getAttribute('data-del-photo'),1);setFieldData(pid,d);drawField();return;}
    var dn=e.target&&e.target.closest?e.target.closest('[data-del-note]'):null;
    if(dn){var d2=getFieldData(pid);d2.notes.splice(+dn.getAttribute('data-del-note'),1);setFieldData(pid,d2);drawField();return;}
    var dh=e.target&&e.target.closest?e.target.closest('[data-del-hist]'):null;
    if(dh){var d3=getFieldData(pid);d3.history.splice(+dh.getAttribute('data-del-hist'),1);setFieldData(pid,d3);drawField();}
  });
}

function install(){
  if(typeof window.renderHome==='function'&&!window.renderHome.__faScoutPro){
    var ph=window.renderHome;
    window.renderHome=function(){var r=ph.apply(this,arguments);try{attachHomeScoutBar();}catch(_e){}return r;};
    window.renderHome.__faScoutPro=true;
  }
  if(typeof window.renderDetail==='function'&&!window.renderDetail.__faScoutPro){
    var pd=window.renderDetail;
    window.renderDetail=function(p){var r=pd.apply(this,arguments);try{attachDetailScoutPanel(p);}catch(_e){}return r;};
    window.renderDetail.__faScoutPro=true;
  }
  try{attachHomeScoutBar();}catch(_e){}
}

install();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);
window.addEventListener('load',install);

window.__faScoutPro={version:VERSION};
})();

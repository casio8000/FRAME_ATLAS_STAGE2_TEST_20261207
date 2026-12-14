/* FRAME ATLAS v15.26 — 안정화 모듈 (r2)
 * 1) 브라우저 저장소 영구 보존 요청 (navigator.storage.persist)
 * 2) 제3자 중계 서비스(r.jina.ai) 호출 차단
 * r1에 있던 백업 알림 배너는 제거했다: safety.js가 이미 frameAtlas3_meta.lastBackup 기준으로
 * 7일 경과·변경 5건 누적 알림을 제공하며, 관리자 게이트 키(fa3AdminLastBackupAt_v1)와는 의미가 다르다.
 * 이 모듈은 어떤 백업 키도 읽거나 쓰지 않고 window.exportBackup도 건드리지 않는다. */
(function(){
'use strict';
var PERSIST_KEY='fa3StoragePersist_v1';
function lsGet(k){try{return localStorage.getItem(k);}catch(_e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,v);}catch(_e){}}

/* ---- 외부 중계 차단 ---- */
var BLOCKED=/^https?:\/\/r\.jina\.ai\//i;
if(typeof window.fetch==='function' && !window.fetch.__faRelayGuard){
  var origFetch=window.fetch;
  var guarded=function(input){
    var url='';
    try{url=typeof input==='string'?input:(input&&input.url)||String(input||'');}catch(_e){}
    if(BLOCKED.test(url)){
      return Promise.reject(new Error('외부 중계 서비스(r.jina.ai) 사용이 중지되었습니다. 페이지 주소를 직접 열어 이미지를 저장한 뒤 업로드해 주세요.'));
    }
    return origFetch.apply(this,arguments);
  };
  guarded.__faRelayGuard=true;
  window.fetch=guarded;
}

/* ---- 저장소 영구 보존 요청 (첫 사용자 조작 후 1회) ---- */
function requestPersist(){
  if(!(navigator.storage&&navigator.storage.persist))return;
  if(lsGet(PERSIST_KEY)==='granted')return;
  var done=function(ok){lsSet(PERSIST_KEY,ok?'granted':'denied:'+new Date().toISOString().slice(0,10));};
  try{
    var p=navigator.storage.persisted?navigator.storage.persisted():Promise.resolve(false);
    p.then(function(already){
      if(already){done(true);return;}
      return navigator.storage.persist().then(done);
    }).catch(function(){});
  }catch(_e){}
}
var started=false,EVS=['pointerdown','keydown','touchstart'];
function start(){
  if(started)return;started=true;
  EVS.forEach(function(ev){window.removeEventListener(ev,start,true);});
  requestPersist();
}
EVS.forEach(function(ev){window.addEventListener(ev,start,{capture:true,passive:true});});
window.__faStability={version:'v15.26-r2',requestPersist:requestPersist};
})();

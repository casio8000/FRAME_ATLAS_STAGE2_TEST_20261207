/* FRAME ATLAS v15.30 — 실전 촬영 사례집 PDF 전용 보기 창 (돌아가기/닫기 지원)
 *
 * - 앱 내부에서 사례집 PDF(./assets/manuals/*.pdf 등)를 열 때 화면 전체가 PDF로 덮여
 *   뒤로가기 없이 앱을 종료해야 하는 문제(특히 iOS 홈 화면 추가 모드)를 해결한다.
 * - 상단 고정 바에 `← 앱으로 돌아가기`, `새 창 열기`, `PDF 저장`, `✕` 버튼을 제공한다.
 * - Esc 키 및 브라우저 뒤로가기(popstate)로도 안전하게 닫힌다.
 */
(function(){
'use strict';
if(window.__faPdfViewerLoaded)return;
window.__faPdfViewerLoaded=true;

var VERSION='v15.30-r1';
var PDF_RE=/\.pdf(?:$|[?#])/i;
var INTERNAL_PDF_RE=/assets\/manuals\/|frame-atlas-photographer-casebook\.pdf/i;

var activeState=null;

function esc(s){
  return String(s==null?'':s).replace(/[&<>"']/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}

function injectCss(){
  if(document.getElementById('faPdfViewerCss'))return;
  var st=document.createElement('style');
  st.id='faPdfViewerCss';
  st.textContent=[
    '#faPdfViewerOverlay{position:fixed;inset:0;z-index:2147483100;display:flex;flex-direction:column;background:#181013;color:#F5EFEA;font-family:"Pretendard","Noto Sans KR","Apple SD Gothic Neo",system-ui,sans-serif}',
    '#faPdfViewerOverlay *{box-sizing:border-box}',
    '.fa-pdf-bar{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;padding-top:calc(10px + env(safe-area-inset-top,0px));background:#24151A;border-bottom:1px solid rgba(212,175,112,0.28)}',
    '.fa-pdf-left{display:flex;align-items:center;gap:10px;min-width:0}',
    '.fa-pdf-back{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:8px 14px;border-radius:10px;border:1px solid #C8A26A;background:#C8A26A;color:#1C1115;font-weight:800;font-size:14px;cursor:pointer;white-space:nowrap}',
    '.fa-pdf-title{font-size:14px;font-weight:700;color:#F5EFEA;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.fa-pdf-actions{display:flex;align-items:center;gap:8px;flex-shrink:0}',
    '.fa-pdf-btn{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:8px 12px;border-radius:10px;border:1px solid rgba(245,239,234,0.28);background:rgba(255,255,255,0.06);color:#F5EFEA;font-size:13px;font-weight:600;text-decoration:none;cursor:pointer;white-space:nowrap}',
    '.fa-pdf-close{min-width:40px;padding:8px 12px;font-size:16px;font-weight:700}',
    '.fa-pdf-tip{flex:0 0 auto;padding:7px 14px;background:#2C1A20;color:#E5D5C5;font-size:12px;border-bottom:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}',
    '.fa-pdf-stage{flex:1 1 auto;min-height:0;position:relative;background:#2A2225}',
    '.fa-pdf-frame{width:100%;height:100%;border:0;display:block;background:#fff}',
    '.fa-pdf-fallback{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;background:#1D1316;color:#F5EFEA}',
    '@media (max-width:640px){.fa-pdf-bar{padding:8px 10px;padding-top:calc(8px + env(safe-area-inset-top,0px))}.fa-pdf-title{display:none}.fa-pdf-btn{padding:8px 10px;font-size:12.5px}}'
  ].join('\n');
  document.head.appendChild(st);
}

function closePdfViewer(fromPop){
  var ov=document.getElementById('faPdfViewerOverlay');
  if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);
  window.removeEventListener('keydown',onKeyDown,true);
  window.removeEventListener('popstate',onPopState);
  if(activeState){
    document.body.style.overflow=activeState.bodyOverflow||'';
    var opener=activeState.opener;
    var pushed=activeState.pushedHistory;
    activeState=null;
    if(pushed&&!fromPop){
      try{history.back();}catch(_e){}
    }
    if(opener&&opener.focus&&document.contains(opener)){
      try{opener.focus({preventScroll:true});}catch(_e){}
    }
  }
}

function onKeyDown(e){
  if(e.key==='Escape'&&activeState){
    e.preventDefault();
    e.stopPropagation();
    closePdfViewer(false);
  }
}

function onPopState(){
  if(activeState){
    closePdfViewer(true);
  }
}

function openPdfViewer(url,title){
  if(!url)return;
  if(activeState)closePdfViewer(true);
  injectCss();

  var label=String(title||'').trim()||'실전 촬영 사례집 (PDF)';
  var ov=document.createElement('div');
  ov.id='faPdfViewerOverlay';
  ov.setAttribute('role','dialog');
  ov.setAttribute('aria-modal','true');
  ov.setAttribute('aria-label',label);

  ov.innerHTML=
    '<div class="fa-pdf-bar">'+
      '<div class="fa-pdf-left">'+
        '<button type="button" class="fa-pdf-back" data-fa-pdf-close="1">← 앱으로 돌아가기</button>'+
        '<span class="fa-pdf-title">'+esc(label)+'</span>'+
      '</div>'+
      '<div class="fa-pdf-actions">'+
        '<a class="fa-pdf-btn" href="'+esc(url)+'" download>PDF 저장</a>'+
        '<a class="fa-pdf-btn" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" data-fa-pdf-bypass="1">새 창</a>'+
        '<button type="button" class="fa-pdf-btn fa-pdf-close" data-fa-pdf-close="1" aria-label="닫기">✕</button>'+
      '</div>'+
    '</div>'+
    '<div class="fa-pdf-tip">'+
      '<span>언제든 왼쪽 위 <b>← 앱으로 돌아가기</b>를 누르면 원래 화면으로 돌아옵니다.</span>'+
      '<span>아이폰에서 다음 쪽이 안 보이면 위 <b>PDF 저장</b> 또는 <b>새 창</b>을 눌러 보세요.</span>'+
    '</div>'+
    '<div class="fa-pdf-stage">'+
      '<iframe class="fa-pdf-frame" src="'+esc(url)+'" title="'+esc(label)+'"></iframe>'+
    '</div>';

  var pushed=false;
  try{
    if(window.history&&typeof window.history.pushState==='function'){
      window.history.pushState({faPdfViewer:true},'');
      pushed=true;
    }
  }catch(_e){}

  activeState={
    opener:document.activeElement,
    bodyOverflow:document.body.style.overflow,
    pushedHistory:pushed
  };

  document.body.appendChild(ov);
  document.body.style.overflow='hidden';

  ov.addEventListener('click',function(e){
    var closeBtn=e.target&&e.target.closest?e.target.closest('[data-fa-pdf-close]'):null;
    if(closeBtn){
      e.preventDefault();
      closePdfViewer(false);
    }
  });

  window.addEventListener('keydown',onKeyDown,true);
  window.addEventListener('popstate',onPopState);

  var backBtn=ov.querySelector('.fa-pdf-back');
  if(backBtn){try{backBtn.focus();}catch(_e){}}
}

function isInterceptablePdfUrl(url){
  if(!url)return false;
  var s=String(url).trim();
  if(!PDF_RE.test(s))return false;
  if(/^https?:\/\//i.test(s)&&s.indexOf(location.origin)!==0&&!INTERNAL_PDF_RE.test(s))return false;
  return true;
}

document.addEventListener('click',function(e){
  var el=e.target&&e.target.closest?e.target.closest('a[href], [data-pdf], [data-pdf-url]'):null;
  if(!el)return;
  if(el.hasAttribute('data-fa-pdf-bypass')||el.hasAttribute('download'))return;
  var href=el.getAttribute('href')||el.getAttribute('data-pdf')||el.getAttribute('data-pdf-url')||'';
  if(!isInterceptablePdfUrl(href))return;
  e.preventDefault();
  e.stopPropagation();
  var title=el.getAttribute('data-title')||el.textContent||'실전 촬영 사례집 (PDF)';
  openPdfViewer(href,title);
},true);

try{
  var origOpen=window.open;
  if(typeof origOpen==='function'&&!origOpen.__faPdfWrapped){
    var wrappedOpen=function(url,target,features){
      if(isInterceptablePdfUrl(url)){
        openPdfViewer(url,'실전 촬영 사례집 (PDF)');
        return null;
      }
      return origOpen.apply(this,arguments);
    };
    wrappedOpen.__faPdfWrapped=true;
    window.open=wrappedOpen;
  }
}catch(_e){}

window.__faPdfViewer={version:VERSION,open:openPdfViewer,close:function(){closePdfViewer(false);}};
})();

(function(){try{if(document.getElementById('fa-pdf-landscape-fix'))return;var s=document.createElement('style');s.id='fa-pdf-landscape-fix';s.textContent='@media screen and (max-width:932px) and (max-height:500px) and (orientation:landscape){.fa-pdf-bar{padding:6px max(10px,env(safe-area-inset-right,0px)) 6px max(10px,env(safe-area-inset-left,0px));padding-top:calc(6px + env(safe-area-inset-top,0px));gap:6px}.fa-pdf-btn,.fa-pdf-back{min-height:34px;height:34px;padding:5px 10px;font-size:12px}.fa-pdf-tip{padding:4px max(10px,env(safe-area-inset-right,0px)) 4px max(10px,env(safe-area-inset-left,0px));font-size:11px}}';document.head.appendChild(s);}catch(_e){}})();

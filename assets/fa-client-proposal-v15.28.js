/* FRAME ATLAS v15.28-r2 — 에디터·클라이언트 전달용 로케이션 제안서 작성기 (PDF / 인쇄)
 *
 * - 홈(내 촬영 현황), 장소 상세, 나란히 비교, 프로젝트 4곳에서 바로 실행할 수 있다.
 * - 제안서 창 안에서 전체 장소 검색·즐겨찾기 불러오기·순서 변경(1~5곳)이 자유롭다.
 * - 장소별 역할(1안/대안/우천 대안), 선정 이유(당위성), 추천 촬영 시간대(빛 정보 연동), 진행 비고를 직접 작성한다.
 * - 내부 관리용 문구(미확인·미기재·미등록·확인 필요 등)는 제안서에서 자동 숨김 처리한다.
 * - 작성 중인 제안서는 브라우저에 자동 임시저장된다.
 */
(function(){
'use strict';
if(window.__faClientProposalLoaded)return;
window.__faClientProposalLoaded=true;

var VERSION='v15.28-r5';
var DRAFT_KEY='fa_client_proposal_draft_v1';
var HIDE_RE=/미확인|미기재|미등록|미입력|미공개|미분류|미정\b|확인\s*필요|확인\s*요망|검증\s*(?:대기|전|필요|중)|자료\s*없음|정보\s*없음|별도\s*확인|추가\s*확인|재확인|사전\s*확인|방문\s*전|현장\s*확인|공식\s*확인|문의\s*필요|문의\s*요망|협의\s*필요|개발자|테스트|백업|디버그|\bQA\b|점수|탁상|대표사진|후보\s*사진|원문\s*차이|실측\s*아님|TBD|N\/A|undefined|\bnull\b/i;
var TODO_END_RE=/(?:확인|문의|협의)[\s.。)]*$/;
var EMPTYISH_RE=/^(?:[-–—~.·\s]*|없음|해당\s*없음|n\/a|none|null|undefined)$/i;
var CLOSED_RE=/운영\s*종료|폐관|폐업|영업\s*종료|철거/;
var DISCLAIMER_TEXT='※ 사진은 장소 참고용 이미지이며 저작권은 각 원 저작권자에게 있습니다. 실제 촬영 가능 여부와 이용 조건은 운영처와 협의 후 확정됩니다.';
var ROLE_OPTIONS=['1안 (메인 추천)','2안 (대안)','우천·실내 대안','서브 로케이션','추가 후보'];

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

function stripHiddenParens(s){
  return s.replace(/\s*[\(（\[][^\)）\]]*[\)）\]]/g,function(m){
    return HIDE_RE.test(m)||TODO_END_RE.test(m.replace(/[\)）\]]\s*$/,''))?'':m;
  });
}

function cleanVal(v){
  if(Array.isArray(v)){
    var outArr=[];
    v.forEach(function(x){
      var c=cleanVal(x);
      if(c&&outArr.indexOf(c)<0)outArr.push(c);
    });
    return outArr.length?outArr.slice(0,4).join(' · '):'';
  }
  var s=String(v==null?'':v).replace(/\r/g,'').trim();
  if(!s)return '';
  s=stripHiddenParens(s);
  var parts=s.split(/\s+[·•]\s+|\s*\n\s*|\s*\|\s*|\s*;\s*/), out=[];
  for(var i=0;i<parts.length;i++){
    var t=parts[i].replace(/\s+/g,' ').trim();
    if(!t||EMPTYISH_RE.test(t)||HIDE_RE.test(t)||TODO_END_RE.test(t))continue;
    if(out.indexOf(t)<0)out.push(t);
  }
  return out.join(' · ');
}

function todayIso(){
  var d=new Date(Date.now()+9*3600000);
  var m=d.getUTCMonth()+1, day=d.getUTCDate();
  return d.getUTCFullYear()+'-'+(m<10?'0'+m:m)+'-'+(day<10?'0'+day:day);
}
function todayLabel(){return todayIso().replace(/-/g,'.');}

function allPlaces(){
  try{if(typeof PLACES!=='undefined'&&Array.isArray(PLACES))return PLACES;}catch(_e){}
  if(Array.isArray(window.PLACES))return window.PLACES;
  return [];
}
function findPlace(id){
  if(!id)return null;
  try{if(typeof placeById==='function'){var p=placeById(id);if(p)return p;}}catch(_e){}
  var list=allPlaces();
  for(var i=0;i<list.length;i++){if(list[i]&&String(list[i].id)===String(id))return list[i];}
  return null;
}

function getCover(p){
  try{if(typeof window.__faCoverFor==='function'){var shared=window.__faCoverFor(p);if(shared)return shared;}}catch(_e){}
  try{if(typeof coverFor==='function'){var u=coverFor(p);if(u)return u;}}catch(_e){}
  return (p&&(p.selectedCoverImage||p.coverImage||p.image))||'';
}

function getMapLink(p){
  try{
    if(typeof openMap==='function'){
      var m=openMap(p);
      if(m&&(m.kakao||m.naver))return m.kakao||m.naver;
    }
  }catch(_e){}
  var q=encodeURIComponent(String((p&&(p.address||p.regionDetail||p.region||p.name))||'').trim());
  return q?('https://map.kakao.com/link/search/'+q):'';
}

function autoLightHint(p,dateStr){
  try{
    var sw=window.__faSunWeather;
    if(!sw||typeof sw.lookupCoordinate!=='function'||typeof sw.solarDay!=='function')return '';
    var coord=sw.lookupCoordinate(p);
    if(!coord)return '';
    var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr||todayIso()));
    if(!m)return '';
    var day=sw.solarDay(+m[1],+m[2],+m[3],coord.lat,coord.lng);
    var parts=[];
    if(day.sunrise!=null)parts.push('일출 '+sw.fmtKst(day.sunrise));
    if(day.sunset!=null)parts.push('일몰 '+sw.fmtKst(day.sunset));
    if(day.goldPM)parts.push('오후 골든아워 '+sw.fmtKst(day.goldPM[0])+'~'+sw.fmtKst(day.goldPM[1]));
    return parts.join(' · ');
  }catch(_e){return '';}
}

function getSpecs(p){
  var specs=[];
  function add(label,val){var c=cleanVal(val);if(c)specs.push({label:label,val:c});}
  if(typeof compareFieldValue==='function'){
    try{
      add('공간 유형', compareFieldValue(p,'spaceType'));
      add('추천 콘셉트', compareFieldValue(p,'bestConcepts'));
      add('자연광', compareFieldValue(p,'naturalLight'));
      add('대기실·헤메', compareFieldValue(p,'waitingRoom'));
      add('탑차·주차', compareFieldValue(p,'truckAccess'));
      add('전력·설비', compareFieldValue(p,'powerSupply'));
      add('대관·허가', compareFieldValue(p,'shootingPermission'));
    }catch(_e){}
  }else{
    add('공간 유형', p.spaceType||p.category);
    add('무드', p.moodTags||p.bestConcepts);
    add('자연광', p.naturalLight||(p.rentalInfo&&p.rentalInfo.naturalLight));
    add('대기실·헤메', p.waitingRoom||(p.rentalInfo&&p.rentalInfo.waitingRoom));
    add('탑차·주차', p.truckAccess||(p.rentalInfo&&p.rentalInfo.truckAccess));
    add('전력', p.powerSupply||(p.rentalInfo&&p.rentalInfo.powerSupply));
  }
  var seen={}, out=[];
  for(var i=0;i<specs.length;i++){
    if(seen[specs[i].label])continue;
    seen[specs[i].label]=true;
    out.push(specs[i]);
    if(out.length>=5)break;
  }
  return out;
}

function getShootCases(p){
  try{
    var rel=window.FRAME_ATLAS_RELATIONS;
    var cases=window.FRAME_ATLAS_ACTUAL_SHOOT_CASES||[];
    if(!rel||!cases.length||!p||!p.id)return [];
    var ids={};
    (rel.forPlace(p.id)||[]).forEach(function(r){
      if(r&&r.subjectType==='shootCase'&&r.role==='FILMED_AT')ids[r.subjectId]=true;
    });
    return cases.filter(function(c){return c&&ids[c.id];}).slice(0,2).map(function(c){
      return cleanVal([c.media||c.magazine, c.title||c.subject, c.year].filter(Boolean).join(' · '));
    }).filter(Boolean);
  }catch(_e){return [];}
}

/* ------------------------------------------------------------------ 상태 저장 */
function loadSaved(){
  try{
    var raw=localStorage.getItem(DRAFT_KEY);
    return raw?JSON.parse(raw):null;
  }catch(_e){return null;}
}
function saveDraft(d){
  try{localStorage.setItem(DRAFT_KEY,JSON.stringify(d));}catch(_e){}
}
function makeItem(p,idx,dateStr){
  return {
    id:String(p.id),
    role:ROLE_OPTIONS[idx]||ROLE_OPTIONS[ROLE_OPTIONS.length-1],
    reason:'',
    timeNote:autoLightHint(p,dateStr),
    costNote:''
  };
}


/* ------------------------------------------------------------------ 카톡·메일 텍스트 복사 & 이미지 1장 저장 */
function buildShareText(draft){
  var lines=[];
  lines.push('['+(cleanVal(draft.title)||'촬영 로케이션 제안서')+']');
  var meta=[];
  if(cleanVal(draft.recipient))meta.push('수신: '+cleanVal(draft.recipient));
  if(cleanVal(draft.shootDate))meta.push('촬영 예정일: '+cleanVal(draft.shootDate));
  if(cleanVal(draft.author))meta.push('제안: '+cleanVal(draft.author));
  if(meta.length)lines.push(meta.join(' / '));
  if(cleanVal(draft.intro))lines.push('\n'+cleanVal(draft.intro));

  draft.items.forEach(function(item,idx){
    var p=findPlace(item.id);
    if(!p)return;
    lines.push('');
    lines.push('0'+(idx+1)+'. ['+(item.role||'후보')+'] '+(p.name||'')+(cleanVal(p.region)?' ('+cleanVal(p.region)+')':''));
    var addr=cleanVal(p.address)||cleanVal(p.regionDetail);
    if(addr)lines.push('- 위치: '+addr);
    if(cleanVal(item.reason))lines.push('- 선정 이유: '+cleanVal(item.reason));
    else if(cleanVal(p.summary))lines.push('- 특징: '+cleanVal(p.summary));
    var specs=getSpecs(p).slice(0,3).map(function(sp){return sp.label+'('+sp.val+')';});
    if(specs.length)lines.push('- 조건: '+specs.join(' · '));
    if(cleanVal(item.timeNote))lines.push('- 빛/시간: '+cleanVal(item.timeNote));
    if(cleanVal(item.costNote))lines.push('- 비고: '+cleanVal(item.costNote));
    var mapUrl=getMapLink(p);
    if(mapUrl)lines.push('- 지도: '+mapUrl);
  });
  return lines.join('\n');
}

function copyShareText(draft){
  if(!draft.items.length){say('먼저 제안서에 장소를 1곳 이상 담아 주세요.');return;}
  var text=buildShareText(draft);
  var fallback=function(){
    try{
      var ta=document.createElement('textarea');
      ta.value=text;ta.setAttribute('readonly','');
      ta.style.cssText='position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(ta);ta.select();
      var ok=document.execCommand&&document.execCommand('copy');
      document.body.removeChild(ta);
      say(ok?'카톡·메일용 제안 요약 글을 복사했습니다.':'복사에 실패했습니다. 다시 시도해 주세요.');
    }catch(_e){say('복사에 실패했습니다.');}
  };
  if(navigator.clipboard&&typeof navigator.clipboard.writeText==='function'){
    navigator.clipboard.writeText(text).then(function(){
      say('카톡·메일용 제안 요약 글을 복사했습니다.');
    },fallback);
  }else{
    fallback();
  }
}

function loadCorsImg(url){
  return new Promise(function(resolve){
    if(!url){resolve(null);return;}
    var im=new Image();
    im.crossOrigin='anonymous';
    var timer=setTimeout(function(){resolve(null);},3500);
    im.onload=function(){clearTimeout(timer);resolve(im);};
    im.onerror=function(){clearTimeout(timer);resolve(null);};
    im.src=url;
  });
}

function wrapText(ctx,text,x,y,maxW,lineH,maxLines){
  var words=String(text||'').split('');
  var line='', lines=[];
  for(var i=0;i<words.length;i++){
    var test=line+words[i];
    if(ctx.measureText(test).width>maxW&&line){
      lines.push(line);
      line=words[i];
      if(maxLines&&lines.length>=maxLines)break;
    }else{
      line=test;
    }
  }
  if(line&&(!maxLines||lines.length<maxLines))lines.push(line);
  lines.forEach(function(l,idx){ctx.fillText(l,x,y+idx*lineH);});
  return lines.length;
}

function exportProposalPng(draft){
  if(!draft.items.length){say('먼저 제안서에 장소를 1곳 이상 담아 주세요.');return;}
  say('카톡 공유용 이미지를 생성하는 중입니다...');
  var list=draft.items.slice(0,5).map(function(it){return {item:it,place:findPlace(it.id)};}).filter(function(x){return !!x.place;});
  Promise.all(list.map(function(x){return loadCorsImg(getCover(x.place));})).then(function(imgs){
    var W=1080, pad=56, cardH=240, gap=24;
    var headerH=210+(cleanVal(draft.intro)?56:0);
    var H=headerH+list.length*(cardH+gap)+90;
    var cv=document.createElement('canvas');
    cv.width=W;cv.height=H;
    var ctx=cv.getContext('2d');

    ctx.fillStyle='#FAF7F3';ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#702C3D';ctx.font='700 18px sans-serif';
    ctx.fillText('FRAME ATLAS · LOCATION PROPOSAL',pad,62);
    ctx.fillStyle='#2A2023';ctx.font='800 38px sans-serif';
    ctx.fillText(cleanVal(draft.title)||'촬영 로케이션 제안서',pad,110);

    var meta=[];
    if(cleanVal(draft.recipient))meta.push('수신: '+cleanVal(draft.recipient));
    if(cleanVal(draft.shootDate))meta.push('예정일: '+cleanVal(draft.shootDate));
    if(cleanVal(draft.author))meta.push('제안: '+cleanVal(draft.author));
    meta.push('후보 '+list.length+'곳');
    ctx.fillStyle='#6E5F64';ctx.font='600 20px sans-serif';
    ctx.fillText(meta.join('  ·  '),pad,150);

    ctx.strokeStyle='#2A2023';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(pad,174);ctx.lineTo(W-pad,174);ctx.stroke();

    var curY=200;
    if(cleanVal(draft.intro)){
      ctx.fillStyle='#3A2E31';ctx.font='500 21px sans-serif';
      wrapText(ctx,cleanVal(draft.intro),pad,curY,W-pad*2,28,2);
      curY+=62;
    }

    list.forEach(function(x,idx){
      var p=x.place, it=x.item, im=imgs[idx];
      ctx.fillStyle='#FFFFFF';
      ctx.strokeStyle='#DFD4CA';ctx.lineWidth=2;
      ctx.fillRect(pad,curY,W-pad*2,cardH);
      ctx.strokeRect(pad,curY,W-pad*2,cardH);

      var imgW=260;
      ctx.fillStyle='#EAE3DA';ctx.fillRect(pad,curY,imgW,cardH);
      if(im){
        var scale=Math.max(imgW/im.width,cardH/im.height);
        var dw=im.width*scale, dh=im.height*scale;
        ctx.save();ctx.beginPath();ctx.rect(pad,curY,imgW,cardH);ctx.clip();
        ctx.drawImage(im,pad+(imgW-dw)/2,curY+(cardH-dh)/2,dw,dh);
        ctx.restore();
      }else{
        ctx.fillStyle='#6E5F64';ctx.font='700 18px sans-serif';
        ctx.fillText('대표 사진 미등록',pad+36,curY+126);
      }

      ctx.fillStyle='rgba(42,32,35,0.88)';ctx.fillRect(pad+14,curY+14,116,32);
      ctx.fillStyle='#FAF7F3';ctx.font='800 15px sans-serif';
      ctx.fillText('OPTION 0'+(idx+1),pad+26,curY+36);

      var tx=pad+imgW+26, tw=W-pad*2-imgW-48;
      ctx.fillStyle='#702C3D';ctx.font='700 17px sans-serif';
      ctx.fillText((it.role||'추천 후보')+(cleanVal(p.region)?'  ·  '+cleanVal(p.region):''),tx,curY+38);

      ctx.fillStyle='#2A2023';ctx.font='800 26px sans-serif';
      ctx.fillText(p.name||'',tx,curY+74);

      var reason=cleanVal(it.reason)||cleanVal(p.summary)||'';
      if(reason){
        ctx.fillStyle='#3A2E31';ctx.font='500 19px sans-serif';
        wrapText(ctx,reason,tx,curY+110,tw,26,2);
      }

      var sub=[];
      if(cleanVal(it.timeNote))sub.push(cleanVal(it.timeNote));
      if(cleanVal(it.costNote))sub.push(cleanVal(it.costNote));
      var specs=getSpecs(p).slice(0,2).map(function(sp){return sp.label+': '+sp.val;});
      if(specs.length)sub.push(specs.join(' · '));
      if(sub.length){
        ctx.fillStyle='#6E5F64';ctx.font='600 16px sans-serif';
        wrapText(ctx,sub.join('  |  '),tx,curY+182,tw,22,2);
      }
      curY+=cardH+gap;
    });

    ctx.fillStyle='#6E5F64';ctx.font='500 16px sans-serif';
    ctx.fillText('FRAME ATLAS · '+todayLabel(),pad,H-36);

    try{
      var dataUrl=cv.toDataURL('image/png');
      var a=document.createElement('a');
      a.href=dataUrl;
      a.download='로케이션_제안서_'+todayIso().replace(/-/g,'')+'.png';
      document.body.appendChild(a);a.click();document.body.removeChild(a);
      say('카톡 공유용 제안서 이미지(PNG)를 저장했습니다.');
    }catch(_e){
      say('이미지 저장 중 브라우저 제한이 발생했습니다. PDF 저장 / 인쇄를 이용해 주세요.');
    }
  });
}

/* ------------------------------------------------------------------ CSS */
function injectCss(){
  if(document.getElementById('faClientProposalCss'))return;
  var st=document.createElement('style');
  st.id='faClientProposalCss';
  st.textContent=[
    '#faClientProposalModal{position:fixed;inset:0;z-index:9999;background:rgba(20,17,19,0.78);backdrop-filter:blur(5px);overflow:auto;padding:16px;box-sizing:border-box;font-family:"Pretendard","Noto Sans KR",sans-serif}',
    '#faClientProposalModal *{box-sizing:border-box}',
    '.fa-prop-shell{width:min(1320px,100%);margin:0 auto;display:grid;grid-template-columns:420px minmax(0,1fr);gap:18px;align-items:start}',
    '.fa-prop-editor{background:#211A1C;color:#F5EFEA;border:1px solid #3E3035;border-radius:16px;padding:16px;position:sticky;top:16px;max-height:calc(100vh - 32px);overflow:auto;display:grid;gap:12px}',
    '.fa-prop-ed-head{display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px solid #3E3035;padding-bottom:10px}',
    '.fa-prop-ed-head h2{margin:0;font-size:16px;color:#F5EFEA}',
    '.fa-prop-ed-actions{display:flex;gap:6px;flex-wrap:wrap}',
    '.fa-prop-btn{min-height:36px;padding:6px 12px;border-radius:9px;border:1px solid #4D3B42;background:#2C2225;color:#F5EFEA;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}',
    '.fa-prop-btn:hover{border-color:#C96A7E}',
    '.fa-prop-btn.primary{background:#702C3D;border-color:#C96A7E;color:#fff}',
    '.fa-prop-btn.sm{min-height:30px;padding:4px 9px;font-size:11.5px}',
    '.fa-prop-sec{border:1px solid #3E3035;border-radius:12px;padding:11px;background:#1A1416;display:grid;gap:8px}',
    '.fa-prop-sec-title{font-size:12px;font-weight:800;color:#F2B8C4;display:flex;justify-content:space-between;align-items:center}',
    '.fa-prop-grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
    '.fa-prop-lbl{display:grid;gap:3px;font-size:11.5px;color:#BEB0A8}',
    '.fa-prop-in,.fa-prop-sel,.fa-prop-ta{width:100%;padding:7px 9px;border-radius:8px;border:1px solid #4D3B42;background:#141113;color:#F5EFEA;font:inherit;font-size:12.5px;color-scheme:dark}',
    '.fa-prop-ta{resize:vertical;min-height:54px;line-height:1.45}',
    '.fa-prop-results{display:grid;gap:5px;max-height:160px;overflow:auto}',
    '.fa-prop-res-row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 8px;border-radius:8px;background:#211A1C;border:1px solid #3E3035;font-size:12px}',
    '.fa-prop-res-row span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.fa-prop-ed-items{display:grid;gap:10px}',
    '.fa-prop-ed-item{border:1px solid #4D3B42;border-radius:10px;padding:10px;background:#211A1C;display:grid;gap:7px}',
    '.fa-prop-ed-item-top{display:flex;justify-content:space-between;align-items:center;gap:6px}',
    '.fa-prop-ed-item-top b{font-size:13px;color:#F5EFEA;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.fa-prop-preview-wrap{min-width:0}',
    '#faProposalSheet{width:100%;background:#FAF7F3;color:#2A2023;border-radius:16px;padding:28px 32px;box-shadow:0 20px 60px rgba(0,0,0,0.35)}',
    '.fa-prop-head{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;border-bottom:2px solid #2A2023;padding-bottom:14px;margin-bottom:14px;flex-wrap:wrap}',
    '.fa-prop-kicker{font-family:"Cormorant Garamond",Georgia,serif;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#702C3D;font-weight:700;margin-bottom:4px}',
    '#faProposalSheet .fa-prop-title,#faProposalSheet h1.fa-prop-title{margin:0;font-family:"MaruBuri","Cormorant Garamond",serif;font-size:26px;line-height:1.25;color:#2A2023!important}',
    '.fa-prop-meta-bar{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:12px;color:#5A4B4F;background:#F1ECE5;padding:9px 13px;border-radius:8px;margin-bottom:14px}',
    '.fa-prop-meta-bar b{color:#2A2023;margin-right:4px}',
    '.fa-prop-note{margin:0 0 18px;padding:10px 14px;border-left:3px solid #702C3D;background:#F7F2EC;border-radius:6px;font-size:13px;line-height:1.6;color:#2A2023}',
    '.fa-prop-note:empty,.fa-prop-meta-bar:empty{display:none}',
    '.fa-prop-list{display:grid;gap:16px}',
    '.fa-prop-card{display:grid;grid-template-columns:235px minmax(0,1fr);gap:18px;background:#fff;border:1px solid #DFD4CA;border-radius:12px;overflow:hidden;break-inside:avoid;page-break-inside:avoid}',
    '.fa-prop-photo{background:#EAE3DA;min-height:185px;position:relative}',
    '.fa-prop-photo img{width:100%;height:100%;object-fit:cover;display:block}',
    '.fa-prop-num{position:absolute;top:10px;left:10px;background:rgba(42,32,35,0.88);color:#FAF7F3;font-size:11px;font-weight:800;padding:4px 9px;border-radius:999px;letter-spacing:0.04em}',
    '.fa-prop-role{position:absolute;bottom:10px;left:10px;background:#702C3D;color:#fff;font-size:11px;font-weight:700;padding:4px 9px;border-radius:6px}',
    '.fa-prop-body{padding:16px 18px 14px 0;display:flex;flex-direction:column;justify-content:space-between;gap:10px;min-width:0}',
    '.fa-prop-place-region{font-size:11.5px;color:#702C3D;font-weight:700;margin-bottom:2px}',
    '#faProposalSheet .fa-prop-place-name{margin:0 0 5px;font-size:19px;font-weight:800;color:#2A2023!important;line-height:1.3}',
    '.fa-prop-place-addr{margin:0 0 8px;font-size:12px;color:#6E5F64;line-height:1.5}',
    '.fa-prop-reason{margin:0 0 9px;padding:9px 11px;background:#FBF7F2;border:1px solid #E8DDD0;border-left:3px solid #702C3D;border-radius:6px;font-size:12.5px;line-height:1.55;color:#2A2023}',
    '.fa-prop-reason b{display:block;font-size:11px;color:#702C3D;margin-bottom:2px}',
    '.fa-prop-summary{margin:0 0 9px;font-size:12.5px;color:#3A2E31;line-height:1.55}',
    '.fa-prop-extra{display:grid;gap:4px;margin-bottom:8px;font-size:12px;color:#2A2023}',
    '.fa-prop-extra div b{color:#702C3D;margin-right:5px}',
    '.fa-prop-specs{display:flex;flex-wrap:wrap;gap:5px}',
    '.fa-prop-spec{font-size:11px;padding:3px 8px;border-radius:6px;background:#F4EFE9;border:1px solid #E5DBD0;color:#2A2023}',
    '.fa-prop-spec b{color:#702C3D;margin-right:4px}',
    '.fa-prop-cases{font-size:11.5px;color:#5A4B4F;margin-top:6px}',
    '.fa-prop-foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid #EFE8E0;padding-top:8px;font-size:11px;color:#6E5F64}',
    '.fa-prop-map{color:#702C3D;font-weight:700;text-decoration:none}',
    '.fa-prop-empty{padding:44px 20px;text-align:center;color:#6E5F64;border:1px dashed #DFD4CA;border-radius:12px;font-size:14px}',
    '.fa-prop-closed-warn{margin:0 0 14px;padding:10px 14px;border-radius:8px;background:#FFF4D6;border:1px solid #E3CF8F;color:#5B4300;font-size:12.5px;line-height:1.5}',
    '.fa-prop-disclaimer{margin-top:16px;padding-top:10px;border-top:1px solid #DFD4CA;font-size:11px;line-height:1.55;color:#6E5F64;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px 14px;break-inside:avoid;page-break-inside:avoid}',
    '@media (max-width:1020px){.fa-prop-shell{grid-template-columns:1fr}.fa-prop-editor{position:static;max-height:none}}',
    '@media (max-width:680px){#faProposalSheet{padding:18px 15px}.fa-prop-grid2{grid-template-columns:1fr}.fa-prop-card{grid-template-columns:1fr}.fa-prop-photo{height:200px}.fa-prop-body{padding:0 14px 14px}}',
    '@media print{.fa-prop-head,.fa-prop-disclaimer{display:flex !important}body.fa-proposal-printing>*:not(#faClientProposalModal){display:none!important}body.fa-proposal-printing #faClientProposalModal{position:static;background:#fff;padding:0;overflow:visible}body.fa-proposal-printing .fa-prop-shell{display:block}body.fa-proposal-printing .fa-prop-editor,body.fa-proposal-printing .fa-prop-closed-warn{display:none!important}body.fa-proposal-printing #faProposalSheet{width:100%;box-shadow:none;border-radius:0;padding:0;background:#fff}.fa-prop-card{-webkit-print-color-adjust:exact;print-color-adjust:exact}}'
  ].join('\n');
  document.head.appendChild(st);
}

/* ------------------------------------------------------------------ 미리보기 렌더 */
function renderSheetHtml(draft){
  var metaParts=[];
  if(cleanVal(draft.recipient))metaParts.push('<span><b>수신</b>'+esc(draft.recipient)+'</span>');
  if(cleanVal(draft.shootDate))metaParts.push('<span><b>촬영 예정일</b>'+esc(draft.shootDate)+'</span>');
  if(cleanVal(draft.author))metaParts.push('<span><b>제안자</b>'+esc(draft.author)+'</span>');
  metaParts.push('<span><b>작성일</b>'+esc(todayLabel())+'</span>');

  var closedNames=[];
  var cardsHtml=draft.items.map(function(item,idx){
    var p=findPlace(item.id);
    if(!p)return '';
    if(CLOSED_RE.test(String(p.openingStatus||'')))closedNames.push(cleanVal(p.name)||p.name);
    var cover=getCover(p);
    var region=cleanVal(p.regionDetail||p.region)||'';
    var addr=cleanVal(p.address)||region;
    var summary=cleanVal(p.summary)||'';
    var specs=getSpecs(p);
    var cases=getShootCases(p);
    var mapUrl=getMapLink(p);
    var specHtml=specs.map(function(sp){
      return '<span class="fa-prop-spec"><b>'+esc(sp.label)+'</b>'+esc(sp.val)+'</span>';
    }).join('');
    var reason=cleanVal(item.reason);
    var timeNote=cleanVal(item.timeNote);
    var costNote=cleanVal(item.costNote);
    return '<article class="fa-prop-card">'+
      '<div class="fa-prop-photo">'+
        (cover?'<img src="'+esc(cover)+'" alt="'+esc(p.name)+'" referrerpolicy="no-referrer" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="fa-prop-no-photo" hidden style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:12px;color:#6E5F64">대표 사진 미등록</span>':'<span class="fa-prop-no-photo" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:12px;color:#6E5F64">대표 사진 미등록</span>')+
        '<span class="fa-prop-num">OPTION 0'+(idx+1)+'</span>'+
        (item.role?'<span class="fa-prop-role">'+esc(item.role)+'</span>':'')+
      '</div>'+
      '<div class="fa-prop-body">'+
        '<div>'+
          (region?'<div class="fa-prop-place-region">'+esc(region)+'</div>':'')+
          '<h2 class="fa-prop-place-name">'+esc(p.name||'장소명')+'</h2>'+
          (addr?'<p class="fa-prop-place-addr">'+esc(addr)+'</p>':'')+
          (reason?'<div class="fa-prop-reason"><b>선정 이유 · 촬영 포인트</b>'+esc(reason)+'</div>':'')+
          (summary?'<p class="fa-prop-summary">'+esc(summary)+'</p>':'')+
          ((timeNote||costNote)?'<div class="fa-prop-extra">'+
            (timeNote?'<div><b>추천 시간 · 빛</b>'+esc(timeNote)+'</div>':'')+
            (costNote?'<div><b>예산 · 진행 비고</b>'+esc(costNote)+'</div>':'')+
          '</div>':'')+
          (specHtml?'<div class="fa-prop-specs">'+specHtml+'</div>':'')+
          (cases.length?'<div class="fa-prop-cases"><b>촬영 사례:</b> '+esc(cases.join(' / '))+'</div>':'')+
        '</div>'+
        '<div class="fa-prop-foot">'+
          '<span>FRAME ATLAS Location Scout</span>'+
          (mapUrl?'<a class="fa-prop-map" href="'+esc(mapUrl)+'" target="_blank" rel="noopener noreferrer">지도 위치 보기 ↗</a>':'')+
        '</div>'+
      '</div>'+
    '</article>';
  }).filter(Boolean).join('');

  var warnHtml=closedNames.length?'<div class="fa-prop-closed-warn" role="alert">※ <b>'+esc(closedNames.join(', '))+'</b>은(는) 운영 종료로 기록된 장소입니다. 제안서에 포함할지 확인해 주세요. (인쇄·PDF에는 출력되지 않습니다)</div>':'';
  var discHtml=cardsHtml?'<div class="fa-prop-disclaimer"><span>'+esc(DISCLAIMER_TEXT)+'</span><span>FRAME ATLAS · Visual Location Studio</span></div>':'';

  return '<div class="fa-prop-head">'+
    '<div><div class="fa-prop-kicker">FRAME ATLAS · LOCATION PROPOSAL</div><h1 class="fa-prop-title">'+esc(draft.title||'촬영 로케이션 제안서')+'</h1></div>'+
    '<div style="font-size:12px;color:#6E5F64">제안 후보 '+draft.items.length+'곳</div>'+
  '</div>'+
  warnHtml+
  '<div class="fa-prop-meta-bar">'+metaParts.join('')+'</div>'+
  '<p class="fa-prop-note">'+esc(draft.intro||'')+'</p>'+
  (cardsHtml?'<div class="fa-prop-list">'+cardsHtml+'</div>':'<div class="fa-prop-empty">왼쪽 편집 패널에서 장소를 1~5곳 검색하거나 즐겨찾기를 불러와 담아 주세요.</div>')+
  discHtml;
}

/* ------------------------------------------------------------------ 제안서 작성 모달 */
function openProposal(seedPlaces,seedMeta){
  injectCss();
  var prev=document.getElementById('faClientProposalModal');
  if(prev)prev.remove();

  var saved=loadSaved();
  var list=(seedPlaces||[]).filter(Boolean).slice(0,5);
  var draft;
  if(list.length){
    var dDate=(seedMeta&&seedMeta.date)||todayIso();
    draft={
      title:(seedMeta&&cleanVal(seedMeta.title))||'촬영 로케이션 제안서',
      recipient:(saved&&saved.recipient)||'',
      shootDate:dDate,
      author:(saved&&saved.author)||'',
      intro:'',
      items:list.map(function(p,i){return makeItem(p,i,dDate);})
    };
  }else if(saved&&Array.isArray(saved.items)){
    draft=saved;
  }else{
    draft={title:'촬영 로케이션 제안서',recipient:'',shootDate:todayIso(),author:'',intro:'',items:[]};
  }

  var modal=document.createElement('div');
  modal.id='faClientProposalModal';
  modal.setAttribute('role','dialog');
  modal.setAttribute('aria-modal','true');
  modal.setAttribute('aria-label','클라이언트 장소 제안서 작성');
  modal.innerHTML=
    '<div class="fa-prop-shell">'+
      '<aside class="fa-prop-editor">'+
        '<div class="fa-prop-ed-head">'+
          '<h2>제안서 작성</h2>'+
          '<div class="fa-prop-ed-actions">'+
            '<button type="button" class="fa-prop-btn primary" id="faPropPrintBtn">PDF 저장</button>'+
            '<button type="button" class="fa-prop-btn" id="faPropPngBtn">카톡 이미지 저장</button>'+
            '<button type="button" class="fa-prop-btn" id="faPropCopyBtn">카톡·메일 글 복사</button>'+
            '<button type="button" class="fa-prop-btn" id="faPropCloseBtn">닫기</button>'+
          '</div>'+
        '</div>'+
        '<div class="fa-prop-sec">'+
          '<div class="fa-prop-sec-title"><span>① 표지 · 수신 정보</span><button type="button" class="fa-prop-btn sm" id="faPropResetBtn">초기화</button></div>'+
          '<label class="fa-prop-lbl">제안서 제목<input class="fa-prop-in" id="faEdTitle" value="'+esc(draft.title)+'" placeholder="예: 2027 SS 브랜드 캠페인 로케이션 제안"></label>'+
          '<div class="fa-prop-grid2">'+
            '<label class="fa-prop-lbl">수신 (매체/브랜드)<input class="fa-prop-in" id="faEdRecip" value="'+esc(draft.recipient)+'" placeholder="예: VOGUE / 에디터"></label>'+
            '<label class="fa-prop-lbl">제안자 (작성자)<input class="fa-prop-in" id="faEdAuthor" value="'+esc(draft.author)+'" placeholder="예: 포토그래퍼"></label>'+
          '</div>'+
          '<label class="fa-prop-lbl">촬영 예정일 (빛 시간 자동 연동)<input class="fa-prop-in" type="date" id="faEdDate" value="'+esc(draft.shootDate)+'"></label>'+
          '<label class="fa-prop-lbl">전체 제안 방향 메모<textarea class="fa-prop-ta" id="faEdIntro" placeholder="전체 콘셉트·동선 요약이나 요청사항을 적으세요">'+esc(draft.intro)+'</textarea></label>'+
        '</div>'+
        '<div class="fa-prop-sec">'+
          '<div class="fa-prop-sec-title"><span>② 장소 추가 (최대 5곳)</span><button type="button" class="fa-prop-btn sm" id="faPropLoadFavBtn">즐겨찾기 불러오기</button></div>'+
          '<input class="fa-prop-in" type="search" id="faEdSearch" placeholder="장소명·지역·무드 검색 (예: 성수, 폐공장, 한옥)">'+
          '<div class="fa-prop-results" id="faEdResults"></div>'+
        '</div>'+
        '<div class="fa-prop-sec">'+
          '<div class="fa-prop-sec-title"><span>③ 선택된 장소별 설명 (당위성 작성)</span><span id="faEdCount">'+draft.items.length+'/5</span></div>'+
          '<div class="fa-prop-ed-items" id="faEdItems"></div>'+
        '</div>'+
      '</aside>'+
      '<main class="fa-prop-preview-wrap"><article id="faProposalSheet"></article></main>'+
    '</div>';

  document.body.appendChild(modal);
  document.body.classList.add('fa-proposal-printing');

  var sheetEl=modal.querySelector('#faProposalSheet');
  var resultsEl=modal.querySelector('#faEdResults');
  var itemsEl=modal.querySelector('#faEdItems');
  var countEl=modal.querySelector('#faEdCount');

  function syncPreview(){
    saveDraft(draft);
    sheetEl.innerHTML=renderSheetHtml(draft);
    countEl.textContent=draft.items.length+'/5';
  }

  function renderSearch(){
    var q=String(modal.querySelector('#faEdSearch').value||'').trim().toLowerCase();
    var all=allPlaces();
    var chosen={};
    draft.items.forEach(function(it){chosen[String(it.id)]=true;});
    var matches=all.filter(function(p){
      if(!p||chosen[String(p.id)])return false;
      if(!q)return true;
      var hay=[p.name,p.region,p.regionDetail,p.address,p.spaceType,(p.moodTags||[]).join(' ')].join(' ').toLowerCase();
      return hay.indexOf(q)!==-1;
    }).slice(0,12);
    if(!matches.length){resultsEl.innerHTML='<div style="font-size:11.5px;color:#BEB0A8;padding:4px">검색 결과가 없습니다.</div>';return;}
    resultsEl.innerHTML=matches.map(function(p){
      return '<div class="fa-prop-res-row"><span>'+esc(p.name)+' <small style="color:#BEB0A8">('+esc(p.region||'')+')</small></span><button type="button" class="fa-prop-btn sm" data-add-id="'+esc(p.id)+'">+ 담기</button></div>';
    }).join('');
  }

  function renderItems(){
    if(!draft.items.length){
      itemsEl.innerHTML='<div style="font-size:12px;color:#BEB0A8">위 검색창이나 즐겨찾기 버튼으로 장소를 추가해 주세요.</div>';
      return;
    }
    itemsEl.innerHTML=draft.items.map(function(item,idx){
      var p=findPlace(item.id);
      if(!p)return '';
      var opts=ROLE_OPTIONS.map(function(r){
        return '<option value="'+esc(r)+'"'+(item.role===r?' selected':'')+'>'+esc(r)+'</option>';
      }).join('');
      return '<div class="fa-prop-ed-item" data-idx="'+idx+'">'+
        '<div class="fa-prop-ed-item-top">'+
          '<b>0'+(idx+1)+'. '+esc(p.name)+'</b>'+
          '<div style="display:flex;gap:4px">'+
            '<button type="button" class="fa-prop-btn sm" data-move="-1" data-idx="'+idx+'"'+(idx===0?' disabled':'')+'>↑</button>'+
            '<button type="button" class="fa-prop-btn sm" data-move="1" data-idx="'+idx+'"'+(idx===draft.items.length-1?' disabled':'')+'>↓</button>'+
            '<button type="button" class="fa-prop-btn sm" data-del="'+idx+'">삭제</button>'+
          '</div>'+
        '</div>'+
        '<label class="fa-prop-lbl">역할 구분<select class="fa-prop-sel" data-field="role" data-idx="'+idx+'">'+opts+'</select></label>'+
        '<label class="fa-prop-lbl">선정 이유 · 촬영 포인트 (에디터 설득 핵심)<textarea class="fa-prop-ta" data-field="reason" data-idx="'+idx+'" placeholder="예: 오후 3시 서쪽 통창 역광이 시안과 일치하며 탑차 진입이 가능해 1안으로 추천">'+esc(item.reason)+'</textarea></label>'+
        '<div class="fa-prop-grid2">'+
          '<label class="fa-prop-lbl">추천 시간 · 빛<input class="fa-prop-in" data-field="timeNote" data-idx="'+idx+'" value="'+esc(item.timeNote)+'" placeholder="예: 오후 3~5시"></label>'+
          '<label class="fa-prop-lbl">예산 · 진행 비고<input class="fa-prop-in" data-field="costNote" data-idx="'+idx+'" value="'+esc(item.costNote)+'" placeholder="예: 대관료 협의 / 주차 3대"></label>'+
        '</div>'+
      '</div>';
    }).join('');
  }

  function fullRefresh(){renderItems();renderSearch();syncPreview();}
  fullRefresh();

  var close=function(){
    document.body.classList.remove('fa-proposal-printing');
    document.removeEventListener('keydown',onKey);
    modal.remove();
  };
  var onKey=function(e){if(e.key==='Escape')close();};
  document.addEventListener('keydown',onKey);
  modal.addEventListener('click',function(e){if(e.target===modal)close();});
  modal.querySelector('#faPropCloseBtn').addEventListener('click',close);
  modal.querySelector('#faPropPrintBtn').addEventListener('click',function(){window.print();});
  modal.querySelector('#faPropCopyBtn').addEventListener('click',function(){copyShareText(draft);});
  modal.querySelector('#faPropPngBtn').addEventListener('click',function(){exportProposalPng(draft);});

  modal.querySelector('#faPropResetBtn').addEventListener('click',function(){
    draft={title:'촬영 로케이션 제안서',recipient:'',shootDate:todayIso(),author:'',intro:'',items:[]};
    modal.querySelector('#faEdTitle').value=draft.title;
    modal.querySelector('#faEdRecip').value='';
    modal.querySelector('#faEdAuthor').value='';
    modal.querySelector('#faEdDate').value=draft.shootDate;
    modal.querySelector('#faEdIntro').value='';
    fullRefresh();
  });

  modal.querySelector('#faEdTitle').addEventListener('input',function(){draft.title=this.value;syncPreview();});
  modal.querySelector('#faEdRecip').addEventListener('input',function(){draft.recipient=this.value;syncPreview();});
  modal.querySelector('#faEdAuthor').addEventListener('input',function(){draft.author=this.value;syncPreview();});
  modal.querySelector('#faEdIntro').addEventListener('input',function(){draft.intro=this.value;syncPreview();});
  modal.querySelector('#faEdDate').addEventListener('input',function(){
    draft.shootDate=this.value||todayIso();
    draft.items.forEach(function(it){
      var p=findPlace(it.id);
      if(p&&(!it.timeNote||/^일출\s/.test(it.timeNote))){
        var h=autoLightHint(p,draft.shootDate);
        if(h)it.timeNote=h;
      }
    });
    renderItems();syncPreview();
  });

  modal.querySelector('#faEdSearch').addEventListener('input',renderSearch);
  modal.querySelector('#faPropLoadFavBtn').addEventListener('click',function(){
    var favIds=(typeof state!=='undefined'&&Array.isArray(state.favorites))?state.favorites:[];
    if(!favIds.length){say('즐겨찾기에 저장된 장소가 없습니다.');return;}
    var added=0;
    favIds.forEach(function(id){
      if(draft.items.length>=5)return;
      if(draft.items.some(function(it){return String(it.id)===String(id);}))return;
      var p=findPlace(id);
      if(p){draft.items.push(makeItem(p,draft.items.length,draft.shootDate));added++;}
    });
    if(!added)say('이미 모두 담겼거나 최대 5곳이 찼습니다.');
    else say(added+'곳을 즐겨찾기에서 불러왔습니다.');
    fullRefresh();
  });

  resultsEl.addEventListener('click',function(e){
    var b=e.target&&e.target.closest?e.target.closest('[data-add-id]'):null;
    if(!b)return;
    if(draft.items.length>=5){say('제안서에는 최대 5곳까지 담을 수 있습니다.');return;}
    var p=findPlace(b.getAttribute('data-add-id'));
    if(!p)return;
    draft.items.push(makeItem(p,draft.items.length,draft.shootDate));
    fullRefresh();
  });

  itemsEl.addEventListener('input',function(e){
    var t=e.target;
    if(!t||!t.hasAttribute('data-field'))return;
    var idx=+t.getAttribute('data-idx'), f=t.getAttribute('data-field');
    if(draft.items[idx]){draft.items[idx][f]=t.value;syncPreview();}
  });
  itemsEl.addEventListener('change',function(e){
    var t=e.target;
    if(!t||!t.hasAttribute('data-field'))return;
    var idx=+t.getAttribute('data-idx'), f=t.getAttribute('data-field');
    if(draft.items[idx]){draft.items[idx][f]=t.value;syncPreview();}
  });
  itemsEl.addEventListener('click',function(e){
    var del=e.target&&e.target.closest?e.target.closest('[data-del]'):null;
    if(del){draft.items.splice(+del.getAttribute('data-del'),1);fullRefresh();return;}
    var mv=e.target&&e.target.closest?e.target.closest('[data-move]'):null;
    if(mv){
      var idx=+mv.getAttribute('data-idx'), d=+mv.getAttribute('data-move'), to=idx+d;
      if(to>=0&&to<draft.items.length){
        var tmp=draft.items[idx];draft.items[idx]=draft.items[to];draft.items[to]=tmp;
        fullRefresh();
      }
    }
  });
}

/* ------------------------------------------------------------------ 4개 화면 연동 */
function attachHomeBtn(){
  var strip=document.querySelector('.fa-home-workspace-strip');
  if(!strip||document.getElementById('faProposalHomeBtn'))return;
  var btns=strip.querySelector('.button-row, div:last-child');
  if(!btns)return;
  var btn=document.createElement('button');
  btn.type='button';btn.className='btn btn-outline btn-sm';btn.id='faProposalHomeBtn';
  btn.textContent='제안서 작성';
  btn.addEventListener('click',function(){openProposal([],{});});
  btns.appendChild(btn);
}

function attachCompareBtn(){
  var anchor=document.getElementById('comparePrint');
  if(!anchor||document.getElementById('faProposalCompareBtn'))return;
  var btn=document.createElement('button');
  btn.type='button';btn.className='btn btn-primary';btn.id='faProposalCompareBtn';
  btn.textContent='제안서 작성하기';
  btn.addEventListener('click',function(){
    var items=[];
    try{if(typeof comparedPlaceRecords==='function')items=comparedPlaceRecords();}catch(_e){}
    openProposal(items,{title:'촬영 로케이션 제안서'});
  });
  anchor.insertAdjacentElement('afterend',btn);
}

function projectSelectedPlaces(){
  var sec=document.getElementById('projSecLocations');
  if(!sec)return [];
  var ids={}, out=[];
  sec.querySelectorAll('[data-place-id],[data-candidate-id],[data-remove-candidate],[data-open-place],[data-place]').forEach(function(el){
    var id=el.getAttribute('data-place-id')||el.getAttribute('data-candidate-id')||el.getAttribute('data-remove-candidate')||el.getAttribute('data-open-place')||el.getAttribute('data-place');
    if(id&&!ids[id]){
      ids[id]=true;
      var p=findPlace(id);
      if(p)out.push(p);
    }
  });
  return out;
}

function attachProjectBtn(){
  var bar=document.querySelector('.project-footer-actions');
  if(!bar||document.getElementById('faProposalProjectBtn'))return;
  var btn=document.createElement('button');
  btn.type='button';btn.className='btn btn-outline';btn.id='faProposalProjectBtn';
  btn.textContent='제안서 작성하기';
  btn.addEventListener('click',function(){
    var titleEl=document.getElementById('projectTitle');
    var dateEl=document.getElementById('projectDate');
    openProposal(projectSelectedPlaces(),{
      title:(titleEl&&titleEl.value)||'촬영 로케이션 제안서',
      date:(dateEl&&dateEl.value)||''
    });
  });
  bar.appendChild(btn);
}

function attachDetailBtn(p){
  var bar=document.querySelector('.fa-detail-workflow-bar')||document.querySelector('.detail-action-row');
  if(!bar||document.getElementById('faProposalDetailBtn'))return;
  var btn=document.createElement('button');
  btn.type='button';btn.className='btn btn-outline';btn.id='faProposalDetailBtn';
  btn.textContent='제안서 작성';
  btn.addEventListener('click',function(){
    var target=p||findPlace(typeof currentId!=='undefined'?currentId:null);
    openProposal(target?[target]:[],{title:(target&&target.name)?(target.name+' · 로케이션 제안서'):'촬영 로케이션 제안서'});
  });
  bar.appendChild(btn);
}

function install(){
  if(typeof window.renderHome==='function'&&!window.renderHome.__faProp){
    var ph=window.renderHome;
    window.renderHome=function(){var r=ph.apply(this,arguments);try{attachHomeBtn();}catch(_e){}return r;};
    window.renderHome.__faProp=true;
  }
  if(typeof window.renderCompare==='function'&&!window.renderCompare.__faProp){
    var pc=window.renderCompare;
    window.renderCompare=function(){var r=pc.apply(this,arguments);try{attachCompareBtn();}catch(_e){}return r;};
    window.renderCompare.__faProp=true;
  }
  if(typeof window.renderProjects==='function'&&!window.renderProjects.__faProp){
    var pp=window.renderProjects;
    window.renderProjects=function(){var r=pp.apply(this,arguments);try{attachProjectBtn();}catch(_e){}return r;};
    window.renderProjects.__faProp=true;
  }
  if(typeof window.renderDetail==='function'&&!window.renderDetail.__faProp){
    var pd=window.renderDetail;
    window.renderDetail=function(p){var r=pd.apply(this,arguments);try{attachDetailBtn(p);}catch(_e){}return r;};
    window.renderDetail.__faProp=true;
  }
  try{attachHomeBtn();}catch(_e){}
}

install();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);
window.addEventListener('load',install);

window.__faClientProposal={version:VERSION,openProposal:openProposal,cleanVal:cleanVal};
})();
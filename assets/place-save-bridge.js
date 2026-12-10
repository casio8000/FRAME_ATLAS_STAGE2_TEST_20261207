(function(root){
'use strict';
const STATE_KEY='frameAtlas3Reference_v5';
const LEGACY_KEY='frameAtlas3Reference_v4';
const SOURCE_KEY='frameAtlas3FavoriteSources_v1';
const ITEMS_KEY='frameAtlas3SavedMediaItems_v1';
function parseState(){
  for(const key of [STATE_KEY,LEGACY_KEY]){
    try{
      const raw=localStorage.getItem(key);
      if(!raw)continue;
      const value=JSON.parse(raw);
      if(value&&typeof value==='object'&&!Array.isArray(value)&&value.app==='FRAME_ATLAS_3'){
        value.favorites=Array.isArray(value.favorites)?value.favorites.filter(x=>typeof x==='string'&&x.trim()):[];
        return value;
      }
    }catch(_e){}
  }
  return {app:'FRAME_ATLAS_3',schemaVersion:3,favorites:[]};
}
function parseSources(){try{const value=JSON.parse(localStorage.getItem(SOURCE_KEY)||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:{};}catch(_e){return {};}}
function parseItems(){try{const value=JSON.parse(localStorage.getItem(ITEMS_KEY)||'[]');return Array.isArray(value)?value.filter(x=>x&&x.key):[];}catch(_e){return [];}}
function saveItems(items){localStorage.setItem(ITEMS_KEY,JSON.stringify(items));}
function itemKeyFor(placeId,sourceType,sourceId){
  const t=String(sourceType||'').trim(),sid=String(sourceId||'').trim();
  if((t==='shootCase'||t==='editorial'||t==='locationReference')&&sid)return t+':'+sid;
  return 'place:'+String(placeId||'').trim();
}
function isSaved(placeId,sourceType,sourceId){
  const t=String(sourceType||'').trim(),sid=String(sourceId||'').trim();
  if((t==='shootCase'||t==='editorial'||t==='locationReference')&&sid){
    const k=t+':'+sid;
    return parseItems().some(x=>x.key===k);
  }
  const id=String(placeId||'').trim();
  return !!id&&parseState().favorites.includes(id);
}
function sourceLabel(placeId){const rows=parseSources()[String(placeId||'')];if(!Array.isArray(rows)||!rows.length)return '';const last=rows[rows.length-1]||{};return String(last.label||'').trim();}
function paintButton(button,saved){
  if(!button)return;
  button.classList.toggle('is-saved',!!saved);
  button.setAttribute('aria-pressed',String(!!saved));
  const placeName=String(button.dataset.faSaveSourceLabel||button.dataset.faSavePlaceName||'장소').trim();
  const label=saved?placeName+' 저장 해제':placeName+' 저장';
  button.setAttribute('aria-label',label);button.title=label;
  const heart=button.querySelector('.fa-place-save-heart');
  if(heart){heart.textContent=saved?'♥':'♡';}
  else if(button.dataset.faSaveIcon==='1'||button.classList.contains('fa-card-place-save-button')){button.innerHTML='<span class="fa-place-save-heart" aria-hidden="true">'+(saved?'♥':'♡')+'</span>';}
  else{button.textContent=saved?'♥':'♡';}
}
function refreshButtons(placeId){
  const all=document.querySelectorAll('[data-fa-save-place],[data-fa-save-source-id]');
  all.forEach(button=>{
    const st=button.dataset.faSaveSourceType||'',sid=button.dataset.faSaveSourceId||'',pid=button.dataset.faSavePlace||'';
    if(placeId!==undefined&&pid!==String(placeId)&&itemKeyFor(pid,st,sid)!==String(placeId))return;
    paintButton(button,isSaved(pid,st,sid));
  });
}
let toastNode=null,toastTimer=0;
function notify(message){try{if(!toastNode){toastNode=document.createElement('div');toastNode.className='fa-place-save-toast';toastNode.setAttribute('role','status');toastNode.setAttribute('aria-live','polite');document.body.appendChild(toastNode);}toastNode.textContent=message;toastNode.classList.add('is-visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastNode&&toastNode.classList.remove('is-visible'),2200);}catch(_e){}}
function writeSourcesForSave(id,source){
  if(!source||typeof source!=='object'||!id)return;
  const all=parseSources(),rows=Array.isArray(all[id])?all[id]:[];
  const type=String(source.type||'reference'),sourceId=String(source.id||'');
  const exists=rows.some(x=>x&&x.type===type&&String(x.id||'')===sourceId);
  if(!exists)rows.push({type,id:sourceId,label:String(source.label||(type==='editorial'?'에디토리얼에서 저장':type==='shootCase'?'촬영사례에서 저장':'참고자료에서 저장')),role:String(source.role||''),savedAt:new Date().toISOString()});
  all[id]=rows.slice(-12);localStorage.setItem(SOURCE_KEY,JSON.stringify(all));
}
function save(placeId,source){
  const id=String(placeId||'').trim();
  const s=source&&typeof source==='object'?source:{};
  const st=String(s.type||'').trim(),sid=String(s.id||'').trim();
  const key=itemKeyFor(id,st,sid);
  try{
    if((st==='shootCase'||st==='editorial'||st==='locationReference')&&sid){
      const items=parseItems().filter(x=>x.key!==key);
      items.push({key,type:st,id:sid,placeId:id,title:String(s.label||sid),thumb:String(s.thumb||''),sourceUrl:String(s.sourceUrl||''),url:String(s.url||(st==='shootCase'?'shoot-case-library.html?record='+encodeURIComponent(sid):st==='locationReference'?'shoot-case-library.html?reference='+encodeURIComponent(sid)+'#locationReferenceSection':'editorial-reference-gallery.html?record='+encodeURIComponent(sid))),savedAt:new Date().toISOString()});
      saveItems(items);
    }else if(id){
      const state=parseState();
      state.favorites=state.favorites.filter(x=>x!==id).concat(id);
      const serialized=JSON.stringify(state);localStorage.setItem(STATE_KEY,serialized);
      try{writeSourcesForSave(id,s);}catch(_e){}
    }
    refreshButtons();try{window.dispatchEvent(new CustomEvent('fa:saved-items-changed',{detail:{placeId:id,sourceType:st,sourceId:sid,saved:true}}));}catch(_e){}notify(st==='editorial'?'에디토리얼을 저장 목록에 추가했습니다.':st==='shootCase'?'촬영사례를 저장 목록에 추가했습니다.':st==='locationReference'?'참고자료를 저장 목록에 추가했습니다.':'메인 화면의 저장 목록에 추가했습니다.');
    return {ok:true,saved:true};
  }catch(error){notify('저장하지 못했습니다. 브라우저의 개인 기록 저장 공간을 확인해 주세요.');return {ok:false,reason:String(error&&error.message||error)};}
}
function unsave(placeId,source){
  const id=String(placeId||'').trim();
  const s=source&&typeof source==='object'?source:{};
  const st=String(s.type||'').trim(),sid=String(s.id||'').trim();
  const key=itemKeyFor(id,st,sid);
  try{
    if((st==='shootCase'||st==='editorial'||st==='locationReference')&&sid){
      const items=parseItems().filter(x=>x.key!==key);
      saveItems(items);
    }else if(id){
      const state=parseState();state.favorites=state.favorites.filter(x=>x!==id);
      localStorage.setItem(STATE_KEY,JSON.stringify(state));
      try{const all=parseSources();delete all[id];if(Object.keys(all).length)localStorage.setItem(SOURCE_KEY,JSON.stringify(all));else localStorage.removeItem(SOURCE_KEY);}catch(_e){}
    }
    refreshButtons();try{window.dispatchEvent(new CustomEvent('fa:saved-items-changed',{detail:{placeId:id,sourceType:st,sourceId:sid,saved:false}}));}catch(_e){}notify(st==='editorial'?'에디토리얼 저장을 해제했습니다.':st==='shootCase'?'촬영사례 저장을 해제했습니다.':st==='locationReference'?'참고자료 저장을 해제했습니다.':'메인 화면의 저장 목록에서 해제했습니다.');return {ok:true,saved:false};
  }catch(error){notify('저장 해제에 실패했습니다. 기존 저장 기록은 보존했습니다.');return {ok:false,reason:String(error&&error.message||error)};}
}
function toggle(placeId,source){
  const s=source&&typeof source==='object'?source:{};
  return isSaved(placeId,s.type,s.id)?unsave(placeId,s):save(placeId,s);
}
root.FRAME_ATLAS_PLACE_SAVE_BRIDGE={isSaved,save,unsave,toggle,refreshButtons,getSourceLabel:sourceLabel,getSavedItems:parseItems,storageKey:STATE_KEY,sourceStorageKey:SOURCE_KEY,itemsStorageKey:ITEMS_KEY};
document.addEventListener('click',event=>{
  const button=event.target&&event.target.closest?event.target.closest('[data-fa-save-place],[data-fa-save-source-id]'):null;
  if(!button)return;
  event.preventDefault();event.stopPropagation();
  const id=button.dataset.faSavePlace||'';
  const source={type:button.dataset.faSaveSourceType||'reference',id:button.dataset.faSaveSourceId||'',label:button.dataset.faSaveSourceLabel||'',role:button.dataset.faSaveRole||'',thumb:button.dataset.faSaveThumb||'',sourceUrl:button.dataset.faSaveSourceUrl||''};
  toggle(id,source);
});
window.addEventListener('storage',event=>{if(event.key===STATE_KEY||event.key===SOURCE_KEY||event.key===ITEMS_KEY)refreshButtons();});
document.addEventListener('DOMContentLoaded',()=>refreshButtons());
})(typeof window!=='undefined'?window:globalThis);

/* C-13 / C-14 safe workflow v1.
 * In-memory proposals only. Never mutates Place, ShootCase, Reference or relation source data.
 * Exported file is a review patch proposal and requires a separate approval/application step.
 */
(function(root){
 'use strict';
 if(!root)return;
 var FIELDS={
  place:['name','region','category','address','summary','officialUrl','openingStatus','shootingPermission','parking','fee','notes'],
  shootCase:['title','publication','date','placeName','sourceUrl','locationProofStatus','proofLabel','locationEvidence','shootingPoint','composition','lighting','styling','rightsNote','shootingPermissionNote'],
  locationReference:['name','region','category','address','evidenceSummary','verificationLimit','qualificationStatus','statusLabel']
 };
 var TYPES={place:'장소(Place)',shootCase:'촬영 사례(ShootCase)',locationReference:'장소 참고자료(Reference)'};
 var CLASSES={
  A:'A · 실제 장소 확인, Place 연결 후보',
  B:'B · 비공개·특수 장소, 공개 Place 분리',
  C:'C · 실제 촬영이나 구체 장소 미상',
  D:'D · 에디토리얼·무드 참고자료',
  E:'E · 중복 의심, 비교 전 보류'
 };
 var c13=[],c14=[];
 function clean(v,max){return String(v==null?'':v).trim().slice(0,max||4000);}
 function safeUrl(v){try{var u=new URL(clean(v,2048));return ['http:','https:'].indexOf(u.protocol)>=0&&!u.username&&!u.password?u.href:'';}catch(_e){return '';}}
 function collection(type){
  if(type==='place')return [].concat(root.FRAME_ATLAS_DATA&&Array.isArray(root.FRAME_ATLAS_DATA.places)?root.FRAME_ATLAS_DATA.places:[],Array.isArray(root.FRAME_ATLAS_ADDITIONS)?root.FRAME_ATLAS_ADDITIONS:[]);
  if(type==='shootCase')return Array.isArray(root.FRAME_ATLAS_ACTUAL_SHOOT_CASES)?root.FRAME_ATLAS_ACTUAL_SHOOT_CASES:[];
  if(type==='locationReference')return Array.isArray(root.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES)?root.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES:[];
  return [];
 }
 function idFor(type,row){return type==='locationReference'?String(row&&row.refId||''):String(row&&row.id||'');}
 function findRecord(type,id){id=clean(id,256);return collection(type).find(function(row){return idFor(type,row)===id;})||null;}
 function currentValue(row,field){if(!row||!Object.prototype.hasOwnProperty.call(row,field))return '';var v=row[field];if(v&&typeof v==='object')return JSON.stringify(v,null,2);return String(v==null?'':v);}
 function validateC13(input){
  input=input||{};var type=clean(input.entityType,40),id=clean(input.entityId,256),field=clean(input.field,80),value=String(input.proposedValue==null?'':input.proposedValue),source=safeUrl(input.sourceUrl),reason=clean(input.reason,2000),errors=[];
  if(!FIELDS[type])errors.push('편집 대상 유형이 올바르지 않습니다.');
  var target=FIELDS[type]&&findRecord(type,id);
  if(!id||!target)errors.push('대상 ID가 원본 데이터에 존재하지 않습니다.');
  if(!FIELDS[type]||FIELDS[type].indexOf(field)<0)errors.push('허용 목록에 없는 필드입니다.');
  if(!value.trim())errors.push('변경 제안 값이 비어 있습니다.');
  if(!source)errors.push('근거 출처 URL은 http 또는 https 주소여야 합니다.');
  if(!reason)errors.push('변경 사유를 입력해야 합니다.');
  return {valid:errors.length===0,errors:errors,target:target,record:{entityType:type,entityId:id,field:field,beforeValue:target?currentValue(target,field):'',proposedValue:value,sourceUrl:source,reason:reason,createdAt:new Date().toISOString(),proposalOnly:true}};
 }
 function validateC14(input){
  input=input||{};var caseId=clean(input.caseId,256),classification=clean(input.classification,4).toUpperCase(),placeId=clean(input.placeId,256),evidence=safeUrl(input.evidenceUrl),reason=clean(input.reason,2000),errors=[];
  var target=findRecord('shootCase',caseId);
  if(!target)errors.push('촬영 사례 ID가 원본 목록에 존재하지 않습니다.');
  if(!Object.prototype.hasOwnProperty.call(CLASSES,classification))errors.push('분류는 A~E 중 하나여야 합니다.');
  if(classification==='A'){
   if(!placeId||!findRecord('place',placeId))errors.push('A 분류는 실제 Place ID가 필요합니다.');
   if(!evidence)errors.push('A 분류는 장소 연결 근거 URL이 필요합니다.');
  }else if(placeId){errors.push('B~E 분류는 공개 Place ID를 연결하지 않고 별도 상태로 보존합니다.');}
  if(!reason)errors.push('분류 사유를 입력해야 합니다.');
  if(input.evidenceUrl&&!evidence)errors.push('근거 URL 형식이 올바르지 않습니다.');
  return {valid:errors.length===0,errors,target,record:{caseId:caseId,caseTitle:String(target&&target.title||''),classification:classification,classificationLabel:CLASSES[classification]||'',placeId:classification==='A'?placeId:'',evidenceUrl:evidence,reason:reason,createdAt:new Date().toISOString(),proposalOnly:true}};
 }
 function snapshot(){return {schema:'FRAME_ATLAS_C13_C14_PROPOSAL_V1',proposalOnly:true,sourceBuild:root.__FRAME_ATLAS_BUILD__||'unknown',exportedAt:new Date().toISOString(),counts:{c13:c13.length,c14:c14.length},c13Changes:c13.slice(),c14Classifications:c14.slice(),applicationPolicy:'No automatic application. Review diff, validate IDs/evidence, create backup, and obtain explicit approval before applying.'};}
 function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]);});}
 function ensureStyle(){if(!root.document||root.document.getElementById('fa-c13c14-style'))return;var style=root.document.createElement('style');style.id='fa-c13c14-style';style.textContent='.fa-c13c14-panel{margin-top:16px}.fa-c13c14-panel>p{color:var(--muted);font-size:12px;line-height:1.7}.fa-c13c14-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:14px}.fa-c13c14-block{min-width:0;padding:14px;border:1px solid var(--line);border-radius:13px;background:var(--soft)}.fa-c13c14-block h3{margin:0 0 12px;font-size:14px}.fa-c13c14-fields{display:grid;grid-template-columns:1fr;gap:9px}.fa-c13c14-fields label{display:grid;gap:5px;font-size:11px;font-weight:800;color:var(--ink)}.fa-c13c14-fields textarea{min-height:72px;resize:vertical}.fa-c13c14-block .button-row{margin-top:11px}.fa-c13c14-summary{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:14px 0;padding:12px;border:1px solid var(--line);border-radius:12px}.fa-c13c14-summary>div{display:flex;flex-direction:column;min-width:78px}.fa-c13c14-summary strong{font-size:22px}.fa-c13c14-summary span,.fa-c13c14-item small{font-size:10px;color:var(--muted)}.fa-c13c14-summary .btn{margin-left:auto}.fa-c13c14-list{display:grid;gap:8px}.fa-c13c14-item{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5px 12px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--panel)}.fa-c13c14-item b,.fa-c13c14-item span,.fa-c13c14-item small{grid-column:1;overflow-wrap:anywhere}.fa-c13c14-item button{grid-column:2;grid-row:1/4;align-self:center}.fa-c13c14-item span{font-size:11px;line-height:1.5}.fa-c13c14-block .note-small{font-size:10px;line-height:1.6;color:var(--muted)}@media(max-width:760px){.fa-c13c14-grid{grid-template-columns:1fr}.fa-c13c14-summary .btn{width:100%;margin-left:0}.fa-c13c14-item{grid-template-columns:minmax(0,1fr)}.fa-c13c14-item button{grid-column:1;grid-row:auto;justify-self:start}}';root.document.head.appendChild(style);}
 function panelMarkup(){return '<article class="more-card fa-c13-c14-panel" id="faC13C14Workflow"><div class="panel-kicker">C-13 / C-14 · VERIFIED PROPOSAL WORKFLOW</div><h2>데이터 편집안·촬영 사례 분류</h2><p>원본 Place·ShootCase·Reference와 관계 데이터는 수정하지 않습니다. 변경안만 임시 작성하고 검증한 뒤 JSON으로 내보냅니다. 내보낸 파일도 승인 전에는 원본에 적용되지 않습니다.</p><div class="fa-c13c14-grid"><section class="fa-c13c14-block"><h3>C-13 · 장소·사례·참고자료 변경안</h3><div class="fa-c13c14-fields"><label>대상 유형<select class="select" id="faC13Type"><option value="place">장소(Place)</option><option value="shootCase">촬영 사례(ShootCase)</option><option value="locationReference">장소 참고자료(Reference)</option></select></label><label>고정 ID<input class="input" id="faC13Id" list="faC13IdList" placeholder="기존 ID 입력" autocomplete="off"><datalist id="faC13IdList"></datalist></label><label>변경 필드<select class="select" id="faC13Field"></select></label><label>변경 제안 값<textarea class="input" id="faC13Value" rows="3" placeholder="변경하려는 값"></textarea></label><label>근거 출처 URL<input class="input" id="faC13Source" type="url" placeholder="https://..."></label><label>변경 사유<textarea class="input" id="faC13Reason" rows="2" placeholder="왜 수정이 필요한지"></textarea></label></div><div class="button-row"><button type="button" class="btn btn-primary" id="faC13Add">변경안 검증 후 임시 추가</button></div><p class="note-small" id="faC13Status" role="status">원본을 읽기 전용으로 조회합니다. 삭제·ID 변경·병합·자동 적용은 지원하지 않습니다.</p></section><section class="fa-c13c14-block"><h3>C-14 · 촬영 사례 연결 상태 분류</h3><div class="fa-c13c14-fields"><label>촬영 사례 고정 ID<input class="input" id="faC14CaseId" list="faC14CaseIdList" placeholder="기존 ShootCase ID 입력" autocomplete="off"><datalist id="faC14CaseIdList"></datalist></label><label>분류<select class="select" id="faC14Class"><option value="A">A · 장소 확인, Place 연결 후보</option><option value="B">B · 비공개·특수 장소</option><option value="C">C · 실제 촬영, 구체 장소 미상</option><option value="D">D · 에디토리얼·무드 참고</option><option value="E">E · 중복 의심, 비교 전 보류</option></select></label><label id="faC14PlaceWrap">연결 후보 Place ID<input class="input" id="faC14PlaceId" list="faC14PlaceIdList" placeholder="A 분류만 입력"><datalist id="faC14PlaceIdList"></datalist></label><label>장소 확인 근거 URL<input class="input" id="faC14Evidence" type="url" placeholder="https://..."></label><label>분류 사유<textarea class="input" id="faC14Reason" rows="2" placeholder="근거 및 판단 사유"></textarea></label></div><div class="button-row"><button type="button" class="btn btn-primary" id="faC14Add">분류안 검증 후 임시 추가</button></div><p class="note-small" id="faC14Status" role="status">A만 공개 Place 연결 후보를 허용합니다. B~E는 비공개·미상·참고·중복 보류 상태로 분리합니다.</p></section></div><div class="fa-c13c14-summary"><div><strong id="faC13Count">0</strong><span>C-13 변경안</span></div><div><strong id="faC14Count">0</strong><span>C-14 분류안</span></div><button type="button" class="btn btn-outline" id="faC13C14Export" disabled>검토용 JSON 내보내기</button></div><div class="fa-c13c14-list" id="faC13C14List" aria-live="polite"></div><p class="note-small">주의: 변경안은 현재 페이지 메모리에만 임시 보관되며 새로고침하면 사라집니다. 먼저 JSON으로 내보내 별도 보관하세요. 실제 적용은 변경 전후 비교·백업·사용자 승인 단계를 거쳐야 합니다.</p></article>';}
 function fillDatalist(id,rows,type){var el=root.document.getElementById(id);if(!el)return;el.innerHTML=rows.slice(0,1200).map(function(row){var v=idFor(type,row),label=type==='shootCase'?row.title:type==='place'?row.name:row.name;if(!v)return'';return '<option value="'+esc(v)+'">'+esc(label||'')+'</option>';}).join('');}
 function updateC13Fields(){var type=root.document.getElementById('faC13Type'),field=root.document.getElementById('faC13Field'),id=root.document.getElementById('faC13Id');if(!type||!field)return;field.innerHTML=FIELDS[type.value].map(function(k){return '<option value="'+esc(k)+'">'+esc(k)+'</option>';}).join('');fillDatalist('faC13IdList',collection(type.value),type.value);if(id)id.placeholder=type.value==='place'?'Place ID 입력':type.value==='shootCase'?'ShootCase ID 입력':'Reference refId 입력';}
 function renderQueue(){var count1=root.document.getElementById('faC13Count'),count2=root.document.getElementById('faC14Count'),exportBtn=root.document.getElementById('faC13C14Export'),list=root.document.getElementById('faC13C14List');if(count1)count1.textContent=String(c13.length);if(count2)count2.textContent=String(c14.length);if(exportBtn)exportBtn.disabled=!(c13.length||c14.length);if(!list)return;var out=[];c13.forEach(function(x,i){out.push('<div class="fa-c13c14-item"><b>C-13 · '+esc(x.entityId)+' / '+esc(x.field)+'</b><span>'+esc(x.beforeValue||'(기존 값 없음)')+' → '+esc(x.proposedValue)+'</span><small>근거: '+esc(x.sourceUrl)+'</small><button type="button" data-c13-remove="'+i+'" class="btn btn-outline">안 제거</button></div>');});c14.forEach(function(x,i){out.push('<div class="fa-c13c14-item"><b>C-14 · '+esc(x.caseId)+' / '+esc(x.classificationLabel)+'</b><span>'+(x.placeId?'Place 후보 '+esc(x.placeId):'공개 Place 미연결')+' · '+esc(x.reason)+'</span><small>'+(x.evidenceUrl?'근거: '+esc(x.evidenceUrl):'근거 URL 미첨부')+'</small><button type="button" data-c14-remove="'+i+'" class="btn btn-outline">안 제거</button></div>');});list.innerHTML=out.length?out.join(''):'<p class="note-small">아직 임시 변경안이 없습니다.</p>';}
 function bind(panel){
  if(panel.dataset.bound==='1')return;panel.dataset.bound='1';
  fillDatalist('faC14CaseIdList',collection('shootCase'),'shootCase');fillDatalist('faC14PlaceIdList',collection('place'),'place');updateC13Fields();
  var type=panel.querySelector('#faC13Type');type.addEventListener('change',updateC13Fields);
  panel.querySelector('#faC14Class').addEventListener('change',function(){var a=this.value==='A',wrap=panel.querySelector('#faC14PlaceWrap');wrap.hidden=!a;panel.querySelector('#faC14PlaceId').disabled=!a;});
  panel.querySelector('#faC13Add').addEventListener('click',function(){var result=validateC13({entityType:panel.querySelector('#faC13Type').value,entityId:panel.querySelector('#faC13Id').value,field:panel.querySelector('#faC13Field').value,proposedValue:panel.querySelector('#faC13Value').value,sourceUrl:panel.querySelector('#faC13Source').value,reason:panel.querySelector('#faC13Reason').value});var status=panel.querySelector('#faC13Status');if(!result.valid){status.textContent=result.errors.join(' ');status.style.color='#b45309';return;}c13.push(result.record);status.textContent='변경안을 임시 목록에 추가했습니다. 원본 데이터는 변경하지 않았습니다.';status.style.color='';panel.querySelector('#faC13Value').value='';panel.querySelector('#faC13Reason').value='';renderQueue();});
  panel.querySelector('#faC14Add').addEventListener('click',function(){var result=validateC14({caseId:panel.querySelector('#faC14CaseId').value,classification:panel.querySelector('#faC14Class').value,placeId:panel.querySelector('#faC14PlaceId').value,evidenceUrl:panel.querySelector('#faC14Evidence').value,reason:panel.querySelector('#faC14Reason').value});var status=panel.querySelector('#faC14Status');if(!result.valid){status.textContent=result.errors.join(' ');status.style.color='#b45309';return;}c14.push(result.record);status.textContent='분류안을 임시 목록에 추가했습니다. 관계 원본은 변경하지 않았습니다.';status.style.color='';panel.querySelector('#faC14Reason').value='';renderQueue();});
  panel.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-c13-remove],[data-c14-remove]');if(!b)return;if(b.hasAttribute('data-c13-remove'))c13.splice(Number(b.dataset.c13Remove),1);else c14.splice(Number(b.dataset.c14Remove),1);renderQueue();});
  panel.querySelector('#faC13C14Export').addEventListener('click',function(){var data=snapshot(),blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=root.document.createElement('a');a.href=url;a.download='FRAME_ATLAS_C13_C14_PROPOSALS_'+new Date().toISOString().slice(0,10)+'.json';root.document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},1000);});
  renderQueue();
 }
 function mount(){if(!root.document)return;ensureStyle();var host=root.document.querySelector('.more-area');if(!host)return;var panel=host.querySelector('#faC13C14Workflow');if(!panel){var wrap=host.querySelector('.more-grid')||host;var temp=root.document.createElement('div');temp.innerHTML=panelMarkup();panel=temp.firstElementChild;wrap.appendChild(panel);}bind(panel);}
 var prior=root.renderMore;
 if(typeof prior==='function'&&!prior.__faC13C14Wrapped){var wrapped=function(){var result=prior.apply(this,arguments);try{mount();}catch(e){console.error('[FRAME ATLAS C13/C14] panel mount failed',e);}return result;};wrapped.__faC13C14Wrapped=true;root.renderMore=wrapped;}
 if(root.document){if(root.document.readyState==='loading')root.document.addEventListener('DOMContentLoaded',mount,{once:true});else setTimeout(mount,0);}
 root.FRAME_ATLAS_C13_C14_WORKFLOW={version:'1.0',fields:FIELDS,classes:CLASSES,validateC13:validateC13,validateC14:validateC14,getSnapshot:snapshot,getDrafts:function(){return snapshot();},resetDrafts:function(){c13=[];c14=[];renderQueue();}};
 if(typeof module!=='undefined'&&module.exports)module.exports=root.FRAME_ATLAS_C13_C14_WORKFLOW;
})(typeof window!=='undefined'?window:typeof globalThis!=='undefined'?globalThis:null);

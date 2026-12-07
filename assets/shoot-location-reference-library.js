(() => {
'use strict';
const cases=Array.isArray(window.FRAME_ATLAS_ACTUAL_SHOOT_CASES)?window.FRAME_ATLAS_ACTUAL_SHOOT_CASES:[];
const locationReferences=Array.isArray(window.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES)?window.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES:[];
const $=id=>document.getElementById(id);
const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const safeURL=(value,base='')=>{const raw=String(value??'').trim();if(!raw)return '';try{if(/^(?:https?:)?\/\//i.test(raw)){const u=new URL(raw,location.href);return ['http:','https:'].includes(u.protocol)?u.href:'';}const page=String(base??'').trim();if(!/^https?:\/\//i.test(page))return '';const b=new URL(page);if(!['http:','https:'].includes(b.protocol))return '';const u=new URL(raw,b);return ['http:','https:'].includes(u.protocol)?u.href:'';}catch(_){return '';}};
// Image source validation is deliberately stricter than link validation: a web page can be a valid citation but never an <img> source.
const safeImageURL=(value,base='')=>{const url=safeURL(value,base);if(!url)return '';try{const u=new URL(url);if(/\.html?$/i.test(u.pathname))return '';if(/(?:^|\/)(?:shoot-case-library|editorial-reference-gallery|index)\.html?$/i.test(u.pathname))return '';return ['http:','https:'].includes(u.protocol)?u.href:'';}catch(_){return '';}};
let refFilter='all';
const requestedReference=new URLSearchParams(location.search).get('reference')||'';
function referenceSearchable(r){return [r.refId,r.typeLabel,r.name,r.region,r.category,r.address,r.locationProof,r.evidenceSummary,r.evidenceLocator,r.verificationLimit,r.statusLabel,r.sourceLineage,r.sourceType,r.placeMasterMatchNames,r.masterStatus,r.evidenceStatus,r.permissionStatus,r.rightsStatus,...(r.sourceUrls||[]),...(r.sourceRefs||[]),...(r.sources||[]).flatMap(x=>[x.publisher_or_owner,x.title_or_claim,x.supports,x.limitations,x.evidence_grade])].join(' ').toLocaleLowerCase('ko-KR');}
// Resolve reference image asset IDs against their exact originating case assets.
// No matching by venue name, label, or shared publisher is permitted.
const referenceAssetRegistry=new Map();
for(const c of cases){for(const key of ['actualShootImageAssets','placeImageAssets','moodReferenceAssets']){for(const a of (Array.isArray(c[key])?c[key]:[])){const id=String(a?.assetId||'').trim();const url=safeImageURL(a?.imageUrl||a?.url,a?.sourcePageUrl||a?.sourceUrl||c.sourceUrl||'');if(id&&url&&!referenceAssetRegistry.has(id))referenceAssetRegistry.set(id,{assetId:id,url,sourcePageUrl:safeURL(a.sourcePageUrl||a.sourceUrl||c.sourceUrl),type:a.imageType||(key==='actualShootImageAssets'?'ACTUAL_SHOOT_IMAGE':key==='moodReferenceAssets'?'MOOD_REFERENCE_IMAGE':'PLACE_REFERENCE_IMAGE'),caption:a.caption||a.placeName||c.title,auditStatus:a.auditStatus||'',rightsStatus:a.rightsStatus||a.assignmentNote||''});}}}
function referenceImageAssetsFor(r){
 const raw=[];
 if(r.refId==='X-EXT-BLAUER-HONGJE-YUYEON')raw.push({url:"https://mediahub.seoul.go.kr/wp-content/uploads/editor/images/000376/0H1A8463.jpg",sourcePageUrl:"https://mediahub.seoul.go.kr/archives/1503291",type:'PLACE_REFERENCE_IMAGE',caption:'서울시 미디어허브 · 홍제유연 현장 사진 (임중빈) · 캠페인 촬영컷 아님'});
 if(r.refId==='R-PL-053')raw.push({url:'https://ametage.com/images/sets/b/b-15.jpg',sourcePageUrl:'https://ametage.com/',type:'PLACE_REFERENCE_IMAGE',caption:'AMETAGE STUDIO 공식 B세트 사진 · 촬영컷 아님'});
 if(r.refId==='R03-KTO-12-INCHEON-ASIAD')raw.push({url:'https://www.insiseol.or.kr/sport/asiad/img/contents/facility.jpg',sourcePageUrl:'https://www.insiseol.or.kr/sport/asiad/introduce/facility.jsp',type:'PLACE_REFERENCE_IMAGE',caption:'인천시설공단 공식 시설 사진 · 촬영컷 아님'});
 if(Array.isArray(r.referenceImageAssets))raw.push(...r.referenceImageAssets);
 for(const id of (Array.isArray(r.referenceImageAssetIds)?r.referenceImageAssetIds:[])){const found=referenceAssetRegistry.get(String(id));if(found)raw.push(found);}
 if(r.referenceImageUrl)raw.push({assetId:(r.referenceImageAssetIds||[])[0]||'',url:r.referenceImageUrl,sourcePageUrl:r.referenceImageSourceUrl||'',type:r.referenceImageType||'PLACE_REFERENCE_IMAGE',caption:r.referenceImageCaption||'',auditStatus:r.referenceImageAuditStatus||'',rightsStatus:r.rightsStatus||''});
 const seen=new Set();
 return raw.map(a=>{const sourcePageUrl=safeURL(a.sourcePageUrl||r.referenceImageSourceUrl||(Array.isArray(r.sourceUrls)?r.sourceUrls[0]:''));return {...a,sourcePageUrl,url:safeImageURL(a.url||a.imageUrl||'',sourcePageUrl)};}).filter(a=>{if(!a.url)return false;const k=a.assetId||a.url;if(seen.has(k))return false;seen.add(k);return true;});
}
function imageTypeLabel(type){return type==='ACTUAL_SHOOT_IMAGE'?'실제 촬영 이미지 · 사례 참고':type==='MOOD_REFERENCE_IMAGE'?'분위기 참고':'장소 자체 참고';}
const QA7_MISSING_PRIMARY=new Set();
const QA7_REPAIRED_EXTRA={
 'R-PL-053':{url:"https://ametage.com/images/sets/b/b-s01-01.jpg",sourcePageUrl:'https://ametage.com/',type:'PLACE_REFERENCE_IMAGE',caption:'AMETAGE 공식 B세트 전경'},
 'X-EXT-BLAUER-HONGJE-YUYEON':{url:"https://mediahub.seoul.go.kr/wp-content/uploads/editor/images/000376/0H1A8468.jpg",sourcePageUrl:'https://mediahub.seoul.go.kr/archives/1503291',type:'PLACE_REFERENCE_IMAGE',caption:'서울시 미디어허브 · 홍제유연 통행로 (임중빈) · 촬영컷 아님'}
};
const QA7_OLD_EXTRA=new Set([...Object.keys(QA7_REPAIRED_EXTRA),'R03-KTO-12-INCHEON-ASIAD']);
function refCard(r){
 const isShoot=r.type==='shoot-location-reference',isExternal=r.type==='external-place-reference',isCandidate=r.type==='scouting-candidate';
 let tone=isCandidate?'is-candidate':(/보류|미확정|검토 중|비공개|미확인/.test(r.statusLabel||'')?'is-review':'is-confirmed');
 if(/보류|미확인/.test(r.statusLabel||''))tone='is-hold';
 const category=r.typeLabel||(isShoot?'실제 촬영지 참고':isExternal?'외부 장소·시설 참고':'과거 장소 탐색 후보');
 const status=escapeHTML(r.statusLabel||'상태 미분류');
 const address=r.address?`<div class="location-ref-address"><b>주소·위치</b> · ${escapeHTML(r.address)}</div>`:'<div class="location-ref-address">주소·촬영 세부 위치 미기재</div>';
 const proof=r.evidenceSummary||r.locationProof||r.sourceEvidenceSummary||'';
 const evidence=proof?`<div class="location-ref-evidence">${escapeHTML(proof)}</div>`:'';
 const proofRaw=String(r.actualShootEvidenceStatus||r.evidenceStatus||'');
 const proofStatus=/NOT_ESTABLISHED/.test(proofRaw)?'이번 제출 자료에서는 실제 촬영 사실을 입증하지 못한 장소 탐색 후보':/EXTERNAL_REFERENCE_IS_NOT_SHOOT_PROOF/.test(proofRaw)?'장소·시설 참고자료이며 이 자료 자체는 실제 촬영 증거가 아님':/SEE_RELATED_SHOOTCASE_RECORDS/.test(proofRaw)?'관련 촬영 사례와 별도 대조 필요 · 장소 참고자료만으로 실제 촬영을 확정하지 않음':/OFFICIAL_KTO_GUIDE_LINKED/.test(proofRaw)?'공식 관광 안내서의 작품-촬영지 연결 확인 · 컷별 정확한 지점은 미확인':proofRaw;
 const proofStatusHtml=proofStatus?`<div class="location-ref-meta"><b>촬영 근거 상태</b> · ${escapeHTML(proofStatus)}</div>`:'';
 const limit=r.verificationLimit?`<div class="location-ref-limits">확인 한계 · ${escapeHTML(r.verificationLimit)}</div>`:'';
 const noShootProof=isCandidate||/NOT.*SHOOT|NOT_ESTABLISHED|NOT.*PROOF/.test(String(r.evidenceStatus||r.actualShootEvidenceStatus||''))||/촬영 증거가 아님/.test(String(r.statusLabel||''));
 const noShootBadge=noShootProof?'<span class="location-ref-status is-candidate">촬영 사례 근거 미확인 · 장소 참고용</span>':'';
 const urls=Array.isArray(r.sourceUrls)?r.sourceUrls:[];
 const sourceRecords=Array.isArray(r.sources)?r.sources:[];
 const sourceLinks=sourceRecords.length?sourceRecords.map(x=>{const href=safeURL(x.url);return href?`<a class="location-ref-source" href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer">${escapeHTML([x.publisher_or_owner,x.title_or_claim].filter(Boolean).join(' · ')||x.source_id)} ↗</a>`:''}).filter(Boolean).slice(0,4).join(''):urls.map((u,i)=>{const href=safeURL(u);return href?`<a class="location-ref-source" href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer">${urls.length>1?`출처 ${i+1}`:'출처 원문'} ↗</a>`:''}).filter(Boolean).slice(0,3).join('');
 const registeredAssets=referenceImageAssetsFor(r);
 const priorityRef=Array.isArray(window.FRAME_ATLAS_PRIORITY_REFERENCE_IDS)&&window.FRAME_ATLAS_PRIORITY_REFERENCE_IDS.includes(r.refId);
 const archiveAssets=QA7_MISSING_PRIMARY.has(r.refId)?registeredAssets:QA7_OLD_EXTRA.has(r.refId)?registeredAssets.slice(1):[];
 const imageAssets=QA7_MISSING_PRIMARY.has(r.refId)?[]:QA7_OLD_EXTRA.has(r.refId)?[...registeredAssets.slice(0,1),...(QA7_REPAIRED_EXTRA[r.refId]?[QA7_REPAIRED_EXTRA[r.refId]]:[])]:registeredAssets;
 const archivedImageLinks=archiveAssets.map(a=>`<a href="${escapeHTML(a.sourcePageUrl||a.url)}" target="_blank" rel="noopener noreferrer">기존 출처 ↗</a> <a href="${escapeHTML(a.url)}" target="_blank" rel="noopener noreferrer">기존 이미지 URL ↗</a>`).join('<br>');
 const imageKind=String(r.referenceImageType||imageAssets[0]?.type||'');
 const imageLabel=imageTypeLabel(imageKind);
 const imageAlt=imageKind==='ACTUAL_SHOOT_IMAGE'?'실제 촬영 사례 이미지':imageKind==='MOOD_REFERENCE_IMAGE'?'분위기 참고 이미지':'장소 자체 참고 이미지';
 const imagePreview=imageAssets.length?`<div class="location-ref-gallery" data-gallery-count="${imageAssets.length}">${imageAssets.slice(0,1).map((a,i)=>{const type=String(a.type||imageKind||'PLACE_REFERENCE_IMAGE');const label=imageTypeLabel(type);const href=safeURL(a.sourcePageUrl||r.referenceImageSourceUrl||a.url);const alt=`${r.name||'장소'} ${a.caption||label}`;const sameRowFallbacks=imageAssets.filter((candidate,j)=>j!==i&&candidate.type===type&&candidate.url&&candidate.url!==a.url).map(candidate=>candidate.url);return `${(() => {const refPid=(Array.isArray(r.placeIds)&&r.placeIds[0])||'';const refThumb=(imageAssets[0]&&imageAssets[0].url)||'';const refSaved=window.FRAME_ATLAS_PLACE_SAVE_BRIDGE?.isSaved?.(refPid,'locationReference',r.refId);return `<div class="location-ref-gallery-item" style="position:relative"><button type="button" class="favorite-btn fa-place-save-btn fa-card-place-save-button ${refSaved?'is-saved':''}" data-fa-save-place="${escapeHTML(refPid)}" data-fa-save-place-name="${escapeHTML(r.name||'참고 장소')}" data-fa-save-icon="1" data-fa-save-source-type="locationReference" data-fa-save-source-id="${escapeHTML(r.refId)}" data-fa-save-source-label="${escapeHTML(r.name||'참고 장소')}" data-fa-save-thumb="${escapeHTML(refThumb)}" aria-pressed="${!!refSaved}" aria-label="${escapeHTML(r.name||'참고 장소')} ${refSaved?'저장 해제':'저장'}" title="${escapeHTML(r.name||'참고 장소')} ${refSaved?'저장 해제':'저장'}"><span class="fa-place-save-heart" aria-hidden="true">${refSaved?'♥':'♡'}</span></button>`;})()}<a class="location-ref-media" href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHTML(alt)} 원문 열기"><img src="${escapeHTML(a.url)}" data-fa-ref-id="${escapeHTML(r.refId)}" data-fa-ref-asset-id="${escapeHTML(a.assetId||'')}" data-fa-ref-image-type="${escapeHTML(type)}" data-fa-image-load="pending" data-fa-fallback-urls="${escapeHTML(JSON.stringify(sameRowFallbacks))}" alt="${escapeHTML(alt)}" loading="${priorityRef?'eager':'lazy'}" ${priorityRef?'fetchpriority="high"':''} decoding="async" referrerpolicy="no-referrer"><span class="location-ref-media-fallback">이미지 불러오는 중…</span><span class="location-ref-media-label">${escapeHTML(label)}</span></a>${a.caption?`<div class="location-ref-image-caption">${escapeHTML(a.caption)}</div>`:''}<a class="location-ref-image-source" href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer">사진 출처 ↗</a></div>`;}).join('')}</div>`:`<div class="location-ref-media is-empty"><span>${r.referenceImageDiscoveryStatus?'공식 사진 확인 · 이미지 연결 보류':'검증된 참고 이미지 미확보'}</span><small>${r.referenceImageDiscoveryStatus?'원본 이미지 서버 응답 실패 · 출처 페이지에서 확인':'정확한 장소 사진을 확인하지 못해 유사 장소 이미지로 대체하지 않았습니다'}</small></div>`;
 const imageCaption=imageAssets.length>1?`<div class="location-ref-image-caption">참고 이미지 ${imageAssets.length}장 · 추가 사진은 근거 상세에서 확인</div>`:'';
 const imageRefLinks=imageAssets.map(a=>{const href=safeURL(a.sourcePageUrl||r.referenceImageSourceUrl||a.url);return href?`<a class="location-ref-source" href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer">${escapeHTML(a.caption||'이미지 원문')} ↗</a>`:''}).filter(Boolean);
 const imageRefLink=imageRefLinks.length?imageRefLinks.slice(0,3).join('')+(imageRefLinks.length>3?`<span class="location-ref-meta">외 ${imageRefLinks.length-3}개 이미지 출처</span>`:''):'';
 const refIds=Array.isArray(r.sourceRefs)?r.sourceRefs:[];
 const refsText=refIds.length?`<span class="location-ref-meta">출처 인덱스: ${escapeHTML(refIds.join(' · '))}</span>`:'';
 const sourceDetail=sourceRecords.length?`<details class="case-analysis"><summary>출처별 근거·한계 보기 (${sourceRecords.length})</summary><div class="fields">${sourceRecords.map(x=>`<div class="field"><b>${escapeHTML([x.publisher_or_owner,x.title_or_claim].filter(Boolean).join(' · ')||x.source_id)}</b>${escapeHTML(x.supports||'근거 요약 미기재')}<br><span>출처 유형 ${escapeHTML(x.source_type||'미기재')} · 등급 ${escapeHTML(x.evidence_grade||'미기재')} · 확인일 ${escapeHTML(x.checked_on||'미기재')}</span>${x.limitations?`<div class="location-ref-limits">한계 · ${escapeHTML(x.limitations)}</div>`:''}</div>`).join('')}</div></details>`:'';
 const related=Array.isArray(r.linkedCaseIds)?r.linkedCaseIds:[];
 const caseLinks=related.map(id=>{const c=cases.find(x=>x.id===id);return c?`<a href="shoot-case-library.html?showAll=1#case-${encodeURIComponent(id)}">연결 사례 보기 ↗</a>`:''}).filter(Boolean).join('');
 const pids=Array.isArray(r.placeIds)?r.placeIds:[];
 const paramsNow=new URLSearchParams(location.search);const relationReturn=window.FRAME_ATLAS_RELATIONS?.returnForContent(paramsNow,'locationReference',r.refId)||'';const placeLink=relationReturn||(pids.length?`<a href="index.html?faReturnShootCase=1&faReturnPlace=${encodeURIComponent(pids[0])}">기존 카탈로그 장소 열기 ↗</a>`:'');
 const duplicate=r.duplicateRisk?`<div class="location-ref-meta">중복 검토 · ${escapeHTML(r.duplicateRisk)}</div>`:'';
 const lineage=r.sourceLineage?`<div class="location-ref-meta">자료 계보 · ${escapeHTML(r.sourceLineage)}</div>`:'';
 const unique=r.candidateUnique===false?'<div class="location-ref-meta">중복 조사 행 · 독립 신규 장소 수에는 포함하지 않음</div>':r.candidateBatchLabel?`<div class="location-ref-meta">${escapeHTML(r.candidateBatchLabel)} · 촬영 사실 확정 전</div>`:isCandidate?'<div class="location-ref-meta">과거 장소 조사 후보 · 이 자료 자체는 실제 촬영 사례 입증이 아님</div>':'';
 const statusDetails=r.permissionStatus||r.rightsStatus?`<details class="case-analysis"><summary>이용·권리 참고</summary><div class="fields">${r.permissionStatus?`<div class="field"><b>촬영·대관 정보</b>${escapeHTML(r.permissionStatus)}</div>`:''}${r.rightsStatus?`<div class="field"><b>사진·권리 상태</b>${escapeHTML(r.rightsStatus)}</div>`:''}</div></details>`:'';
 const fullAddress=r.address?`<div class="location-ref-full-detail"><b>등록 주소·위치</b><div>${escapeHTML(r.address)}</div></div>`:'';
 const fullEvidence=proof?`<div class="location-ref-full-detail"><b>촬영·장소 근거</b><div>${escapeHTML(proof)}</div></div>`:'';
 const additionalImageLinks=imageAssets.slice(1).map((a,i)=>{const href=safeURL(a.sourcePageUrl||a.url),label=a.caption||imageTypeLabel(a.type||imageKind);return `<div class="location-ref-gallery-item"><a class="location-ref-media" href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer"><img src="${escapeHTML(a.url)}" data-fa-ref-id="${escapeHTML(r.refId)}" data-fa-ref-asset-id="${escapeHTML(a.assetId||'')}" data-fa-image-load="pending" alt="${escapeHTML(r.name+' '+label)}" loading="${priorityRef?'eager':'lazy'}" ${priorityRef?'fetchpriority="high"':''} decoding="async" referrerpolicy="no-referrer"><span class="location-ref-media-fallback">이미지 불러오는 중…</span><span class="location-ref-media-label">추가 이미지 ${i+2} · ${escapeHTML(label)}</span></a><a class="location-ref-extra-image" href="${escapeHTML(a.url)}" target="_blank" rel="noopener noreferrer">이미지 원본 ↗</a></div>`;}).join('');
 const detailContents=[fullAddress,proofStatusHtml,fullEvidence,limit,duplicate,unique,lineage,refsText,sourceDetail,statusDetails,archivedImageLinks?`<div class="location-ref-full-detail"><b>${QA7_REPAIRED_EXTRA[r.refId]?'기존 이미지 표시 불가 · 대체 사진 연결':'검증된 이미지 미확보'}</b><div>${archivedImageLinks}</div></div>`:'',additionalImageLinks?`<div class="location-ref-extra-image-list"><b>추가 이미지</b>${additionalImageLinks}</div>`:'',sourceLinks?`<div class="location-ref-detail-links"><b>출처 원문</b>${sourceLinks}</div>`:'',imageRefLink?`<div class="location-ref-detail-links"><b>이미지 출처</b>${imageRefLink}</div>`:''].filter(Boolean).join('');
 const more=detailContents?`<details class="location-ref-more"><summary>근거 · 출처 · 권리 상세</summary><div class="location-ref-more-content">${detailContents}</div></details>`:'';
 return `<article class="location-ref-card" id="location-ref-${escapeHTML(r.refId)}" data-ref-id="${escapeHTML(r.refId)}"><span class="location-ref-status ${tone}">${status}</span>${noShootBadge}<div class="location-ref-meta">${category} · ${escapeHTML(r.region||'지역 미기재')}${r.category?` · ${escapeHTML(r.category)}`:''}</div><h3 class="location-ref-title">${escapeHTML(r.name||'장소명 미기재')}</h3><div class="location-ref-card-image">${imagePreview}${imageCaption}</div>${address}${evidence?`<div class="location-ref-evidence location-ref-evidence-preview">${escapeHTML(proof)}</div>`:'<div class="location-ref-evidence location-ref-evidence-preview is-empty">상세 근거는 출처·권리 상세에서 확인</div>'}${more}<div class="location-ref-actions">${placeLink}${caseLinks}</div></article>`;
}
const REFERENCE_BATCH_SIZE=Math.max(1,locationReferences.length||179); // All 179 references render when the disclosure is opened; images remain lazy-loaded.
let filteredReferences=[];
let renderedReferenceCount=0;
let referenceImageObserver=null;
let referenceImageFallbackScanQueued=false;
function scheduleReferenceImageFallbackScan(){
 if(referenceImageFallbackScanQueued)return;referenceImageFallbackScanQueued=true;
 setTimeout(()=>{referenceImageFallbackScanQueued=false;const margin=900,viewport=window.innerHeight||document.documentElement.clientHeight||0;
  document.querySelectorAll('#locationReferenceResults img[data-fa-image-load="pending"]').forEach(img=>{if(!img.isConnected||!img.__faRefStart||img.closest('details:not([open])'))return;const rect=img.getBoundingClientRect();if(!rect.width||!rect.height||rect.bottom < -margin||rect.top > viewport+margin)return;img.__faRefStart();});
 },80);
}
window.addEventListener('scroll',scheduleReferenceImageFallbackScan,{passive:true});document.addEventListener('scroll',scheduleReferenceImageFallbackScan,{passive:true,capture:true});window.addEventListener('resize',scheduleReferenceImageFallbackScan,{passive:true});document.addEventListener('toggle',event=>{if(event.target instanceof HTMLDetailsElement&&event.target.open)scheduleReferenceImageFallbackScan();},true);document.addEventListener('visibilitychange',()=>{if(!document.hidden)scheduleReferenceImageFallbackScan();});
function updateReferenceImageAuditStatus(){
 const host=$('locationReferenceImageAudit');if(!host)return;
 const imgs=[...document.querySelectorAll('#locationReferenceResults img[data-fa-ref-id]')];
 const loaded=imgs.filter(x=>x.dataset.faImageLoad==='loaded').length;
 const failed=imgs.filter(x=>x.dataset.faImageLoad==='failed').length;
 const checking=imgs.filter(x=>x.dataset.faImageLoad==='checking').length;
 const unopened=imgs.filter(x=>x.dataset.faImageLoad==='pending'&&x.closest('.location-ref-more:not([open])')).length;
 const waiting=Math.max(0,imgs.length-loaded-failed-checking-unopened);
 const missing=document.querySelectorAll('#locationReferenceResults .location-ref-card-image .location-ref-media.is-empty').length;
 host.textContent=`현재 표시 대상 이미지 ${imgs.length}개 · 정상 표시 ${loaded}개 · 대체 경로까지 실패 ${failed}개 · 확인 중 ${checking}개 · 화면 진입 대기 ${waiting}개 · 상세 펼치기 대기 ${unopened}개 · 대표 이미지 미확보 ${missing}건`;
 if(host.dataset){host.dataset.total=String(imgs.length);host.dataset.loaded=String(loaded);host.dataset.failed=String(failed);host.dataset.checking=String(checking);host.dataset.waiting=String(waiting);host.dataset.unopened=String(unopened);host.dataset.missing=String(missing);}
}
function bindReferenceImageFallbacks(){
 document.querySelectorAll('.location-ref-media img').forEach(img=>{
  if(img.dataset.faFallbackBound==='1')return;img.dataset.faFallbackBound='1';
  const safe=value=>safeImageURL(value);
  const original=safe(img.getAttribute('src')||img.currentSrc||img.src||'');
  let alternatives=[];try{const raw=JSON.parse(img.dataset.faFallbackUrls||'[]');if(Array.isArray(raw))alternatives=raw.map(safe).filter(Boolean);}catch(_){ }
   const directQueue=[...new Set([original,...alternatives].filter(Boolean))];const queue=[],seen=new Set();
  const add=(url,policy='no-referrer')=>{url=safe(url);const key=url+'|'+policy;if(!url||seen.has(key)||queue.length>=12)return;seen.add(key);queue.push({url,policy});};
   if(original)add(original,'strict-origin-when-cross-origin');
   directQueue.filter(url=>url!==original).forEach(url=>add(url,'no-referrer'));
   directQueue.filter(url=>url!==original).slice(0,3).forEach(url=>add(url,'strict-origin-when-cross-origin'));
   let index=-1,timer=0,done=false,started=false;const failureReasons=new Set();const failureSummary=()=>{const labels=[];if(failureReasons.has('request-timeout'))labels.push('요청 시간 초과');if(failureReasons.has('request-error'))labels.push('요청 오류 · HTTP/네트워크/접근 제한 세부 상태 미확인');if(failureReasons.has('decode-error'))labels.push('이미지 디코딩 실패');return labels.join(' · ')||'표시 가능한 이미지 후보 없음';};
  const clear=()=>{if(timer){clearTimeout(timer);timer=0;}};
   const fallback=()=>{if(done)return;done=true;clear();img.dataset.faImageLoad='failed';img.dataset.faImageReason=[...failureReasons].join(',')||'no-displayable-candidate';const box=img.parentElement?.querySelector('.location-ref-media-fallback');if(box){box.style.display='flex';box.textContent=`참고 이미지 표시 불가 · ${failureSummary()} · 원문에서 확인`;}img.style.display='none';updateReferenceImageAuditStatus();};
   const next=()=>{if(done||!started)return;clear();index++;if(index>=queue.length){fallback();return;}const item=queue[index];img.dataset.faFallbackStep=String(index);img.referrerPolicy=item.policy;img.src=item.url;timer=setTimeout(()=>{if(!img.isConnected)return;if(!img.complete||img.naturalWidth<1){failureReasons.add('request-timeout');img.dataset.faImageReason=[...failureReasons].join(',');next();}},5500);};
   const loaded=()=>{if(done||!img.complete||img.naturalWidth<1)return;const source=img.currentSrc||img.src;const markDecoded=()=>{if(done||source!==(img.currentSrc||img.src)||!img.complete||img.naturalWidth<1)return;done=true;clear();img.dataset.faImageLoad='loaded';delete img.dataset.faImageReason;if(failureReasons.size)img.dataset.faImageRecovery=[...failureReasons].join(',');const box=img.parentElement?.querySelector('.location-ref-media-fallback');if(box)box.style.display='none';updateReferenceImageAuditStatus();};if(typeof img.decode!=='function'){markDecoded();return;}Promise.resolve().then(()=>img.decode()).then(markDecoded).catch(()=>{if(done||source!==(img.currentSrc||img.src))return;failureReasons.add('decode-error');img.dataset.faImageReason=[...failureReasons].join(',');if(started)next();});};
   const start=()=>{if(started||done)return;started=true;img.loading='eager';img.dataset.faImageLoad='checking';updateReferenceImageAuditStatus();if(!queue.length){fallback();return;}if(img.complete&&img.naturalWidth>0&&!failureReasons.has('decode-error')){loaded();return;}if(img.complete&&img.naturalWidth===0||failureReasons.size){index=-1;next();return;}timer=setTimeout(()=>{if(!img.complete||img.naturalWidth<1){failureReasons.add('request-timeout');img.dataset.faImageReason=[...failureReasons].join(',');next();}},5500);};
  img.closest('.location-ref-more')?.addEventListener('toggle',updateReferenceImageAuditStatus);
   const errored=()=>{failureReasons.add('request-error');img.dataset.faImageReason=[...failureReasons].join(',');if(started)next();};
   img.addEventListener('load',loaded);img.addEventListener('error',errored);
   img.__faRefStart=start;if(img.complete&&img.naturalWidth>0)loaded();
  if(img.loading==='lazy'&&'IntersectionObserver'in window){
    try{if(!referenceImageObserver){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){observer.unobserve(entry.target);entry.target.__faRefStart?.();}}),{rootMargin:'900px 0px'});referenceImageObserver=observer;}referenceImageObserver.observe(img);scheduleReferenceImageFallbackScan();}
    catch(_error){scheduleReferenceImageFallbackScan();}
   }else scheduleReferenceImageFallbackScan();
 });
  scheduleReferenceImageFallbackScan();
}
function renderReferences(reset=true){
 const input=$('locationReferenceSearch');if(!input)return;
 const q=input.value.trim().toLocaleLowerCase('ko-KR');
 filteredReferences=requestedReference?locationReferences.filter(r=>r.refId===requestedReference):locationReferences.filter(r=>(refFilter==='all'||r.type===refFilter)&&(!q||referenceSearchable(r).includes(q)));
 const host=$('locationReferenceResults');
 if(reset){renderedReferenceCount=0;host.innerHTML='';}
 if(!filteredReferences.length){host.innerHTML='<div class="location-ref-empty">조건에 맞는 장소 참고 자료가 없습니다. 검색어 또는 필터를 바꿔 주세요.</div>';renderedReferenceCount=0;}
 else{
  const batch=filteredReferences.slice(renderedReferenceCount,renderedReferenceCount+(requestedReference?filteredReferences.length:REFERENCE_BATCH_SIZE));
  if(batch.length){const html=batch.map(refCard).join('');if(reset)host.innerHTML=html;else host.insertAdjacentHTML('beforeend',html);renderedReferenceCount+=batch.length;}
 }
 $('locationReferenceCount').textContent=filteredReferences.length?`${filteredReferences.length}건 중 ${renderedReferenceCount}건 표시`:'0건';
 const allImageAssets=locationReferences.flatMap(r=>referenceImageAssetsFor(r));
 const uniqueImageAssets=new Map();allImageAssets.forEach(a=>uniqueImageAssets.set(a.assetId||a.url,a));
 const imageUrlCount=locationReferences.filter(r=>referenceImageAssetsFor(r).length>0).length;
 const actualImageCount=[...uniqueImageAssets.values()].filter(a=>a.type==='ACTUAL_SHOOT_IMAGE').length;
 const placeImageCount=[...uniqueImageAssets.values()].filter(a=>(a.type||'PLACE_REFERENCE_IMAGE')==='PLACE_REFERENCE_IMAGE').length;
 const moodImageCount=[...uniqueImageAssets.values()].filter(a=>a.type==='MOOD_REFERENCE_IMAGE').length;
 $('locationReferenceContext').textContent=q?'검색 결과 · 실제 촬영컷, 장소 사진, 분위기 참고 이미지를 구분해 확인하세요.':`이미지 연결 카드 ${imageUrlCount}건 · 고유 이미지 ${uniqueImageAssets.size}개 (실제 촬영 ${actualImageCount} · 장소 참고 ${placeImageCount} · 분위기 참고 ${moodImageCount}) · 브라우저 실시간 표시 검증은 별도`;
 const more=$('locationReferenceLoadMore');
 if(more)more.innerHTML=renderedReferenceCount<filteredReferences.length?`<button class="load-more-btn" type="button" id="loadMoreLocationReferences">다음 ${Math.min(REFERENCE_BATCH_SIZE,filteredReferences.length-renderedReferenceCount)}건 더 보기 · ${filteredReferences.length-renderedReferenceCount}건 남음</button>`:'';
 $('loadMoreLocationReferences')?.addEventListener('click',()=>renderReferences(false));
 bindReferenceImageFallbacks();
 updateReferenceImageAuditStatus();
}

$('locationReferenceSearch')?.addEventListener('input',()=>renderReferences(true));
document.querySelectorAll('[data-ref-filter]').forEach(btn=>btn.addEventListener('click',()=>{refFilter=btn.dataset.refFilter;document.querySelectorAll('[data-ref-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));renderReferences(true);}));
renderReferences(true);
if(location.hash==='#locationReferenceSection'||requestedReference){const section=$('locationReferenceSection');if(section)section.open=true;setTimeout(()=>{const target=requestedReference?document.getElementById('location-ref-'+requestedReference):section;target?.scrollIntoView({block:requestedReference?'center':'start'});},100);}
})();

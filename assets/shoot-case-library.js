(() => {
'use strict';
const caseDataWasLoaded=Array.isArray(window.FRAME_ATLAS_ACTUAL_SHOOT_CASES);
const cases=caseDataWasLoaded?window.FRAME_ATLAS_ACTUAL_SHOOT_CASES:[];
const $=id=>document.getElementById(id);
const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const safeURL=(value,base='')=>{const raw=String(value??'').trim();if(!raw)return '';try{if(/^(?:https?:)?\/\//i.test(raw)){const u=new URL(raw,location.href);return ['http:','https:'].includes(u.protocol)?u.href:'';}const page=String(base??'').trim();if(!/^https?:\/\//i.test(page))return '';const b=new URL(page);if(!['http:','https:'].includes(b.protocol))return '';const u=new URL(raw,b);if(window.FRAME_ATLAS_IMAGE_POLICY&&window.FRAME_ATLAS_IMAGE_POLICY.isBlockedImageUrl(u.href))return '';return ['http:','https:'].includes(u.protocol)?u.href:'';}catch(_){return '';}};
// Image source validation is deliberately stricter than link validation: a web page can be a valid citation but never an <img> source.
const safeImageURL=(value,base='')=>{const url=safeURL(value,base);if(!url)return '';try{const u=new URL(url);if(/\.html?$/i.test(u.pathname))return '';if(/(?:^|\/)(?:shoot-case-library|editorial-reference-gallery|index)\.html?$/i.test(u.pathname))return '';return ['http:','https:'].includes(u.protocol)?u.href:'';}catch(_){return '';}};
function samePublisherHostMirror(imageUrl,sourcePage){try{const image=new URL(imageUrl),page=new URL(sourcePage);if(!/^https?:$/.test(image.protocol)||!/^https?:$/.test(page.protocol)||!/^i[0-3]\.wp\.com$/i.test(image.hostname))return '';const parts=image.pathname.split('/').filter(Boolean);const embedded=(parts.shift()||'').toLowerCase();if(!embedded||embedded!==page.hostname.toLowerCase()||!parts.length)return '';return page.origin+'/'+parts.join('/')+image.search;}catch(_e){return '';}}

const CASE_DATA_EXPECTED_COUNT=92;
const caseIds=cases.map(c=>String(c?.id||'').trim());
const emptyCaseIdCount=caseIds.filter(id=>!id).length;
const seenCaseIds=new Set();
const duplicateCaseIds=[];
caseIds.forEach(id=>{if(!id)return;if(seenCaseIds.has(id))duplicateCaseIds.push(id);else seenCaseIds.add(id);});
const hasCaseIdentityError=!caseDataWasLoaded||cases.length===0||emptyCaseIdCount>0||duplicateCaseIds.length>0;
const hasCaseCountMismatch=caseDataWasLoaded&&cases.length!==CASE_DATA_EXPECTED_COUNT;
if(hasCaseIdentityError){
 const total=$('totalCount'),result=$('resultCount'),host=$('caseResults'),more=$('caseLoadMore');
 if(total)total.textContent=String(cases.length);
 if(result)result.textContent=caseDataWasLoaded?`원본 데이터 ID 확인 필요 · ${cases.length}건`:'원본 촬영사례 데이터 파일을 불러오지 못했습니다';
 if(host)host.innerHTML=`<div class="no-results data-integrity-error">실제 촬영사례 원장을 읽지 못했거나 고유 ID 기준이 맞지 않습니다.${emptyCaseIdCount?` (빈 ID ${emptyCaseIdCount}건)`:''}${duplicateCaseIds.length?` (중복 ID ${duplicateCaseIds.length}건: ${escapeHTML(duplicateCaseIds.slice(0,5).join(', '))})`:''}<br>화면을 0건으로 오인하지 않도록 목록 출력을 중지했습니다. 원본 데이터 파일과 빌드 연결을 확인해 주세요.</div>`;
 if(more)more.replaceChildren();
 return;
}
if(hasCaseCountMismatch){
 const host=$('caseResults');
 if(host&&host.parentNode&&!$('caseCountMismatchNotice')){
  const warn=document.createElement('div');
  warn.id='caseCountMismatchNotice';
  warn.className='notice';
  warn.innerHTML=`<b>촬영사례 건수 안내:</b> 기준 건수(${CASE_DATA_EXPECTED_COUNT}건)와 현재 로드 건수(${cases.length}건)가 다릅니다. 고유 ID가 확인된 사례는 정상 표시합니다.`;
  host.parentNode.insertBefore(warn,host);
 }
}
const statusText={'photographer-confirmed':'사진가 원문 확인','portfolio-confirmed':'사진가 포트폴리오 확인','publication-caption':'발행처 이미지 캡션 확인','secondary-report':'언론 보도에서 확인','photographer-process-note':'사진가 촬영 후기 · 시설명 비공개'};
const placeCatalog=new Map(((window.FRAME_ATLAS_DATA&&window.FRAME_ATLAS_DATA.places)||[]).map(p=>[p.id,p]));
const locationResolution=new Map((window.FRAME_ATLAS_LOCATION_RESOLUTION||[]).map(x=>[x.caseId,x]));
// Keep source case records immutable; use verified resolver links for UI and filters.
const relationCases=window.FRAME_ATLAS_RELATIONS;
const storedRelationCaseIds=new Set((relationCases?.data.relations||[]).filter(r=>r.subjectType==='shootCase').map(r=>r.subjectId));
const placeIdsOf=c=>[...new Set((relationCases?.forSubject('shootCase',c.id)||[]).filter(r=>r.role!=='VISUAL_REFERENCE').map(r=>r.placeId))];
const databaseLinkRoles=new Set(['FILMED_AT','FEATURED_IN_CONTENT','ROUTE_STOP']);
const databasePlaceIdsOf=c=>[...new Set((relationCases?.forSubject('shootCase',c.id)||[]).filter(r=>databaseLinkRoles.has(r.role)).map(r=>r.placeId))];
const rolePlaceIdsOf=(c,role)=>[...new Set((relationCases?.forSubject('shootCase',c.id)||[]).filter(r=>r.role===role).map(r=>r.placeId))];
const caseRelationsOf=c=>(relationCases?.data.relations||[]).filter(r=>r.subjectType==='shootCase'&&r.subjectId===c.id);
const isActiveRelation=r=>typeof relationCases?.isActive==='function'?relationCases.isActive(r):true;
const pendingDirectPlaceIdsOf=c=>[...new Set(caseRelationsOf(c).filter(r=>databaseLinkRoles.has(r.role)&&!isActiveRelation(r)).map(r=>r.placeId))];
const visualPlaceRefsOf=c=>(relationCases?.forSubject('shootCase',c.id)||[]).filter(r=>r.role==='VISUAL_REFERENCE');
const placeLabels=window.FRAME_ATLAS_CASE_PLACE_LABELS||{};
const resolvedPlaceLabels=new Map();
for(const r of (window.FRAME_ATLAS_LOCATION_RESOLUTION||[])){for(const p of (r.actualLocations||[])){if(p&&p.placeId&&!resolvedPlaceLabels.has(p.placeId))resolvedPlaceLabels.set(p.placeId,p.placeName||p.placeId);}}
const RETURN_CONTEXT_KEY='faShootCaseArchiveReturnV1';
const RETURN_CONTEXT_TTL_MS=15*60*1000;
const incomingReturnToken=new URLSearchParams(location.search).get('faReturnToken')||'';
function pruneExpiredReturnContexts(storage){if(!storage)return;try{const prefix=RETURN_CONTEXT_KEY+':';const keys=[];for(let i=0;i<storage.length;i++){const k=storage.key(i);if(k&&k.startsWith(prefix))keys.push(k);}for(const k of keys){try{const parsed=JSON.parse(storage.getItem(k)||'null');if(!parsed||!Number.isFinite(parsed.expiresAt)||parsed.expiresAt<Date.now())storage.removeItem(k);}catch(_){storage.removeItem(k);}}}catch(_){}}
function parseReturnContextRaw(raw,token){if(!raw)return null;const value=JSON.parse(raw);if(!value||value.version!==1||value.token!==token||!Number.isFinite(value.expiresAt)||value.expiresAt<Date.now()||typeof value.archiveSearch!=='string')return null;if(value.archiveSearch&&!value.archiveSearch.startsWith('?'))return null;return value;}
function readReturnContext(token){if(!/^[a-zA-Z0-9_-]{12,100}$/.test(token))return null;const key=RETURN_CONTEXT_KEY+':'+token;for(const storage of [typeof sessionStorage!=='undefined'?sessionStorage:null,typeof localStorage!=='undefined'?localStorage:null]){if(!storage)continue;try{const parsed=parseReturnContextRaw(storage.getItem(key),token);if(parsed){if(storage!==sessionStorage&&typeof sessionStorage!=='undefined'){try{sessionStorage.setItem(key,JSON.stringify(parsed));}catch(_){}}return parsed;}}catch(_){}}return null;}
const archiveReturnContext=readReturnContext(incomingReturnToken);
const params=new URLSearchParams(archiveReturnContext?archiveReturnContext.archiveSearch:location.search);
let filter=archiveReturnContext&&['all','linked','review','unlinked','photographer','location'].includes(archiveReturnContext.filter)?archiveReturnContext.filter:'all';
const requestedPlace=params.get('place')||'';
const requestedRecord=params.get('record')||params.get('case');
const selectedCase=cases.find(c=>c.id===requestedRecord);
const invalidCaseRecord=!!requestedRecord&&!selectedCase;
const requestedCaseAnchor=location.hash.startsWith('#case-')?decodeURIComponent(location.hash.slice(6)):'';
const showAllInitially=params.get('showAll')==='1'||!!requestedCaseAnchor;
const hasActualImageSource=c=>{
 return normaliseAssets(c,'actualShootImageAssets','imageUrl','imageSourceUrl','실제 촬영 이미지').some(a=>a.imageType!=='MUSIC_VIDEO_PROMOTIONAL_STILL')||!!safeImageURL(c.imageUrl,c.imageSourceUrl||c.sourceUrl);
};
const imageEligibleCases=cases.filter(hasActualImageSource);
const linked=cases.filter(c=>databasePlaceIdsOf(c).length);
const needsReviewCases=cases.filter(c=>!databasePlaceIdsOf(c).length&&pendingDirectPlaceIdsOf(c).length);
const base=selectedCase?[selectedCase]:requestedPlace?cases.filter(c=>placeIdsOf(c).includes(requestedPlace)):cases.slice(); // All 92 source cases remain discoverable; missing images/relations are shown as explicit states.
function searchable(c){const refs=[...(c.placeImageAssets||[]),...(c.moodReferenceAssets||[])];const lr=locationResolution.get(c.id);const extra=lr?[lr.summary,lr.notes,...(lr.actualLocations||[]).map(x=>x.placeName),...(lr.proposalDetails||[]).map(x=>x.placeName),...(lr.similarPlaces||[]).map(x=>x.placeName)]:[];return [c.title,c.placeName,c.publication,c.date,c.credit,c.locationEvidence,c.shootingPoint,c.composition,c.lighting,c.styling,c.practiceLearning,...(c.visualTags||[]),...refs.flatMap(x=>[x.placeName,x.assignmentNote]),...(c.supportingSources||[]).flatMap(x=>[x.title,x.publisher,x.summary]),...(c.supportingEvidence||[]).map(x=>x.summary),...extra].join(' ').toLocaleLowerCase('ko-KR');}
function normaliseAssets(c,key,urlKey,sourceKey,kind){
 const list=Array.isArray(c[key])?c[key]:[];
 const caseSource=safeURL(c[sourceKey]||c.sourceUrl);
 if(list.length)return list.map(a=>{const source=safeURL(a.sourcePageUrl||a.sourceUrl||a.imageSourceUrl,caseSource)||caseSource;const url=safeImageURL(a.imageUrl||a.url,source);const displayType=a.displayImageType||a.imageType||'';const shownKind=a.displayImageLabel||(displayType==='MUSIC_VIDEO_PROMOTIONAL_STILL'?'뮤직비디오 공개 프로모션 스틸 · 실제 영상 프레임과 구분':displayType==='OFFICIAL_POSTER'?'공식 영화 포스터 · 장소 참고사진과 구분':displayType==='OFFICIAL_STILL'?'공식 스틸 컷 · 장소 참고사진과 구분':kind);const alternates=(Array.isArray(a.alternateImageUrls)?a.alternateImageUrls:Array.isArray(a.alternateUrls)?a.alternateUrls:[]).filter(u=>!(window.FRAME_ATLAS_IMAGE_POLICY&&window.FRAME_ATLAS_IMAGE_POLICY.isBlockedImageUrl(u)));return {url,source:source||safeURL(a.sourcePageUrl||a.sourceUrl||c.sourceUrl),assetId:a.assetId||'',caseId:c.id,label:a.placeName||c.placeName||c.title,placeId:a.placeId||a.place_id||c.placeId||'',note:a.assignmentNote||'',kind:shownKind,imageType:displayType,alternates};}).filter(a=>a.url);
 const url=safeImageURL(c[urlKey],caseSource);
 return url?[{url,source:caseSource||url,label:c.placeName||c.title,note:'',kind}]:[];
}
function locationResolutionMarkup(c){
 const r=locationResolution.get(c.id);if(!r)return '';
 const actual=''; // Confirmed and held relationships render once via the common ledger.
 const proposed=(r.proposalDetails||[]).map(p=>{const addr=String(p.address||'').trim();const mapq=[p.placeName,addr].filter(Boolean).join(' ');const map='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(mapq);const img=safeImageURL(p.imageUrl,p.imageSourceUrl||p.sourceUrl||'');return `<div class="location-row proposed-location">${img?`<a class="location-thumb" href="${escapeHTML(p.imageSourceUrl||p.sourceUrl||img)}" target="_blank" rel="noopener noreferrer"><img src="${escapeHTML(img)}" alt="${escapeHTML(p.placeName)} 장소 참고사진" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span class="fallback">사진 없음</span></a>`:''}<div class="location-text"><span class="location-chip proposed-chip">카탈로그 추가 제안 · ID 미발급</span><b>${escapeHTML(p.placeName||'장소 후보')}</b>${addr?`<small>${escapeHTML(addr)}</small>`:''}<small>${escapeHTML(p.addressStatus||'주소 상태 확인 필요')} · ${escapeHTML(p.locationType||'VENUE')}</small><p>${escapeHTML(p.note||p.sourceEvidenceSummary||'실제 촬영 장소 추가 제안')}</p><div class="location-links">${p.sourceUrl?`<a href="${escapeHTML(safeURL(p.sourceUrl))}" target="_blank" rel="noopener noreferrer">촬영 원문 ↗</a>`:''}${p.addressSourceUrl?`<a href="${escapeHTML(safeURL(p.addressSourceUrl))}" target="_blank" rel="noopener noreferrer">장소 정보 ↗</a>`:''}<a href="${escapeHTML(map)}" target="_blank" rel="noopener noreferrer">지도에서 보기 ↗</a></div></div></div>`;}).join('');
 const similar=(r.similarPlaces||[]).map(s=>{const index=(window.FRAME_ATLAS_R09147_PLACE_IMAGE_INDEX||{})[String(s.placeId||'')]||{};const catalogImage=safeImageURL(index.imageUrl);const img=safeImageURL(s.imageUrl)||catalogImage;const similarSource=safeURL(s.sourceUrl)||safeURL(index.sourceUrl)||safeURL(s.imageUrl)||safeURL(img);const alternates=[...(Array.isArray(s.alternateImageUrls)?s.alternateImageUrls:[]),...(Array.isArray(index.alternates)?index.alternates.map(x=>x.url):[])].map(x=>safeImageURL(x)).filter(Boolean);const map='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([s.placeName,s.address].filter(Boolean).join(' '));const caption=catalogImage&&!safeImageURL(s.imageUrl)?'카탈로그 장소 참고 이미지 · 실제 촬영 프레임 아님':'유사 분위기 참고 이미지 · 실제 촬영 프레임 아님';const placeUrl=s.placeId?relationCases?.placeUrl(s.placeId,'shootCase',c.id):'';return `<div class="similar-place">${img?`<a class="similar-thumb" href="${escapeHTML(similarSource||img)}" target="_blank" rel="noopener noreferrer"><img src="${escapeHTML(img)}" data-fa-fallback-urls="${escapeHTML(JSON.stringify(alternates))}" alt="${escapeHTML(s.placeName)} 참고 이미지" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span class="fallback">이미지 없음</span></a>`:'<div class="similar-thumb is-empty">장소 사진 미확보</div>'}<div><span class="location-chip similar-chip">유사 분위기 참고 · 실제 촬영지 아님</span><b>${escapeHTML(s.placeName)}</b><small>${escapeHTML(s.address||s.region||'')}</small><small>${escapeHTML(caption)}</small><p>${escapeHTML(s.reason||'비슷한 공간 분위기·구조 참고용')}</p><div class="location-links">${placeUrl?`<a href="${escapeHTML(placeUrl)}">앱 장소 정보 ↗</a>`:''}<a href="${escapeHTML(map)}" target="_blank" rel="noopener noreferrer">지도 ↗</a></div></div></div>`;}).join('');
 const title=r.resolutionType==='UNIDENTIFIED_USE_SIMILAR'||r.resolutionType==='AREA_ONLY_WITH_SIMILAR'?'장소 미확인 · 유사 장소 참고':r.resolutionType==='MULTI_LOCATION_SPLIT'?'복수 촬영지 분리 제안':'촬영 장소 연결·추가 제안';
 return `<details class="location-resolution" ${r.resolutionType==='UNIDENTIFIED_USE_SIMILAR'||r.resolutionType==='AREA_ONLY_WITH_SIMILAR'?'open':''}><summary>${escapeHTML(title)} <span>${(r.proposalDetails||[]).length}곳 추가 제안 · ${(r.similarPlaces||[]).length}곳 참고</span></summary><div class="location-resolution-body">${r.summary?`<p class="resolution-summary">${escapeHTML(r.summary)}</p>`:''}${actual?`<div class="resolution-group"><h3>실제 장소 · 기존 카탈로그 연결</h3>${actual}</div>`:''}${proposed?`<div class="resolution-group"><h3>실제 촬영장소 · 새 장소 추가 제안</h3>${proposed}</div>`:''}${similar?`<div class="resolution-group similar-group"><h3>비슷한 분위기의 참고 장소</h3><p class="similar-warning">아래 장소는 구도·재료·공간 분위기를 참고하기 위한 대안입니다. 해당 촬영이 이 장소에서 진행됐다는 뜻은 아닙니다.</p>${similar}</div>`:''}${r.notes?`<p class="resolution-notes">${escapeHTML(r.notes)}</p>`:''}</div></details>`;
}

function card(c,detail=false){
 const src=safeURL(c.sourceUrl);
 const actuals=normaliseAssets(c,'actualShootImageAssets','imageUrl','imageSourceUrl','실제 촬영 이미지');
 if(!actuals.length){const fallback=safeImageURL(c.imageUrl,safeURL(c.imageSourceUrl)||src);if(fallback)actuals.push({url:fallback,source:safeURL(c.imageSourceUrl)||src,label:c.title,note:'',kind:'실제 촬영 이미지',alternates:[],assetId:'',caseId:c.id});}
 const posterImgs=normaliseAssets(c,'officialPosterAssets','posterUrl','posterSourceUrl','공식 영화 포스터 · 실제 촬영사진과 구분');
 const videoThumbs=normaliseAssets(c,'videoThumbnailAssets','videoThumbnailUrl','videoThumbnailSourceUrl','촬영 비하인드 영상 미리보기 · 실제 사진 아님');
 const placeImgs=normaliseAssets(c,'placeImageAssets','placeImageUrl','placeImageSourceUrl','장소 참고사진 · 촬영컷 아님');
 const moods=normaliseAssets(c,'moodReferenceAssets','moodReferenceUrl','moodReferenceSourceUrl','유사 분위기 참고 · 실제 촬영지 아님');
 const items=actuals;
 const referenceItems=[...placeImgs,...posterImgs,...moods];
 const casePlaceIds=placeIdsOf(c);
 const caseSaveRolePriority={FILMED_AT:0,FEATURED_IN_CONTENT:1,ROUTE_STOP:2,VISUAL_REFERENCE:3};
 const saveableCaseRelations=(relationCases?.forSubject('shootCase',c.id)||[]).filter(rel=>rel&&Object.prototype.hasOwnProperty.call(caseSaveRolePriority,rel.role)&&relationCases?.isActive?.(rel)&&relationCases?.data?.catalog?.places?.[rel.placeId]);
 const caseSaveSeen=new Set();const uniqueCaseSaveRelations=saveableCaseRelations.filter(rel=>{if(caseSaveSeen.has(rel.placeId))return false;caseSaveSeen.add(rel.placeId);return true;}).sort((a,b)=>caseSaveRolePriority[a.role]-caseSaveRolePriority[b.role]);

 const visualRefs=visualPlaceRefsOf(c);
 const directPlaceIds=databasePlaceIdsOf(c);
 const pendingDirectPlaces=pendingDirectPlaceIdsOf(c);
 const filmingPlaces=rolePlaceIdsOf(c,'FILMED_AT');
 const contentPlaces=rolePlaceIdsOf(c,'FEATURED_IN_CONTENT');
 const routePlaces=rolePlaceIdsOf(c,'ROUTE_STOP');
 const parentPlaces=rolePlaceIdsOf(c,'PARENT_CONTEXT');
const directPlaceBadges=directPlaceIds.length?`<span class="badge" title="확인된 장소 ID">Place ID: ${escapeHTML(directPlaceIds.join(', '))}</span>`:'';  const linkState=directPlaceIds.length?`${filmingPlaces.length?`<span class="badge">촬영 장소 연결 ${filmingPlaces.length}곳</span>`:''}${contentPlaces.length?`<span class="badge">콘텐츠 장소 연결 ${contentPlaces.length}곳 · 실제 촬영 미확인</span>`:''}${routePlaces.length?`<span class="badge">경로 장소 연결 ${routePlaces.length}곳</span>`:''}${directPlaceBadges}`:pendingDirectPlaces.length?`<span class="badge unlinked">촬영·콘텐츠 관계 확인 필요 ${pendingDirectPlaces.length}곳</span>`:'<span class="badge unlinked">직접 촬영·콘텐츠 관계 없음</span>';
 const parentState=parentPlaces.length?`<span class="badge">상위 시설 맥락 ${parentPlaces.length}곳</span>`:'';
 const visualState=visualRefs.length?`<span class="badge">유사 장소 참고 ${visualRefs.length}곳 · 실제 촬영지 아님</span>`:'';
 const imageSlot=(a)=>{const publisherMirror=samePublisherHostMirror(a.url,a.source);const fallbacks=[...(Array.isArray(a.alternates)?a.alternates:[])];if(publisherMirror&&!fallbacks.includes(publisherMirror))fallbacks.unshift(publisherMirror);const isVideoThumbnail=a.imageType==='VIDEO_THUMBNAIL';const imageKind=(a.imageType==='MUSIC_VIDEO_PROMOTIONAL_STILL'||a.imageType==='OFFICIAL_POSTER'||a.imageType==='OFFICIAL_STILL')?'promo':((a.kind==='실제 촬영 이미지'||a.imageType==='ACTUAL_SHOOT_IMAGE')?'actual':'reference');const assetId=a.assetId||'';const priorityImage=['r03-kto-06','r03-kto-11','chrome-r01-kto-jayu-ro-nct127-regular'].includes(c.id)||isVideoThumbnail||(Array.isArray(window.FRAME_ATLAS_PRIORITY_CASE_IDS)&&window.FRAME_ATLAS_PRIORITY_CASE_IDS.includes(c.id));const purpose=isVideoThumbnail?'promo':((a.imageType==='MUSIC_VIDEO_PROMOTIONAL_STILL'||a.imageType==='OFFICIAL_POSTER'||a.imageType==='OFFICIAL_STILL')?'promo':imageKind);return `<a class="media-item" href="${escapeHTML(a.source||a.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHTML(a.kind)} 원문 열기 (새 탭)"><img src="${escapeHTML(a.url)}" data-fa-case-id="${escapeHTML(c.id)}" data-fa-asset-id="${escapeHTML(assetId)}" data-fa-image-kind="${imageKind}" data-fa-image-purpose="${purpose}" data-fa-display-type="${escapeHTML(a.imageType||'')}" data-fa-image-load="pending" data-fa-fallback-urls="${escapeHTML(JSON.stringify(fallbacks))}" data-source-page-url="${escapeHTML(a.source||'')}" alt="${escapeHTML(a.label)} ${escapeHTML(a.kind)}" loading="${priorityImage?'eager':'lazy'}" ${priorityImage?'fetchpriority="high"':''} decoding="async" referrerpolicy="no-referrer"><span class="image-kind">${escapeHTML(a.kind)}${a.label&&a.kind!=='실제 촬영 이미지'?' · '+escapeHTML(a.label):''}</span>${a.note?`<span class="image-note">${escapeHTML(a.note)}</span>`:''}<span class="image-source-hint">이미지를 클릭하면 원문을 확인할 수 있습니다.</span><span class="fallback" aria-hidden="true"></span></a>`;};
 const referencePreviewOnly=!items.length&&!videoThumbs.length&&referenceItems.length>0;
 const visibleMedia=items.length?[...items,...posterImgs.slice(0,1),...placeImgs.slice(0,1)]:videoThumbs.length?[...videoThumbs,...placeImgs.slice(0,1)]:referenceItems;
 const dedupeMedia=list=>{const seen=new Set();return list.filter(a=>{const u=String(a&&a.url||'').split(/[?#]/)[0].toLowerCase();if(!u||seen.has(u))return false;seen.add(u);return true;});};
 const uniqueVisibleMedia=dedupeMedia(visibleMedia);
  const inlineMedia=uniqueVisibleMedia.slice(0,2);
  const overflowMedia=uniqueVisibleMedia.slice(2);
 const inlineReferenceAssetIds=new Set(inlineMedia.filter(a=>a.imageType==='PLACE_REFERENCE_IMAGE').map(a=>a.assetId).filter(Boolean));
 const additionalReferenceItems=referenceItems.filter(a=>!inlineReferenceAssetIds.has(a.assetId));
 const hasVerifiedShot=actuals.some(a=>a.imageType==='ACTUAL_SHOOT_IMAGE'||a.imageType==='OFFICIAL_POSTER'||a.imageType==='OFFICIAL_STILL'||(!a.imageType&&a.kind==='실제 촬영 이미지'));
 const missingShot=hasVerifiedShot?'':'<span class="badge unlinked">실제 촬영 이미지 미확보</span>';
 const videoPreviewOnly=!items.length&&videoThumbs.length>0;
 const summaryMedia=inlineMedia.slice(0,1);
 const caseThumb=(summaryMedia[0]&&summaryMedia[0].url)||'';
 const makeCaseSaveButton=(rel,isPrimary)=>{const pid=rel?rel.placeId:'';const name=pid?(relationCases.data.catalog.places[pid]||c.placeName||c.title):(c.title||'촬영사례');const saved=isPrimary?window.FRAME_ATLAS_PLACE_SAVE_BRIDGE?.isSaved?.(pid,'shootCase',c.id):window.FRAME_ATLAS_PLACE_SAVE_BRIDGE?.isSaved?.(pid);return `<button type="button" class="favorite-btn fa-place-save-btn fa-card-place-save-button ${saved?'is-saved':''}" data-fa-save-place="${escapeHTML(pid)}" data-fa-save-place-name="${escapeHTML(name)}" data-fa-save-icon="1" data-fa-save-source-type="${isPrimary?'shootCase':'place'}" data-fa-save-source-id="${escapeHTML(c.id)}" data-fa-save-source-label="${escapeHTML(c.title||'촬영사례')}" data-fa-save-thumb="${escapeHTML(caseThumb)}" data-fa-save-source-url="${isPrimary?escapeHTML(src):''}" data-fa-save-role="${escapeHTML(rel?rel.role:'SHOOT_CASE')}" aria-pressed="${!!saved}" aria-label="${escapeHTML(c.title||name)} ${saved?'저장 해제':'저장'}" title="${escapeHTML(c.title||name)} ${saved?'저장 해제':'저장'}"><span class="fa-place-save-heart" aria-hidden="true">${saved?'♥':'♡'}</span></button>`;};
 const makeCaseMoreItem=rel=>{const pid=rel.placeId;const name=relationCases.data.catalog.places[pid]||pid;const saved=window.FRAME_ATLAS_PLACE_SAVE_BRIDGE?.isSaved?.(pid);return `<button type="button" class="fa-place-save-more-link ${saved?'is-saved':''}" data-fa-save-place="${escapeHTML(pid)}" data-fa-save-place-name="${escapeHTML(name)}" data-fa-save-source-type="place" data-fa-save-source-id="${escapeHTML(pid)}" data-fa-save-source-label="${escapeHTML(name)}" aria-pressed="${!!saved}"><span class="fa-place-save-more-name">${escapeHTML(name)}</span><span class="fa-place-save-heart" aria-hidden="true">${saved?'♥':'♡'}</span></button>`;};
 const caseSaveMarkup=makeCaseSaveButton(uniqueCaseSaveRelations[0]||null,true);
 const extraCaseSaveRelations=uniqueCaseSaveRelations.slice(1);
 const caseExtraSaveMarkup=extraCaseSaveRelations.length?`<details class="fa-place-save-more"><summary>다른 연결 장소 저장 · ${extraCaseSaveRelations.length}곳</summary><div class="fa-place-save-more-list">${extraCaseSaveRelations.map(makeCaseMoreItem).join('')}</div></details>`:'';
 const summaryImgMarkup=summaryMedia.length?`${referencePreviewOnly?'<div class="media-reference-notice">실제 촬영 이미지 미확보 · 장소/분위기 참고</div>':''}${videoPreviewOnly?'<div class="media-reference-notice">실제 촬영 사진 미확보 · 공식 영상 미리보기</div>':''}${summaryMedia.map(imageSlot).join('')}`:'<div class="media-empty">실제 촬영 이미지 미확보 · 촬영 근거 원문은 상세에서 확인할 수 있습니다.</div>';
 const imgMarkup=inlineMedia.length?`${referencePreviewOnly?'<div class="media-reference-notice">실제 촬영 이미지 미확보 · 아래 사진은 장소 또는 분위기 참고이며 실제 촬영 장면이 아닙니다.</div>':''}${videoPreviewOnly?'<div class="media-reference-notice">실제 촬영 사진 미확보 · 아래는 공식 촬영 비하인드 영상의 미리보기입니다.</div>':''}${inlineMedia.map(imageSlot).join('')}`:'<div class="media-empty">실제 촬영 이미지 미확보 · 촬영 근거 원문은 아래에서 확인할 수 있습니다.</div>';
  const overflowMarkup=overflowMedia.length?`<details class="case-reference-assets"><summary>${items.length?`추가 사례 이미지 ${overflowMedia.length}건 · 실제 촬영/프로모션 구분은 이미지 표기 확인`:`추가 장소·분위기 참고 이미지 ${overflowMedia.length}건 · 실제 촬영 이미지 아님`}</summary><div class="case-reference-grid">${overflowMedia.map(imageSlot).join('')}</div></details>`:'';
 const referenceMarkup=additionalReferenceItems.length&&!referencePreviewOnly?`<details class="case-reference-assets"><summary>장소·분위기 참고 이미지 ${additionalReferenceItems.length}건 · 실제 촬영 이미지 아님</summary><div class="case-reference-grid">${additionalReferenceItems.map(imageSlot).join('')}</div></details>`:'';
 const sourceLink=src?`<a href="${escapeHTML(src)}" target="_blank" rel="noopener noreferrer">촬영 근거 원문 ↗</a>`:'';
 const supportingSourceRows=(c.supportingSources||[]).filter(x=>safeURL(x.url));
 const supportingLinks=supportingSourceRows.map(x=>`<a href="${escapeHTML(safeURL(x.url))}" target="_blank" rel="noopener noreferrer">${escapeHTML(x.publisher||'보조 출처')} · ${escapeHTML(x.title||'근거 자료')} ↗</a>`).join('');
 const evidenceRows=Array.isArray(c.supportingEvidence)?c.supportingEvidence:[];
 const referenceMaterialCount=(src?1:0)+supportingSourceRows.length+evidenceRows.length;
 const referenceMaterialMarkup=`<section class="case-reference-materials" aria-label="참고자료 및 촬영 근거"><h3>참고자료 · 촬영 근거</h3><div class="case-reference-source-list">${src?`<a class="case-primary-source" href="${escapeHTML(src)}" target="_blank" rel="noopener noreferrer">${escapeHTML(c.publication||'기본 원문')} · 원문 자료 ↗</a>`:'<span class="case-reference-missing">기본 원문 미등록</span>'}${supportingLinks}</div>${evidenceRows.length?`<details class="case-reference-evidence"><summary>추가 확인 메모 ${evidenceRows.length}건</summary><div class="fields">${evidenceRows.map(e=>`<div class="field"><b>${escapeHTML(e.locationName||e.evidenceType||'근거')} · ${escapeHTML(e.strength||'')}</b>${escapeHTML(e.summary||'')}<small>${escapeHTML(e.locator||'')}</small></div>`).join('')}</div></details>`:''}<p class="case-reference-status">${referenceMaterialCount?`자료 ${referenceMaterialCount}건 연결 · `:''}${supportingSourceRows.length||evidenceRows.length?'기본 원문과 등록된 보조자료를 구분해 표시합니다.':'추가 보조자료 미등록 · 위 기본 원문 외에 별도 교차 확인자료는 아직 연결되지 않았습니다.'} 원문 링크는 자료 확인용이며, 실제 촬영 장소 확정 여부는 사례별 촬영 근거 상태를 따릅니다.</p></section>`;
 const supportingEvidence='';
 const placeLink=relationCases?.subjectMarkup('shootCase',c.id)||'<p>장소 관계를 불러오지 못했습니다.</p>';
 const recordLink=selectedCase?((relationCases?.returnForContent(params,'shootCase',c.id)||'')+' <a data-fa-rel-back href="shoot-case-library.html">촬영사례 목록으로</a>'):(relationCases?.contentUrl('shootCase',c.id,requestedPlace)?'<a href="'+escapeHTML(relationCases.contentUrl('shootCase',c.id,requestedPlace))+'">사례 상세 ↗</a>':'');
 const quick=String(c.practiceLearning||c.composition||c.shootingPoint||'실제 촬영 사례').replace(/\s+/g,' ').trim().slice(0,48);
 const analysis=`<details class="case-analysis"><summary>촬영 분석</summary><div class="fields"><div class="field"><b>장소 확인</b>${escapeHTML(c.locationEvidence||'미기재')}</div><div class="field"><b>촬영 지점</b>${escapeHTML(c.shootingPoint||'미기재')}</div><div class="field"><b>구도</b>${escapeHTML(c.composition||'미기재')}</div><div class="field"><b>빛</b>${escapeHTML(c.lighting||'미기재')}</div><div class="field"><b>스타일링</b>${escapeHTML(c.styling||'미기재')}</div><div class="learn"><b>적용 포인트</b><br>${escapeHTML(c.practiceLearning||'미기재')}</div></div></details>`;
  const mediaClass=inlineMedia.length>1?'media-wrap media-gallery':'media-wrap';
 const articleId=detail?`case-detail-${c.id}`:`case-${c.id}`;
 if(!detail)return `<article class="case case-summary" id="${escapeHTML(articleId)}" data-case-id="${escapeHTML(c.id)}"><div class="media-wrap" style="--media-count:1">${caseSaveMarkup}${summaryImgMarkup}</div><div class="copy"><div class="meta">${escapeHTML(c.publication||'출처 미확인')} · ${escapeHTML(c.date||'')}</div><h2>${escapeHTML(c.title)}</h2><div class="badges">${linkState}${parentState}${visualState}${missingShot}<span class="badge ${c.locationProofStatus==='secondary-report'?'unlinked':''}">${escapeHTML(c.proofLabel||statusText[c.locationProofStatus]||'근거 확인 필요')}</span></div><p class="place">${escapeHTML(c.placeName||'장소 미상')}</p><p class="case-quick">${escapeHTML(quick)}</p><small class="case-credit">${escapeHTML(c.credit||'크레딧 미기재')}</small><div class="actions"><button type="button" class="case-detail-open" data-case-open="${escapeHTML(c.id)}" aria-label="${escapeHTML(c.title)} · FRAME ATLAS 내부 상세 보기">전체 상세 보기 · 이미지와 근거</button>${recordLink}${caseExtraSaveMarkup}</div></div></article>`;
 return `<article class="case case-detail-view" id="${escapeHTML(articleId)}" data-case-id="${escapeHTML(c.id)}"><div class="${mediaClass}" style="--media-count:${Math.max(1,inlineMedia.length)}">${caseSaveMarkup}${imgMarkup}</div><div class="copy"><div class="meta">${escapeHTML(c.publication||'출처 미확인')} · ${escapeHTML(c.date||'')}</div><h2>${escapeHTML(c.title)}</h2><div class="badges">${linkState}${parentState}${visualState}${missingShot}<span class="badge ${c.locationProofStatus==='secondary-report'?'unlinked':''}">${escapeHTML(c.proofLabel||statusText[c.locationProofStatus]||'근거 확인 필요')}</span></div><p class="place">${escapeHTML(c.placeName||'장소 미상')}</p>${locationResolutionMarkup(c)}<p class="case-quick">${escapeHTML(quick)}</p><small class="case-credit">${escapeHTML(c.credit||'크레딧 미기재')}</small>${referenceMaterialMarkup}${analysis}${overflowMarkup}${referenceMarkup}${supportingEvidence}<div class="actions">${recordLink}${caseExtraSaveMarkup}</div>${placeLink}</div></article>`;
}

const HOLD_LEAD_VISUALS={
 'HOLD-B01-LANGHAM-2025':{url:'https://assets.vogue.com/photos/67bc5a6b05af2e0c39c16f58/master/w_2560%2Cc_limit/00003-masha-popova-fall-2025-ready-to-wear-credit-brand.jpg',source:'https://www.vogue.com/fashion-shows/fall-2025-ready-to-wear/masha-popova',label:'Masha Popova FW25 캠페인 컷',note:'화보 이미지 참고 · “Langham Hotel”의 정확한 지점은 아직 특정되지 않았습니다.'},
 'HOLD-B01-ARRIBAS-2025':{url:'https://images.squarespace-cdn.com/content/v1/55f45174e4b0fb5d95b07f39/1750642511911-FV921E84TA0RBCAGP3Q0/Sara-Sampaio-by-Elio-Nogueira-Vogue-Portugal-June-2025-1.png',source:'https://www.vogue.pt/oceans-issue-fashion-film-sara-sampaio',label:'Sara Sampaio · Vogue Portugal 화보 컷',note:'화보 이미지 참고 · Arribas Sintra Hotel은 시설 제공 크레딧으로 확인되며 개별 컷의 촬영 지점은 미확정입니다.'},
 'HOLD-B01-VILLA-MANIN-2026':{url:'https://anndemeulemeester.com/cdn/shop/files/NVB_4622_3_f3_5x4_1.jpg?v=1771407047&width=3840',source:'https://anndemeulemeester.com/',label:'Ann Demeulemeester SS26 캠페인 컷',note:'브랜드 공식 캠페인 자료가 Villa Manin 촬영을 명시합니다. 장소-캠페인 연결 확인.'},
 'HOLD-B01-JIMMYCHOO-2026':{url:'https://media.jimmychoo.com/image/upload/w_530%2Cc_scale%2Cq_auto%3Abest%2Cf_auto%2Cdpr_2.0%2Ch_530/USPROD_CONTENT/2026/jc-world/Milan%2520Presentation%2520FW26/jc-world-mfw-fw26.jpg',source:'https://kendam.com/news/campaigns/jimmy-choo-fall-2026-advertising',label:'Palazzo Gallarati Scotti · 공식 공간 참고 이미지',note:'Jimmy Choo 캠페인의 장소는 확인됐으나 이 이미지는 건물/행사 공간 참고사진이며 실제 캠페인 프레임과 구분합니다.'},
  'HOLD-B02-COLOR-POOL-MUSEUM':{url:'https://ak-d.tripcdn.com/images/1mi0i424x96iko2bpAF9F_Q90.jpg?proc=source/trip',source:'https://www.trip.com/moments/detail/seoul-234-137908402/',label:'컬러풀뮤지엄 서울 · 전시 공간 참고사진',note:'인사동 컬러풀뮤지엄 실제 전시 공간 참고사진 · 특정 뮤직비디오 촬영컷과 구분'},
 'HOLD-B02-UNPLUGGED-HONGDAE':{url:'https://street-h.com/wp-content/uploads/2022/10/cafeunplugged_2.jpg',source:'https://street-h.com/magazine/108813/',label:'카페 언플러그드 홍대 · 공연 공간 참고사진',note:'홍대 카페 언플러그드 실제 실내·무대 참고사진 (스트리트H 매거진) · 특정 MV 촬영컷과 구분'},
 'HOLD-B02-MANGWON-HANGANG-PARK':{url:'https://hangang.seoul.go.kr/www/file/down.do?fkey=caa34d3f5cf7b01e1a18c9a8bd2f3569704e27c2a008a28b4934e5ac3402098df6509ff1f90b9f82034099c53ded8334960f075bc97260f8fd6bc425448b95de',source:'https://hangang.seoul.go.kr/www/rvrPhoto/detail.do?photoSn=205&mid=490',label:'망원한강공원 · 서울시 한강사업본부 공식 전경',note:'서울특별시 한강사업본부 공식 사진 · 특정 뮤직비디오 촬영 지점은 별도 확인 대상'},
'HOLD-B02-ANSEONG-FARMLAND':{url:'https://www.anseong.go.kr/foreign/en/img/content/sub04/con040110.jpg',source:'https://www.anseong.go.kr/foreign/en/',label:'안성팜랜드 · 공식 장소 참고사진',note:'안성시 공식 장소 이미지 · 이 이미지 자체가 특정 뮤직비디오 촬영컷이라는 뜻은 아닙니다.'},
 'HOLD-B04-BLAUER-GREEM-JEONG-WORKSHOP':{url:'https://image-cdn.hypb.st/https%3A/hypebeast.com/image/2024/07/18/blauer-fall-winter-2024-campaign-exclusive-info-9.png?cbr=1&fit=max&format=png&q=90&w=1260',source:'https://www.ldnfashion.com/news/blauer-presents-fw24-25-campaign-inspired-by-the-korean-wave-the-soul-of-seoul/',label:'Blauer FW24/25 캠페인 컷',note:'캠페인 이미지 참고 · 작가 작업실의 정확한 주소/동일 건물 여부는 미확정입니다.'},
 'HOLD-B04-BLAUER-SINDANGDONG':{url:'https://cdn.shopify.com/s/files/1/0609/9376/5551/files/seoul-central-market-seoul22.jpg?v=1741937475',source:'https://www.ldnfashion.com/news/blauer-presents-fw24-25-campaign-inspired-by-the-korean-wave-the-soul-of-seoul/',label:'신당동 중앙시장 일대 · 장소 참고사진',note:'시장/동네 참고 이미지 · Blauer 캠페인의 정확한 촬영 점을 특정하는 사진은 아닙니다.'},
 'HOLD-B04-BLAUER-HAEBANGCHON':{url:'https://data.si.re.kr/sites/default/files/photos6/06U03905Db80000.jpg',source:'https://english.visitseoul.net/hallyu/haebangchon/ENN015312',label:'해방촌 골목 · 장소 참고사진',note:'해방촌 구역 참고사진 · 캠페인 촬영 건물·옥상·전망 지점은 별도 확인 대상입니다.'}
};
function renderHoldLeads(){
 const rows=Array.isArray(window.FRAME_ATLAS_SHOOTCASE_HOLD_LEADS)?window.FRAME_ATLAS_SHOOTCASE_HOLD_LEADS:[];
 const host=$('shootcaseHoldLeadResults');const count=$('shootcaseHoldLeadCount');
 if(!host)return;
 if(count)count.textContent=`${rows.length}건 · 실제 촬영 사례 수에 미포함`;
 host.innerHTML=rows.map(x=>{const url=safeURL(x.sourceUrl);const visual=HOLD_LEAD_VISUALS[x.recordId]||null;const source=visual&&safeURL(visual.source)||url;const img=visual&&safeImageURL(visual.url,source||url);return `<article class="hold-lead-card"><span class="hold-status">보류 · 실제 촬영 확정 아님</span><div class="hold-meta">${escapeHTML(x.recordId||'')} · ${escapeHTML(x.recordType||'')}</div><h3>${escapeHTML(x.titleOrName||'조사 보류 항목')}</h3>${img?`<a class="hold-lead-media" href="${escapeHTML(source||img)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHTML(visual.label)} 원문 열기"><img src="${escapeHTML(img)}" data-fa-image-load="pending" data-fa-fallback-urls="[]" alt="${escapeHTML(visual.label)}" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span class="hold-lead-image-fallback">사진을 불러오지 못했습니다 · 원문에서 확인</span></a><div class="hold-lead-image-caption"><b>${escapeHTML(visual.label)}</b><span>${escapeHTML(visual.note)}</span></div>`:'<div class="hold-lead-media is-empty">검증된 참고 이미지 미확보</div>'}<p><b>현재 확인 정보</b><br>${escapeHTML(x.knownInformation||'')}</p><p><b>보류 사유</b><br>${escapeHTML(x.holdReason||'')}</p><p><b>다음에 필요한 증거</b><br>${escapeHTML(x.requiredNextEvidence||'')}</p><div class="hold-meta">상태: ${escapeHTML(x.status||'')}</div>${url?`<p><a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">현재 출처 열기 ↗</a></p>`:''}</article>`;}).join('');
}

const CASE_BATCH_SIZE=24;
let filteredCases=[];
let renderedCaseCount=0;
let caseLoadObserver=null;
let caseImageLoadObserver=null;
let caseImageFallbackScanQueued=false;
function scheduleCaseImageFallbackScan(){
 if(caseImageFallbackScanQueued)return;caseImageFallbackScanQueued=true;
 setTimeout(()=>{caseImageFallbackScanQueued=false;const margin=620,viewport=window.innerHeight||document.documentElement.clientHeight||0;
   document.querySelectorAll('#caseResults img[data-fa-image-load="pending"],#caseDetailContent img[data-fa-image-load="pending"],#shootcaseHoldLeadResults img[data-fa-image-load="pending"]').forEach(img=>{if(!img.isConnected||!img.__faCaseImageWatchStart||img.closest('details:not([open])'))return;const rect=img.getBoundingClientRect();if(!rect.width||!rect.height||rect.bottom < -margin||rect.top > viewport+margin)return;img.__faCaseImageWatchStart();});
 },80);
}
window.addEventListener('scroll',scheduleCaseImageFallbackScan,{passive:true});document.addEventListener('scroll',scheduleCaseImageFallbackScan,{passive:true,capture:true});window.addEventListener('resize',scheduleCaseImageFallbackScan,{passive:true});document.addEventListener('toggle',event=>{if(event.target instanceof HTMLDetailsElement&&event.target.open)scheduleCaseImageFallbackScan();},true);document.addEventListener('visibilitychange',()=>{if(!document.hidden)scheduleCaseImageFallbackScan();});
function updateVisibleCaseImageCount(){
 const result=$('resultCount'),host=$('caseResults');if(!result||!host)return;
 const cards=[...host.querySelectorAll('article.case:not([hidden])')];
 let success=0,failed=0,missing=0,waiting=0,loading=0,loadedSlots=0,failedSlots=0,waitingSlots=0,loadingSlots=0,totalSlots=0;
 for(const card of cards){
  const imgs=[...card.querySelectorAll('img[data-fa-image-kind="actual"]')];
  const loaded=imgs.filter(i=>i.dataset.faImageLoad==='loaded').length;
  const bad=imgs.filter(i=>i.dataset.faImageLoad==='failed').length;
  const inProg=imgs.filter(i=>i.dataset.faImageLoad!=='loaded'&&i.dataset.faImageLoad!=='failed'&&i.complete===false).length;
  const unstarted=Math.max(0,imgs.length-loaded-bad-inProg);
  totalSlots+=imgs.length;loadedSlots+=loaded;failedSlots+=bad;loadingSlots+=inProg;waitingSlots+=unstarted;
  if(!imgs.length)missing++;else if(loaded)success++;else if(bad===imgs.length)failed++;else if(inProg>0)loading++;else waiting++;
 }
 result.textContent=`사례 ${cards.length}/${filteredCases.length}건 · 촬영컷 등록 ${cards.length-missing}건 · 미등록 ${missing}건 (성공 ${success} · 실패 ${failed} · 진행 중 ${loading} · 대기 ${waiting}) | 실제 촬영 이미지 ${totalSlots}장 · 성공 ${loadedSlots} · 실패 ${failedSlots} · 진행 중 ${loadingSlots} · 대기 ${waitingSlots}`;
}
function bindCaseImageFallbacks(){
 document.querySelectorAll('.case .media-item img,.case .location-thumb img,.case .similar-thumb img,.hold-lead-media img').forEach(img=>{
  if(img.dataset.faFallbackBound==='1')return;
  img.dataset.faFallbackBound='1';const isActualImage=img.dataset.faImageKind==='actual';img.referrerPolicy='no-referrer';
  const original=img.getAttribute('src')||img.currentSrc||img.src||'';
  const safeImageUrl=value=>safeImageURL(value);
  const publisherMirror=value=>{
   const url=safeImageUrl(value);if(!url)return '';
   try{
    const u=new URL(url),sourceLink=img.closest('a[href]'),sourceUrl=safeImageUrl(sourceLink&&sourceLink.getAttribute('href')||img.dataset.sourcePageUrl||'');
    if(!sourceUrl||!/^i[0-3]\.wp\.com$/i.test(u.hostname))return '';
    const page=new URL(sourceUrl),parts=u.pathname.split('/').filter(Boolean),embedded=(parts.shift()||'').toLowerCase();
    if(!embedded||embedded!==page.hostname.toLowerCase()||!parts.length)return '';
    return page.origin+'/'+parts.map(x=>encodeURIComponent(decodeURIComponent(x))).join('/')+u.search;
   }catch(_){return '';}
  };
  let alternatives=[];try{const parsed=JSON.parse(img.dataset.faFallbackUrls||'[]');if(Array.isArray(parsed))alternatives=parsed.map(safeImageUrl).filter(Boolean);}catch(_){}
  const direct=safeImageUrl(original),queue=[],seen=new Set();
  const add=(url,policy='no-referrer')=>{url=safeImageUrl(url);const key=url+'|'+policy;if(!url||seen.has(key)||queue.length>=(isActualImage?16:12))return;seen.add(key);queue.push({url,policy});};
  const mirror=publisherMirror(direct);
   const priorityAlternatives=alternatives;
  if(isActualImage){
    // The markup's initial request is no-referrer. Retry the original with normal referrer once,
    // then try every curated same-asset alternate directly without routing through a proxy.
   add(direct,'strict-origin-when-cross-origin');
   add(mirror,'no-referrer');
    priorityAlternatives.forEach(url=>add(url,'no-referrer'));
  }else{
    // Keep reference images separate; use only recorded source URLs, not unverified public proxies.
   add(direct,'no-referrer');
   add(mirror,'no-referrer');
    priorityAlternatives.forEach(url=>add(url,'no-referrer'));
   add(direct,'strict-origin-when-cross-origin');
   add(mirror,'strict-origin-when-cross-origin');
   priorityAlternatives.forEach(url=>add(url,'strict-origin-when-cross-origin'));
  }
   let active=-1,timer=0,finished=false,started=false;const failureReasons=new Set();const failureSummary=()=>{const labels=[];if(failureReasons.has('request-timeout'))labels.push('요청 시간 초과');if(failureReasons.has('request-error'))labels.push('요청 오류 · HTTP/네트워크/접근 제한 세부 상태 미확인');if(failureReasons.has('decode-error'))labels.push('이미지 디코딩 실패');return labels.join(' · ')||'표시 가능한 이미지 후보 없음';};
  const clear=()=>{if(timer){clearTimeout(timer);timer=0;}};
   const fallback=()=>{if(finished)return;finished=true;clear();img.dataset.faImageLoad='failed';img.dataset.faImageReason=[...failureReasons].join(',')||'no-displayable-candidate';img.parentElement?.querySelector('.case-image-pending')?.remove();img.style.display='none';const fb=img.parentElement&&img.parentElement.querySelector('.fallback, .hold-lead-image-fallback');if(fb){fb.style.display='flex';fb.textContent=isActualImage?`실제 촬영 사진 표시 실패 · ${failureSummary()} · 원문에서 확인`:`사진 표시 실패 · ${failureSummary()} · 원문 보기`;}updateVisibleCaseImageCount();};
   const arm=()=>{clear();if(finished)return;timer=setTimeout(()=>{timer=0;if(!img.isConnected)return;if(!img.complete||img.naturalWidth===0){failureReasons.add('request-timeout');img.dataset.faImageReason=[...failureReasons].join(',');next();}},isActualImage?8000:5500);};
   const loaded=()=>{if(finished||!img.complete||img.naturalWidth===0)return;const source=img.currentSrc||img.src;const markDecoded=()=>{if(finished||source!==(img.currentSrc||img.src)||!img.complete||img.naturalWidth===0)return;finished=true;clear();img.dataset.faImageLoad='loaded';delete img.dataset.faImageReason;if(failureReasons.size)img.dataset.faImageRecovery=[...failureReasons].join(',');updateVisibleCaseImageCount();};if(typeof img.decode!=='function'){markDecoded();return;}Promise.resolve().then(()=>img.decode()).then(markDecoded).catch(()=>{if(finished||source!==(img.currentSrc||img.src))return;failureReasons.add('decode-error');img.dataset.faImageReason=[...failureReasons].join(',');if(started)next();});};
  const use=index=>{if(finished||index>=queue.length){fallback();return;}active=index;const item=queue[index];img.dataset.faFallbackStep=String(index);img.referrerPolicy=item.policy;img.src=item.url;arm();};
  const next=()=>{if(finished||!started)return;clear();if(active+1>=queue.length){fallback();return;}use(active+1);};
   const errored=()=>{failureReasons.add('request-error');img.dataset.faImageReason=[...failureReasons].join(',');if(started)next();};
   img.addEventListener('load',loaded);img.addEventListener('error',errored);
   if(img.complete&&img.naturalWidth>0)loaded();
   const startWatch=()=>{if(finished||started)return;started=true;img.loading='eager';if(img.complete&&img.naturalWidth>0&&!failureReasons.has('decode-error')){loaded();return;}if(!direct||img.complete&&img.naturalWidth===0||failureReasons.size)use(0);else arm();};
   img.__faCaseImageWatchStart=startWatch;
   if(img.loading==='lazy'&&typeof window.IntersectionObserver==='function'){
    try{if(!caseImageLoadObserver){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){observer.unobserve(entry.target);entry.target.__faCaseImageWatchStart?.();}}),{rootMargin:'620px 0px'});caseImageLoadObserver=observer;}caseImageLoadObserver.observe(img);}
    catch(_error){scheduleCaseImageFallbackScan();}
   }else scheduleCaseImageFallbackScan();
  });
  scheduleCaseImageFallbackScan();
}
function render(reset=true){
 const q=$('caseSearch').value.trim().toLocaleLowerCase('ko-KR');
 filteredCases=base.filter(c=>{if(selectedCase)return true;if(filter==='linked'&&!databasePlaceIdsOf(c).length)return false;if(filter==='unlinked'&&(databasePlaceIdsOf(c).length||pendingDirectPlaceIdsOf(c).length))return false;if(filter==='review'&&!pendingDirectPlaceIdsOf(c).length)return false;if(filter==='photographer'&&!['photographer-confirmed','portfolio-confirmed','photographer-process-note'].includes(c.locationProofStatus))return false;if(filter==='location'&&!locationResolution.has(c.id))return false;return !q||searchable(c).includes(q);});
 const host=$('caseResults');
 if(reset){renderedCaseCount=0;host.innerHTML='';}
 if(!filteredCases.length){host.innerHTML='<div class="no-results">조건에 맞는 촬영 사례가 없습니다.<br>검색어 또는 필터를 조정해 주세요.</div>';renderedCaseCount=0;}
 else{
  const batchLimit=showAllInitially?filteredCases.length:CASE_BATCH_SIZE;
  const batch=filteredCases.slice(renderedCaseCount,renderedCaseCount+batchLimit);
  if(batch.length){const html=batch.map(c=>card(c)).join('');if(reset)host.innerHTML=html;else host.insertAdjacentHTML('beforeend',html);renderedCaseCount+=batch.length;}
 }
 $('resultCount').textContent=filteredCases.length?`${filteredCases.length}건 사례 표시 · 실제 사진 표시 확인 중`:'0건 사례';
 const more=$('caseLoadMore');
 if(more)more.innerHTML=renderedCaseCount<filteredCases.length?`<button class="load-more-btn" type="button" id="loadMoreCases">다음 ${Math.min(CASE_BATCH_SIZE,filteredCases.length-renderedCaseCount)}건 더 보기 · ${filteredCases.length-renderedCaseCount}건 남음</button>`:'';
 if(caseLoadObserver){caseLoadObserver.disconnect();caseLoadObserver=null;}
 const loadMoreButton=$('loadMoreCases');
 loadMoreButton?.addEventListener('click',()=>render(false));
 host.querySelectorAll('[data-case-open]').forEach(button=>button.addEventListener('click',()=>openCaseDetail(button.dataset.caseOpen)));
 // Deliberate pagination: do not request all external photo assets just because the page is long.
 bindCaseImageFallbacks();
  updateVisibleCaseImageCount();
  window.FRAME_ATLAS_PLACE_SAVE_BRIDGE?.refreshButtons?.();
}
const caseDetailDialog=$('caseDetailDialog');
let openedCaseId='';
function openCaseDetail(id){
 const item=cases.find(c=>String(c.id)===String(id));if(!item||!caseDetailDialog)return;
 const content=$('caseDetailContent'),title=$('caseDetailTitle');
  openedCaseId=String(item.id);title.textContent=item.title||'촬영사례 상세';
 content.innerHTML=card(item,true);
 content.querySelectorAll('details').forEach(node=>{node.open=true;});
 const linkKey=link=>{const target=new URL(link.href,location.href);target.searchParams.sort();return target.href;};
 const mediaTargets=new Set([...content.querySelectorAll('a.media-item[href],a.location-thumb[href],a.similar-thumb[href]')].map(link=>{try{return linkKey(link);}catch(_){return '';} }).filter(Boolean));
 const seenTextTargets=new Set(mediaTargets);content.querySelectorAll('a[href]:not(.media-item):not(.location-thumb):not(.similar-thumb)').forEach(link=>{try{const key=linkKey(link);if(seenTextTargets.has(key)){link.remove();return;}seenTextTargets.add(key);}catch(_){}});
 caseDetailDialog.showModal();caseDetailDialog.scrollTop=0;bindCaseImageFallbacks();scheduleCaseImageFallbackScan();window.FRAME_ATLAS_PLACE_SAVE_BRIDGE?.refreshButtons?.();
}
caseDetailDialog?.addEventListener('click',event=>{if(event.target===caseDetailDialog)caseDetailDialog.close();});
renderHoldLeads();
$('totalCount').textContent=cases.length;
$('linkedCount').textContent=linked.length;
$('pendingRelationshipCount').textContent=needsReviewCases.length;
$('unlinkedCount').textContent=cases.length-linked.length-needsReviewCases.length;
const relationshipRows=(relationCases?.data.relations||[]).filter(r=>r.subjectType==='shootCase');
const confirmedRelationshipRows=relationshipRows.filter(isActiveRelation);
const roleSummary=role=>{const rows=confirmedRelationshipRows.filter(r=>r.role===role);return {rows:rows.length,cases:new Set(rows.map(r=>r.subjectId)).size};};
const filmedSummary=roleSummary('FILMED_AT'),contentSummary=roleSummary('FEATURED_IN_CONTENT'),routeSummary=roleSummary('ROUTE_STOP'),parentSummary=roleSummary('PARENT_CONTEXT'),visualSummary=roleSummary('VISUAL_REFERENCE');
const breakdown=$('caseRelationshipBreakdown');
if(breakdown)breakdown.textContent=`실제 촬영 ${filmedSummary.cases}건·확인된 장소 관계 ${filmedSummary.rows}개 · 콘텐츠 장소 연결 ${contentSummary.cases}건(촬영 미확인) · 관계 확인 필요 ${needsReviewCases.length}건 · 경로 ${routeSummary.cases}건 · 상위 시설 맥락 ${parentSummary.cases}건 · 시각 참고 ${visualSummary.cases}건(실제 촬영지 아님).`;
$('actualImageCount').textContent=imageEligibleCases.length;
$('locationProposalCount').textContent=(window.FRAME_ATLAS_LOCATION_RESOLUTION||[]).filter(x=>(x.proposalDetails||[]).length).length;
$('similarReferenceCount').textContent=new Set((window.FRAME_ATLAS_LOCATION_RESOLUTION||[]).filter(x=>(x.similarPlaces||[]).length).map(x=>x.caseId)).size;
$('placeImageCount').textContent=cases.reduce((n,c)=>n+normaliseAssets(c,'placeImageAssets','placeImageUrl','placeImageSourceUrl','장소 참고사진 · 촬영컷 아님').length,0);
$('moodImageCount').textContent=cases.reduce((n,c)=>n+(Array.isArray(c.moodReferenceAssets)?c.moodReferenceAssets.length:(c.moodReferenceUrl?1:0)),0);
$('pageContext').textContent=selectedCase?'촬영사례 상세 · 관계와 근거':requestedPlace?'선택한 장소와 연결된 사례':'사례 및 장소 관계 · 사진이 없어도 근거 확인 가능';
if(requestedPlace&&!base.length)$('pageContext').textContent='선택한 장소에 연결된 사례 없음';
 $('caseSearch').value=archiveReturnContext?.query||'';
 $('caseSearch').addEventListener('input',()=>render(true));
document.querySelectorAll('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{filter=btn.dataset.filter;document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));render(true);}));
 document.querySelectorAll('[data-filter]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.filter===filter)));
render(true);
 if(archiveReturnContext&&Number.isFinite(archiveReturnContext.renderedCaseCount)){const restoreCount=Math.min(filteredCases.length,Math.max(renderedCaseCount,archiveReturnContext.renderedCaseCount));while(renderedCaseCount<restoreCount)render(false);}
 if(selectedCase){openCaseDetail(selectedCase.id);}else if(archiveReturnContext?.detailOpen&&cases.some(c=>c.id===archiveReturnContext.detailCaseId)){openCaseDetail(archiveReturnContext.detailCaseId);const details=[...$('caseDetailContent').querySelectorAll('details')];if(Array.isArray(archiveReturnContext.detailDetails))details.forEach((node,index)=>{if(typeof archiveReturnContext.detailDetails[index]==='boolean')node.open=archiveReturnContext.detailDetails[index];});caseDetailDialog.scrollTop=Math.max(0,Number(archiveReturnContext.detailScrollTop)||0);}
 if(invalidCaseRecord){const message=document.createElement('p');message.textContent='요청한 사례를 찾을 수 없어 목록을 표시합니다.';document.getElementById('caseResults')?.before(message);}if(requestedCaseAnchor){setTimeout(()=>{const target=document.getElementById('case-'+requestedCaseAnchor);if(target)target.scrollIntoView({block:'start'});},80);}
 let restoreScrollCancelled=false;
 if(archiveReturnContext){
  const restoreTargetY=Math.max(0,Number(archiveReturnContext.scrollY)||0);
  const cancelRestoreScroll=()=>{restoreScrollCancelled=true;};
  ['wheel','touchstart','pointerdown','keydown'].forEach(ev=>window.addEventListener(ev,cancelRestoreScroll,{passive:true,once:true}));
  const applyScrollRestore=()=>{if(restoreScrollCancelled)return;window.scrollTo({top:restoreTargetY,left:0,behavior:'instant'});};
  applyScrollRestore();
  requestAnimationFrame(applyScrollRestore);
  setTimeout(applyScrollRestore,120);
  setTimeout(applyScrollRestore,360);
  caseDetailDialog?.addEventListener('close',()=>{if(!restoreScrollCancelled)requestAnimationFrame(applyScrollRestore);});
 }
 function createReturnToken(){try{return crypto.randomUUID().replace(/-/g,'');}catch(_){return Date.now().toString(36)+Math.random().toString(36).slice(2).padEnd(10,'0');}}
 function prepareReturnContextLink(link,options){
  if(!link)return;
  const updateCurrentHistory=!!(options&&options.updateCurrentHistory);
  let target;try{target=new URL(link.href,location.href);}catch(_){return;}
  if(target.origin!==location.origin||target.pathname.split('/').pop()!=='index.html'||!target.searchParams.has('relPlace')||target.searchParams.get('relFromType')!=='shootCase')return;
  const caseId=target.searchParams.get('relFromId')||'';const placeId=target.searchParams.get('relPlace')||'';
  if(!caseId||!cases.some(c=>String(c.id)===caseId)||!relationCases?.forSubject('shootCase',caseId).some(r=>r.placeId===placeId))return;
  const existingToken=link.dataset.faPreparedReturnToken||'';
  const token=/^[a-zA-Z0-9_-]{12,100}$/.test(existingToken)?existingToken:createReturnToken();
  const archiveSearch=archiveReturnContext?.archiveSearch||location.search;
  const context={version:1,token,createdAt:Date.now(),expiresAt:Date.now()+RETURN_CONTEXT_TTL_MS,archiveSearch,caseId,placeId,query:$('caseSearch').value,filter,sort:params.get('sort')||'',scrollY:window.scrollY,renderedCaseCount,detailOpen:!!caseDetailDialog?.open,detailCaseId:openedCaseId,detailScrollTop:caseDetailDialog?.scrollTop||0,detailDetails:[...($('caseDetailContent')?.querySelectorAll('details')||[])].map(node=>!!node.open)};
  const payload=JSON.stringify(context);const key=RETURN_CONTEXT_KEY+':'+token;
  let stored=false;
  for(const storage of [typeof sessionStorage!=='undefined'?sessionStorage:null,typeof localStorage!=='undefined'?localStorage:null]){
   if(!storage)continue;
   try{pruneExpiredReturnContexts(storage);storage.setItem(key,payload);stored=true;}catch(_){}
  }
  if(!stored)return;
  link.dataset.faPreparedReturnToken=token;
  target.searchParams.set('faReturnToken',token);
  link.href=target.pathname.split('/').pop()+target.search;
  if(updateCurrentHistory){try{const current=new URL(location.href);current.searchParams.set('faReturnToken',token);history.replaceState(history.state,'',current.href);}catch(_){}}
 }
 document.addEventListener('mousedown',event=>{if(event.button!==0&&event.button!==1)return;const link=event.target.closest?.('a[href]');if(link)prepareReturnContextLink(link,{updateCurrentHistory:false});},true);
 document.addEventListener('contextmenu',event=>{const link=event.target.closest?.('a[href]');if(link)prepareReturnContextLink(link,{updateCurrentHistory:false});},true);
 document.addEventListener('keydown',event=>{if(event.key!=='Enter')return;const link=event.target.closest?.('a[href]');if(link)prepareReturnContextLink(link,{updateCurrentHistory:false});},true);
 document.addEventListener('click',event=>{
  const link=event.target.closest?.('a[href]');if(!link||event.defaultPrevented)return;
  const isNewTab=event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.target==='_blank';
  prepareReturnContextLink(link,{updateCurrentHistory:!isNewTab});
 },true);
})();

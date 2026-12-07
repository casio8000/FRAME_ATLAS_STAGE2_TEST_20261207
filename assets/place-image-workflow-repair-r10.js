/* FRAME ATLAS R10 · targeted visible-image and venue-name repairs.
 * Mutates runtime presentation data only; preserves canonical IDs and source ledgers.
 */
(function(root){
 'use strict';
 if(!root)return;
 var VERSION='R10.2026-12-06';
 var RAM='fa3-new-269',L26='fa3-new-138',L41='fa3-new-136',LHD='fa3-v1386-001',TKD='fa3-v1369-in-003';
 var RAM_URL='https://hk-ai.kr/_astro/studio-wide.DmrdmPim_Zux2Ya.webp';
 var RAM_SRC='https://hk-ai.kr/';
 var RAM_VIDEO='https://i.ytimg.com/vi/Kb4isTXzm1M/maxresdefault.jpg';
 var TKD_URL='https://tour.jb.go.kr/attachfiles/ctnt/20240115/20240115174820083.jpg';
 var TKD_SRC='https://tour.jb.go.kr/travel/info/view.do?category_top_id=a&contentsSid=30&ctnt_id=13803&menuCd=DOM_000000110002002000';
 var NCT_BTS='https://img.youtube.com/vi/hvL0_URSBWw/maxresdefault.jpg';
 var NCT_BTS_FALLBACK='https://img.youtube.com/vi/hvL0_URSBWw/hqdefault.jpg';
 var ROLLING_INTERIOR='https://tong.visitkorea.or.kr/cms/resource/64/2755164_image2_1.jpg';
 var ROLLING_EXTERIOR='https://www.motorcycle-story.com/uploads/editor/2023/08/0ac2465ef31f069e3c18ec20446bbbd8.jpg';
 var MUSECAT_ENTRANCE='https://db.muse.cat/api/files/j0i2rhjrf3g2lnz/cn4thwxgzq5112j/1geOibOXn3T_c9Pd3hU1aT.jpeg?thumb=0x840';
 var MUSECAT_INTERIOR='https://musecat.app/_next/image?q=75&url=https%3A%2F%2Fdb-delta.musecat.app%2Fapi%2Ffiles%2Fz_legacy_photos%2Fcn4thwxgzq5112j%2F2qKWeIgtGCg_XxD19iQ7tv.jpeg%3Fthumb%3D680x0&w=3840';
 var venues=[
  {id:L26,name:'LAYER STUDIOS Layer 26',en:'Layer 26',url:'https://www.plusjun.com/images/studios/layer26/26_a_01.jpg',page:'https://plusjun.com/product/studio-26.html',aliases:['레이어 스튜디오 Layer 26','레이어26','레이어 26','서울 레이어26 자연광 호리존 스튜디오','서울레이어26','Layer26 Studio','Layer 26','LAYER 26']},
  {id:L41,name:'LAYER STUDIOS Layer 41',en:'Layer 41',url:'https://www.plusjun.com/images/studios/layer41/layer41_a_01.jpg',page:'https://plusjun.com/product/studio-41.html',aliases:['레이어 스튜디오 Layer 41','레이어41','레이어 41','서울 레이어41 대형 복합 스튜디오','서울레이어41','Layer41 Studio','Layer 41','LAYER 41']},
  {id:LHD,name:'LAYER STUDIOS Hongdae',en:'Layer Studios Hongdae',url:'https://www.plusjun.com/images/studios/hongdae/hd_A_detail_05.jpg',page:'https://plusjun.com/product/studio-hd.html',aliases:['레이어 스튜디오 홍대점','레이어 홍대','레이어스튜디오 홍대','서울 레이어 홍대점 가든·온실 복합 스튜디오','Layer Studios Hongdae','Layer Hongdae','Layer 홍대','LAYER HONGDAE']}
 ];
 var overrides=root.FRAME_ATLAS_PHOTO_COVER_OVERRIDES||(root.FRAME_ATLAS_PHOTO_COVER_OVERRIDES={});
 var library=root.FRAME_ATLAS_IMAGE_LIBRARY||(root.FRAME_ATLAS_IMAGE_LIBRARY={});
 var additions=Array.isArray(root.FRAME_ATLAS_ADDITIONS)?root.FRAME_ATLAS_ADDITIONS:[];
 var refs=Array.isArray(root.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES)?root.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES:[];
 var cases=Array.isArray(root.FRAME_ATLAS_ACTUAL_SHOOT_CASES)?root.FRAME_ATLAS_ACTUAL_SHOOT_CASES:[];
 var placeMap=new Map(additions.map(function(p){return [p.id,p];}));
 function clone(x){return x&&typeof x==='object'?Object.assign({},x):{};}
 function list(x){return Array.isArray(x)?x:[];}
 function unique(arr){return Array.from(new Set(arr.filter(Boolean)));}
 function candidate(url,title,source,page,role,extra){return Object.assign({src:url,imageUrl:url,title:title,alt:title,sourceName:source,sourcePageUrl:page,placeMatch:'confirmed',status:'selected',role:role||'place-cover',imageType:'PLACE_REFERENCE_IMAGE',rights:'unknown',rightsStatus:'unknown',rightsLabel:'출처 기록 · 공개 재사용 및 상업 이용 권리는 별도 확인',note:'장소 자체 시설 참고사진 · 실제 촬영 사례 사진과 구분'},extra||{});}
 function upsertCandidate(list0,item){var out=list(list0).slice(),idx=out.findIndex(function(x){return String(x&&(x.src||x.imageUrl||x.url)||'')===item.src;});if(idx>=0)out[idx]=Object.assign({},out[idx],item);else out.unshift(item);return out;}
 function setCover(id,url,title,page,sourceName){
  var item=candidate(url,title,sourceName,page,'place-cover');item.status='selected';
  overrides[id]=Object.assign({},overrides[id]||{}, {coverImage:url,selectedCoverImage:url,userSelectedCover:url,selectedCoverTitle:title,selectedCoverSourceUrl:page,photoSourceUrl:page,photoMatchEvidence:page,photoMatchStatus:'공식 시설 사진 연결 · 브라우저 표시와 재사용 권리는 별도 확인',photoAssignmentBasis:title,photoAssignmentSource:VERSION,photoRightsStatus:'unknown',photoHold:false,imageCandidates:upsertCandidate((overrides[id]||{}).imageCandidates,item)});
  var e=clone(library[id]);e.cover=Object.assign({},item);e.candidates=upsertCandidate(e.candidates,item);library[id]=e;
  var p=placeMap.get(id);if(p){p.coverImage=url;p.selectedCoverImage=url;p.selectedCoverTitle=title;p.selectedCoverSourceUrl=page;p.coverImageSource=sourceName;p.photoSourceUrl=page;p.photoMatchStatus='공식 시설 사진 연결 · 앱 화면 표시 확인 필요';p.imageRightsStatus='사진 출처 기록 · 재사용/상업 이용 권리 별도 확인';p.photoHold=false;p.imageCandidates=upsertCandidate(p.imageCandidates,item);}
 }
 /* RAM Studio: override place, image library, any legacy reference card, and old saved cover alias. */
 setCover(RAM,RAM_URL,'RAM STUDIO 공식 호리존 시설 사진 · 차량 2대와 조명 세팅',RAM_SRC,'RAM STUDIO 공식 서비스 안내');
 var ramOverride=overrides[RAM];
 ramOverride.imageCandidates=upsertCandidate(ramOverride.imageCandidates,candidate(RAM_VIDEO,'RAM STUDIO 홍보영상 썸네일 · 실제 시설 사진 아님','RAM STUDIO 홍보영상','https://www.youtube.com/watch?v=Kb4isTXzm1M','video-thumbnail',{placeMatch:'rejected',status:'archived-video-thumbnail',imageType:'VIDEO_THUMBNAIL'}));
 var ramEntry=clone(library[RAM]);ramEntry.videoThumbnail={url:RAM_VIDEO,sourcePageUrl:'https://www.youtube.com/watch?v=Kb4isTXzm1M',type:'VIDEO_THUMBNAIL',caption:'홍보영상 썸네일 · 장소 대표사진과 분리'};library[RAM]=ramEntry;
 /* Layer venues: unify the public/display name, preserve all old spellings as search aliases, and choose consistent official room covers. */
 venues.forEach(function(v){
  setCover(v.id,v.url,v.name+' · 운영사 공식 시설 사진',v.page,'PLUSJUN / LAYER STUDIOS');
  var p=placeMap.get(v.id);if(p){var oldName=p.name||'';p.name=v.name;p.en=v.en;p.aliases=unique(list(p.aliases).concat(v.aliases,oldName,v.en));p.searchTerms=unique(list(p.searchTerms).concat(v.aliases,oldName,v.name,v.en));p.mapSearchQuery=v.name+' 서울';p.mapQuery=v.name+' 서울';}
 });
 /* Taekwondowon: use the directly addressable, official Jeonbuk tourism T1 arena image as first choice. */
 setCover(TKD,TKD_URL,'국립태권도원 T1 경기장 전경 · 전북관광 공식 사진',TKD_SRC,'전북특별자치도 관광');
 var tkd=placeMap.get(TKD);if(tkd){tkd.imageCandidates=upsertCandidate(tkd.imageCandidates,candidate('https://image.fnnews.com/resource/media/image/2025/01/21/202501211005341570_l.jpg','국립태권도원 외부 전경 · 기존 보조사진','파이낸셜뉴스','https://www.fnnews.com/news/202501211005373228','place-cover',{placeMatch:'source-page-associated',status:'candidate'}));}
 function ref(id){return refs.find(function(r){return r.refId===id;});}
 function patchRef(id,fields){var r=ref(id);if(!r)return;r.name=fields.name||r.name;r.referenceImageUrl=fields.url||r.referenceImageUrl;r.referenceImageSourceUrl=fields.page||r.referenceImageSourceUrl;r.referenceImageType='PLACE_REFERENCE_IMAGE';r.referenceImageCaption=fields.caption||r.referenceImageCaption;r.referenceImageAssets=list(fields.assets||[{assetId:fields.assetId||('ASSET-R10-'+id),url:fields.url,sourcePageUrl:fields.page,type:'PLACE_REFERENCE_IMAGE',caption:fields.caption||r.name+' · 장소 시설 참고사진'}]);r.referenceImageAssetIds=r.referenceImageAssets.map(function(a){return a.assetId;}).filter(Boolean);if(fields.aliases)r.placeMasterMatchNames=unique(list(r.placeMasterMatchNames).concat(fields.aliases,fields.name));if(fields.masterId)r.placeIds=unique(list(r.placeIds).concat(fields.masterId));}
 /* RAM card in the separate location-reference catalogue had its own YouTube thumb. Move it to a non-display video metadata field. */
 var ramRef=ref('R-PL-028');
 if(ramRef){ramRef.videoThumbnailUrl=RAM_VIDEO;ramRef.videoThumbnailSourceUrl='https://www.youtube.com/watch?v=Kb4isTXzm1M';ramRef.videoThumbnailLabel='기존 홍보영상 썸네일 · 대표 시설사진 아님';patchRef('R-PL-028',{name:'RAM STUDIO',url:RAM_URL,page:RAM_SRC,assetId:'ASSET-R10-RAM-STUDIO-FACILITY',caption:'RAM STUDIO 공식 호리존 시설 사진 · 차량 2대와 조명 세팅',masterId:RAM,aliases:['람스튜디오','람 스튜디오','RAM STUDIO','람스튜디오 (RAM STUDIO)']});}
 patchRef('R03-V05-LAYER26',{name:'LAYER STUDIOS Layer 26',url:venues[0].url,page:venues[0].page,assetId:'ASSET-R10-LAYER26-FACILITY',caption:'LAYER STUDIOS Layer 26 · A룸 운영사 공식 시설 사진',masterId:L26,aliases:venues[0].aliases});
 patchRef('R03-V05-LAYER41',{name:'LAYER STUDIOS Layer 41',url:venues[1].url,page:venues[1].page,assetId:'ASSET-R10-LAYER41-FACILITY',caption:'LAYER STUDIOS Layer 41 · A룸 운영사 공식 시설 사진',masterId:L41,aliases:venues[1].aliases});
 patchRef('R-PL-049',{name:'LAYER STUDIOS Hongdae',url:venues[2].url,page:venues[2].page,assetId:'ASSET-R10-LAYER-HONGDAE-FACILITY',caption:'LAYER STUDIOS Hongdae · A룸 운영사 공식 시설 사진',masterId:LHD,aliases:venues[2].aliases});
 /* Rolling Tribe: use the VisitKorea/OnTrip interior image, retain the original venue exterior as a second place-only reference. */
 var rollingAssets=[
  {assetId:'ASSET-R10-ROLLING-TRIBE-INTERIOR',placeId:'',placeName:'용인 롤링트라이브',manifestPlaceName:'용인 롤링트라이브',imageUrl:ROLLING_INTERIOR,sourceUrl:'https://ontrip.kr/travel-guides/details/2754742',sourcePageUrl:'https://ontrip.kr/travel-guides/details/2754742',imageType:'PLACE_REFERENCE_IMAGE',visualPreviewStatus:'IMAGE_SEARCH_PREVIEW_MATCHED_ROLLING_TRIBE_INTERIOR',directHttpStatus:'NOT_TESTED_IN_APP',localFileStatus:'EXTERNAL_URL',appRenderStatus:'PENDING',assignmentNote:'한국관광공사 계열 VisitKorea CDN에 등록된 롤링트라이브 실내 참고사진. 붉은 조명 아래 오토바이 전시가 보이며 NCT 실제 MV 프레임은 아님.',alternateImageUrls:[ROLLING_EXTERIOR]},
  {assetId:'ASSET-R10-ROLLING-TRIBE-EXTERIOR',placeId:'',placeName:'용인 롤링트라이브',manifestPlaceName:'용인 롤링트라이브',imageUrl:ROLLING_EXTERIOR,sourceUrl:'https://www.motorcycle-story.com/post/5255',sourcePageUrl:'https://www.motorcycle-story.com/post/5255',imageType:'PLACE_REFERENCE_IMAGE',visualPreviewStatus:'IMAGE_SEARCH_PREVIEW_MATCHED_ROLLING_TRIBE_EXTERIOR',directHttpStatus:'NOT_TESTED_IN_APP',localFileStatus:'EXTERNAL_URL',appRenderStatus:'PENDING',assignmentNote:'롤링트라이브 외부 간판·건물 사진. 장소 참고용이며 NCT 실제 MV 프레임은 아님.'}
 ];
 var rolling=cases.find(function(c){return c.id==='r03-kto-11';});if(rolling){rolling.placeImageUrl=ROLLING_INTERIOR;rolling.placeImageSourceUrl='https://ontrip.kr/travel-guides/details/2754742';rolling.placeImageAssets=rollingAssets;}
 var rollingRef=ref('R03-KTO-2829-ac9aba');if(rollingRef){rollingRef.referenceImageUrl=ROLLING_INTERIOR;rollingRef.referenceImageSourceUrl='https://ontrip.kr/travel-guides/details/2754742';rollingRef.referenceImageAssets=rollingAssets.map(function(a){return {assetId:a.assetId,url:a.imageUrl,sourcePageUrl:a.sourcePageUrl,type:'PLACE_REFERENCE_IMAGE',caption:a.assignmentNote,rightsStatus:'출처 기록 · 공개 재사용 권리 미확인'};});rollingRef.referenceImageAssetIds=rollingAssets.map(function(a){return a.assetId;});rollingRef.referenceImageCaption='용인 롤링트라이브 내부 · 장소 참고사진 · 실제 촬영컷 아님';}
 /* NCT 127 Regular: use the real official behind-the-scenes video thumbnail, explicitly labelled as video preview; keep venue photos separate. */
 function attachNctVideo(caseId){var c=cases.find(function(x){return x.id===caseId;});if(!c)return;c.videoThumbnailAssets=[{assetId:'ASSET-R10-NCT127-REGULAR-BTS-THUMB',imageUrl:NCT_BTS,sourcePageUrl:'https://www.youtube.com/watch?v=hvL0_URSBWw',imageType:'VIDEO_THUMBNAIL',displayImageLabel:'NCT 127 Regular 공식 촬영 비하인드 영상 미리보기 · 실제 촬영 사진 아님',caption:'SMTOWN 공식 [N\'-64] BEHIND THE REGULAR · 2018-10-27',alternateImageUrls:[NCT_BTS_FALLBACK],assignmentNote:'공식 비하인드 영상 썸네일입니다. 실제 촬영 현장 사진이나 MV 프레임으로 분류하지 않습니다.'}];}
 attachNctVideo('r03-kto-06');
 attachNctVideo('chrome-r01-kto-jayu-ro-nct127-regular');
 var nct=cases.find(function(c){return c.id==='r03-kto-06';});if(nct&&Array.isArray(nct.placeImageAssets)&&nct.placeImageAssets.length){nct.placeImageAssets[0]=Object.assign({},nct.placeImageAssets[0],{imageUrl:MUSECAT_ENTRANCE,sourceUrl:'https://musecat.app/en/arcade/llrgh7vin4d8zx5',sourcePageUrl:'https://musecat.app/en/arcade/llrgh7vin4d8zx5',alternateImageUrls:[MUSECAT_INTERIOR],assignmentNote:'짱오락실 구리돌다리점의 실제 외관·입구 참고사진. NCT 127 Regular MV의 실제 촬영 프레임으로 혼동하지 않도록 장소 참고사진으로 표시.'});nct.placeImageUrl=MUSECAT_ENTRANCE;nct.placeImageSourceUrl='https://musecat.app/en/arcade/llrgh7vin4d8zx5';}
 /* Display names inside the already-existing Layer shoot records follow the same venue labels. IDs and relations are untouched. */
 cases.forEach(function(c){['placeName','locationEvidence','shootingPoint','practiceLearning'].forEach(function(k){if(typeof c[k]!=='string')return;c[k]=c[k].replace(/서울 레이어26 자연광 호리존 스튜디오|LAYER STUDIOS Layer26|Layer26 Studio|서울레이어26|레이어26/g,'LAYER STUDIOS Layer 26').replace(/서울 레이어41 대형 복합 스튜디오|LAYER STUDIOS Layer41|Layer41 Studio|서울레이어41|레이어41/g,'LAYER STUDIOS Layer 41').replace(/서울 레이어 홍대점 가든·온실 복합 스튜디오|Layer Studios Hongdae \(레이어 스튜디오 홍대점\)|레이어 스튜디오 홍대점|레이어 홍대/g,'LAYER STUDIOS Hongdae');});});
 root.FRAME_ATLAS_CASE_PLACE_LABELS=Object.assign({},root.FRAME_ATLAS_CASE_PLACE_LABELS||{}, {[L26]:'LAYER STUDIOS Layer 26',[L41]:'LAYER STUDIOS Layer 41',[LHD]:'LAYER STUDIOS Hongdae'});
 /* Migrate only exact known legacy image/name values in saved edits. Freeform user notes and unrelated manual photo choices remain untouched. */
 root.FRAME_ATLAS_R10_MIGRATE_PERSONAL_STATE=function(state){
  var changed=false;if(!state||typeof state!=='object')return {changed:false};
  function migrateCover(id,oldUrls,newUrl,source,title){var edit=state.edits&&state.edits[id];if(!edit||typeof edit!=='object')return;var localChanged=false;['coverImage','selectedCoverImage','userSelectedCover'].forEach(function(k){if(oldUrls.indexOf(String(edit[k]||''))>=0){edit[k]=newUrl;changed=true;localChanged=true;}});['selectedCoverSourceUrl','userSelectedCoverSourceUrl','photoSourceUrl'].forEach(function(k){var v=String(edit[k]||'');if(v&&(/youtube\.com\/watch\?v=Kb4isTXzm1M/.test(v)||oldUrls.indexOf(v)>=0)){edit[k]=source;changed=true;localChanged=true;}});if(localChanged){['selectedCoverSourceUrl','userSelectedCoverSourceUrl','photoSourceUrl'].forEach(function(k){if(edit[k])edit[k]=source;});edit.selectedCoverTitle=title;edit.photoMatchStatus='공식 시설 사진으로 기존 대표사진 연결 보정';edit.photoHold=false;edit.photoRightsStatus='출처 기록 · 재사용 및 상업 이용 권리는 별도 확인';}}
  function migrateName(id,canonical,aliases){var edit=state.edits&&state.edits[id];if(!edit||typeof edit!=='object')return;['name','placeName','displayName'].forEach(function(k){if(typeof edit[k]==='string'&&aliases.indexOf(edit[k].trim())>=0){edit[k]=canonical;changed=true;}});}
  migrateCover(RAM,[RAM_VIDEO],'https://hk-ai.kr/_astro/studio-wide.DmrdmPim_Zux2Ya.webp','https://hk-ai.kr/','RAM STUDIO 공식 호리존 시설 사진 · 차량 2대와 조명 세팅');
  migrateCover(L26,['https://www.plusjun.com/images/studios/layer26/26_b_02.jpg'],'https://www.plusjun.com/images/studios/layer26/26_a_01.jpg','https://plusjun.com/product/studio-26.html','LAYER STUDIOS Layer 26 · 공식 시설 사진');
  migrateCover(L41,['https://plusjun.com/images/studios/layer41/layer41_3f_02.jpg'],'https://www.plusjun.com/images/studios/layer41/layer41_a_01.jpg','https://plusjun.com/product/studio-41.html','LAYER STUDIOS Layer 41 · 공식 시설 사진');
  migrateCover(LHD,['https://plusjun.com/images/studios/hongdae/37.jpg'],'https://www.plusjun.com/images/studios/hongdae/hd_A_detail_05.jpg','https://plusjun.com/product/studio-hd.html','LAYER STUDIOS Hongdae · 공식 시설 사진');
  migrateName(L26,'LAYER STUDIOS Layer 26',['서울 레이어26 자연광 호리존 스튜디오','서울레이어26','레이어26','레이어 26','Layer26 Studio','Layer 26','LAYER 26']);
  migrateName(L41,'LAYER STUDIOS Layer 41',['서울 레이어41 대형 복합 스튜디오','서울레이어41','레이어41','레이어 41','Layer41 Studio','Layer 41','LAYER 41']);
  migrateName(LHD,'LAYER STUDIOS Hongdae',['서울 레이어 홍대점 가든·온실 복합 스튜디오','서울레이어 홍대점','레이어 스튜디오 홍대점','레이어 홍대','Layer Studios Hongdae','Layer Hongdae','Layer 홍대','LAYER HONGDAE']);
  return {changed:changed,placeIds:[RAM,L26,L41,LHD]};
 };
 root.FRAME_ATLAS_R10_REPAIR_STATUS={version:VERSION,ramPlaceCover:RAM_URL,ramReferenceCardFixed:!!ramRef,layerVenueNamesUnified:3,layerVenueOfficialCovers:3,taekwondowonCover:TKD_URL,rollingTribeImage:ROLLING_INTERIOR,nctRegularVideoPreviewAdded:2,actualShootPhotoSemanticsPreserved:true};
})(typeof window!=='undefined'?window:typeof globalThis!=='undefined'?globalThis:null);

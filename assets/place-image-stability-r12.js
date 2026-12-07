/* FRAME ATLAS R12 · fixed, place-scoped home/image corrections.
 * Only IDs explicitly listed here are overridden. All source ledgers, place IDs,
 * actual-shoot assets and unrelated image URLs remain untouched.
 */
(function(root){
 'use strict';
 if(!root)return;
 var VERSION='R12.2026-12-06';
 var overrides=root.FRAME_ATLAS_PHOTO_COVER_OVERRIDES||(root.FRAME_ATLAS_PHOTO_COVER_OVERRIDES={});
 var library=root.FRAME_ATLAS_IMAGE_LIBRARY||(root.FRAME_ATLAS_IMAGE_LIBRARY={});
 var places=[].concat((root.FRAME_ATLAS_DATA&&Array.isArray(root.FRAME_ATLAS_DATA.places))?root.FRAME_ATLAS_DATA.places:[],Array.isArray(root.FRAME_ATLAS_ADDITIONS)?root.FRAME_ATLAS_ADDITIONS:[]);
 var refs=Array.isArray(root.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES)?root.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES:[];
 var cases=Array.isArray(root.FRAME_ATLAS_ACTUAL_SHOOT_CASES)?root.FRAME_ATLAS_ACTUAL_SHOOT_CASES:[];
 var byId=new Map(places.map(function(p){return [p.id,p];}));
 function arr(v){return Array.isArray(v)?v:[];}
 function uniq(v){return Array.from(new Set(arr(v).filter(Boolean)));}
 function asText(v){return String(v==null?'':v);}
 function setCandidate(list,url,cfg){
  var out=arr(list).map(function(x){return Object.assign({},x);});
  var i=out.findIndex(function(x){return asText(x.src||x.imageUrl||x.url)===url;});
  var item=Object.assign({src:url,imageUrl:url,title:cfg.title,alt:cfg.title,sourceName:cfg.sourceName,sourcePageUrl:cfg.page,placeMatch:'confirmed',status:'selected',role:'place-cover',imageType:'PLACE_REFERENCE_IMAGE',rightsStatus:'출처 기록 · 재사용 권리는 별도 확인',note:'장소 대표사진 · 실제 촬영 사례 사진과 구분'},cfg.candidate||{});
  if(i>=0)out[i]=Object.assign({},out[i],item);else out.unshift(item);
  return out.slice(0,40);
 }
 function setCover(id,cfg){
  if(!id||!cfg||!cfg.url)return;
  var previous=overrides[id]||{};
  var oldUrls=new Set(arr(cfg.rejectUrls));
  var retained=arr(previous.imageCandidates).map(function(x){
   var u=asText(x&&(x.src||x.imageUrl||x.url));
   if(oldUrls.has(u))return Object.assign({},x,{status:'rejected',placeMatch:'rejected',role:'archived-bad-source',note:'R12 수정에서 이전 오연결·접속 실패 주소를 대표사진 후보에서 제외'});
   return x;
  });
  var candidate={src:cfg.url,imageUrl:cfg.url,title:cfg.title,alt:cfg.title,sourceName:cfg.sourceName,page:cfg.page,sourcePageUrl:cfg.page,placeMatch:'confirmed',status:'selected',role:'place-cover',imageType:'PLACE_REFERENCE_IMAGE',rightsStatus:'출처 기록 · 재사용 및 상업 이용 권리는 별도 확인',alternateImageUrls:arr(cfg.fallbacks)};
  var primaryEntry={src:cfg.url,imageUrl:cfg.url,title:cfg.title,alt:cfg.title,sourceName:cfg.sourceName,sourcePageUrl:cfg.page,placeMatch:'confirmed',status:'selected',role:'place-cover',imageType:'PLACE_REFERENCE_IMAGE',rightsStatus:'출처 기록 · 재사용 및 상업 이용 권리는 별도 확인'};
  var fallbackEntries=arr(cfg.fallbacks).filter(function(u){return !!u&&u!==cfg.url&&!oldUrls.has(u);}).map(function(u,index){return {src:u,imageUrl:u,title:cfg.title+' · 대체 이미지 '+(index+1),alt:cfg.title+' 대체 사진',sourceName:cfg.sourceName,sourcePageUrl:cfg.page,placeMatch:'confirmed',status:'candidate',role:'fallback_candidate',imageType:'PLACE_REFERENCE_IMAGE',rightsStatus:'출처 기록 · 재사용 권리 별도 확인'};});
  var legacyEntries=retained.filter(function(x){var u=asText(x&&(x.src||x.imageUrl||x.url));return u!==cfg.url&&!fallbackEntries.some(function(f){return asText(f.src)===u;});});
  retained=[primaryEntry].concat(fallbackEntries,legacyEntries).slice(0,40);
  /* Keep rejected legacy URLs in the overlay ahead of the untouched source rows so they cannot re-enter fallback selection. */
  oldUrls.forEach(function(u){if(!retained.some(function(x){return asText(x.src||x.imageUrl||x.url)===u;}))retained.push({src:u,imageUrl:u,title:'이전 대표사진 주소 · R12 제외',sourcePageUrl:cfg.page,sourceName:'R12 이전 주소 이력',placeMatch:'rejected',status:'rejected',role:'archived-bad-source'});});
  var next=Object.assign({},previous,{
   coverImage:cfg.url,selectedCoverImage:cfg.url,userSelectedCover:cfg.url,
   selectedCoverTitle:cfg.title,selectedCoverSourceUrl:cfg.page,userSelectedCoverSourceUrl:cfg.page,
   photoSourceUrl:cfg.page,photoMatchEvidence:cfg.page,
   photoMatchStatus:'R12 장소별 대표사진 고정 · 이미지 로딩 우선 적용 · 브라우저 표시 결과는 별도 확인',
   photoAssignmentBasis:cfg.title,photoAssignmentSource:VERSION,photoRightsStatus:'출처 기록 · 재사용/상업 이용 권리는 별도 확인',photoHold:false,
   imageCandidates:retained
  });
  if(cfg.displayName){next.name=cfg.displayName;}
  if(cfg.en){next.en=cfg.en;}
  if(cfg.aliases){next.aliases=uniq(arr((byId.get(id)||{}).aliases).concat(cfg.aliases,cfg.displayName||[]));next.searchTerms=uniq(arr((byId.get(id)||{}).searchTerms).concat(cfg.aliases,cfg.displayName||[],cfg.en||[]));}
  overrides[id]=next;
  var lib=Object.assign({},library[id]||{});
  lib.cover=Object.assign({},candidate,{src:cfg.url,imageUrl:cfg.url});
  lib.candidates=arr(lib.candidates).map(function(x){var u=asText(x&&(x.src||x.imageUrl||x.url));return oldUrls.has(u)?Object.assign({},x,{status:'rejected',placeMatch:'rejected',role:'archived-bad-source',note:'R12에서 대상 장소의 기존 오연결 주소를 별도 이력으로 제외'}):x;}).filter(function(x){return !(/visitkorea\.or\.kr/i.test(asText(x&&(x.src||x.imageUrl||x.url)))&&id==='fa3-new-044');});
  lib.candidates=setCandidate(lib.candidates,cfg.url,{title:cfg.title,sourceName:cfg.sourceName,page:cfg.page,candidate:candidate});
  library[id]=lib;
 }
 function patchRef(refId,cfg){
  var r=refs.find(function(x){return x&&x.refId===refId;});if(!r)return false;
  var prior=arr(r.referenceImageAssets).filter(function(a){var u=asText(a&&(a.url||a.imageUrl));return !arr(cfg.rejectUrls).includes(u)&&!/visitkorea\.or\.kr/i.test(u);});
  var primary={assetId:cfg.assetId||('ASSET-R12-'+refId),url:cfg.url,imageUrl:cfg.url,sourcePageUrl:cfg.page,type:'PLACE_REFERENCE_IMAGE',imageType:'PLACE_REFERENCE_IMAGE',caption:cfg.caption||cfg.name+' · 장소 시설 참고사진 · 실제 촬영컷 아님',rightsStatus:'출처 기록 · 재사용 권리 별도 확인'};
  r.name=cfg.name||r.name;r.referenceImageUrl=cfg.url;r.referenceImageSourceUrl=cfg.page;r.referenceImageType='PLACE_REFERENCE_IMAGE';r.referenceImageCaption=primary.caption;
  r.referenceImageAssets=[primary].concat(prior.filter(function(a){return asText(a.url||a.imageUrl)!==cfg.url;}));
  r.referenceImageAssetIds=[primary.assetId];
  if(cfg.placeId)r.placeIds=uniq(arr(r.placeIds).concat(cfg.placeId));
  if(cfg.aliases)r.placeMasterMatchNames=uniq(arr(r.placeMasterMatchNames).concat(cfg.aliases,cfg.name||[]));
  r.referenceImageDiscoveryStatus='공식/출처 페이지 확인 · R12 대표 참고사진 연결';
  return true;
 }
 function imageAsset(id,url,page,label,extra){return Object.assign({assetId:id,imageUrl:url,sourceUrl:page,sourcePageUrl:page,imageType:'PLACE_REFERENCE_IMAGE',displayImageType:'PLACE_REFERENCE_IMAGE',displayImageLabel:'장소 자체 참고사진 · 실제 촬영컷 아님',placeName:label,assignmentNote:label+' 시설 참고사진 · 실제 촬영 사례 이미지와 구분',rightsStatus:'출처 기록 · 재사용 권리 별도 확인'},extra||{});}
 function addPlaceRef(caseId,asset){var c=cases.find(function(x){return x&&x.id===caseId;});if(!c)return false;var list=arr(c.placeImageAssets).filter(function(a){return asText(a.assetId)!==asset.assetId&&asText(a.imageUrl||a.url)!==asset.imageUrl;});list.push(asset);c.placeImageAssets=list;c.placeImageUrl=asset.imageUrl;c.placeImageSourceUrl=asset.sourcePageUrl;return true;}

 /* Explicitly reported missing, wrong or slow Place cards. */
 var covers=[
  {id:'fa3-new-269',url:'https://hk-ai.kr/_astro/studio-wide.DmrdmPim_Zux2Ya.webp',page:'https://hk-ai.kr/',sourceName:'RAM STUDIO 공식 시설 안내',title:'RAM STUDIO 호리존 내부 · 차량 및 조명 세팅',rejectUrls:['https://i.ytimg.com/vi/Kb4isTXzm1M/maxresdefault.jpg']},
  {id:'fa3-v1314-in-001',url:'https://www.kintex.com/upload/banner/20220811/20220811104111187002.jpg',page:'https://www.kintex.com/',sourceName:'KINTEX 공식 홈페이지',title:'KINTEX 제1전시장 외관',rejectUrls:['https://www.goyang.go.kr/visitgoyang/site/www/images/contents/cts66_img5.jpg'],fallbacks:['https://www.kintex.com/public/common/images/content/main_facility_visual_01.jpg','https://www.kintex.com/public/common/images/content/main_facility_visual_02.jpg']},
  {id:'fa3-v1317-in-001',url:'https://plusjun1.cafe24.com/%EC%A0%80%EC%9A%A9%EB%9F%89/11/1005_A1.jpeg',page:'https://plusjun.com/product/11_info.html',sourceName:'PLUSJUN / LAYER STUDIOS 공식 Layer 11 페이지',title:'LAYER STUDIOS Layer 11 A룸 시설 사진',displayName:'LAYER STUDIOS Layer 11',en:'Layer 11',aliases:['Layer11 스튜디오','Layer 11','레이어11','레이어 11','LAYER 11','레이어 스튜디오 Layer 11'],rejectUrls:['https://plusjun1.cafe24.com/images/layer%2011/1005_A1.png','https://plusjun1.cafe24.com/images/layer%2011/1005_C3.png','https://plusjun1.cafe24.com/images/layer%2011/250226_11_A.png','https://plusjun1.cafe24.com/images/layer%2011/0913_%E1%84%8F%E1%85%A1%E1%84%91%E1%85%A61.png'],fallbacks:['https://plusjun1.cafe24.com/%EC%A0%80%EC%9A%A9%EB%9F%89/11/1115_B1.jpeg']},
  {id:'fa3-new-088',url:'https://www.ygtour.kr/upload/cont/2020/1117/202011171605600358770039.jpg',page:'https://www.ygtour.kr/Home/H70000/placeDetail?place_class=P015&place_no=616&viewClass=tour',sourceName:'양구군 관광 공식 페이지 · 펀치볼 사진',title:'양구 펀치볼 분지 전망 사진',rejectUrls:['https://www.ygtour.kr/upload/cont/2020/1117/202011171605600479315042.jpg']},
  {id:'fa3-new-044',url:'https://english.visitseoul.net/comm/getImage?srvcId=MEDIA&parentSn=22436&fileTy=MEDIA&fileNo=1&thumbTy=L',page:'https://english.visitseoul.net/attractions/Common-Ground/ENP029550',sourceName:'서울시 공식 관광 안내 · Common Ground',title:'커먼그라운드 파란 컨테이너 복합공간 전경',rejectUrls:['https://cdn.visitkorea.or.kr/img/call?cmd=VIEW&id=8b13ec19-2edc-4a5e-a7f7-80db1980b9e0']},
  {id:'fa3-059',url:'https://fountain.saha.go.kr/tour/images/sub/img_01_05.jpg',page:'https://fountain.saha.go.kr/tour/contents.do?mId=0101110000',sourceName:'부산광역시 사하구 공식 관광 안내 · 사하관광사진 공모전 금상',title:'부산 장림포구 컬러 하버 전경',fallbacks:['https://www.visitbusan.net/archive/upload/2025/02/20/20250220170806262888_m.png']},
  {id:'fa3-new-202',url:'https://www.incheon.go.kr/data/editor/20230601/202306011514494751.jpg',page:'https://www.incheon.go.kr/goodmorning/GOOD020102/view?nttNo=2041859',sourceName:'인천광역시 공식 소식지',title:'국립세계문자박물관 Pages 건물 전경',rejectUrls:['https://mow.or.kr/imgs/sub/mow_arc_img2.jpg']},
  {id:'fa3-new-287',url:'https://studiogodam.com/wp-content/uploads/2024/07/A스튜디오-720x720.jpg',page:'https://studiogodam.com/space/',sourceName:'Studio Godam 공식 공간 안내',title:'스튜디오 고담 A Studio 내부 전경',rejectUrls:['https://www.filmmakers.co.kr/files/attach/images/2024/08/27/99fd1dff816a0199ea11acf0540f47ad.jpg'],fallbacks:['https://studiogodam.com/wp-content/uploads/2024/07/PCH02993.jpg']},
  {id:'fa3-v1385-011',url:'https://www.icheon.go.kr/common/file/img/view.do?atchFileId=15ED02EFE8762DA1ED3099A282B30B3DDD973CF86BF0475893B7A3055CED946C&fileSn=125EB0AE64ED2AE7001CFD6CFA9E31E8&width=1200&height=',page:'https://www.icheon.go.kr/tour/cultureTour/manage/view.do?idx=52&mid=0402030000',sourceName:'이천시 공식 관광 페이지',title:'솔밭승마클럽 공식 승마장 사진',rejectUrls:['https://www.filmmakers.co.kr/files/thumbnails/477/191/032/200x200.crop.jpg','https://www.filmmakers.co.kr/files/thumbnails/569/191/032/200x200.crop.jpg'],fallbacks:['https://www.icheon.go.kr/common/file/img/view.do?atchFileId=15ED02EFE8762DA1ED3099A282B30B3DDD973CF86BF0475893B7A3055CED946C&fileSn=3C2AF8C6C1364068D7A906C81C8B4B2E&width=1200&height=']},
  {id:'fa3-new-189',url:'https://www.busan.go.kr/comm/getImage?srvcId=BBSTY3&upperNo=1648816&fileTy=ATTACH&fileNo=2',page:'https://www.busan.go.kr/eng/bsfacility01/1648816',sourceName:'부산광역시 공식 시설 안내',title:'부산근현대역사관 본관 외관',rejectUrls:['https://visitbusan.net/archive/upload/2025/02/19/20250219170714964967_m.png']},
  {id:'fa3-v1373-in-001',url:'https://ggc.ggcf.kr/uploadimg/resize/c709e42d1515768181782.jpeg',page:'https://ggc.ggcf.kr/p/5a569c8ad00fda7d2f944f26',sourceName:'경기문화재단 공식 전곡선사박물관 자료',title:'전곡선사박물관 건물 전경 · 곡선 지붕',rejectUrls:[],fallbacks:['https://images.squarespace-cdn.com/content/v1/51eed906e4b0953024980af9/1393388619709-S7I04LU7X408DHV42UJM/jeongok-prehistory-museum-x-tu-3.jpg']},
  {id:'fa3-033',url:'https://kikai.kr/assets/studio-13-qfjSbL40.jpg',page:'https://kikai.kr/',sourceName:'KIKAI Studio 공식 홈페이지',title:'KIKAI 인더스트리얼 스튜디오 내부 촬영 공간',rejectUrls:[],fallbacks:['https://kikai.kr/assets/studio-1-C8yBxzyl.jpg']}
 ];
 covers.forEach(function(c){setCover(c.id,c);});

 /* Canonical Layer family names and facility photographs: same spelling in catalog, reference cards and linked cases. */
 var layer=[
  {id:'fa3-new-138',name:'LAYER STUDIOS Layer 26',en:'Layer 26',url:'https://www.plusjun.com/images/studios/layer26/26_a_01.jpg',page:'https://plusjun.com/product/studio-26.html',ref:'R03-V05-LAYER26',asset:'ASSET-R12-LAYER26',aliases:['서울레이어26','서울 레이어26 자연광 호리존 스튜디오','레이어26','레이어 26','Layer26 Studio','Layer 26','LAYER 26','레이어 스튜디오 Layer 26']},
  {id:'fa3-new-136',name:'LAYER STUDIOS Layer 41',en:'Layer 41',url:'https://www.plusjun.com/images/studios/layer41/layer41_a_01.jpg',page:'https://plusjun.com/product/studio-41.html',ref:'R03-V05-LAYER41',asset:'ASSET-R12-LAYER41',aliases:['서울레이어41','서울 레이어41 대형 복합 스튜디오','레이어41','레이어 41','Layer41 Studio','Layer 41','LAYER 41','레이어 스튜디오 Layer 41']},
  {id:'fa3-v1386-001',name:'LAYER STUDIOS Hongdae',en:'Hongdae',url:'https://www.plusjun.com/images/studios/hongdae/hd_A_detail_05.jpg',page:'https://plusjun.com/product/studio-hd.html',ref:'R-PL-049',asset:'ASSET-R12-LAYER-HONGDAE',aliases:['레이어 스튜디오 홍대점','레이어 홍대','레이어스튜디오 홍대','서울 레이어 홍대점 가든·온실 복합 스튜디오','Layer Studios Hongdae','Layer Hongdae','Layer 홍대','LAYER HONGDAE']}
 ];
 layer.forEach(function(v){
  setCover(v.id,{url:v.url,page:v.page,sourceName:'PLUSJUN / LAYER STUDIOS 공식 시설 페이지',title:v.name+' 운영사 공식 시설 사진',displayName:v.name,en:v.en,aliases:v.aliases});
  patchRef(v.ref,{name:v.name,url:v.url,page:v.page,assetId:v.asset,caption:v.name+' 운영사 공식 시설 사진 · 장소 참고사진 · 실제 촬영컷 아님',placeId:v.id,rejectUrls:v.id==='fa3-new-138'?['https://www.plusjun.com/images/studios/layer26/26_b_02.jpg','https://plusjun.com/images/studios/layer26/26_b_02.jpg']:v.id==='fa3-new-136'?['https://plusjun.com/images/studios/layer41/25_41_3_2.png']:['https://plusjun.com/images/studios/hongdae/37.jpg'],aliases:v.aliases});
 });
 /* Keep the old user-facing label spellings searchable, but use a single canonical label in case summaries. */
 cases.forEach(function(c){
  var label='';
  if(c.placeId==='fa3-new-138'||/layer\s*26|레이어\s*26/i.test(asText(c.placeName)))label='LAYER STUDIOS Layer 26';
  else if(c.placeId==='fa3-new-136'||/layer\s*41|레이어\s*41/i.test(asText(c.placeName)))label='LAYER STUDIOS Layer 41';
  else if(c.placeId==='fa3-v1386-001'||/layer.*hongdae|레이어.*홍대|layer\s*홍대/i.test(asText(c.placeName)))label='LAYER STUDIOS Hongdae';
  if(label){c.placeNameAliases=uniq(arr(c.placeNameAliases).concat([c.placeName]));c.placeName=label;}
 });
 root.FRAME_ATLAS_CASE_PLACE_LABELS=Object.assign({},root.FRAME_ATLAS_CASE_PLACE_LABELS||{}, {'fa3-new-138':'LAYER STUDIOS Layer 26','fa3-new-136':'LAYER STUDIOS Layer 41','fa3-v1386-001':'LAYER STUDIOS Hongdae','fa3-v1317-in-001':'LAYER STUDIOS Layer 11'});

 /* Fix each separate location-reference card, too. The old RAM video thumbnail is preserved only as video metadata. */
 var ramRef=refs.find(function(r){return r&&r.refId==='R-PL-028';});
 if(ramRef){ramRef.videoThumbnailUrl='https://i.ytimg.com/vi/Kb4isTXzm1M/hqdefault.jpg';ramRef.videoThumbnailSourceUrl='https://www.youtube.com/watch?v=Kb4isTXzm1M';ramRef.videoThumbnailLabel='RAM STUDIO 공식 홍보영상 미리보기 · 장소 대표사진 아님';}
 patchRef('R-PL-028',{name:'RAM STUDIO',url:'https://hk-ai.kr/_astro/studio-wide.DmrdmPim_Zux2Ya.webp',page:'https://hk-ai.kr/',assetId:'ASSET-R12-RAM-STUDIO',caption:'RAM STUDIO 호리존 내부 · 차량과 조명 세팅 · 장소 참고사진',placeId:'fa3-new-269',rejectUrls:['https://i.ytimg.com/vi/Kb4isTXzm1M/maxresdefault.jpg'],aliases:['람스튜디오','람 스튜디오','RAM STUDIO','람스튜디오 (RAM STUDIO)']});

 /* Explicit fast-loading targets: only the named slow places and location-reference cards. */
 root.FRAME_ATLAS_PRIORITY_IMAGE_IDS=['fa3-new-269','fa3-v1314-in-001','fa3-v1317-in-001','fa3-new-088','fa3-new-044','fa3-059','fa3-new-202','fa3-new-287','fa3-v1385-011','fa3-new-189','fa3-v1373-in-001','fa3-033','fa3-new-138','fa3-new-136','fa3-v1386-001'];
 root.FRAME_ATLAS_PRIORITY_REFERENCE_IDS=['R-PL-028','R03-V05-LAYER26','R03-V05-LAYER41','R-PL-049'];
 root.FRAME_ATLAS_PRIORITY_CASE_IDS=['W2-SC-20261104-PLUSJUN-001','W2-SC-20261104-PLUSJUN-002','W2-SC-20261104-PLUSJUN-004','r03-kto-06','chrome-r01-kto-jayu-ro-nct127-regular'];

 /* Case media: actual shoot photos remain first. Venue images are added as separate PLACE_REFERENCE_IMAGE assets. */
 var layer26=imageAsset('ASSET-R12-LAYER26-CASE','https://www.plusjun.com/images/studios/layer26/26_a_01.jpg','https://plusjun.com/product/studio-26.html','LAYER STUDIOS Layer 26');
 var layer41=imageAsset('ASSET-R12-LAYER41-CASE','https://www.plusjun.com/images/studios/layer41/layer41_a_01.jpg','https://plusjun.com/product/studio-41.html','LAYER STUDIOS Layer 41');
 var layerHd=imageAsset('ASSET-R12-LAYER-HONGDAE-CASE','https://www.plusjun.com/images/studios/hongdae/hd_A_detail_05.jpg','https://plusjun.com/product/studio-hd.html','LAYER STUDIOS Hongdae');
 cases.forEach(function(c){
  if(c.placeId==='fa3-new-138'||/layer\s*26|레이어\s*26/i.test(asText(c.placeName)))addPlaceRef(c.id,Object.assign({},layer26));
  if(c.placeId==='fa3-new-136'||/layer\s*41|레이어\s*41/i.test(asText(c.placeName)))addPlaceRef(c.id,Object.assign({},layer41));
  if(c.placeId==='fa3-v1386-001'||/layer.*hongdae|레이어.*홍대|layer\s*홍대/i.test(asText(c.placeName)))addPlaceRef(c.id,Object.assign({},layerHd));
 });
 /* Video thumbnails are not shoot photos. Use a stable hqdefault preview and say so on the card. */
 function addNctVideo(caseId){var c=cases.find(function(x){return x&&x.id===caseId;});if(!c)return;var video={assetId:'ASSET-R12-NCT127-REGULAR-VIDEO-PREVIEW',imageUrl:'https://img.youtube.com/vi/hvL0_URSBWw/hqdefault.jpg',sourcePageUrl:'https://www.youtube.com/watch?v=hvL0_URSBWw',imageType:'VIDEO_THUMBNAIL',displayImageType:'VIDEO_THUMBNAIL',displayImageLabel:'공식 촬영 비하인드 영상 미리보기 · 실제 촬영 사진 아님',caption:'NCT 127 Regular 공식 비하인드 영상',assignmentNote:'공식 영상 썸네일이며 실제 촬영 사진 또는 뮤직비디오 프레임으로 분류하지 않습니다.'};var prior=arr(c.videoThumbnailAssets).filter(function(a){return asText(a.assetId)!==video.assetId&&asText(a.imageUrl||a.url)!==video.imageUrl;});c.videoThumbnailAssets=[video].concat(prior);}
 addNctVideo('r03-kto-06');addNctVideo('chrome-r01-kto-jayu-ro-nct127-regular');
 /* Remove the R10 VisitKorea insertions from Rolling Tribe and the NCT Regular road entry. Keep only non-KTO evidence already associated with those records. */
 var rolling=cases.find(function(c){return c&&c.id==='r03-kto-11';});
 if(rolling){var rollUrl='https://www.motorcycle-story.com/uploads/editor/2023/08/0ac2465ef31f069e3c18ec20446bbbd8.jpg';var retainedRolling=arr(rolling.placeImageAssets).filter(function(a){return !/visitkorea\.or\.kr|tong\.visitkorea\.or\.kr/i.test(asText(a.imageUrl||a.url));});var rollPhoto=imageAsset('ASSET-R12-ROLLING-TRIBE-EXTERIOR',rollUrl,'https://www.motorcycle-story.com/post/5255','용인 롤링트라이브');rolling.placeImageAssets=[rollPhoto].concat(retainedRolling.filter(function(a){return asText(a.imageUrl||a.url)!==rollUrl;}));rolling.placeImageUrl=rollUrl;rolling.placeImageSourceUrl='https://www.motorcycle-story.com/post/5255';}
 var nctRoad=cases.find(function(c){return c&&c.id==='chrome-r01-kto-jayu-ro-nct127-regular';});
 if(nctRoad){nctRoad.placeImageAssets=arr(nctRoad.placeImageAssets).filter(function(a){return !/visitkorea\.or\.kr|tong\.visitkorea\.or\.kr/i.test(asText(a.imageUrl||a.url));});delete nctRoad.placeImageUrl;delete nctRoad.placeImageSourceUrl;}
 var rollingRef=refs.find(function(r){return r&&r.refId==='R03-KTO-2829-ac9aba';});
 if(rollingRef){var rollUrl2='https://www.motorcycle-story.com/uploads/editor/2023/08/0ac2465ef31f069e3c18ec20446bbbd8.jpg';var rollOld=arr(rollingRef.referenceImageAssets).filter(function(a){return !/visitkorea\.or\.kr|tong\.visitkorea\.or\.kr/i.test(asText(a.url||a.imageUrl));});rollingRef.referenceImageUrl=rollUrl2;rollingRef.referenceImageSourceUrl='https://www.motorcycle-story.com/post/5255';rollingRef.referenceImageType='PLACE_REFERENCE_IMAGE';rollingRef.referenceImageCaption='용인 롤링트라이브 외관 · 장소 참고사진 · 실제 촬영컷 아님';rollingRef.referenceImageAssets=[{assetId:'ASSET-R12-ROLLING-TRIBE-EXTERIOR-REF',url:rollUrl2,sourcePageUrl:'https://www.motorcycle-story.com/post/5255',type:'PLACE_REFERENCE_IMAGE',caption:rollingRef.referenceImageCaption}].concat(rollOld.filter(function(a){return asText(a.url||a.imageUrl)!==rollUrl2;}));rollingRef.referenceImageAssetIds=['ASSET-R12-ROLLING-TRIBE-EXTERIOR-REF'];}

 /* A narrowly scoped migration only replaces previously identified bad URLs in saved cover edits. */
 root.FRAME_ATLAS_R12_MIGRATE_PERSONAL_STATE=function(state){
  var changed=false;if(!state||typeof state!=='object'||!state.edits)return {changed:false};
  var migrations={
   'fa3-new-269':{from:['https://i.ytimg.com/vi/Kb4isTXzm1M/maxresdefault.jpg'],to:'https://hk-ai.kr/_astro/studio-wide.DmrdmPim_Zux2Ya.webp',page:'https://hk-ai.kr/'},
   'fa3-v1314-in-001':{from:['https://www.goyang.go.kr/visitgoyang/site/www/images/contents/cts66_img5.jpg'],to:'https://www.kintex.com/upload/banner/20220811/20220811104111187002.jpg',page:'https://www.kintex.com/'},
   'fa3-v1317-in-001':{from:['https://plusjun1.cafe24.com/images/layer%2011/1005_A1.png'],to:'https://plusjun1.cafe24.com/%EC%A0%80%EC%9A%A9%EB%9F%89/11/1005_A1.jpeg',page:'https://plusjun.com/product/11_info.html'},
   'fa3-new-088':{from:['https://www.ygtour.kr/upload/cont/2020/1117/202011171605600479315042.jpg'],to:'https://www.ygtour.kr/upload/cont/2020/1117/202011171605600358770039.jpg',page:'https://www.ygtour.kr/Home/H70000/placeDetail?place_class=P015&place_no=616&viewClass=tour'},
   'fa3-new-044':{from:['https://cdn.visitkorea.or.kr/img/call?cmd=VIEW&id=8b13ec19-2edc-4a5e-a7f7-80db1980b9e0'],to:'https://english.visitseoul.net/comm/getImage?srvcId=MEDIA&parentSn=22436&fileTy=MEDIA&fileNo=1&thumbTy=L',page:'https://english.visitseoul.net/attractions/Common-Ground/ENP029550'},
   'fa3-059':{from:['https://www.visitbusan.net/archive/upload/2026/01/30/20260130101844957454_m.png'],to:'https://fountain.saha.go.kr/tour/images/sub/img_01_05.jpg',page:'https://fountain.saha.go.kr/tour/contents.do?mId=0101110000'},
   'fa3-new-202':{from:['https://mow.or.kr/imgs/sub/mow_arc_img2.jpg'],to:'https://www.incheon.go.kr/data/editor/20230601/202306011514494751.jpg',page:'https://www.incheon.go.kr/goodmorning/GOOD020102/view?nttNo=2041859'},
   'fa3-new-287':{from:['https://www.filmmakers.co.kr/files/attach/images/2024/08/27/99fd1dff816a0199ea11acf0540f47ad.jpg'],to:'https://studiogodam.com/wp-content/uploads/2024/07/A스튜디오-720x720.jpg',page:'https://studiogodam.com/space/'},
   'fa3-v1385-011':{from:['https://www.filmmakers.co.kr/files/thumbnails/477/191/032/200x200.crop.jpg','https://www.filmmakers.co.kr/files/thumbnails/569/191/032/200x200.crop.jpg'],to:'https://www.icheon.go.kr/common/file/img/view.do?atchFileId=15ED02EFE8762DA1ED3099A282B30B3DDD973CF86BF0475893B7A3055CED946C&fileSn=125EB0AE64ED2AE7001CFD6CFA9E31E8&width=1200&height=',page:'https://www.icheon.go.kr/tour/cultureTour/manage/view.do?idx=52&mid=0402030000'},
   'fa3-new-189':{from:['https://visitbusan.net/archive/upload/2025/02/19/20250219170714964967_m.png'],to:'https://www.busan.go.kr/comm/getImage?srvcId=BBSTY3&upperNo=1648816&fileTy=ATTACH&fileNo=2',page:'https://www.busan.go.kr/eng/bsfacility01/1648816'}
  };
  Object.keys(migrations).forEach(function(id){var edit=state.edits[id];if(!edit||typeof edit!=='object')return;var m=migrations[id],touched=false;
   ['coverImage','selectedCoverImage','userSelectedCover'].forEach(function(k){if(m.from.includes(asText(edit[k]))){edit[k]=m.to;touched=true;}});
   if(id==='fa3-new-044'&&Array.isArray(edit.imageCandidates)){
    var banned='https://cdn.visitkorea.or.kr/img/call?cmd=VIEW&id=8b13ec19-2edc-4a5e-a7f7-80db1980b9e0';
    edit.imageCandidates=edit.imageCandidates.map(function(candidate){var url=asText(candidate&&(candidate.src||candidate.imageUrl||candidate.url));if(url!==banned)return candidate;touched=true;return Object.assign({},candidate,{status:'rejected',placeMatch:'rejected',role:'archived-bad-source',note:'R12: 사용자가 제외 요청한 한국관광공사 이미지 주소는 후보에서 제외'});});
   }
   ['selectedCoverSourceUrl','userSelectedCoverSourceUrl','photoSourceUrl'].forEach(function(k){if(touched&&edit[k]&&m.page)edit[k]=m.page;});
   if(touched){edit.selectedCoverTitle='R12 장소별 대표사진 수정';edit.photoMatchStatus='R12 오류 주소만 제한 교체';if(m.to)edit.photoHold=false;changed=true;}
  });
  return {changed:changed,migratedIds:Object.keys(migrations).filter(function(id){return state.edits[id]&&state.edits[id].photoMatchStatus==='R12 오류 주소만 제한 교체';})};
 };
 root.FRAME_ATLAS_R12_IMAGE_FIX_STATUS={version:VERSION,overriddenPlaceIds:covers.map(function(x){return x.id;}).concat(layer.map(function(x){return x.id;})),layerReferences:3,ramReferenceFixed:!!ramRef,priorityImageCount:root.FRAME_ATLAS_PRIORITY_IMAGE_IDS.length,priorityReferenceIds:root.FRAME_ATLAS_PRIORITY_REFERENCE_IDS.slice(),rollingVisitKoreaRemoved:!!rolling&&arr(rolling.placeImageAssets).every(function(x){return !/visitkorea\.or\.kr|tong\.visitkorea\.or\.kr/i.test(asText(x.imageUrl));}),commonGroundVisitKoreaRemoved:arr(overrides['fa3-new-044']&&overrides['fa3-new-044'].imageCandidates).some(function(x){return /visitkorea\.or\.kr/i.test(asText(x.src||x.imageUrl))&&String(x.status||'')==='rejected';}),sourceDataFilesModified:false};
})(typeof window!=='undefined'?window:typeof globalThis!=='undefined'?globalThis:null);

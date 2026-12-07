/* FRAME ATLAS R14 · Non-VisitKorea verified-candidate promotion, 8 official non-VK place covers,
 * RAM STUDIO & Solbat Equestrian fallbacks, JAN Beach expiry metadata, and Parasite/Myeongryang posters.
 * Preserves all 6 protected core data files and existing Place/Case/Reference IDs.
 */
(function(root){
 'use strict';
 if(!root)return;
 var VERSION='R14.30.2026-12-06';
 var overrides=root.FRAME_ATLAS_PHOTO_COVER_OVERRIDES||(root.FRAME_ATLAS_PHOTO_COVER_OVERRIDES={});
 var library=root.FRAME_ATLAS_IMAGE_LIBRARY||(root.FRAME_ATLAS_IMAGE_LIBRARY={});
 var places=[].concat(
  (root.FRAME_ATLAS_DATA&&Array.isArray(root.FRAME_ATLAS_DATA.places))?root.FRAME_ATLAS_DATA.places:[],
  Array.isArray(root.FRAME_ATLAS_ADDITIONS)?root.FRAME_ATLAS_ADDITIONS:[]
 );
 var refs=Array.isArray(root.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES)?root.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES:[];
 var cases=Array.isArray(root.FRAME_ATLAS_ACTUAL_SHOOT_CASES)?root.FRAME_ATLAS_ACTUAL_SHOOT_CASES:[];
 function arr(v){return Array.isArray(v)?v:[];}
 function asText(v){return String(v==null?'':v).trim();}
 function isVisitKorea(u){return /visitkorea\.or\.kr/i.test(asText(u));}

 function applyVerifiedCover(placeId,url,sourcePage,title,sourceName,note){
  var ov=overrides[placeId]||{};
  var cands=arr(ov.imageCandidates).filter(function(c){
   var u=asText(c&&(c.src||c.imageUrl||c.url));
   return u&&u!==url&&!isVisitKorea(u);
  });
  var primaryCand={
   src:url,imageUrl:url,title:title,sourceName:sourceName,
   sourcePageUrl:sourcePage,placeMatch:'confirmed',status:'selected',
   role:'place-cover',imageType:'PLACE_REFERENCE_IMAGE'
  };
  overrides[placeId]=Object.assign({},ov,{
   coverImage:url,
   selectedCoverImage:url,
   userSelectedCover:url,
   selectedCoverTitle:title,
   selectedCoverSourceUrl:sourcePage,
   userSelectedCoverSourceUrl:sourcePage,
   photoSourceUrl:sourcePage,
   photoMatchStatus:note||('R14 검증 비-VisitKorea 대표사진 적용 ('+sourceName+')'),
   photoAssignmentSource:VERSION,
   photoHold:false,
   imageCandidates:[primaryCand].concat(cands).slice(0,40)
  });
  var lib=library[placeId]||{};
  var libCands=arr(lib.candidates).filter(function(c){
   var u=asText(c&&(c.src||c.imageUrl||c.url));
   return u&&u!==url&&!isVisitKorea(u);
  });
  library[placeId]=Object.assign({},lib,{
   cover:primaryCand,
   candidates:[primaryCand].concat(libCands).slice(0,40)
  });
 }

 /* 1. Automatically promote existing non-VisitKorea candidates over VisitKorea primary covers */
 var promoted=[];
 places.forEach(function(p){
  if(!p||!p.id)return;
  var ov=overrides[p.id]||{};
  var lib=library[p.id]||{};
  var merged=Object.assign({},p,ov);
  var currentCover=asText(merged.selectedCoverImage||merged.coverImage||(lib.cover&&(lib.cover.src||lib.cover.imageUrl)));
  if(!currentCover||!isVisitKorea(currentCover))return;
  var pool=[].concat(arr(merged.imageCandidates),arr(lib.candidates));
  var replacement=pool.find(function(c){
   var u=asText(c&&(c.src||c.imageUrl||c.url));
   return u&&/^https?:\/\//i.test(u)&&!isVisitKorea(u)&&String(c.status||'')!=='rejected'&&String(c.placeMatch||'')!=='rejected';
  });
  if(!replacement)return;
  var newUrl=asText(replacement.src||replacement.imageUrl||replacement.url);
  var newPage=asText(replacement.sourcePageUrl||replacement.sourceUrl||merged.selectedCoverSourceUrl||merged.photoSourceUrl||newUrl);
  var newTitle=asText(replacement.title||replacement.alt||(merged.name+' 대표사진'));
  var newSourceName=asText(replacement.sourceName||'기존 검증 후보 승격');
  applyVerifiedCover(p.id,newUrl,newPage,newTitle,newSourceName,'R14 한국관광공사(VisitKorea) URL 제외 · 기존 비-VisitKorea 후보 승격');
  promoted.push({id:p.id,name:merged.name,from:currentCover,to:newUrl});
 });

 /* 2. Apply newly verified non-VisitKorea official/public covers for remaining 8 places */
 var directPlaceFixes=[
  {
   id:'fa3-005',
   url:'https://museum.seoul.go.kr:8088/webcontent/ctgry/2021/5/14/0b817d75-258e-4b61-b3d4-750fdcb6a4a3.jpg',
   sourcePage:'https://museum.seoul.go.kr/archive/archiveNew/NR_archiveList.do?ctgryId=CTGRY554&type=A',
   title:'세운상가 일대 전경 · 서울역사박물관 아카이브',
   sourceName:'서울역사박물관 (museum.seoul.go.kr)',
   note:'R14 서울역사박물관 공식 아카이브 사진으로 보완 · photoHold 해제'
  },
  {
   id:'fa3-089',
   url:'https://gimpomaru.gimpo.go.kr/imgdata/gimpomaru/202306/2023061918339282.jpg',
   sourcePage:'https://gimpomaru.gimpo.go.kr/733',
   title:'김포 CICA미술관 외관 · 김포시 공식 소식지',
   sourceName:'김포시 공식 웹진 김포마루 (gimpo.go.kr)',
   note:'R14 김포시 공식 사진으로 VisitKorea URL 교체'
  },
  {
   id:'fa3-171',
   url:'https://minio.nculture.org/amsweb-opt/multimedia_assets/2/72653/67303/c/%EB%A7%9D%EC%9B%94%EC%82%B0%EC%84%B1-%284%29-full-size.jpg',
   sourcePage:'https://ncms.nculture.org/temples-in-korea/story/11754',
   title:'무암저수지 · 망월산성 일대 수변 전경',
   sourceName:'지역N문화 (ncms.nculture.org)',
   note:'R14 지역N문화 공식 아카이브 사진으로 VisitKorea URL 교체'
  },
  {
   id:'fa3-new-190',
   url:'https://img.seoul.co.kr/img/upload/2014/06/22/SSI_20140622172833_O2.jpg',
   sourcePage:'https://go.seoul.co.kr/news/newsView.php?id=20140623029002',
   title:'국립무형유산원 전경 · 서울신문 보도 사진',
   sourceName:'서울신문 (seoul.co.kr)',
   note:'R14 보도 아카이브 사진으로 VisitKorea URL 교체'
  },
  {
   id:'fa3-new-208',
   url:'https://www.gunsan.go.kr/upload_data/board_data/TOUR/170078364729156.jpg',
   sourcePage:'https://www.gunsan.go.kr/tour/m2099',
   title:'군산 경암동 철길마을 · 군산시 문화관광 공식 사진',
   sourceName:'군산시청 문화관광 (gunsan.go.kr)',
   note:'R14 군산시 공식 관광 사진으로 VisitKorea URL 교체'
  },
  {
   id:'fa3-v1367-in-003',
   url:'https://www.much.go.kr/resource/cooperation/img/introimg_hgg.jpg',
   sourcePage:'https://www.much.go.kr/cooperation/net/hgg.do',
   title:'해금강테마박물관 · 대한민국역사박물관 협력망 소개 이미지',
   sourceName:'대한민국역사박물관 (much.go.kr)',
   note:'R14 박물관 공식 협력망 사진으로 VisitKorea URL 교체'
  },
  {
   id:'fa3-v1375-out-006',
   url:'https://www.ulsannamgu.go.kr/gugyeong/image/whaleCulture_img.jpg',
   sourcePage:'https://www.ulsannamgu.go.kr/tour/contents/photoTrip/whaleCulture.do',
   title:'울산 장생포 고래문화마을 · 울산 남구 공식 관광 사진',
   sourceName:'울산광역시 남구청 (ulsannamgu.go.kr)',
   note:'R14 울산 남구청 공식 관광 사진으로 VisitKorea URL 교체'
  },
  {
   id:'fa3-new-253',
   url:'https://minio.nculture.org/amsweb-opt/multimedia_assets/15/85461/87853/c/%EA%B2%BD%EA%B8%B0%EA%B4%91%EC%A3%BC-%EC%98%81%EC%9D%80%EB%AF%B8%EC%88%A0%EA%B4%80-%283%29-medium-size.jpg',
   sourcePage:'https://ncms.nculture.org/exotic-museums/story/8672',
   title:'영은미술관 전경 · 지역N문화 아카이브',
   sourceName:'지역N문화 (ncms.nculture.org)',
   note:'R14 지역N문화 공식 아카이브 사진으로 VisitKorea URL 교체'
  }
 ];
 directPlaceFixes.forEach(function(fix){
  applyVerifiedCover(fix.id,fix.url,fix.sourcePage,fix.title,fix.sourceName,fix.note);
 });

 /* 3. Strengthen RAM STUDIO (fa3-new-269 / R-PL-028) with official ramstudio.kr CDN images + hk-ai.kr fallback */
 (function(){
  var ramId='fa3-new-269';
  var ramPrimary='https://cdn-optimized.imweb.me/upload/S202505190d9556a1d08ab/4c52bb00aae0b.png?w=1920';
  var ramAlt1='https://cdn.imweb.me/upload/S202505190d9556a1d08ab/101495a596fdf.png';
  var ramAlt2='https://hk-ai.kr/_astro/studio-wide.DmrdmPim_Zux2Ya.webp';
  var ramPage='http://ramstudio.kr/about';
  var ov=overrides[ramId]||{};
  var cands=arr(ov.imageCandidates).filter(function(c){
   var u=asText(c&&(c.src||c.imageUrl||c.url));
   return u&&u!==ramPrimary&&u!==ramAlt1;
  });
  var added=[
   {src:ramPrimary,imageUrl:ramPrimary,title:'RAM STUDIO 공식 파주 호리존 스튜디오',sourceName:'RAM STUDIO 공식 홈페이지 (ramstudio.kr)',sourcePageUrl:ramPage,placeMatch:'confirmed',status:'selected',role:'place-cover',imageType:'PLACE_REFERENCE_IMAGE'},
   {src:ramAlt1,imageUrl:ramAlt1,title:'RAM STUDIO 공식 스튜디오 대표 전경',sourceName:'RAM STUDIO 공식 홈페이지 (ramstudio.kr)',sourcePageUrl:'http://ramstudio.kr/',placeMatch:'confirmed',status:'candidate',role:'fallback_candidate',imageType:'PLACE_REFERENCE_IMAGE'}
  ];
  overrides[ramId]=Object.assign({},ov,{
   coverImage:ramPrimary,
   selectedCoverImage:ramPrimary,
   userSelectedCover:ramPrimary,
   selectedCoverTitle:'RAM STUDIO 공식 파주 호리존 스튜디오',
   selectedCoverSourceUrl:ramPage,
   userSelectedCoverSourceUrl:ramPage,
   photoSourceUrl:ramPage,
   photoMatchStatus:'R14 RAM STUDIO 공식 사이트(ramstudio.kr) 대표사진 연결 · hk-ai.kr 보조 후보 유지',
   photoAssignmentSource:VERSION,
   photoHold:false,
   imageCandidates:added.concat(cands).slice(0,40)
  });
  if(library[ramId]){
   library[ramId]=Object.assign({},library[ramId],{
    cover:added[0],
    candidates:added.concat(arr(library[ramId].candidates).filter(function(c){
     var u=asText(c&&(c.src||c.imageUrl||c.url));
     return u&&u!==ramPrimary&&u!==ramAlt1;
    })).slice(0,40)
   });
  }
  var ramRef=refs.find(function(r){return r&&r.refId==='R-PL-028';});
  if(ramRef){
   ramRef.referenceImageUrl=ramPrimary;
   ramRef.referenceImageSourceUrl=ramPage;
   ramRef.referenceImageAssets=[
    {assetId:'ASSET-R14-RAM-STUDIO-IMWEB',url:ramPrimary,imageUrl:ramPrimary,sourcePageUrl:ramPage,type:'PLACE_REFERENCE_IMAGE',caption:'RAM STUDIO 공식 호리존 스튜디오 · 장소 참고사진'},
    {assetId:'ASSET-R12-RAM-STUDIO',url:ramAlt2,imageUrl:ramAlt2,sourcePageUrl:'https://hk-ai.kr/',type:'PLACE_REFERENCE_IMAGE',caption:'RAM STUDIO 호리존 내부 · 보조 참고사진'}
   ];
  }
 })();

 /* 4. Add verified non-VisitKorea fallback for 솔밭승마클럽 (fa3-v1385-011) */
 (function(){
  var solbatId='fa3-v1385-011';
  var solbatFallback='https://www.newsda.net/data/photos/portnews/202608/20260828162313-5550.jpg';
  var solbatFallbackPage='https://www.newsda.net/news/article.html?no=568851';
  var ov=overrides[solbatId]||{};
  var cands=arr(ov.imageCandidates).slice();
  if(!cands.some(function(c){return asText(c&&(c.src||c.imageUrl||c.url))===solbatFallback;})){
   cands.push({
    src:solbatFallback,imageUrl:solbatFallback,
    title:'솔밭승마클럽 실내 마장 전경 · 보조 후보',
    sourceName:'NewsDa 보도 사진 (이천 솔밭승마클럽)',
    sourcePageUrl:solbatFallbackPage,
    placeMatch:'confirmed',status:'candidate',role:'fallback_candidate',imageType:'PLACE_REFERENCE_IMAGE'
   });
   overrides[solbatId]=Object.assign({},ov,{imageCandidates:cands.slice(0,40)});
  }
  if(library[solbatId]){
   var lc=arr(library[solbatId].candidates).slice();
   if(!lc.some(function(c){return asText(c&&(c.src||c.imageUrl||c.url))===solbatFallback;})){
    lc.push({src:solbatFallback,imageUrl:solbatFallback,title:'솔밭승마클럽 실내 마장 전경 · 보조 후보',sourceName:'NewsDa 보도 사진',sourcePageUrl:solbatFallbackPage,placeMatch:'confirmed',status:'candidate',role:'fallback_candidate',imageType:'PLACE_REFERENCE_IMAGE'});
    library[solbatId]=Object.assign({},library[solbatId],{candidates:lc.slice(0,40)});
   }
  }
 })();

 /* 5. Separate Parasite (기생충) & Myeongryang (명량) official posters from shared venue reference photo */
 var shootCasePosterFixes=[
  {
   id:'SC-LINK-CAND-LEGACY-001',
   assetId:'ASSET-R14-PARASITE-POSTER',
   imageUrl:'https://pds.joongang.co.kr/news/component/htmlphoto_mmdata/202001/27/d4fb5c6c-682a-4e41-9c8b-a6c125ed5360.jpg',
   sourceUrl:'https://www.joongang.co.kr/article/23690488',
   placeName:'영화 기생충 공식 포스터',
   label:'공식 영화 포스터 · 장소 참고사진과 구분',
   note:'봉준호 감독 영화 〈기생충〉 공식 포스터(중앙일보 보도 자료) · 고양아쿠아특수촬영스튜디오 장소 참고사진과 구분'
  },
  {
   id:'SC-LINK-CAND-LEGACY-002',
   assetId:'ASSET-R14-ROARING-CURRENTS-POSTER',
   imageUrl:'https://image.ajunews.com/content/image/2014/07/22/20140722134041278192.jpg',
   sourceUrl:'https://www.ajunews.com/view/20140722132115406',
   placeName:'영화 명량 공식 포스터',
   label:'공식 영화 포스터 · 장소 참고사진과 구분',
   note:'김한민 감독 영화 〈명량〉 공식 포스터(아주경제 보도 자료) · 고양아쿠아특수촬영스튜디오 장소 참고사진과 구분'
  }
 ];
 var updatedShootCases=[];
 shootCasePosterFixes.forEach(function(pf){
  var c=cases.find(function(x){return x&&x.id===pf.id;});
  if(!c)return;
  var existingPosters=arr(c.officialPosterAssets).filter(function(a){return a&&a.assetId!==pf.assetId;});
  c.actualShootImageAssets=arr(c.actualShootImageAssets).filter(function(a){return a&&a.assetId!==pf.assetId&&a.imageType!=='OFFICIAL_POSTER'&&a.displayImageType!=='OFFICIAL_POSTER';});
  c.officialPosterAssets=[{
   assetId:pf.assetId,
   imageUrl:pf.imageUrl,
   url:pf.imageUrl,
   sourceUrl:pf.sourceUrl,
   sourcePageUrl:pf.sourceUrl,
   imageType:'OFFICIAL_POSTER',
   displayImageType:'OFFICIAL_POSTER',
   displayImageLabel:pf.label,
   placeName:pf.placeName,
   assignmentNote:pf.note
  }].concat(existingPosters);
  updatedShootCases.push(pf.id);
 });

 /* 6. Mark JAN Beach signed CDN URL expiry clearly (2026-12-31) without inventing an unverified URL */
 var janRef=refs.find(function(r){return r&&r.refId==='R03-KTO-4445-JANBEACH-02';})||refs.find(function(r){return r&&/JAN Beach/i.test(asText(r.name));});
 if(janRef){
  janRef.signedUrlExpiry='2026-12-31';
  janRef.expiryNotice='서명형 CDN 주소 만료 예정(2026-12-31) · 만료 전 신규 출처 URL 갱신 권장';
 }

 root.FRAME_ATLAS_R14_IMAGE_FIX_STATUS={
  version:VERSION,
  visitKoreaPromotedCount:promoted.length,
  promotedIds:promoted.map(function(x){return x.id;}),
  directFixedIds:directPlaceFixes.map(function(x){return x.id;}),
  ramStudioUpdated:true,
  solbatFallbackAdded:true,
  shootCasePostersUpdated:updatedShootCases,
  janBeachExpiryFlagged:!!janRef
 };
})(typeof window!=='undefined'?window:typeof globalThis!=='undefined'?globalThis:null);

/* R09.14.10 — targeted, source-tracked place image repairs.
 * Keeps actual-shoot, place-reference and video-thumbnail assets separate.
 * Only RAM STUDIO receives a designated cover; all other additions remain candidates.
 */
(function(root){
  'use strict';
  if(!root)return;
  var overrides=root.FRAME_ATLAS_PHOTO_COVER_OVERRIDES||(root.FRAME_ATLAS_PHOTO_COVER_OVERRIDES={});
  var library=root.FRAME_ATLAS_IMAGE_LIBRARY||(root.FRAME_ATLAS_IMAGE_LIBRARY={});
  var RAM='fa3-new-269';
  var ramUrl='https://hk-ai.kr/_astro/studio-wide.DmrdmPim_Zux2Ya.webp';
  var ramSource='https://hk-ai.kr/';
  var oldVideo='https://i.ytimg.com/vi/Kb4isTXzm1M/maxresdefault.jpg';
  function clone(o){return o&&typeof o==='object'?Object.assign({},o):{};}
  function urlOf(x){return String(x&&(x.src||x.imageUrl||x.url)||'').trim();}
  function upsert(list,item){
    list=Array.isArray(list)?list.slice():[];
    var key=urlOf(item),i=list.findIndex(function(x){return urlOf(x)===key;});
    if(i>=0)list[i]=Object.assign({},list[i],item);else list.push(item);
    return list;
  }
  function candidate(url,title,sourceName,sourcePageUrl,role,note,match){
    return {src:url,imageUrl:url,title:title,sourceName:sourceName,sourcePageUrl:sourcePageUrl,placeMatch:match||'source-page-associated',status:'candidate',role:role||'place-cover',rights:'unknown',rightsStatus:'unknown',rightsLabel:'출처 기록 완료 · 사진 재사용 및 상업적 이용 권리는 미확인',note:note||'장소 대표사진 후보로 등록했습니다. 실제 앱 표시와 재사용 권리는 별도 확인이 필요합니다.'};
  }
  function libraryCandidate(id,item){var e=clone(library[id]);e.candidates=upsert(e.candidates,item);library[id]=e;}
  function placeCandidate(id,item,meta){var old=clone(overrides[id]);old.imageCandidates=upsert(old.imageCandidates,item);if(meta){Object.keys(meta).forEach(function(k){old[k]=meta[k];});}overrides[id]=old;libraryCandidate(id,item);}

  /* RAM STUDIO: verified facility photograph becomes the place cover.
     The previous YouTube promotional image is retained as a video thumbnail. */
  var ramCover=candidate(ramUrl,'RAM STUDIO 파주 호리존 스튜디오 내부 · 차량 2대와 조명 세팅','RAM STUDIO 공식 서비스 안내','https://hk-ai.kr/','place-cover','공식 람스튜디오 서비스 페이지의 시설 사진. alt 설명은 호리존 내부·차량 2대·조명 세팅을 명시합니다. 직접 이미지 URL 확인. 브라우저 표시·사진 재사용 권리는 미확인.','confirmed');
  ramCover.status='selected';
  var ramVideo=candidate(oldVideo,'RAM STUDIO 홍보영상 썸네일 · 실제 촬영 현장 사진 아님','마음전파상 · RAM STUDIO 홍보영상','https://www.youtube.com/watch?v=Kb4isTXzm1M','video-thumbnail','기존 장소 대표사진으로 사용되던 홍보 영상 썸네일입니다. 사진은 유지하되 영상 썸네일로 분류하며 실제 MV 촬영컷으로 사용하지 않습니다.','source-page-associated');
  var ramOld=clone(library[RAM]);
  ramOld.candidates=upsert(ramOld.candidates,ramVideo);
  ramOld.candidates=upsert(ramOld.candidates,ramCover);
  ramOld.cover=Object.assign({},ramCover,{role:'place-cover',status:'selected'});
  library[RAM]=ramOld;
  overrides[RAM]=Object.assign({},overrides[RAM]||{}, {
    coverImage:ramUrl,selectedCoverImage:ramUrl,selectedCoverTitle:ramCover.title,
    selectedCoverSourceUrl:ramSource,photoSourceUrl:ramSource,
    photoMatchEvidence:ramSource,photoMatchStatus:'공식 시설 페이지의 호리존 내부 사진 확인 · 앱 표시와 이용 권리는 별도 확인',
    photoRightsStatus:'unknown',photoRightsLabel:'공식 출처 기록 · 공개 재사용 및 상업적 이용 권리 미확인',
    photoAssignmentBasis:'공식 람스튜디오 사이트의 시설 소개 이미지이며 alt 설명이 호리존 내부·차량·조명 세팅을 명시합니다. 장소 대표사진으로 지정하되 실제 앱 표시 및 재사용 권리는 별도 확인 대상입니다.',
    photoAssignmentSource:'R09.14.10 · official RAM STUDIO service page',photoHold:false,photoHoldReason:'',
    imageCandidates:upsert(overrides[RAM]&&overrides[RAM].imageCandidates,ramVideo)
  });
  overrides[RAM].imageCandidates=upsert(overrides[RAM].imageCandidates,ramCover);

  /* Official facility photographs for the three Plusjun / Layer Studios sites.
     Existing selected covers and all historical case assets remain untouched. */
  placeCandidate('fa3-new-138',candidate('https://www.plusjun.com/images/studios/layer26/26_a_01.jpg','Layer 26 A룸 · 공식 시설 사진','PLUSJUN / Layer Studios','https://plusjun.com/product/studio-26.html','place-cover','Layer Studios 공식 스튜디오 26 소개 페이지의 A룸 시설 사진 후보. 기존 대표사진은 보존하고 추가 후보로만 등록.'));
  placeCandidate('fa3-new-136',candidate('https://www.plusjun.com/images/studios/layer41/layer41_a_01.jpg','Layer 41 A룸 · 공식 시설 사진','PLUSJUN / Layer Studios','https://plusjun.com/product/studio-41.html','place-cover','Layer Studios 공식 스튜디오 41 소개 페이지의 A룸 시설 사진 후보. 기존 대표사진은 보존하고 추가 후보로만 등록.'));
  placeCandidate('fa3-v1386-001',candidate('https://www.plusjun.com/images/studios/hongdae/hd_A_detail_05.jpg','Layer Studios 홍대점 A룸 · 공식 시설 사진','PLUSJUN / Layer Studios','https://plusjun.com/product/studio-hd.html','place-cover','Layer Studios 공식 홍대점 소개 페이지의 A룸 시설 사진 후보. 기존 대표사진은 보존하고 추가 후보로만 등록.'));

  /* Official source candidates for other previously reported missing/weak place images. */
  placeCandidate('fa3-new-223',candidate('https://www.nyj.go.kr/DATA/cmmAtchmnfl/TN_RESRCE/20231231/D3F30934-0850-90EA-19A4-9E4EA122D8B92AF9FC4E8D615E43ECF60B6F91EA0B6D_20231231070100098.jpg','물의 정원 · 남양주시 공식 전경 사진','남양주시 공식 관광 자료','https://www.nyj.go.kr/','place-cover','남양주시 공식 관광 자료에 등록된 물의 정원 사진 후보. 기존 트리플 대표사진은 교체하지 않고 공식 사진 후보로 추가.'));
  placeCandidate('fa3-new-223',candidate('https://www.nyj.go.kr/DATA/cmmAtchmnfl/TN_RESRCE/20231231/B95A1910-C6BB-3456-E2CA-8179EF93B075EBD26614B27ACC0C773FA3256BFF2078_20231231070100102.jpg','물의 정원 · 남양주시 공식 꽃밭 사진','남양주시 공식 관광 자료','https://www.nyj.go.kr/','place-cover','남양주시 공식 관광 자료에 등록된 물의 정원 꽃밭 사진 후보. 계절·촬영 시기 차이를 고려해 후보로만 보관.'));

  placeCandidate('fa3-v1369-in-003',candidate('https://www.tpf.or.kr/comm/download.do?f=AmTPzzuP1I2Q%2B7F0v0milxIeqRUSNp%2FhytY9Ic5%2BgUxoFd%2FnI75NaK3IvmL%2FEllYpMZuvR%2FXneuL%0ArPeFo552Tg%3D%3D','국립태권도원 T1경기장 전경 · 공식 시설 사진','태권도진흥재단 · 국립태권도원','https://www.tpf.or.kr/t1/contents/tkdfacility1_1.do','place-cover','공식 시설 페이지의 이미지 alt/title이 “T1경기장 전경”으로 지정된 사진. 토큰형 다운로드 URL은 실제 앱 접근 확인 전까지 후보로만 보관.'));
  placeCandidate('fa3-v1369-in-003',candidate('https://www.tpf.or.kr/comm/download.do?f=H1fDG2PIXOntH18RZtHuvWHrdFV7rfMcDhCp2W22E2DyscO6RW3W8jV0EyhD25EXUwZpK%2BqzrctJ%0A42gnhUAAug%3D%3D','국립태권도원 태권도경기장 · 공식 시설 사진','태권도진흥재단 · 국립태권도원','https://www.tpf.or.kr/t1/contents/tkdfacility1_1.do','place-cover','공식 시설 페이지의 이미지 alt/title이 “태권도경기장”으로 지정된 사진. 실제 앱 접근 확인 전까지 후보로만 보관.'));

  placeCandidate('fa3-183',candidate('https://www.damyangcf.or.kr/modules/user/img/sub/img_gall_1.jpg','해동문화예술촌 붉은동 A · 공식 시설 사진 1','담양군문화재단','https://www.damyangcf.or.kr/user/sub3020','place-cover','담양군문화재단 공식 해동문화예술촌 시설 갤러리. alt “붉은동 A”. 기존 대표사진은 보존.'));
  placeCandidate('fa3-183',candidate('https://www.damyangcf.or.kr/modules/user/img/sub/img_gall1_5_1.jpg','해동문화예술촌 붉은동 B · 공식 시설 사진','담양군문화재단','https://www.damyangcf.or.kr/user/sub3020','place-cover','담양군문화재단 공식 해동문화예술촌 시설 갤러리. alt “붉은동 B”. 기존 대표사진은 보존.'));
  placeCandidate('fa3-183',candidate('https://www.damyangcf.or.kr/modules/user/img/sub/img_gall1_2_1.jpg','해동문화예술촌 오색동 · 공식 시설 사진','담양군문화재단','https://www.damyangcf.or.kr/user/sub3020','place-cover','담양군문화재단 공식 해동문화예술촌 시설 갤러리. alt “오색동”. 기존 대표사진은 보존.'));
  placeCandidate('fa3-183',candidate('https://www.damyangcf.or.kr/modules/user/img/sub/img_gall1_3_1.jpg','해동문화예술촌 추자혜 · 공식 시설 사진','담양군문화재단','https://www.damyangcf.or.kr/user/sub3020','place-cover','담양군문화재단 공식 해동문화예술촌 시설 갤러리. alt “추자혜”. 기존 대표사진은 보존.'));

  placeCandidate('fa3-078',candidate('https://www.tourandong.com/_cs_/thumb.cshtml/photo/cult019.JPG?size=400x400','안동 만휴정 원경 · 안동관광 사진자료','안동관광','https://www.tourandong.com/public/search/default.cshtml?q=%EB%A7%8C%ED%9C%B4%EC%A0%95&qKey=photo','place-cover','안동관광 사진자료실의 “만휴정 원경”. 촬영 시기와 현재 교량 모습은 별도 대조 필요. 현재 대표사진으로 자동 지정하지 않음.'));
  placeCandidate('fa3-078',candidate('https://www.tourandong.com/_cs_/thumb.cshtml/photo/cult018.JPG?size=400x400','안동 만휴정 전경 · 안동관광 사진자료','안동관광','https://www.tourandong.com/public/search/default.cshtml?q=%EB%A7%8C%ED%9C%B4%EC%A0%95&qKey=photo','place-cover','안동관광 사진자료실의 “만휴정 전경”. 촬영 시기와 현재 교량 모습은 별도 대조 필요. 현재 대표사진으로 자동 지정하지 않음.'));
  placeCandidate('fa3-078',candidate('https://www.tourandong.com/_cs_/thumb.cshtml/photo/place022.JPG?size=400x400','안동 만휴정 계곡 · 안동관광 사진자료','안동관광','https://www.tourandong.com/public/search/default.cshtml?q=%EB%A7%8C%ED%9C%B4%EC%A0%95&qKey=photo','place-cover','안동관광 사진자료실의 “만휴정 계곡”. 촬영 시기와 현재 교량 모습은 별도 대조 필요. 현재 대표사진으로 자동 지정하지 않음.'));

  root.FRAME_ATLAS_IMAGE_REPAIR_R09_14_10={version:'R09.14.10',ramStudioCoverAssigned:true,ramStudioVideoThumbnailRetained:true,layerOfficialCandidates:3,waterGardenOfficialCandidates:2,taekwondowonOfficialCandidates:2,haedongOfficialCandidates:4,manhyujeongOfficialCandidates:3};
})(typeof window!=='undefined'?window:typeof globalThis!=='undefined'?globalThis:null);

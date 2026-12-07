/* R09.5 supplemental place-match evidence.
 * This adds only matches independently confirmed after the R08 candidate manifest.
 * It does not change userSelectedCover or imply image rights or browser loading approval.
 */
(function(root){
  'use strict';
  if(!root)return;
  var base=root.FRAME_ATLAS_PHOTO_COVER_OVERRIDES||{};
  var id='fa3-v1363-in-003';
  var current=base[id];
  if(!current||!Array.isArray(current.imageCandidates)||!current.imageCandidates.length)return;
  var next=Object.assign({},current,{
    coverImage:'https://thesmartlocal.kr/wp-content/uploads/2022/06/Hwalok-Cave-6-1014x1024.jpg',
    selectedCoverTitle:'충주 활옥동굴 · 사진 참고 후보',
    selectedCoverSourceUrl:'https://thesmartlocal.kr/hwalok-cave/',
    photoSourceUrl:'https://thesmartlocal.kr/hwalok-cave/',
    photoMatchEvidence:'https://thesmartlocal.kr/hwalok-cave/',
    photoRightsStatus:'unknown',
    photoRightsLabel:'장소 일치 확인 · 사진 재사용 및 상업 이용 권리 미확인',
    photoMatchStatus:'장소/시설 일치 확인 · 사진 이용권리 및 실제 Edge 로딩 별도 확인',
    photoAssignmentBasis:'원문 페이지에서 충주 활옥동굴과 이미지 캡션을 확인하고 이미지 원본 URL이 후보 URL과 일치함. 사진 이용 권리와 실제 Edge 로딩은 별도 확인.',
    photoAssignmentSource:'R09.5 supplemental source-page and exact-image-link verification',
    photoHold:false,
    imageCandidates:current.imageCandidates.map(function(item,index){
      if(index!==0)return Object.assign({},item);
      return Object.assign({},item,{
        placeMatch:'confirmed',
        role:'representative_photo_candidate',
        note:'충주 활옥동굴 원문에서 장소명·설치물 이미지 캡션·동일한 원본 이미지 URL을 확인했습니다. 사진 재사용 권리와 실제 Edge 로딩은 별도 확인 필요.'
      });
    })
  });
  base[id]=next;
  root.FRAME_ATLAS_PHOTO_COVER_OVERRIDES=base;
})(typeof window!=='undefined'?window:typeof globalThis!=='undefined'?globalThis:null);

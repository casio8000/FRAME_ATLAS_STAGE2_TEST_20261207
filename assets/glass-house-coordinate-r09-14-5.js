/* R09.14.5 Glass House separate building reference point; does not overwrite other place coordinates. */
(function(root){
 if(!root)return;
 var base=root.FRAME_ATLAS_STATIC_ADDRESS_COORDINATES||{};
 if(!Object.prototype.hasOwnProperty.call(base,'fa3-new-014')){
  base['fa3-new-014']={address:'제주특별자치도 서귀포시 성산읍 고성리 46',lat:33.4292,lng:126.9338,provider:'Phoenix Island official facility identification + independent building-map coordinate',sourceUrl:'https://phoenixhnr.co.kr/static/jeju/architecture/glass-house',sourceTitle:'Phoenix Island Glass House official facility page and independent building location',note:'Glass House 건물 기준 공개 참고 좌표. 공식 시설명·지번 주소 대조 완료. 출입구·현장 좌표 실측은 아님. 유민미술관 좌표를 재사용하지 않음.',preferReviewed:true,verifiedAddition:true};
 }
 root.FRAME_ATLAS_STATIC_ADDRESS_COORDINATES=base;
})(typeof window!=='undefined'?window:null);

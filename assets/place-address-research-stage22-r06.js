(function(root){
"use strict";
var r=root.FRAME_ATLAS_PLACE_ADDRESS_RESEARCH;
if(!r||!r.addressOverrides)throw new Error("R05 research base missing");
var prior=r.addressOverrides['fa3-073']||{};
r.addressOverrides['fa3-073']=Object.assign({},prior,{
  placeId:'fa3-073',
  address:'경기도 파주시 탄현면 소리개길 20',
  displayAddress:'경기도 파주시 탄현면 소리개길 20 (CJ ENM Studio Center · 일반인 견학/관광 방문 제한)',
  sourceTitle:'CJ ENM STUDIO CENTER 운영사 공식 찾아오시는 길',
  sourceUrl:'https://cjenmstudiocenter.com/html/contact/contact.html',
  crossCheckUrl:'https://www.junglim.com/cj-enm-studio-center/',
  pointType:'FACILITY_REFERENCE',
  confidence:'A',
  status:'COORDINATE_CANDIDATE',
  note:'운영사 공식 도로명 주소와 정림건축 프로젝트 소재지를 대조. 공식 홈페이지는 일반인 견학·관광 방문이 어렵다고 명시한다. 주소가 공개된 시설이므로 주소 좌표 검색 대상에는 포함하되, 일반인 출입 가능·촬영 허가·개별 스튜디오 출입구를 보증하지 않는다. 좌표는 Worker의 정확 주소 일치 후에만 고정 핀으로 승격한다.'
});
r.addressOverrides['fa3-223']=Object.assign({},r.addressOverrides['fa3-223']||{}, {
  placeId:'fa3-223',
  address:'19-34, 47, Jungsan-dong, Ilsandong-gu, Goyang-si, Gyeonggi-do, Korea',
  displayAddress:'고양시 일산동구 중산동 · 건축 자료 원문: 19-34, 47 (두 필지/두 동)',
  sourceTitle:'World Architecture 투문정션 프로젝트 위치 및 YTN 건축 기사 대조',
  sourceUrl:'https://worldarchitecture.org/architecture-projects/hzcgn/twomoon-junction-cultural-center-project-pages.html',
  crossCheckUrl:'https://www.ytn.co.kr/_ln/0116_202101101314357744',
  pointType:'UNRESOLVED_MULTI_PARCEL_SITE',
  confidence:'C',
  status:'LOCATION_UNRESOLVED',
  note:'건축 프로젝트 자료는 19-34, 47, Jungsan-dong을 함께 표기하고 부지가 두 필지 및 두 건물로 나뉜다고 설명한다. 한국식 지번의 동·리 및 필지 대응을 공적 주소 자료에서 확정하지 못했다. 일산동구/중산동 중심점에 단일 고정 핀을 놓지 않으며 두 필지를 개별 확인한 뒤 하위 포인트로 등록한다.'
});
var points=root.FRAME_ATLAS_RESEARCH_REFERENCE_POINTS;
if(!Array.isArray(points)){points=[];root.FRAME_ATLAS_RESEARCH_REFERENCE_POINTS=points;}
if(!points.some(function(x){return x&&x.place_id==='fa3-171'&&x.point_type==='WATERBODY_REFERENCE';})){
 points.push({
  place_id:'fa3-171',
  name:'무암저수지 수면 위치 참고점',
  region:'충북',
  latitude:37.0285166,
  longitude:128.1840526,
  point_type:'WATERBODY_REFERENCE',
  confidence:'B · OpenStreetMap mapped reservoir geometry',
  address:'충청북도 제천시 성내리 (저수지 수면 객체 · 도로명/지번 주소 및 진입점 아님)',
  source_title:'OpenStreetMap water=reservoir mapped feature · way 377538349',
  source_url:'https://www.openstreetmap.org/way/377538349',
  note:'OpenStreetMap에서 무암저수지 수면 객체(way 377538349)로 반환된 지형 객체 대표 좌표. 저수지의 지도상 위치를 보여주는 참고점이며 댐·주차장·도로 진입구·실제 촬영 지점 또는 주소 좌표가 아니다. 별도 공개 진입점 주소·좌표가 확인되면 하위 접근 지점으로 추가한다.'
 });
}
r.version='v14.20-stage22-r06-cjenm-address-muam-waterbody-reference';
r.r06Policy={
  publicFacilityAddressCandidates:true,
  restrictedPublicFacilityStillGeocodeable:true,
  generalVisitorRestrictionPreserved:true,
  reservoirMappedGeometryIsReferenceOnly:true,
  waterbodyReferenceNotAddressPin:true,
  twoMoonJunctionRemainsUnresolvedUntilParcelPairConfirmed:true
};
})(typeof window!=='undefined'?window:globalThis);

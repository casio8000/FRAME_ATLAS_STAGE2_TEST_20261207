/* FRAME ATLAS 3.0 v14.20 R09.14.1 — 검증 완료 28곳 추가 좌표 오버라이드
 *
 * 출처:
 *   A) 직접 검증 6곳 (MAP_FILE_VERIFICATION_637.json / verifiedRoads / followupAddresses):
 *      fa3-002, fa3-003, fa3-046, fa3-v1315-in-001, fa3-v1363-in-002, fa3-new-310
 *   B) 기존 주소 보정 검증 22곳 (apply-address-consistency.cjs):
 *      fa3-113, fa3-122, fa3-124, fa3-199, fa3-v1364-in-002, fa3-v1366-in-001,
 *      fa3-v1404-rpl-098, fa3-084, fa3-188, fa3-new-124, fa3-new-129, fa3-048,
 *      fa3-new-047, fa3-new-061, fa3-new-062, fa3-new-084, fa3-new-187, fa3-new-205,
 *      fa3-198, fa3-v1343-in-003, fa3-v1369-in-001, fa3-new-281
 *
 * 보호:
 *   - 기존 address-coordinate-overrides-stage23-r09-5.js 원본 덮어쓰기 금지
 *   - 기존 21개 핀 보존, 34개 단일 핀 제외·대표 위치 정책 유지
 *   - 554곳 신규 검색 금지 · 개인 데이터 변경 금지 · 공개 배포 금지
 */
(function (root) {
  'use strict';
  if (!root) return;

  var additions = {
  "fa3-002": {
    "address": "서울특별시 영등포구 선유로 343",
    "lat": 37.5423832345578,
    "lng": 126.901819342041,
    "provider": "Kakao Maps JavaScript SDK services",
    "sourceUrl": "https://parks.seoul.go.kr/content.do?key=2604070017",
    "sourceTitle": "MAP_FILE_VERIFICATION_637 · verifiedRoads · fa3-002",
    "note": "공개 도로명 주소 기준점 · 실제 출입구와 촬영 지점은 미확인",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-003": {
    "address": "서울특별시 중구 을지로 281",
    "lat": 37.5680445876689,
    "lng": 127.010890355484,
    "provider": "Kakao Maps JavaScript SDK services",
    "sourceUrl": "https://ddp.or.kr/",
    "sourceTitle": "MAP_FILE_VERIFICATION_637 · verifiedRoads · fa3-003",
    "note": "공개 도로명 주소 기준점 · 실제 출입구와 촬영 지점은 미확인",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-046": {
    "address": "전라남도 여수시 웅천동 산 272",
    "lat": 34.743739,
    "lng": 127.664354,
    "provider": "여수시 공식 관광 지도",
    "sourceUrl": "https://yeosu.go.kr/tour/travel/culture_scenic_spot?idx=501&mode=view",
    "sourceTitle": "apply-address-consistency · followup · fa3-046",
    "note": "여수시 관광 지도에서 산 272로 등록한 대표 좌표 · 산 274 카카오 장소 좌표 미사용",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-v1315-in-001": {
    "address": "서울특별시 용산구 원효로1가 129-20",
    "lat": 37.5389541774881,
    "lng": 126.967924005571,
    "provider": "Kakao 주소검색",
    "sourceUrl": "https://plusjun.com/product/studio-20.html",
    "sourceTitle": "apply-address-consistency · followup · fa3-v1315-in-001",
    "note": "운영사 도로명과 카카오가 반환한 동일 공식 지번 대조",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-v1363-in-002": {
    "address": "경기도 양주시 광적면 광적로 235-48",
    "lat": 37.8361320076532,
    "lng": 126.967561290285,
    "provider": "Kakao Maps JavaScript SDK services",
    "sourceUrl": "https://www.yangju.go.kr/tour/contents.do?key=834",
    "sourceTitle": "MAP_FILE_VERIFICATION_637 · verifiedRoads · fa3-v1363-in-002",
    "note": "공개 도로명 주소 기준점 · 실제 출입구와 촬영 지점은 미확인",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-new-310": {
    "address": "경기도 용인시 처인구 백암면 고안로51번길 192",
    "lat": 37.1451494035998,
    "lng": 127.4173095099,
    "provider": "Kakao 주소검색",
    "sourceUrl": "https://www.mncworks.co.kr/location",
    "sourceTitle": "apply-address-consistency · followup · fa3-new-310",
    "note": "A/B동 대표 핀 · C/D동은 상세 주소에만 보존",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-113": {
    "address": "인천광역시 영종구 영종해안남로321번길 186",
    "lat": 37.437412274746,
    "lng": 126.455554729128,
    "provider": "Kakao 주소검색",
    "sourceUrl": "https://itour.incheon.go.kr/ssst/ssst/detail.do?cotId=ITD24083014054969419",
    "sourceTitle": "apply-address-consistency · followup · fa3-113",
    "note": "공식 주소와 카카오 위치 대조 · 실제 출입구와 촬영 지점 미확인",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-122": {
    "address": "인천광역시 제물포구 참외전로 172-41",
    "lat": 37.4722488059482,
    "lng": 126.634461728209,
    "provider": "Kakao 주소검색",
    "sourceUrl": "http://ittaspace.kr/29",
    "sourceTitle": "apply-address-consistency · followup · fa3-122",
    "note": "공식 주소와 카카오 위치 대조 · 실제 출입구와 촬영 지점 미확인",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-124": {
    "address": "인천광역시 서해구 장고개로231번길 9",
    "lat": 37.4865321014332,
    "lng": 126.677911867302,
    "provider": "Kakao 주소검색",
    "sourceUrl": "https://www.cosmo40.com/",
    "sourceTitle": "apply-address-consistency · followup · fa3-124",
    "note": "공식 주소와 카카오 위치 대조 · 실제 출입구와 촬영 지점 미확인",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-199": {
    "address": "인천광역시 제물포구 신포로15번길 76",
    "lat": 37.4726167599486,
    "lng": 126.621014831162,
    "provider": "Kakao 주소검색",
    "sourceUrl": "https://ifac.or.kr/ifacintro/location/museum.do?key=m2501143904728",
    "sourceTitle": "apply-address-consistency · followup · fa3-199",
    "note": "공식 주소와 카카오 위치 대조 · 실제 출입구와 촬영 지점 미확인",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-v1364-in-002": {
    "address": "인천광역시 동구 솔빛로 51",
    "lat": 37.4778799020513,
    "lng": 126.639297278615,
    "provider": "Kakao Maps JavaScript SDK services",
    "sourceUrl": "https://www.icdonggu.go.kr/museum/index.jsp",
    "sourceTitle": "MAP_FILE_VERIFICATION_637 · verifiedRoads · fa3-v1364-in-002",
    "note": "공개 도로명 주소 기준점 · 실제 출입구와 촬영 지점은 미확인",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-v1366-in-001": {
    "address": "인천광역시 중구 공항문화로 127",
    "lat": 37.4655300794822,
    "lng": 126.389117686755,
    "provider": "Kakao Maps JavaScript SDK services",
    "sourceUrl": "https://www.hilton.com/ko/hotels/gmpikhi-inspire-entertainment-resort/things-to-do/attractions/",
    "sourceTitle": "MAP_FILE_VERIFICATION_637 · verifiedRoads · fa3-v1366-in-001",
    "note": "공개 도로명 주소 기준점 · 실제 출입구와 촬영 지점은 미확인",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-v1404-rpl-098": {
    "address": "인천광역시 영종구 영종해안남로321번길 186",
    "lat": 37.437412274746,
    "lng": 126.455554729128,
    "provider": "Kakao 주소검색",
    "sourceUrl": "https://www.p-city.com/front/convention/facility?FACILITY=meetingroom",
    "sourceTitle": "apply-address-consistency · followup · fa3-v1404-rpl-098",
    "note": "주최 시설의 공식 건물 주소 기준 · 개별 회의실 좌표 아님",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-084": {
    "address": "서울특별시 송파구 신천동 14",
    "lat": 37.52226188885297,
    "lng": 127.10409031045577,
    "provider": "Kakao 장소검색",
    "sourceUrl": "http://www.seoulbookbogo.kr/front/index.php?g_page=intro&m_page=intro05",
    "sourceTitle": "apply-address-consistency · followup · fa3-084",
    "note": "공식 안내 지번 및 동일 시설 카카오 장소 좌표",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-188": {
    "address": "경상북도 청송군 주왕산면 하의리 842",
    "lat": 36.3780143643471,
    "lng": 129.107343443422,
    "provider": "Kakao 주소검색",
    "sourceUrl": "http://www.cctf.or.kr/coding/sub3/sub1.asp",
    "sourceTitle": "apply-address-consistency · followup · fa3-188",
    "note": "공식 주소와 카카오 위치 대조 · 실제 출입구와 촬영 지점 미확인",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-new-124": {
    "address": "충청북도 제천시 모산동 241",
    "lat": 37.1731348171936,
    "lng": 128.210616039632,
    "provider": "Kakao 주소검색",
    "sourceUrl": "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?VdkVgwKey=15,00200000,33",
    "sourceTitle": "apply-address-consistency · followup · fa3-new-124",
    "note": "공식 주소와 카카오 위치 대조 · 실제 출입구와 촬영 지점 미확인",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-new-129": {
    "address": "울산광역시 중구 태화동 107",
    "lat": 35.5480699197143,
    "lng": 129.297046216516,
    "provider": "Kakao 장소검색",
    "sourceUrl": "https://badaon.or.kr/seantour_map/travel/destination/detail.do?destId=FCID111786",
    "sourceTitle": "apply-address-consistency · followup · fa3-new-129",
    "note": "공식 지번의 국가정원 카카오 지정 위치 · 세부 촬영점 아님",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-048": {
    "address": "경상남도 김해시 진례면 분청로 25",
    "lat": 35.2508030367706,
    "lng": 128.744798320704,
    "provider": "Kakao 주소검색",
    "sourceUrl": "https://clayarch.ghct.or.kr/content/artinfo01",
    "sourceTitle": "apply-address-consistency · followup · fa3-048",
    "note": "공식 주소와 카카오 위치 대조 · 실제 출입구와 촬영 지점 미확인",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-new-047": {
    "address": "서울특별시 중구 장충단로 204",
    "lat": 37.5630956080951,
    "lng": 127.007210898545,
    "provider": "Kakao 주소검색",
    "sourceUrl": "http://kdchurch.or.kr/",
    "sourceTitle": "apply-address-consistency · followup · fa3-new-047",
    "note": "공식 주소와 카카오 위치 대조 · 실제 출입구와 촬영 지점 미확인",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-new-061": {
    "address": "전라남도 보성군 보성읍 녹차로 763-67",
    "lat": 34.7156476941535,
    "lng": 127.078791540062,
    "provider": "Kakao 주소검색",
    "sourceUrl": "http://m.dhdawon.com/",
    "sourceTitle": "apply-address-consistency · followup · fa3-new-061",
    "note": "공식 주소와 카카오 위치 대조 · 실제 출입구와 촬영 지점 미확인",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-new-062": {
    "address": "경상남도 통영시 남망공원길 29",
    "lat": 34.8420612857626,
    "lng": 128.428478318831,
    "provider": "Kakao 주소검색",
    "sourceUrl": "http://dpirang.com/guide",
    "sourceTitle": "apply-address-consistency · followup · fa3-new-062",
    "note": "공식 주소와 카카오 위치 대조 · 실제 출입구와 촬영 지점 미확인",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-new-084": {
    "address": "강원특별자치도 인제군 인제읍 원대리 산 75-22",
    "lat": 37.988190793167696,
    "lng": 128.19898760828082,
    "provider": "Kakao 장소검색",
    "sourceUrl": "https://east.forest.go.kr/kfsweb/kfi/kfs/cms/cmsView.do?cmsId=FC_001146&mn=AR02_02_06_02",
    "sourceTitle": "apply-address-consistency · followup · fa3-new-084",
    "note": "숲 자체 공식 지번 · 차량 방문은 산림청 진입 안내 참조",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-new-187": {
    "address": "강원특별자치도 강릉시 강동면 정동진리 50-13",
    "lat": 37.6837933526447,
    "lng": 129.04506312177,
    "provider": "Kakao 주소검색",
    "sourceUrl": "https://searoad.gtdc.or.kr/buchae_info.html",
    "sourceTitle": "apply-address-consistency · followup · fa3-new-187",
    "note": "정동 매표소 대표 핀 · 심곡 매표소는 상세 주소에만 보존",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-new-205": {
    "address": "전북특별자치도 전주시 완산구 쑥고개길 249",
    "lat": 35.8010392899216,
    "lng": 127.088373631415,
    "provider": "Kakao Maps JavaScript SDK services",
    "sourceUrl": "https://tour.jb.go.kr/travel/info/view.do?category_top_id=a&contentsSid=22&ctnt_id=20549&menuCd=DOM_000000110001000000",
    "sourceTitle": "MAP_FILE_VERIFICATION_637 · verifiedRoads · fa3-new-205",
    "note": "공개 도로명 주소 기준점 · 실제 출입구와 촬영 지점은 미확인",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-198": {
    "address": "인천 부평구 산곡동 449-3",
    "lat": 37.49118089311713,
    "lng": 126.71302956564207,
    "provider": "Kakao 위치 대조",
    "sourceUrl": "https://www.incheon.go.kr/campmarket/CA070101",
    "sourceTitle": "apply-address-consistency · followup · fa3-198",
    "note": "B구역 안 캠프마켓 오늘&내일 인포센터",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-v1343-in-003": {
    "address": "인천광역시 제물포구 월미로 131-31",
    "lat": 37.4756953988647,
    "lng": 126.604141151058,
    "provider": "Kakao 주소검색",
    "sourceUrl": "https://itour.incheon.go.kr/ssst/ssst/detail.do?cotId=ITD21122715333106434",
    "sourceTitle": "apply-address-consistency · followup · fa3-v1343-in-003",
    "note": "공식 주소와 카카오 위치 대조 · 실제 출입구와 촬영 지점 미확인",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-v1369-in-001": {
    "address": "제주특별자치도 서귀포시 안덕면 항공우주로 83",
    "lat": 33.3043497029219,
    "lng": 126.299794042459,
    "provider": "Kakao 주소검색",
    "sourceUrl": "https://www.jdc-jam.com/jam/community/view/view.do?read=Y&s=2821&u=news",
    "sourceTitle": "apply-address-consistency · followup · fa3-v1369-in-001",
    "note": "공식 주소와 카카오 위치 대조 · 실제 출입구와 촬영 지점 미확인",
    "preferReviewed": true,
    "verifiedAddition": true
  },
  "fa3-new-281": {
    "address": "경기도 파주시 탄현면 새오리로 59-28",
    "lat": 37.7901177629325,
    "lng": 126.68467787414,
    "provider": "Kakao 주소검색",
    "sourceUrl": "https://www.0907st.com/bbs/content.php?co_id=Room_A",
    "sourceTitle": "apply-address-consistency · followup · fa3-new-281",
    "note": "공식 주소와 카카오 위치 대조 · 실제 출입구와 촬영 지점 미확인",
    "preferReviewed": true,
    "verifiedAddition": true
  }
};

  var base = root.FRAME_ATLAS_STATIC_ADDRESS_COORDINATES || {};
  for (var id in additions) {
    if (Object.prototype.hasOwnProperty.call(additions, id) && !Object.prototype.hasOwnProperty.call(base, id)) {
      base[id] = additions[id];
    }
  }
  root.FRAME_ATLAS_STATIC_ADDRESS_COORDINATES = base;
  root.__FA_R0914_1_ADDITIONS_LOADED = Object.keys(additions).length;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : null);

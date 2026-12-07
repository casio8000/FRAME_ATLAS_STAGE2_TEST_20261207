/* R09.14.7b · seven user-requested places: additional same-place photo candidates.
 * Candidates only; preserve selected cover, user image choices, IDs and source records.
 * Rights are not asserted. Failed candidates remain retryable; no unrelated substitutes.
 */
(() => {
 'use strict';
 const places=[...(Array.isArray(window.FRAME_ATLAS_DATA?.places)?window.FRAME_ATLAS_DATA.places:[]),...(Array.isArray(window.FRAME_ATLAS_ADDITIONS)?window.FRAME_ATLAS_ADDITIONS:[])];
 const repairs={
  "fa3-v1404-rpl-091": [
    {
      "url": "https://hico.or.kr/img_new/meeting_room_01.png?v=20260908a",
      "title": "회의실 연회식 배치 사례",
      "page": "https://hico.or.kr/facility/meeting-room/",
      "source": "경주화백컨벤션센터 공식 회의실 안내",
      "match": "source-page-associated"
    },
    {
      "url": "https://hico.or.kr/img_new/executive_meeting_03.png?v=20260908a",
      "title": "귀빈회의실 회의 공간",
      "page": "https://hico.or.kr/facility/meeting-room/",
      "source": "경주화백컨벤션센터 공식 회의실 안내",
      "match": "source-page-associated"
    },
    {
      "url": "https://hico.or.kr/img_new/meeting_room_02.png?v=20260908a",
      "page": "https://hico.or.kr/facility/meeting-room/",
      "title": "HICO 회의실 강의식 배치",
      "source": "경주화백컨벤션센터 공식 회의실 안내",
      "match": "source-page-associated"
    },
    {
      "url": "https://www.hico.or.kr/images/mice/hico/contents/floor2_2.jpg",
      "page": "https://www.hico.or.kr/facility/floors/",
      "title": "HICO 2층 회의실 201~204 실내 사진",
      "source": "경주화백컨벤션센터 공식 시설 안내",
      "match": "source-page-associated"
    },
    {
      "url": "https://www.hico.or.kr/images/mice/hico/contents/floor2_5.jpg",
      "page": "https://www.hico.or.kr/facility/floors/",
      "title": "HICO 2층 귀빈회의실 S207·S208 실내 사진",
      "source": "경주화백컨벤션센터 공식 시설 안내",
      "match": "source-page-associated"
    }
  ],
  "fa3-v1368-out-005": [
    {
      "url": "https://cdn.kjilbo.co.kr/news/photo/201811/36497_34567_3001.jpg",
      "page": "https://www.kjilbo.co.kr/news/articleView.html?idxno=36497",
      "title": "진도 운림산방 현장 사진 · 언론 보도",
      "source": "광주전남일보",
      "match": "source-page-associated"
    },
    {
      "url": "https://cphoto.asiae.co.kr/listimglink/1/2025041509171419811_1744676234.jpg",
      "page": "https://www.asiae.co.kr/article/2025041509175383820",
      "title": "진도 운림산방 연못·배롱나무 정원 사진",
      "source": "아시아경제",
      "match": "source-page-associated"
    },
    {
      "url": "https://dimg.donga.com/wps/NEWS/IMAGE/2025/04/15/131422050.4.jpg",
      "page": "https://www.donga.com/news/Society/article/all/20250415/131422053/2",
      "title": "진도 운림산방 연못과 배롱나무 전경",
      "source": "동아일보",
      "match": "source-page-associated"
    },
    {
      "url": "https://media.triple.guide/triple-cms/c_limit%2Cf_auto%2Ch_1024%2Cw_1024/c174da3b-7e41-4e0c-9fe7-1e0d99c106f8.jpeg",
      "page": "https://triple.guide/attractions/d92a766a-4c9f-4d4d-9203-b87f98860452",
      "title": "진도 운림산방 정자와 정원 현장 사진",
      "source": "트리플 장소 안내 사진",
      "match": "source-page-associated"
    },
    {
      "url": "https://media.triple.guide/triple-cms/c_limit%2Cf_auto%2Ch_1024%2Cw_1024/1d1a449e-193d-44a4-b2ef-6c54107a8350.jpeg",
      "page": "https://triple.guide/attractions/d92a766a-4c9f-4d4d-9203-b87f98860452",
      "title": "진도 운림산방 연못·정원 현장 사진 추가 후보",
      "source": "트리플 장소 안내 사진",
      "match": "source-page-associated"
    }
  ],
  "fa3-new-269": [
    {
      "url": "https://hk-ai.kr/_astro/studio-wide.DmrdmPim_Zux2Ya.webp",
      "page": "https://www.hk-ai.kr/",
      "title": "RAM STUDIO 파주 스튜디오 내부 · 공식 사이트 이미지",
      "source": "RAM STUDIO 공식 사이트",
      "match": "source-page-associated"
    }
  ],
  "fa3-new-235": [
    {
      "url": "https://image.kmib.co.kr/online_image/2026/0706/2026070610243142447_1783301071_0030069039.jpg",
      "page": "https://www.kmib.co.kr/article/view.asp?arcid=0030069039",
      "title": "서울시청 하늘전망대 · 언론 현장 사진",
      "source": "국민일보",
      "match": "source-page-associated"
    },
    {
      "url": "https://mediahub.seoul.go.kr/uploads/mediahub/2026/07/BNWCPFDGhiqeTWEDeQiIhgNjYQKOrzjW.jpg",
      "page": "https://mediahub.seoul.go.kr/archives/2018806",
      "title": "서울시청 하늘전망대 · 서울시 미디어허브",
      "source": "서울시 미디어허브",
      "match": "source-page-associated"
    },
    {
      "url": "https://mediahub.seoul.go.kr/uploads/mediahub/2026/07/PdleIrxzzfNWEUZAjnqesLJRiZYtzuey.jpg",
      "page": "https://mediahub.seoul.go.kr/archives/2018806",
      "title": "하늘전망대에서 바라본 서울 도심 · 서울시 미디어허브",
      "source": "서울시 미디어허브",
      "match": "source-page-associated"
    },
    {
      "url": "https://image.kmib.co.kr/online_image/2026/0706/2026070610244342451_1783301083_0030069039.jpg",
      "page": "https://www.kmib.co.kr/article/view.asp?arcid=0030069039",
      "title": "서울시청 하늘전망대 관람객·창 전망 현장 사진",
      "source": "국민일보",
      "match": "source-page-associated"
    },
    {
      "url": "https://image.kmib.co.kr/online_image/2026/0706/2026070610241342442_1783301053_0030069039.jpg",
      "page": "https://www.kmib.co.kr/article/view.asp?arcid=0030069039",
      "title": "서울시청 하늘전망대 전경 추가 후보",
      "source": "국민일보",
      "match": "source-page-associated"
    },
    {
      "url": "https://tong.visitkorea.or.kr/cms/resource/86/4093086_image2_1.png",
      "page": "https://japanese.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=1592409",
      "title": "서울시청 하늘전망대 장소 참고 사진 추가 후보",
      "source": "한국관광공사 관광 안내 이미지",
      "match": "source-page-associated"
    }
  ],
  "fa3-new-223": [
    {
      "url": "https://media.triple.guide/triple-cms/c_limit%2Cf_auto%2Ch_1024%2Cw_1024/3a18822f-4d32-4bf4-aa82-98713f95d601.jpeg",
      "page": "https://triple.guide/attractions/f547026e-51af-4783-966a-6a26d903864a",
      "title": "물의 정원 코스모스 산책로 현장 사진",
      "source": "트리플 장소 안내 사진",
      "match": "source-page-associated"
    },
    {
      "url": "https://nyj.go.kr/DATA/cmmAtchmnfl/TN_RESRCE/20231231/7EFFC4F7-9040-DA10-FA30-4E7E56295346A197BBAED62E9275152C244F651B3E44_20231231070100050.jpg",
      "page": "https://www.nyj.go.kr/culture/viewTnResrceU.do?key=308&resrceNo=365",
      "title": "남양주시 물의 정원 공식 사진 1",
      "source": "남양주시 문화관광",
      "match": "source-page-associated"
    },
    {
      "url": "https://www.nyj.go.kr/DATA/cmmAtchmnfl/TN_RESRCE/20231231/D3F30934-0850-90EA-19A4-9E4EA122D8B92AF9FC4E8D615E43ECF60B6F91EA0B6D_20231231070100098.jpg",
      "page": "https://www.nyj.go.kr/culture/viewTnResrceU.do?key=308&resrceNo=365",
      "title": "남양주시 물의 정원 공식 사진 2",
      "source": "남양주시 문화관광",
      "match": "source-page-associated"
    },
    {
      "url": "https://www.nyj.go.kr/DATA/cmmAtchmnfl/TN_RESRCE/20231231/09659754-2898-B551-1DE8-699A82078D9F4261BD69A8F009A0FE467C9B06A7318F_20231231070100099.jpg",
      "page": "https://www.nyj.go.kr/culture/viewTnResrceU.do?key=308&resrceNo=365",
      "title": "남양주시 물의 정원 공식 사진 3",
      "source": "남양주시 문화관광",
      "match": "source-page-associated"
    }
  ],
  "fa3-v1404-rpl-083": [
    {
      "url": "https://image.roovook.com/host/space_wide_cover/932_20210729_060853.jpg?w=800&fm=webp",
      "page": "https://www.roovook.com/ko/sales-engine/180/space/932",
      "title": "나인트리 바이 파르나스 서울 판교 미팅룸 I",
      "source": "호텔 공식 행사 공간 예약 페이지",
      "match": "source-page-associated"
    },
    {
      "url": "https://www.ninetreehotels.com/nth5/images/meetingroom/M1_2.PNG",
      "page": "https://www.ninetreehotels.com/en/hub/about-us",
      "title": "나인트리 바이 파르나스 서울 판교 미팅룸 1 공식 사진",
      "source": "나인트리 호텔 공식 사이트",
      "match": "source-page-associated"
    },
    {
      "url": "https://www.ninetreehotels.com/nth5/images/meetingroom/M45_3.PNG",
      "page": "https://www.ninetreehotels.com/en/hub/about-us",
      "title": "나인트리 서울 판교 미팅룸 4·5 공식 사진",
      "source": "나인트리 호텔 공식 사이트",
      "match": "source-page-associated"
    }
  ],
  "fa3-v1404-rpl-099": [
    {
      "url": "https://z.cdrst.com/foto/hotel-sf/11ff7cca/granderesp/foto-hotel-11ff7220.jpg",
      "page": "https://reserving.com/hotels/asia/south-korea/south-chungcheong/daejeon/lotte-city-hotel-daejeon",
      "title": "롯데시티호텔 대전 호텔 시설 사진 후보 · 회의실 여부 미확정",
      "source": "Reserving 호텔 사진 갤러리",
      "match": "candidate-source-page-associated; exact-vantage-unverified"
    },
    {
      "url": "https://cf.bstatic.com/xdata/images/hotel/max1024x768/176833311.jpg?k=842085d31014b9c8b80d28dd7bf8313cb524e29532b86a87dc90431131f63a2e&o=",
      "page": "https://www.booking.com/hotel/kr/lotte-city-daejeon.ko.html",
      "title": "롯데시티호텔 대전 미팅룸 참고 사진",
      "source": "Booking.com 호텔 사진 갤러리",
      "match": "candidate-source-page-associated; exact-vantage-unverified"
    }
  ]
};
 const summary=[];
 for(const [id,items] of Object.entries(repairs)){
  const p=places.find(x=>x&&x.id===id);if(!p)continue;
  if(!Array.isArray(p.imageCandidates))p.imageCandidates=[];
  const existingByUrl=new Map(p.imageCandidates.map(x=>[String(x.src||x.imageUrl||''),x]));
  let added=0,updated=0;
  // Preserve an existing selected cover and all unrelated candidates. Refresh only
  // the exact same URL record with better source metadata; never replace user choices.
  const ordered=[];
  for(const item of items){
   let record=existingByUrl.get(item.url);
   const wasSelected=record&&record.role==='selected_cover';
   if(record){
    Object.assign(record,{src:item.url,imageUrl:item.url,title:item.title,alt:item.title,caption:item.title,
      sourcePageUrl:item.page,sourceUrl:item.page,sourceName:item.source,placeMatch:item.match,
      rightsStatus:'미확인 · 원본 출처 링크 보존 · 재배포/상업적 이용 권리는 별도 확인',
      auditStatus:'candidate-added-2026-11-30'});
    if(!wasSelected){record.role='user_candidate';record.status='candidate';record.manualSelectionOnly=true;record.priority='place-specific-requested-repair';}
    updated++;
   }else{
    record={src:item.url,imageUrl:item.url,title:item.title,alt:item.title,caption:item.title,
      sourcePageUrl:item.page,sourceUrl:item.page,sourceName:item.source,placeMatch:item.match,
      role:'user_candidate',status:'candidate',manualSelectionOnly:true,priority:'place-specific-requested-repair',
      rightsStatus:'미확인 · 원본 출처 링크 보존 · 재배포/상업적 이용 권리는 별도 확인',auditStatus:'candidate-added-2026-11-30'};
    added++;
   }
   ordered.push(record);
  }
  const repairUrls=new Set(items.map(x=>x.url));
  const remainder=p.imageCandidates.filter(x=>!repairUrls.has(String(x.src||x.imageUrl||'')));
  p.imageCandidates=[...ordered,...remainder];
  summary.push({placeId:id,name:p.name,added,updated,images:ordered.length});
 }
 window.FRAME_ATLAS_R09147_PLACE_IMAGE_REPAIR={version:'R09.14.7b',places:summary.length,images:summary.reduce((n,x)=>n+x.images,0),newAssets:summary.reduce((n,x)=>n+x.added,0),metadataRefreshed:summary.reduce((n,x)=>n+x.updated,0),summary};
})();

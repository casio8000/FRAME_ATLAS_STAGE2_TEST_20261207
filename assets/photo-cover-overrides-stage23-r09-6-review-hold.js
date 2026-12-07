/* FRAME ATLAS 3.0 v14.20 Stage23 R09.6
 * Keep the 26 R08 place-matched records plus the one supplemental source-page match
 * as review candidates only. Exact place match does not imply user selection,
 * live Edge image load, or reuse/commercial rights clearance.
 * Existing userSelectedCover values are never removed or changed.
 */
(function(root){
  'use strict';
  if(!root)return;
  var ids=[
    'fa3-001','fa3-new-039','fa3-v1385-003','fa3-v1385-005','fa3-v1385-006',
    'fa3-v1385-008','fa3-v1385-009','fa3-v1385-011','fa3-v1385-012','fa3-v1385-013',
    'fa3-v1386-002','fa3-v1386-004','fa3-v1386-005','fa3-v1386-006','fa3-v1386-007',
    'fa3-v1401-001','fa3-v1401-002','fa3-v1401-003','fa3-v1401-004','fa3-v1401-005',
    'fa3-v1401-007','fa3-v1401-008','fa3-v1401-009','fa3-new-300','fa3-new-307','fa3-v1387-in-001',
    'fa3-v1363-in-003'
  ];
  var base=root.FRAME_ATLAS_PHOTO_COVER_OVERRIDES||{};
  var raw=root.FRAME_ATLAS_PHOTO_COVER_OVERRIDES_R08||{};
  var note='장소 일치 후보로 보관합니다. Edge 실제 이미지 표시·최신 사진 여부·사진 재사용 및 상업 이용 권리가 확인되기 전에는 대표사진으로 지정하지 않습니다.';
  ids.forEach(function(id){
    [raw[id],base[id]].forEach(function(record){
      if(!record)return;
      record.photoHold=true;
      record.photoHoldReason=note;
      record.photoMatchStatus='장소 일치 후보 · Edge 실제 로딩 및 사진 이용 권리 미확인 · 대표사진 지정 보류';
      record.photoAssignmentBasis='후보 이미지와 장소 일치 근거를 보존. 대표사진 확정은 실제 미리보기·사진 최신성·이용 권리 확인 후 사용자 또는 승인된 검증 절차로 수행.';
      if(record.imageCandidates)record.imageCandidates=record.imageCandidates.map(function(item){
        var next=Object.assign({},item);
        if(next.role==='representative_photo_candidate')next.role='review_candidate';
        next.status='candidate';
        return next;
      });
      ['coverImage','selectedCoverImage','selectedCoverTitle','selectedCoverSourceUrl'].forEach(function(key){delete record[key];});
      // Never erase a real manual user selection if one exists.
    });
  });
  root.FRAME_ATLAS_PHOTO_COVER_OVERRIDES=base;
  root.FRAME_ATLAS_R09_6_PHOTO_REVIEW_HOLD={
    ids:ids.slice(),
    candidateOnly:ids.length,
    automaticRepresentativeAssignments:0,
    userSelectionsPreserved:true,
    imageLoadVerified:false,
    rightsCleared:0,
    build:'v14.20-stage23-r09.6-reference-map-photo-queue-2026-11-25'
  };
})(typeof window!=='undefined'?window:typeof globalThis!=='undefined'?globalThis:null);

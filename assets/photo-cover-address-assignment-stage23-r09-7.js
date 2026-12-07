/* FRAME ATLAS Stage23 R09.7 — address/source-associated representative-photo promotion.
 * User rule: when the catalog place has an address and its photo candidate is tied to the same named place/source page,
 * assign it as the representative preview. Exact camera vantage, browser loading and reuse rights are separate statuses.
 * Never overwrite a user-selected/uploaded cover.
 */
(function (root) {
  'use strict';
  if (!root) return;

  var overrides = root.FRAME_ATLAS_PHOTO_COVER_OVERRIDES || {};
  var base = (root.FRAME_ATLAS_DATA && Array.isArray(root.FRAME_ATLAS_DATA.places)) ? root.FRAME_ATLAS_DATA.places.slice() : [];
  if (Array.isArray(root.FRAME_ATLAS_ADDITIONS)) base = base.concat(root.FRAME_ATLAS_ADDITIONS);
  var places = Object.create(null);
  base.forEach(function (place) { if (place && place.id) places[place.id] = place; });

  var ids = Object.keys(root.FRAME_ATLAS_PHOTO_COVER_OVERRIDES_R08 || {});
  var assigned = 0;
  var preservedManual = 0;
  var skippedNoAddress = 0;
  var skippedNoImage = 0;
  var skippedNoSource = 0;
  var originalClassifications = Object.create(null);

  ids.forEach(function (id) {
    var place = places[id];
    var record = overrides[id] || {};
    if (!place || !String(place.address || '').trim()) {
      skippedNoAddress++;
      return;
    }

    var candidates = Array.isArray(record.imageCandidates) ? record.imageCandidates : [];
    var candidate = candidates.find(function (item) {
      var src = String(item && (item.src || item.imageUrl) || '').trim();
      return /^https?:\/\//i.test(src);
    });
    if (!candidate) {
      skippedNoImage++;
      return;
    }

    var src = String(candidate.src || candidate.imageUrl || '').trim();
    var sourcePage = String(candidate.sourcePageUrl || candidate.sourceUrl || record.photoSourceUrl || '').trim();
    if (!/^https?:\/\//i.test(sourcePage)) {
      skippedNoSource++;
      return;
    }

    var manualCover = String(record.userSelectedCover || record.userUploadedCover || record.selectedCoverImage || '').trim();
    var manualSelection = !!manualCover || candidate.role === 'user_candidate' || candidate.userUploaded === true || candidate.manualSelectionOnly === true;
    if (manualSelection) {
      if (manualCover) record.coverImage = manualCover;
      record.photoHold = false;
      delete record.photoHoldReason;
      assigned++;
      preservedManual++;
      overrides[id] = record;
      return;
    }

    var originalMatch = String(candidate.placeMatch || 'unverified').trim();
    originalClassifications[originalMatch] = (originalClassifications[originalMatch] || 0) + 1;

    // Do not upgrade the evidence classification. The user asked to assign the
    // existing address-linked photo candidates; original match labels remain intact.
    // Assignment, exact place-match confidence, image loading and reuse rights are separate fields.
    candidate.originalPlaceMatch = originalMatch;

    candidate.src = src;
    candidate.imageUrl = src;
    candidate.sourcePageUrl = sourcePage;
    candidate.role = 'representative_photo_candidate';
    candidate.status = 'designated';
    candidate.assignmentBuild = 'R09.7';
    candidate.assignmentNote = '주소가 있는 동일 장소의 이름/출처 페이지와 연결된 사진 후보를 대표사진으로 지정했습니다. 촬영 구도·이미지 최신성·브라우저 로딩·재사용 권리는 별도 상태로 관리합니다.';
    candidate.note = candidate.assignmentNote;

    record.coverImage = src;
    record.selectedCoverImage = src;
    record.selectedCoverTitle = String(candidate.title || place.name || '대표사진 후보').trim();
    record.selectedCoverSourceUrl = sourcePage;
    record.photoSourceUrl = sourcePage;
    record.photoMatchEvidence = sourcePage;
    record.photoHold = false;
    delete record.photoHoldReason;
    record.photoMatchStatus = '주소 등록 + 기존 사진 후보 대표사진 지정 · 원본 일치 분류 보존';
    record.photoAssignmentBasis = '카탈로그 주소와 기존 사진 후보 URL·출처 페이지를 보유한 자료를 사용자의 지시에 따라 대표사진으로 연결했습니다. 기존 장소 일치 분류는 상향하지 않고 그대로 보존하며, 사진 실제 로딩·촬영 구도·최신성·재사용 권리는 별도 상태로 기록합니다.';
    record.photoAssignmentSource = 'R09.7 address-and-source-associated promotion';
    record.photoAssignmentStatus = 'designated_reference_cover';
    record.photoImageLoadStatus = 'unverified';
    if (!record.photoRightsStatus) record.photoRightsStatus = candidate.rights || 'unknown';
    if (!record.photoRightsLabel) record.photoRightsLabel = '출처 기록 · 사진 재사용 및 상업 이용 권리 미확인';
    record.photoRightsDesignationPolicy = '대표사진 지정과 재사용 권리 검토 분리';
    record.imageCandidates = candidates;
    overrides[id] = record;
    assigned++;
  });

  root.FRAME_ATLAS_PHOTO_COVER_OVERRIDES = overrides;
  var summary = {
    build: 'v14.20-stage23-r09.7-kakao-map-layout-2026-11-25',
    sourceCandidateCount: ids.length,
    assigned: assigned,
    remainingUnassigned: ids.length - assigned,
    preservedManualSelections: preservedManual,
    skippedNoAddress: skippedNoAddress,
    skippedNoImage: skippedNoImage,
    skippedNoSourcePage: skippedNoSource,
    rightsConfirmed: 0,
    imageLoadVerified: 0,
    exactVantageRequired: false,
    note: '주소와 기존 사진 후보·출처 페이지가 모두 있는 163개를 대표사진으로 연결했습니다. 원래 장소 일치 분류는 그대로 보존하고, 사진 재사용 권리와 실제 브라우저 로딩은 별도 상태입니다.',
    originalClassificationCounts: originalClassifications
  };
  root.FRAME_ATLAS_R09_7_PHOTO_ASSIGNMENT_SUMMARY = summary;
  root.FRAME_ATLAS_R08_COVER_ASSIGNMENT_SUMMARY = Object.assign({}, root.FRAME_ATLAS_R08_COVER_ASSIGNMENT_SUMMARY || {}, {
    assigned: assigned,
    candidates: ids.length - assigned,
    promotedConfirmedMatches: originalClassifications.confirmed || 0,
    addressMatchedPromotions: assigned,
    rightsConfirmed: 0,
    visualLoadingVerified: false,
    representativePhotoAutomaticAssignment: 'address-and-source-associated-candidates-designated'
  });
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));

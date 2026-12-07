/* FRAME ATLAS 3.0 v14.20 — user-requested 15 item fixes.
 * This module is an additive overlay on the preserved v14.18 candidate.
 * It never rewrites catalog masters or silently approves uncertain photos/coordinates.
 */
(function (root) {
  'use strict';
  if (!root || root.__FA_V1419_FIXES_LOADED__) return;
  root.__FA_V1419_FIXES_LOADED__ = true;

  var RELEASE = 'v14.20';
  var DISMISSED_RECENTS_KEY = 'fa3-v14.20-dismissed-recent-ids';
  var CURATION_KEY = 'fa3PhotoCurationReviews_v1';
  var DIAGNOSTIC_KEY = 'fa3-v14.20-last-diagnostic';
  var AXES = [
    { id: 'structure', label: '공간 구조·형태', help: '선·반복·규모·기하학적 구조' },
    { id: 'light', label: '빛의 질·방향', help: '자연광·확산광·역광·명암 가능성' },
    { id: 'texture', label: '재료·질감', help: '콘크리트·유리·금속·식생 등 표면성' },
    { id: 'color', label: '색채·톤', help: '색 대비·색 조화·계절 변화' },
    { id: 'perspective', label: '원근·공간감', help: '깊이·레이어·원근·시점 선택' },
    { id: 'framing', label: '프레이밍 다양성', help: '와이드·인물·디테일·대체 구도' }
  ];

  function el(id) { return document.getElementById(id); }
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function all() { try { return typeof allPlaces === 'function' ? allPlaces() : []; } catch (_) { return []; } }
  function getDismissed() {
    try { var x = JSON.parse(localStorage.getItem(DISMISSED_RECENTS_KEY) || '[]'); return Array.isArray(x) ? x.filter(function (v) { return typeof v === 'string'; }) : []; }
    catch (_) { return []; }
  }
  function setDismissed(ids) { try { localStorage.setItem(DISMISSED_RECENTS_KEY, JSON.stringify(Array.from(new Set(ids)))); return true; } catch (_) { return false; } }
  function curationRecords() {
    try { var v = JSON.parse(localStorage.getItem(CURATION_KEY) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
    catch (_) { return {}; }
  }
  function notify(message) { try { if (typeof root.toast === 'function') root.toast(message); else alert(message); } catch (_) { alert(message); } }
  function isReleaseNew(p) {
    if (!p) return false;
    var vals = [p.introducedInVersion, p.addedInVersion, p.catalogVersion, p.firstIncludedVersion];
    return vals.some(function (v) { return String(v || '').replace(/^v/, '') === '14.20'; });
  }
  function exactCoverCandidateEligible(item, place) {
    if (!item || !place || item.userUploaded || item.manualSelectionOnly || item.role === 'selected_cover') return false;
    var match = String(item.placeMatch || '').toLowerCase();
    var exactId = String(item.verifiedPlaceId || item.placeId || '') === String(place.id);
    var explicitExact = exactId && (match === 'exact' || match === 'exact-place-id' || item.exactPlaceMatch === true);
    var reviewed = match === 'confirmed' && exactId && !!item.matchReviewedAt && !!(item.placeMatchEvidence || item.sourcePageUrl || item.sourceUrl);
    var source = String(item.sourcePageUrl || item.sourceUrl || '').trim();
    return (explicitExact || reviewed) && !!source;
  }
  function runSafeAutoCoverSelection() {
    if (root.__faV1419AutoCoverPass) return { inspected: 0, assigned: 0, held: 0 };
    root.__faV1419AutoCoverPass = true;
    var result = { inspected: 0, assigned: 0, held: 0 };
    if (typeof candidateImages !== 'function' || typeof hasDesignatedCover !== 'function' || typeof persistPhotoEdit !== 'function') return result;
    all().forEach(function (place) {
      result.inspected++;
      if (!place || hasDesignatedCover(place)) return;
      var candidates = candidateImages(place).filter(function (item) {
        return exactCoverCandidateEligible(item, place);
      });
      if (candidates.length !== 1) { if (candidates.length > 1) result.held++; return; }
      if (place.photoHold) { result.held++; return; }
      var candidate = candidates[0], url = String(candidate.src || candidate.imageUrl || '').trim();
      if (!url || (typeof isLikelyImagePage === 'function' && isLikelyImagePage(url) && !candidate.allowImageEndpoint)) { result.held++; return; }
      var next = Object.assign({}, place, {
        coverImage: url,
        selectedCoverImage: url,
        userSelectedCover: url,
        selectedCoverTitle: candidate.title || (place.name + ' · 정확 일치 확인 사진'),
        selectedCoverSourceUrl: candidate.sourcePageUrl || candidate.sourceUrl || '',
        photoSourceUrl: candidate.sourcePageUrl || candidate.sourceUrl || '',
        photoMatchStatus: '정확 일치 메타데이터 확인 · v14.20 자동 지정',
        photoMatchVerifiedAt: new Date().toISOString(),
        imageCandidates: (Array.isArray(place.imageCandidates) ? place.imageCandidates : []).filter(function (x) {
          return String(x && (x.src || x.imageUrl) || '') !== url;
        }).slice(0, 40)
      });
      if (persistPhotoEdit(place.id, next, state.photoUploads)) result.assigned++;
      else result.held++;
    });
    root.FRAME_ATLAS_V1419_AUTO_COVER_RESULT = result;
    return result;
  }

  // 1. Only an explicit exact-place match with one eligible candidate can be promoted automatically.
  // This function is an explicit opt-in API only; it is not called automatically during startup. Uncertain or ambiguous candidates stay held.

  // 2. Candidate confirmation is an explicit human decision; rejection retains a record but hides the item.
  function addCandidateReviewControls() {
    if (typeof root.photoCandidateCardMarkup !== 'function' || root.__faV1419CandidateMarkupWrapped) return;
    root.__faV1419CandidateMarkupWrapped = true;
    var originalMarkup = root.photoCandidateCardMarkup;
    root.photoCandidateCardMarkup = function (place, item, index) {
      var html = originalMarkup.apply(this, arguments);
      if (!place || !item || item.placeholder || item.role === 'selected_cover') return html;
      var ref = String(item.src || item.imageUrl || '').trim();
      if (!ref || html.indexOf('data-fa-v1420-candidate-review') >= 0) return html;
      var controls = '<div class="fa-v1420-candidate-review" data-fa-v1420-candidate-review>' +
        '<button type="button" class="btn btn-primary btn-sm" data-fa-v1420-match="' + esc(ref) + '">장소 일치 확인 후 대표사진 지정</button>' +
        '<button type="button" class="btn btn-outline btn-sm" data-fa-v1420-mismatch="' + esc(ref) + '">장소 불일치 · 후보 제외</button>' +
        '</div>';
      return html.replace(/<\/div><\/article>$/, controls + '</div></article>');
    };
    root.photoCandidateCardMarkup = root.photoCandidateCardMarkup;
  }
  function handlePhotoCandidateReview(event) {
    var matchButton = event.target && event.target.closest && event.target.closest('[data-fa-v1420-match]');
    var mismatchButton = event.target && event.target.closest && event.target.closest('[data-fa-v1420-mismatch]');
    if (!matchButton && !mismatchButton) return;
    event.preventDefault(); event.stopPropagation();
    if (event.stopImmediatePropagation) event.stopImmediatePropagation();
    var grid = (matchButton || mismatchButton).closest('#photoCandidateGrid');
    var placeId = (typeof currentId !== 'undefined' && currentId) || root.currentId || (grid && grid.dataset.placeId) || '';
    var place = typeof placeById === 'function' ? placeById(placeId) : null;
    var url = (matchButton || mismatchButton).dataset.faV1420Match || (matchButton || mismatchButton).dataset.faV1420Mismatch;
    if (!place || !url) { notify('장소 또는 사진 후보를 찾지 못했습니다. 상세 화면을 다시 열어 주세요.'); return; }
    var edits = state.edits && state.edits[place.id] || place;
    var candidates = Array.isArray(edits.imageCandidates) ? edits.imageCandidates.slice() : [];
    var index = candidates.findIndex(function (x) { return String(x && (x.src || x.imageUrl) || '') === url; });
    var item = index >= 0 ? candidates[index] : (typeof candidateImages === 'function' ? candidateImages(place).find(function (x) { return String(x.src || x.imageUrl || '') === url; }) : null);
    if (!item) { notify('사진 후보 원본을 찾지 못했습니다. 후보 목록을 새로 고쳐 주세요.'); return; }
    if (matchButton) {
      if (!confirm('사진 속 장소 또는 원문 출처가 실제 장소 「' + place.name + '」와 정확히 일치하는 것을 확인했습니까? 확인한 사진만 대표사진으로 지정합니다.')) return;
      var source = String(item.sourcePageUrl || item.sourceUrl || '').trim();
      if (!source) { notify('출처 페이지가 없는 사진입니다. 출처를 먼저 확인하고 후보를 등록해 주세요.'); return; }
      var reviewedAt = new Date().toISOString();
      var marked = Object.assign({}, item, { placeMatch: 'confirmed', matchReviewedBy: 'user', matchReviewedAt: reviewedAt, verifiedPlaceId: place.id, placeMatchEvidence: source });
      if (index >= 0) candidates[index] = marked; else candidates.push(marked);
      var update = Object.assign({}, edits, {
        imageCandidates: candidates,
        photoMatchReview: { placeId: place.id, imageUrl: url, status: 'confirmed', reviewedBy: 'user', reviewedAt: reviewedAt, evidenceUrl: source }
      });
      if (!persistPhotoEdit(place.id, update, state.photoUploads)) { notify('확인 기록 저장에 실패했습니다. 기존 데이터를 유지했습니다.'); return; }
      if (typeof selectRepresentativePhoto === 'function') selectRepresentativePhoto(place.id, url, item.title || (place.name + ' 확인 사진'), source, { allowImageEndpoint: true });
      return;
    }
    if (!confirm('「' + place.name + '」의 사진이 아닌 것으로 확인했습니까? 이 후보를 숨김 처리하고 대표사진 선택 대상에서 제외합니다.')) return;
    var rejected = Object.assign({}, item, { placeMatch: 'mismatch', status: 'rejected', rejectedAt: new Date().toISOString(), rejectionReason: '사용자가 실제 장소와 불일치 확인' });
    if (index >= 0) candidates[index] = rejected;
    else candidates.push(rejected);
    var hidden = Array.from(new Set((Array.isArray(edits.hiddenImages) ? edits.hiddenImages : []).concat([url])));
    var next = Object.assign({}, edits, { imageCandidates: candidates, hiddenImages: hidden });
    if (!persistPhotoEdit(place.id, next, state.photoUploads)) { notify('제외 기록 저장에 실패했습니다. 기존 데이터를 유지했습니다.'); return; }
    if (typeof renderDetail === 'function') renderDetail(placeById(place.id));
    notify('장소 불일치 후보를 보존 기록에 남기고 선택 목록에서 제외했습니다.');
  }

  // 3. Search help: give operational examples, not only taxonomy terms.
  function improveSearchHelp() {
    var input = el('placeSearch');
    if (input) {
      input.placeholder = '예: 서울 성수동 공장 / 자연광 스튜디오 / 콘크리트 미술관';
      input.setAttribute('aria-label', '장소명, 지역, 공간 특징 또는 촬영 조건 검색');
    }
    var hint = document.querySelector('.search-taxonomy-hint');
    var hintText = '장소명·지역·공간 유형·재료·빛·분위기를 함께 입력할 수 있습니다. 예: “서울 성수동 공장”, “콘크리트 자연광”, “제주 바다 야외 촬영”.';
    // Avoid replacing the text node when the content is already correct.
    // Reassigning textContent creates a childList mutation even for identical text.
    if (hint && hint.textContent !== hintText) hint.textContent = hintText;
    var examples = document.querySelector('.search-example-row');
    if (examples) examples.setAttribute('aria-label', '검색어를 눌러 사용법을 확인하고 바로 검색');
  }

  // 4/5. The current release list is separate from the cumulative import history; show no more than 10.
  function allVersionNewPlaces(items, includeDismissed) {
    var dismissed = includeDismissed ? new Set() : new Set(getDismissed());
    return (items || []).filter(function (p) { return isReleaseNew(p) && !dismissed.has(String(p.id)); }).slice().sort(function (a, b) {
      var av = Date.parse(a.createdAt || a.addedAt || '') || Number(a.catalogNumber) || Number((String(a.id || '').match(/(\d+)$/) || [])[1]) || 0;
      var bv = Date.parse(b.createdAt || b.addedAt || '') || Number(b.catalogNumber) || Number((String(b.id || '').match(/(\d+)$/) || [])[1]) || 0;
      return bv - av || String(b.id).localeCompare(String(a.id));
    });
  }
  function versionNewPlaces(items) { return allVersionNewPlaces(items).slice(0, 10); }
  if (typeof root.recentSectionMarkup === 'function' && !root.__faV1419RecentMarkupWrapped) {
    root.__faV1419RecentMarkupWrapped = true;
    var originalRecentMarkup = root.recentSectionMarkup;
    root.recentSectionMarkup = function (recent) {
      var newlyAdded = versionNewPlaces(all());
      var visible = newlyAdded;
      var currentFilter = (recent || []).map(function (p) { return p.id; });
      if (currentFilter.length && currentFilter.length < all().length) visible = visible.filter(function (p) { return currentFilter.indexOf(p.id) >= 0; });
      var cards = visible.map(function (p, i) {
        return '<div class="fa-v1420-recent-card-wrap">' + recentItem(p, i) +
          '<button type="button" class="fa-v1420-dismiss-recent" data-fa-v1420-dismiss-recent="' + esc(p.id) + '" aria-label="' + esc(p.name) + ' 최근 추가 목록에서 해제" title="최근 추가 목록에서 해제">×</button></div>';
      }).join('');
      var allNewCount = allVersionNewPlaces(all(), true).length;
      return '<section class="section" id="recentLocationsSection"><div class="section-head"><div><div class="eyebrow">NEW IN THIS RELEASE</div><h2>이번 버전 신규 장소</h2><p>이번 v14.20에 신규 반영으로 명시된 장소만 표시합니다. 누적 추가·가져오기 이력과 구분하며 최근 최대 10곳까지만 표시합니다. 전체 신규 ' + allNewCount + '곳.</p></div><div class="recent-section-actions"><span class="recent-count-pill">최근 ' + newlyAdded.length + '곳</span><button type="button" class="btn btn-outline btn-sm" data-fa-v1420-show-all-release="1">신규 장소 전체 보기</button><button type="button" class="btn btn-outline btn-sm" data-fa-v1420-show-history="1">누적 전체 이력 보기</button></div></div>' +
        (cards ? '<div class="recent-grid fa-v1420-release-grid" aria-label="v14.20 신규 장소 최대 10곳">' + cards + '</div>' : '<div class="empty-state fa-v1420-no-new"><h3>이번 버전에 신규 장소 데이터가 없습니다.</h3><p>기존 누적 장소를 신규 등록으로 잘못 표시하지 않았습니다. 누적 이력은 전체 이력 보기에서 확인할 수 있습니다.</p></div>') + '</section>';
    };
  }
  function renderAllReleasePlaces() {
    var host = el('recentSectionHost'); if (!host) return;
    var items = allVersionNewPlaces(all(), true);
    var cards = items.map(function (p, i) {
      return '<div class="fa-v1420-recent-card-wrap">' + recentItem(p, i) + '<button type="button" class="fa-v1420-dismiss-recent" data-fa-v1420-dismiss-recent="' + esc(p.id) + '" aria-label="' + esc(p.name) + ' 최근 추가 목록에서 해제" title="최근 추가 목록에서 해제">×</button></div>';
    }).join('');
    host.innerHTML = '<section class="section fa-v1420-history" id="faV1419AllReleasePlaces"><div class="section-head"><div><div class="eyebrow">ALL NEW PLACES / V14.20</div><h2>이번 버전 신규 장소 전체</h2><p>버전 14.20 신규 등록으로 명시된 장소만 표시합니다. 누적 이력은 별도 화면에서 확인합니다.</p></div><div class="recent-section-actions"><span class="recent-count-pill">' + items.length + '곳</span><button type="button" class="btn btn-outline btn-sm" data-fa-v1420-show-release="1">최근 신규 10곳으로 돌아가기</button><button type="button" class="btn btn-outline btn-sm" data-fa-v1420-show-history="1">누적 전체 이력</button></div></div>' +
      (cards ? '<div class="recent-grid fa-v1420-history-grid">' + cards + '</div>' : '<div class="empty-state"><h3>이번 버전에 신규 추가된 장소가 없습니다.</h3><p>신규 장소를 실제로 추가하면 이 목록에 전체가 나타납니다. 기존 누적 자료를 신규분으로 잘못 계산하지 않습니다.</p></div>') + '</section>';
  }
  function renderCumulativeHistory() {
    var host = el('recentSectionHost'); if (!host) return;
    var items = typeof originalRecentPlaces === 'function' ? originalRecentPlaces(all()) : (typeof recentPlaces === 'function' ? recentPlaces(all()) : []);
    var cards = items.map(function (p, i) { return recentItem(p, i); }).join('');
    host.innerHTML = '<section class="section fa-v1420-history" id="faV1419CumulativeHistory"><div class="section-head"><div><div class="eyebrow">CUMULATIVE PLACE HISTORY</div><h2>누적 장소 추가·유입 이력 전체</h2><p>이번 버전 신규분과 구분되는 전체 누적 기록입니다. 기존 장소와 원본 이력은 변경하지 않습니다.</p></div><div class="recent-section-actions"><span class="recent-count-pill">' + items.length + '곳</span><button type="button" class="btn btn-outline btn-sm" data-fa-v1420-show-release="1">이번 버전 신규분</button></div></div>' +
      (cards ? '<div class="recent-grid fa-v1420-history-grid">' + cards + '</div>' : '<div class="empty-state">누적 추가·유입 이력이 없습니다.</div>') + '</section>';
  }
  function dismissRecent(id) {
    var dismissed = getDismissed(); dismissed.push(String(id));
    if (!setDismissed(dismissed)) { notify('해제 표시를 저장하지 못했습니다. 브라우저 저장소를 확인해 주세요.'); return; }
    if (typeof renderHome === 'function') renderHome();
    notify('최근 추가 목록에서 숨겼습니다. 장소 원본과 개인 기록은 삭제하지 않았습니다.');
  }
  if (typeof root.recentPlaces === 'function' && !root.__faV1419RecentPlacesWrapped) {
    root.__faV1419RecentPlacesWrapped = true;
    var originalRecentPlaces = root.recentPlaces;
    root.recentPlaces = function (total) {
      var dismissed = new Set(getDismissed());
      return originalRecentPlaces.apply(this, arguments).filter(function (p) { return p && !dismissed.has(String(p.id)); });
    };
  }

  // 6. Removable recent-save and recent-import chips.
  function addRecentFavoriteRemoveButtons() {
    var host = el('recentFavoritesSection');
    if (!host) return;
    host.querySelectorAll('.fa-home-recent-favorite').forEach(function (card) {
      var wrap = card.parentElement;
      if (!wrap || !wrap.classList.contains('fa-home-recent-favorite-wrap') || wrap.querySelector('[data-fa-v1420-remove-favorite]')) return;
      var id = card.dataset.open;
      var button = document.createElement('button');
      button.type = 'button'; button.className = 'fa-v1420-remove-favorite'; button.dataset.faV1420RemoveFavorite = id;
      button.setAttribute('aria-label', (card.querySelector('strong') && card.querySelector('strong').textContent || '장소') + ' 최근 저장 목록에서 해제');
      button.title = '최근 저장 목록에서 해제'; button.textContent = '×'; wrap.appendChild(button);
    });
  }

  // 7. Saved list: explain the heart's reversible behavior.
  if (typeof root.renderFavorites === 'function' && !root.__faV1419FavoritesWrapped) {
    root.__faV1419FavoritesWrapped = true;
    var originalRenderFavorites = root.renderFavorites;
    root.renderFavorites = function () {
      var result = originalRenderFavorites.apply(this, arguments);
      var head = document.querySelector('#appContent .section-head');
      if (head && !head.querySelector('.fa-v1420-favorite-help')) {
        var p = document.createElement('p'); p.className = 'fa-v1420-favorite-help';
        p.textContent = '장소 카드의 하트(♥)를 다시 누르면 저장이 해제됩니다. 저장 해제는 이 목록에서만 제거하며 장소 데이터·메모·프로젝트는 삭제하지 않습니다.';
        head.appendChild(p);
      }
      return result;
    };
  }

  // 8. Initial archive order is random. A user may still choose another sort order.
  // The source default is set to random in v14.20 build preparation.

  // 9. Default only for a fresh profile; saved user theme setting is preserved.
  // The fresh-state default is set to dark in v14.20 build preparation.

  // 10/13. Missing-image and root-cause diagnostic: read-only, actionable, exportable.
  function missingImagePlaces() {
    return all().filter(function (p) {
      try { return !(typeof hasDesignatedCover === 'function' && hasDesignatedCover(p)) && !(typeof candidateImages === 'function' && candidateImages(p).some(function (x) { return x && x.placeMatch !== 'mismatch' && x.status !== 'rejected'; })); }
      catch (_) { return true; }
    });
  }
  function diagnosticSnapshot() {
    var places = all(), ids = places.map(function (p) { return String(p && p.id || ''); });
    var duplicateIds = ids.filter(function (id, i) { return id && ids.indexOf(id) !== i; });
    var missingImages = missingImagePlaces();
    var heldPhotos = places.filter(function (p) { return !!(p && p.photoHold); });
    var missingAddresses = places.filter(function (p) { return !(String(p && (p.address || p.regionDetail || p.mapSearchQuery || p.mapQuery) || '').trim()); });
    var coordinatePending = places.filter(function (p) { try { return typeof mapCoordinateInfo !== 'function' || !mapCoordinateInfo(p); } catch (_) { return true; } });
    var invalidFavoriteIds = (state && Array.isArray(state.favorites) ? state.favorites : []).filter(function (id) { return !places.some(function (p) { return p.id === id; }); });
    var invalidRecentIds = (state && Array.isArray(state.recentPlaceIds) ? state.recentPlaceIds : []).filter(function (id) { return !places.some(function (p) { return p.id === id; }); });
    return {
      version: RELEASE, createdAt: new Date().toISOString(), scope: 'catalog-and-device-reference-integrity; no-private-note-content',
      summary: { places: places.length, duplicateIds: new Set(duplicateIds).size, noRepresentativeOrCandidate: missingImages.length, photoHold: heldPhotos.length, addressMissing: missingAddresses.length, exactAddressPinMissingOrUnverified: coordinatePending.length, orphanFavorites: invalidFavoriteIds.length, orphanRecentIds: invalidRecentIds.length },
      records: { missingImages: missingImages.map(function (p) { return { id: p.id, name: p.name, region: p.region, address: p.address || p.regionDetail || '', reason: '대표사진과 활성 후보사진이 모두 없음' }; }), heldPhotos: heldPhotos.map(function (p) { return { id: p.id, name: p.name, region: p.region, reason: 'photoHold 상태 · 일치 검증 또는 해제 근거 필요' }; }), missingAddresses: missingAddresses.map(function (p) { return { id: p.id, name: p.name, region: p.region, reason: '주소 원문 누락 · 위치 추정 금지' }; }) }
    };
  }
  function csvDownload(filename, rows) {
    var csv = '\ufeff' + rows.map(function (row) { return row.map(function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' }), url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = filename; a.click(); setTimeout(function () { URL.revokeObjectURL(url); }, 1200);
  }
  function renderDiagnosticPanel() {
    var host = el('appContent'); if (!host || host.querySelector('#faV1419RootCauseDiagnostic')) return;
    var snap = diagnosticSnapshot(), s = snap.summary, miss = snap.records.missingImages;
    var rows = miss.slice(0, 30).map(function (p) { return '<tr><td>' + esc(p.id) + '</td><td>' + esc(p.name) + '</td><td>' + esc(p.region) + '</td><td>' + esc(p.reason) + '</td><td><button class="btn btn-outline btn-sm" type="button" data-fa-v1420-open-place="' + esc(p.id) + '">상세에서 사진 확인</button></td></tr>'; }).join('');
    var section = document.createElement('section'); section.id = 'faV1419RootCauseDiagnostic'; section.className = 'more-card fa-v1420-diagnostic';
    section.innerHTML = '<div class="panel-kicker">V14.20 / FULL ROOT-CAUSE DIAGNOSTIC</div><h3>전체 품질 진단 · 실제 누락 원인</h3><p>현재 로드된 카탈로그와 기기 설정만 읽습니다. 개인 메모·프로젝트 본문은 진단 보고서에 포함하지 않습니다. 주소가 없거나 모호한 장소의 위치·사진을 임의로 추정하지 않습니다.</p>' +
      '<div class="fa-v1420-diagnostic-stats">' +
      [['전체 장소', s.places], ['중복 ID', s.duplicateIds], ['대표사진·후보 모두 없음', s.noRepresentativeOrCandidate], ['사진 검증 보류', s.photoHold], ['주소 누락', s.addressMissing], ['정확 주소 핀 미확인', s.exactAddressPinMissingOrUnverified], ['고아 즐겨찾기 ID', s.orphanFavorites], ['고아 최근 ID', s.orphanRecentIds]].map(function (x) { return '<div><strong>' + esc(x[1]) + '</strong><span>' + esc(x[0]) + '</span></div>'; }).join('') + '</div>' +
      '<div class="fa-v1420-diagnostic-actions"><button class="btn btn-primary" type="button" data-fa-v1420-rediagnose>전체 재진단</button><button class="btn btn-outline" type="button" data-fa-v1420-run-image-audit>브라우저 실제 이미지 검사</button><button class="btn btn-outline" type="button" data-fa-v1420-export-missing>이미지 누락 목록 CSV</button><button class="btn btn-outline" type="button" data-fa-v1420-export-diagnostic>전체 진단 JSON</button></div>' +
      '<h4>대표사진·후보사진이 모두 없는 장소 ' + miss.length + '곳</h4>' +
      (rows ? '<div class="fa-v1420-table-wrap"><table class="fa-v1420-table"><thead><tr><th>Place ID</th><th>장소</th><th>지역</th><th>진단 원인</th><th>작업</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<p class="fa-v1420-good">대표사진 또는 활성 후보사진이 없는 장소가 없습니다.</p>') +
      '<p class="fa-v1420-diagnostic-note">해결 원칙: 사진 누락은 장소 상세에서 원문 출처와 사진 속 장소를 직접 대조해 등록합니다. 주소 누락은 공식 주소 근거가 확보된 뒤 개별 확인합니다. 좌표 미확인은 오류 확정이 아니라 지도 표시 보류 상태입니다.</p>';
    var imageAudit = host.querySelector('#imageAuditPanel, .image-audit-panel, #unifiedQualityDashboard');
    if (imageAudit && imageAudit.parentNode) imageAudit.parentNode.insertBefore(section, imageAudit.nextSibling); else host.appendChild(section);
    try { localStorage.setItem(DIAGNOSTIC_KEY, JSON.stringify(snap)); } catch (_) {}
    root.FRAME_ATLAS_V1419_DIAGNOSTIC = snap;
  }
  function downloadFullDiagnostic() {
    var snap = diagnosticSnapshot(); var blob = new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = 'FRAME_ATLAS_v14.20_FULL_DIAGNOSTIC.json'; a.click(); setTimeout(function () { URL.revokeObjectURL(url); }, 1200);
  }
  if (typeof root.renderQualityAudit === 'function' && !root.__faV1419QualityWrapped) {
    root.__faV1419QualityWrapped = true;
    var originalQuality = root.renderQualityAudit;
    root.renderQualityAudit = function () { var out = originalQuality.apply(this, arguments); try { renderDiagnosticPanel(); } catch (err) { console.error('[v14.20 diagnostic]', err); } return out; };
  }

  // 11. Nationwide distribution from actual exact-address geocoded points; preserve route planner.
  function buildNationwideRegionDistribution() {
    var places = all(), by = new Map();
    places.forEach(function (p) {
      var region = String(p.region || '지역 미기재').trim() || '지역 미기재';
      if (!by.has(region)) by.set(region, { region: region, total: 0, mapped: 0, addressEligible: 0, items: [] });
      var row = by.get(region); row.total++;
      try { if (typeof mapAddressState === 'function' && mapAddressState(p).eligible) row.addressEligible++; } catch (_) {}
      try { if (typeof mapCoordinateInfo === 'function' && mapCoordinateInfo(p)) { row.mapped++; row.items.push(p); } } catch (_) {}
    });
    return Array.from(by.values()).sort(function (a, b) { return String(a.region).localeCompare(String(b.region), 'ko'); });
  }
  function renderNationwidePanel() {
    var app = el('appContent'), mapShell = app && app.querySelector('.coordinate-map-shell');
    if (!app || !mapShell || app.querySelector('#faV1419Nationwide')) return;
    var rows = buildNationwideRegionDistribution();
    var mappedTotal = rows.reduce(function (n, x) { return n + x.mapped; }, 0);
    var addressEligibleTotal = rows.reduce(function (n, x) { return n + x.addressEligible; }, 0);
    var total = rows.reduce(function (n, x) { return n + x.total; }, 0);
    var max = Math.max(1, ...rows.map(function (x) { return x.total; }));
    var html = '<section class="more-card fa-v1420-national" id="faV1419Nationwide"><div class="panel-kicker">NATIONWIDE / REGION DISTRIBUTION</div><h3>전국 지역별 장소 분포</h3><p>카탈로그에 등록된 지역별 장소 수와 정확 주소 일치 좌표 수를 분리해 표시합니다. 지도 핀은 실제 주소 검색 결과와 일치한 시설 주소만 사용하며 촬영 입구·주차장 위치를 뜻하지 않습니다.</p><div class="fa-v1420-national-summary"><strong>' + total + '</strong><span>카탈로그 전체</span><strong>' + addressEligibleTotal + '</strong><span>주소 조회 대상</span><strong>' + mappedTotal + '</strong><span>정확 주소 일치 핀</span><strong>' + rows.length + '</strong><span>등록 지역 구분</span></div><div class="fa-v1420-region-list">' + rows.map(function (r) {
      return '<button type="button" class="fa-v1420-region-row" data-fa-v1420-region="' + esc(r.region) + '"><span class="fa-v1420-region-name">' + esc(r.region) + '</span><span class="fa-v1420-region-bar"><i style="width:' + (r.total / max * 100).toFixed(1) + '%"></i></span><span class="fa-v1420-region-count">' + r.total + '곳</span><small>주소 대상 ' + r.addressEligible + ' · 핀 ' + r.mapped + '</small></button>';
    }).join('') + '</div><p class="fa-v1420-diagnostic-note">주소 조회 대상은 실제 등록 주소가 판독되는 장소 수이며, 정확 주소 일치 결과가 저장된 경우에만 지도 핀으로 표시합니다. 전국 일괄 좌표 변환은 카카오 주소검색 프록시 Worker 설정 후 사용할 수 있습니다. 개별 주소 확인 전에는 핀을 임의 생성하지 않습니다. 지역을 누르면 해당 지역 목록으로 이동하며 네이버 지도·티맵 길찾기와 선택 동선 기능은 유지합니다.</p></section>';
    mapShell.insertAdjacentHTML('afterend', html);
  }
  if (typeof root.drawCoordinateMap === 'function' && !root.__faV1419DrawAllCoordinatesWrapped) {
    root.__faV1419DrawAllCoordinatesWrapped = true;
    var originalDrawMap = root.drawCoordinateMap;
    root.drawCoordinateMap = function () {
      var mapped = all().filter(function (p) { try { return typeof mapCoordinateInfo === 'function' && !!mapCoordinateInfo(p); } catch (_) { return false; } });
      return originalDrawMap.call(this, mapped);
    };
  }
  if (typeof root.renderMap === 'function' && !root.__faV1419MapWrapped) {
    root.__faV1419MapWrapped = true;
    var originalRenderMap = root.renderMap;
    root.renderMap = function () { var out = originalRenderMap.apply(this, arguments); try { renderNationwidePanel(); } catch (err) { console.error('[v14.20 nationwide map]', err); } return out; };
  }

  // 12. More menu role descriptions: user work and restricted operations are explicitly separated.
  function improveMoreRoleDescriptions() {
    var area = document.querySelector('.more-area'); if (!area || area.querySelector('#faV1419MoreRoleGuide')) return;
    var grid = area.querySelector('.more-grid'); if (!grid) return;
    var guide = document.createElement('section'); guide.id = 'faV1419MoreRoleGuide'; guide.className = 'fa-v1420-more-role-guide';
    guide.innerHTML = '<div><strong>일반 사용자 기능</strong><p>촬영 프로젝트·실제 촬영 사례·에디토리얼·내 기록과 백업은 평소 사용하는 작업 영역입니다.</p></div><div><strong>관리자·진단 기능</strong><p>자료 수정·사진 후보 관리·전체 품질 진단·주소 및 데이터 점검은 권한 확인 후 사용하는 관리 영역입니다. 진단은 기록을 자동 삭제하거나 승인하지 않습니다.</p></div>';
    grid.parentNode.insertBefore(guide, grid);
    area.querySelectorAll('.more-card').forEach(function (card) {
      if (card.querySelector('.fa-v1420-card-explanation')) return;
      var heading = card.querySelector('h2,h3'); if (!heading) return;
      var name = heading.textContent.trim();
      var desc = name.indexOf('프로젝트') >= 0 ? '촬영 후보·일정·장비·체크리스트를 관리합니다.' :
        name.indexOf('사진') >= 0 ? '사진 출처·장소 일치·대표사진 상태를 확인합니다. 불확실한 사진은 보류합니다.' :
        name.indexOf('품질') >= 0 || name.indexOf('진단') >= 0 ? '카탈로그·이미지·주소의 누락과 오류 원인을 검사합니다.' :
        name.indexOf('기록') >= 0 || name.indexOf('백업') >= 0 ? '이 기기의 메모·즐겨찾기·프로젝트를 백업하고 복원합니다.' :
        name.indexOf('에디토리얼') >= 0 ? '참고 화보와 시각적 특징을 탐색합니다.' :
        name.indexOf('사례') >= 0 ? '출처가 확인된 촬영 사례와 장소 근거를 확인합니다.' : '';
      if (desc) { var p = document.createElement('p'); p.className = 'fa-v1420-card-explanation'; p.textContent = desc; heading.insertAdjacentElement('afterend', p); }
    });
  }
  if (typeof root.renderMore === 'function' && !root.__faV1419MoreWrapped) {
    root.__faV1419MoreWrapped = true;
    var originalRenderMore = root.renderMore;
    root.renderMore = function () { var out = originalRenderMore.apply(this, arguments); try { var panel = el('faPhotoCurationPanel'); if (panel) panel.remove(); improveMoreRoleDescriptions(); } catch (err) { console.error('[v14.20 More]', err); } return out; };
  }

  // 14. Move photographer curation into each place detail; reuse the existing local storage key.
  function mountDetailCuration(place) {
    var app = el('appContent'); if (!app || !place || app.querySelector('#faV1419DetailCuration')) return;
    var existing = curationRecords()[place.id] || {};
    var scores = existing.scores || {};
    var done = AXES.filter(function (a) { return Number(scores[a.id]) >= 1 && Number(scores[a.id]) <= 5; }).length;
    var total = done === AXES.length ? AXES.reduce(function (n, a) { return n + Number(scores[a.id]); }, 0) : null;
    var detailAnchor = app.querySelector('#photoGallery, .detail-main, .detail-grid, .detail-content, #actualShootCasesPanel') || app.lastElementChild;
    var card = document.createElement('section'); card.id = 'faV1419DetailCuration'; card.className = 'more-card fa-photo-curation fa-v1420-detail-curation';
    var unlocked = false; try { unlocked = !!(root.__faAdminGuard && root.__faAdminGuard.isUnlocked && root.__faAdminGuard.isUnlocked()); } catch (_) {}
    card.innerHTML = '<div class="panel-kicker">PHOTOGRAPHER’S CURATION / PLACE DETAIL</div><h2>사진가 큐레이션</h2><p>현재 장소 상세화면 안에서 시각적 촬영 잠재력과 실제 촬영 허가·운영 조건을 별도로 기록합니다. 기존 큐레이션 기록은 같은 로컬 저장 항목에서 불러옵니다.</p>' +
      '<div class="fa-curation-summary"><div><strong>' + done + '/' + AXES.length + '</strong><span>평가 완료 축</span></div><div><strong>' + (total === null ? '—' : total + '/30') + '</strong><span>6축 완료 시 총점</span></div><div><strong>' + (existing.updatedAt ? esc(new Date(existing.updatedAt).toLocaleDateString('ko-KR')) : '—') + '</strong><span>마지막 기록</span></div></div>' +
      '<div class="fa-curation-axis-list">' + AXES.map(function (axis) { var value = scores[axis.id] == null ? '' : String(scores[axis.id]); return '<label class="fa-curation-axis"><span><b>' + esc(axis.label) + '</b><small>' + esc(axis.help) + '</small></span><select class="select" data-fa-v1420-score="' + axis.id + '"><option value="">미평가</option>' + [1, 2, 3, 4, 5].map(function (n) { return '<option value="' + n + '" ' + (value === String(n) ? 'selected' : '') + '>' + n + ' / 5</option>'; }).join('') + '</select></label>'; }).join('') + '</div>' +
      '<label class="fa-curation-field"><span>사진가의 해석·촬영 아이디어</span><textarea class="textarea" id="faV1419CurationArt" rows="3" placeholder="빛·구조·재료·구도 등 직접 확인한 근거">' + esc(existing.artisticInterpretation || '') + '</textarea></label>' +
      '<label class="fa-curation-field"><span>근거 메모</span><textarea class="textarea" id="faV1419CurationEvidence" rows="3" placeholder="현장 확인일, 원문 자료, 공간 특징 등">' + esc(existing.evidenceNotes || '') + '</textarea></label>' +
      '<label class="fa-curation-field"><span>근거 URL</span><input class="input" id="faV1419CurationUrl" type="url" value="' + esc(existing.evidenceUrl || '') + '" placeholder="https://..." /></label>' +
      '<div class="fa-curation-ops-grid"><label class="fa-curation-field"><span>촬영 허가 상태</span><select id="faV1419Permission" class="select">' + [['unknown','미확인'],['permission-confirmed','허가 확인'],['application-required','사전 신청 필요'],['restricted','조건·구역 제한'],['not-allowed','촬영 불가']].map(function (x) { return '<option value="' + x[0] + '" ' + ((existing.operations && existing.operations.permission || 'unknown') === x[0] ? 'selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label><label class="fa-curation-field"><span>운영·접근 상태</span><select id="faV1419Operation" class="select">' + [['unknown','미확인'],['normal','운영 확인'],['reservation','예약·시간 제한'],['temporary','임시 휴관·접근 제한'],['inaccessible','접근 곤란']].map(function (x) { return '<option value="' + x[0] + '" ' + ((existing.operations && existing.operations.operation || 'unknown') === x[0] ? 'selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label></div>' +
      '<label class="fa-curation-field"><span>허가·운영 메모</span><textarea class="textarea" id="faV1419CurationOps" rows="2">' + esc(existing.operations && existing.operations.notes || '') + '</textarea></label>' +
      '<div class="fa-curation-actions"><button class="btn btn-primary" type="button" data-fa-v1420-save-curation="' + esc(place.id) + '">평가 저장</button><span class="fa-curation-meta">' + (unlocked ? '관리자 인증됨' : '저장하려면 관리자 인증이 필요합니다.') + '</span></div>' +
      '<p class="fa-curation-foot">기존 `fa3PhotoCurationReviews_v1` 기록을 그대로 사용합니다. 새 저장은 현재 장소 ID의 평가 레코드만 갱신하며 이전 평가와 다른 장소 기록은 보존합니다.</p>';
    if (detailAnchor && detailAnchor.parentNode) detailAnchor.insertAdjacentElement('afterend', card); else app.appendChild(card);
  }
  if (typeof root.renderDetail === 'function' && !root.__faV1419DetailWrapped) {
    root.__faV1419DetailWrapped = true;
    var originalRenderDetail = root.renderDetail;
    root.renderDetail = function (place) { var out = originalRenderDetail.apply(this, arguments); try { mountDetailCuration(place || (typeof placeById === 'function' ? placeById(root.currentId) : null)); } catch (err) { console.error('[v14.20 detail curation]', err); } return out; };
  }

  // 15. New R04 launcher entry point delegates to the already patched R03-safe launcher.
  // Actual Windows execution remains a user-device acceptance test.

  // Delegated actions are capture-phase so they run before the older card/detail handlers.
  if (!root.__faV1419DelegatesInstalled) {
    root.__faV1419DelegatesInstalled = true;
    document.addEventListener('click', function (event) {
      var target = event.target;
      // Run additive UI polish after the core navigation handler completes.
      if (target && target.closest && target.closest('[data-view],#projectBackHome,#projectExplorePlaces')) scheduleOnRender();
      var showAllRelease = target && target.closest && target.closest('[data-fa-v1420-show-all-release]');
      if (showAllRelease) { event.preventDefault(); event.stopPropagation(); if (event.stopImmediatePropagation) event.stopImmediatePropagation(); renderAllReleasePlaces(); return; }
      var showRelease = target && target.closest && target.closest('[data-fa-v1420-show-release]');
      if (showRelease) { event.preventDefault(); event.stopPropagation(); if (event.stopImmediatePropagation) event.stopImmediatePropagation(); if (typeof renderHome === 'function') renderHome(); return; }
      var showHistory = target && target.closest && target.closest('[data-fa-v1420-show-history]');
      if (showHistory) { event.preventDefault(); event.stopPropagation(); if (event.stopImmediatePropagation) event.stopImmediatePropagation(); renderCumulativeHistory(); return; }
      var dismiss = target && target.closest && target.closest('[data-fa-v1420-dismiss-recent]');
      if (dismiss) { event.preventDefault(); event.stopPropagation(); if (event.stopImmediatePropagation) event.stopImmediatePropagation(); dismissRecent(dismiss.dataset.faV1420DismissRecent); return; }
      var removeFavorite = target && target.closest && target.closest('[data-fa-v1420-remove-favorite]');
      if (removeFavorite) { event.preventDefault(); event.stopPropagation(); if (event.stopImmediatePropagation) event.stopImmediatePropagation(); var id = removeFavorite.dataset.faV1420RemoveFavorite; if (typeof toggleFavorite === 'function') toggleFavorite(id); return; }
      if (target && target.closest && target.closest('[data-fa-v1420-match],[data-fa-v1420-mismatch]')) { handlePhotoCandidateReview(event); return; }
      var openPlace = target && target.closest && target.closest('[data-fa-v1420-open-place]');
      if (openPlace) { event.preventDefault(); event.stopPropagation(); if (event.stopImmediatePropagation) event.stopImmediatePropagation(); if (typeof openDetail === 'function') openDetail(openPlace.dataset.faV1420OpenPlace); return; }
      var region = target && target.closest && target.closest('[data-fa-v1420-region]');
      if (region) { event.preventDefault(); event.stopPropagation(); if (event.stopImmediatePropagation) event.stopImmediatePropagation(); try { regionFilter = region.dataset.faV1420Region; if (typeof routeTo === 'function') routeTo('home'); } catch (err) { console.error(err); } return; }
      if (target && target.closest && target.closest('[data-fa-v1420-rediagnose]')) { event.preventDefault(); event.stopPropagation(); if (event.stopImmediatePropagation) event.stopImmediatePropagation(); var old = el('faV1419RootCauseDiagnostic'); if (old) old.remove(); renderDiagnosticPanel(); notify('전체 품질 진단을 다시 실행했습니다. 진단 결과에서 실제 누락과 확인 보류를 구분해 확인하세요.'); return; }
      if (target && target.closest && target.closest('[data-fa-v1420-run-image-audit]')) { event.preventDefault(); event.stopPropagation(); if (event.stopImmediatePropagation) event.stopImmediatePropagation(); var imageRun = el('runImageUrlAudit'); if (imageRun) { imageRun.click(); imageRun.scrollIntoView({behavior:'smooth',block:'center'}); } else notify('먼저 기존 대표사진·후보사진 로딩 검사 화면을 열어 주세요.'); return; }
      if (target && target.closest && target.closest('[data-fa-v1420-export-missing]')) { event.preventDefault(); event.stopPropagation(); if (event.stopImmediatePropagation) event.stopImmediatePropagation(); var miss = missingImagePlaces(); csvDownload('FRAME_ATLAS_v14.20_IMAGE_MISSING_PLACES.csv', [['Place ID','장소명','지역','주소','진단 원인']].concat(miss.map(function (p) { return [p.id, p.name, p.region, p.address || p.regionDetail || '', '대표사진과 활성 후보사진 모두 없음']; }))); return; }
      if (target && target.closest && target.closest('[data-fa-v1420-export-diagnostic]')) { event.preventDefault(); event.stopPropagation(); if (event.stopImmediatePropagation) event.stopImmediatePropagation(); downloadFullDiagnostic(); return; }
      var curationSave = target && target.closest && target.closest('[data-fa-v1420-save-curation]');
      if (curationSave) {
        event.preventDefault(); event.stopPropagation(); if (event.stopImmediatePropagation) event.stopImmediatePropagation();
        if (!root.__faAdminGuard || typeof root.__faAdminGuard.requireUnlocked !== 'function' || !root.__faAdminGuard.requireUnlocked('사진가 큐레이션 평가 저장')) return;
        var placeId = curationSave.dataset.faV1420SaveCuration, place = typeof placeById === 'function' ? placeById(placeId) : null; if (!place) { notify('장소 정보를 찾지 못했습니다.'); return; }
        var previous = curationRecords(), prior = previous[placeId] || {}, scores = {};
        var curationCard = curationSave.closest('#faV1419DetailCuration'); if (!curationCard) return;
        curationCard.querySelectorAll('[data-fa-v1420-score]').forEach(function (input) { if (input.value && Number(input.value) >= 1 && Number(input.value) <= 5) scores[input.dataset.faV1420Score] = Number(input.value); });
        var evidenceUrl = String(el('faV1419CurationUrl') && el('faV1419CurationUrl').value || '').trim();
        if (evidenceUrl) { try { var u = new URL(evidenceUrl); if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error(); } catch (_) { notify('근거 URL은 http 또는 https 주소여야 합니다.'); return; } }
        previous[placeId] = Object.assign({}, prior, { placeId: placeId, placeName: place.name, scores: scores, artisticInterpretation: el('faV1419CurationArt').value || '', evidenceNotes: el('faV1419CurationEvidence').value || '', evidenceUrl: evidenceUrl, operations: { permission: el('faV1419Permission').value, operation: el('faV1419Operation').value, notes: el('faV1419CurationOps').value || '' }, updatedAt: new Date().toISOString() });
        try { localStorage.setItem(CURATION_KEY, JSON.stringify(previous)); } catch (_) { notify('저장 공간 부족으로 큐레이션 기록을 저장하지 못했습니다. 기존 기록은 유지했습니다.'); return; }
        if (root.__faAdminAuditWrite) root.__faAdminAuditWrite('사진가 큐레이션 평가 저장', place.name, ['시각 평가 6축','근거 기록','촬영 허가 상태','운영·접근 상태']);
        notify('사진가 큐레이션 평가를 저장했습니다. 기존 장소별 기록은 보존했습니다.'); if (typeof renderDetail === 'function') renderDetail(place); return;
      }
    }, true);
  }

  function onRender() {
    improveSearchHelp(); addRecentFavoriteRemoveButtons();
    if (view === 'more') improveMoreRoleDescriptions();
    if (view === 'quality') { try { renderDiagnosticPanel(); } catch (_) {} }
  }
  // Re-attach the recent-favorite X after the core heart handler redraws home.
  // This is narrowly scoped; it does not observe the app DOM or trigger another render.
  if (typeof root.toggleFavorite === 'function' && !root.__faV1420FavoriteRemoveRefreshWrapped) {
    root.__faV1420FavoriteRemoveRefreshWrapped = true;
    var originalToggleFavoriteForRemove = root.toggleFavorite;
    root.toggleFavorite = function () {
      var result = originalToggleFavoriteForRemove.apply(this, arguments);
      setTimeout(function () { try { addRecentFavoriteRemoveButtons(); } catch (_) {} }, 0);
      return result;
    };
  }

  // Install candidate markup wrapper after all pre-existing modules have been evaluated.
  addCandidateReviewControls();
  if (typeof root.renderDetail === 'function' && !root.__faV1419DetailWrapped) {
    root.__faV1419DetailWrapped = true;
    var originalRenderDetail2 = root.renderDetail;
    root.renderDetail = function (place) { var out = originalRenderDetail2.apply(this, arguments); try { mountDetailCuration(place || (typeof placeById === 'function' ? placeById(root.currentId) : null)); } catch (_) {} return out; };
  }
  // Add the new release state to the runtime version label and expose a small status record.
  root.FRAME_ATLAS_V1419_API = {
    allVersionNewPlaces: allVersionNewPlaces,
    versionNewPlaces: versionNewPlaces,
    missingImagePlaces: missingImagePlaces,
    diagnosticSnapshot: diagnosticSnapshot,
    buildNationwideRegionDistribution: buildNationwideRegionDistribution,
    isReleaseNew: isReleaseNew,
    exactCoverCandidateEligible: exactCoverCandidateEligible,
    runSafeAutoCoverSelection: runSafeAutoCoverSelection,
    renderAllReleasePlaces: renderAllReleasePlaces,
    renderCumulativeHistory: renderCumulativeHistory,
    dismissRecent: dismissRecent
  };
  root.FRAME_ATLAS_V1419_STATUS = { version: RELEASE, fixes: 15, actualDeviceTest: 'NOT_RUN', browserRuntimeTest: 'BLOCKED_BY_ADMINISTRATOR', deployment: 'NOT_DEPLOYED' };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onRender, { once: true }); else onRender();
  // Do not observe appContent mutations here. The core app and photo modules
  // already own their narrowly-scoped observers. second observer caused duplicate after-render work and could starve the archive append queue.
  // Re-run additive UI polish only after a user navigation event has finished.
  function scheduleOnRender() { setTimeout(function () { try { onRender(); } catch (err) { console.warn('[v14.20 after-render polish]', err); } }, 0); }
  if (!root.__faV1420AfterRenderDelegates) {
    root.__faV1420AfterRenderDelegates = true;
    if (typeof root.addEventListener === 'function') {
      root.addEventListener('popstate', scheduleOnRender);
      root.addEventListener('hashchange', scheduleOnRender);
    }
  }
  // Startup workload guard: do not scan all 637 places or write photo selections during boot.
  // The API remains available for an explicit, deliberate operator action; no automatic cover is assigned on startup.
})(typeof window !== 'undefined' ? window : this);

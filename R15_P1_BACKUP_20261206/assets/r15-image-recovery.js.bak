/* FRAME ATLAS v14.31 R15 — narrowly scoped external-image recovery overlay.
 * Base: Stage24-A v14.30 R14 (GitHub main commit e2de28055feb4fb7a9b1b917da09ca7f3a11189c)
 * This file only repairs image URLs/retry/render presentation. It does not fetch, save,
 * mirror, rehost, delete, or change user personal data. All preview roles stay explicit.
 */
(function (root) {
  'use strict';
  if (!root || root.__FA_R15_IMAGE_RECOVERY__) return;
  root.__FA_R15_IMAGE_RECOVERY__ = true;

  var VERSION = 'R15.2026-12-06';
  var URLS = {
    sewoon: 'https://mediahub.seoul.go.kr/uploads/mediahub/2024/06/pRHmVdGcCILbOacSRQADBRWGCxygHEIm.jpg',
    sewoonSource: 'https://mediahub.seoul.go.kr/archives/2011520',
    busanMuseum: 'https://visitbusan.net/archive/upload/2025/02/19/20250219170714957292_m.png',
    busanMuseumSource: 'https://visitbusan.net/archive/dataSearch/view.nm?dataSid=METADATA000632&lng=ko',
    kintex: 'https://www.kintex.com/upload/banner/20220811/20220811104111187002.jpg',
    kintexSource: 'https://www.kintex.com/',
    ramPrimary: 'https://cdn-optimized.imweb.me/upload/S202505190d9556a1d08ab/4c52bb00aae0b.png?w=1920',
    ramAlternate: 'https://cdn.imweb.me/upload/S202505190d9556a1d08ab/101495a596fdf.png',
    ramSource: 'http://ramstudio.kr/about',
    nctVenue: 'https://musecat.app/api/arcades/llrgh7vin4d8zx5/photos/file?id=iyp3zl6uehge7mk&thumb=680x0',
    nctVenueAlternates: [
      'https://musecat.app/api/arcades/llrgh7vin4d8zx5/photos/file?id=ttulzbiz5wx5zjj&thumb=680x0',
      'https://musecat.app/api/arcades/llrgh7vin4d8zx5/photos/file?id=xt6tfrjc5c3edni&thumb=680x0',
      'https://musecat.app/api/arcades/llrgh7vin4d8zx5/photos/file?id=9ehgmjej2kckfl3&thumb=680x0',
      'https://musecat.app/api/arcades/llrgh7vin4d8zx5/photos/file?id=47wc41hz8r2id9e&thumb=680x0'
    ],
    nctVenueSource: 'https://musecat.app/en/arcade/llrgh7vin4d8zx5',
    nctMv: 'https://img.youtube.com/vi/Gif0E6jYakM/maxresdefault.jpg',
    nctMvFallback: 'https://img.youtube.com/vi/Gif0E6jYakM/hqdefault.jpg',
    nctMvSource: 'https://www.youtube.com/watch?v=Gif0E6jYakM',
    aespaMv: 'https://img.youtube.com/vi/nFYwcndNuOY/maxresdefault.jpg',
    aespaMvFallback: 'https://img.youtube.com/vi/nFYwcndNuOY/hqdefault.jpg',
    aespaMvSource: 'https://www.youtube.com/watch?v=nFYwcndNuOY'
  };

  function list(value) { return Array.isArray(value) ? value : []; }
  function byId(rows, id) {
    for (var i = 0; i < rows.length; i++) if (rows[i] && rows[i].id === id) return rows[i];
    return null;
  }
  function unique(values) {
    var out = [], seen = Object.create(null);
    list(values).forEach(function (value) {
      var key = String(value || '');
      if (key && !seen[key]) { seen[key] = true; out.push(key); }
    });
    return out;
  }
  function makeCover(url, source, title, publisher) {
    return {
      src: url, imageUrl: url, url: url, title: title, alt: title,
      sourceName: publisher, sourcePageUrl: source, placeMatch: 'confirmed',
      status: 'selected', role: 'place-cover', imageType: 'PLACE_REFERENCE_IMAGE',
      rightsStatus: 'unknown', rightsLabel: '출처 기록 · 재사용·상업 이용 권리는 별도 확인'
    };
  }
  function applyCover(id, url, source, title, publisher, rejectedUrls, rightsNote) {
    var overrides = root.FRAME_ATLAS_PHOTO_COVER_OVERRIDES || (root.FRAME_ATLAS_PHOTO_COVER_OVERRIDES = {});
    var library = root.FRAME_ATLAS_IMAGE_LIBRARY || (root.FRAME_ATLAS_IMAGE_LIBRARY = {});
    var old = list(rejectedUrls);
    var currentOverride = overrides[id] || {};
    var currentOverrideUrl = String(currentOverride.userSelectedCover || currentOverride.selectedCoverImage || currentOverride.coverImage || '');
    var collections = [];
    if (root.FRAME_ATLAS_DATA && Array.isArray(root.FRAME_ATLAS_DATA.places)) collections.push(root.FRAME_ATLAS_DATA.places);
    if (Array.isArray(root.FRAME_ATLAS_ADDITIONS)) collections.push(root.FRAME_ATLAS_ADDITIONS);
    var currentPlace = null;
    collections.some(function (rows) { currentPlace = byId(rows, id); return !!currentPlace; });
    var currentPlaceUrl = currentPlace ? String(currentPlace.userSelectedCover || currentPlace.selectedCoverImage || currentPlace.coverImage || '') : '';
    // Do not overwrite a manually selected, different image. Only replace the known broken URL(s).
    if (currentPlaceUrl && currentPlaceUrl !== url && old.indexOf(currentPlaceUrl) < 0) return false;
    if (!currentPlaceUrl && currentOverrideUrl && currentOverrideUrl !== url && old.indexOf(currentOverrideUrl) < 0) return false;

    var candidate = makeCover(url, source, title, publisher);
    var oldCandidates = list(currentOverride.imageCandidates).filter(function (item) {
      var u = String(item && (item.src || item.imageUrl || item.url) || '');
      return u && u !== url && old.indexOf(u) < 0;
    });
    overrides[id] = Object.assign({}, currentOverride, {
      coverImage: url,
      selectedCoverImage: url,
      userSelectedCover: url,
      selectedCoverTitle: title,
      selectedCoverSourceUrl: source,
      userSelectedCoverSourceUrl: source,
      photoSourceUrl: source,
      photoMatchStatus: 'R15 출처 페이지의 장소명과 이미지 URL 대조 · 직접 이미지 응답 확인 · ' + (rightsNote || '재사용 권리는 별도 확인'),
      photoAssignmentSource: VERSION,
      photoRightsStatus: 'unknown',
      photoHold: false,
      imageCandidates: [candidate].concat(oldCandidates).slice(0, 40)
    });

    var oldLibrary = library[id] || {};
    var libraryCandidates = list(oldLibrary.candidates).filter(function (item) {
      var u = String(item && (item.src || item.imageUrl || item.url) || '');
      return u && u !== url && old.indexOf(u) < 0;
    });
    library[id] = Object.assign({}, oldLibrary, {
      cover: candidate,
      candidates: [candidate].concat(libraryCandidates).slice(0, 40)
    });

    collections.forEach(function (rows) {
      var place = byId(rows, id);
      if (!place) return;
      var existing = String(place.userSelectedCover || place.selectedCoverImage || place.coverImage || '');
      if (!existing || existing === url || old.indexOf(existing) >= 0) {
        place.coverImage = url;
        place.selectedCoverImage = url;
        place.userSelectedCover = url;
        place.selectedCoverTitle = title;
        place.selectedCoverSourceUrl = source;
        place.photoSourceUrl = source;
        place.photoMatchStatus = 'R15 공식·공공 출처 사진 URL 확인 · 재사용 권리는 별도 확인';
        place.photoRightsStatus = 'unknown';
        place.photoHold = false;
      }
    });
    return true;
  }

  function repairPlaceCovers() {
    var repaired = [];
    if (applyCover('fa3-005', URLS.sewoon, URLS.sewoonSource,
      '세운상가 전경 · 서울시 미디어허브', '서울시 미디어허브', [
        'https://museum.seoul.go.kr:8088/webcontent/ctgry/2021/5/14/0b817d75-258e-4b61-b3d4-750fdcb6a4a3.jpg',
        'https://mediahub.seoul.go.kr/uploads/mediahub/2024/06/tzwTwtxyEPetKbnmbKefJvFLOZDIJKRU.jpg'
      ], '기사 이미지 캡션: 세운상가 전경 · 사진 저작권/상업 이용 조건은 별도 확인')) repaired.push('fa3-005');

    if (applyCover('fa3-new-189', URLS.busanMuseum, URLS.busanMuseumSource,
      '부산근현대역사관 본관 · 부산관광아카이브', '부산광역시·부산관광공사', [
        'https://visitbusan.net/archive/upload/2025/02/19/20250219170714964967_m.png'
      ], '부산관광아카이브 공공누리 제1유형 · 출처 표시 필요')) repaired.push('fa3-new-189');

    if (applyCover('fa3-v1314-in-001', URLS.kintex, URLS.kintexSource,
      'KINTEX 전시장 대표 전경 · KINTEX 공식 웹사이트', 'KINTEX 공식 웹사이트', [
        'https://www.goyang.go.kr/visitgoyang/site/www/images/contents/cts66_img5.jpg'
      ], 'KINTEX 공식 도메인의 이미지 응답 확인 · 재사용 권리는 별도 확인')) repaired.push('fa3-v1314-in-001');
    return repaired;
  }

  function repairRamReference() {
    var refs = list(root.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES);
    var ref = null;
    for (var i = 0; i < refs.length; i++) if (refs[i] && refs[i].refId === 'R-PL-028') { ref = refs[i]; break; }
    if (!ref) return false;
    ref.referenceImageUrl = URLS.ramPrimary;
    ref.referenceImageSourceUrl = URLS.ramSource;
    var assets = list(ref.referenceImageAssets).map(function (asset) {
      if (!asset) return asset;
      var id = String(asset.assetId || '');
      var url = String(asset.url || asset.imageUrl || '');
      if (id === 'ASSET-R12-RAM-STUDIO' || url === 'https://hk-ai.kr/_astro/studio-wide.DmrdmPim_Zux2Ya.webp') {
        return Object.assign({}, asset, {
          url: URLS.ramAlternate,
          imageUrl: URLS.ramAlternate,
          sourcePageUrl: URLS.ramSource,
          type: 'PLACE_REFERENCE_IMAGE',
          caption: 'RAM STUDIO 공식 CDN 사진 · 장소 참고사진 · 실제 MV 촬영컷 아님',
          visualPreviewStatus: 'DIRECT_IMAGE_PREVIEW_RENDERED_2026_12_06',
          appRenderStatus: 'NOT_TESTED',
          rightsStatus: 'unknown'
        });
      }
      return asset;
    });
    if (!assets.some(function (asset) { return asset && String(asset.url || asset.imageUrl || '') === URLS.ramAlternate; })) {
      assets.push({
        assetId: 'ASSET-R15-RAM-STUDIO-ALT', url: URLS.ramAlternate,
        imageUrl: URLS.ramAlternate, sourcePageUrl: URLS.ramSource,
        type: 'PLACE_REFERENCE_IMAGE',
        caption: 'RAM STUDIO 공식 CDN 사진 · 장소 참고사진 · 실제 MV 촬영컷 아님',
        visualPreviewStatus: 'DIRECT_IMAGE_PREVIEW_RENDERED_2026_12_06',
        appRenderStatus: 'NOT_TESTED', rightsStatus: 'unknown'
      });
    }
    ref.referenceImageAssets = assets;
    ref.referenceImageAssetIds = unique(assets.map(function (a) { return a && a.assetId; }));
    ref.referenceImageType = 'PLACE_REFERENCE_IMAGE';
    ref.referenceImageCaption = 'RAM STUDIO 공식 시설 사진 · 장소 참고사진 · 실제 MV 촬영컷 아님';
    return true;
  }

  function repairShootCaseData() {
    var cases = list(root.FRAME_ATLAS_ACTUAL_SHOOT_CASES);
    var nct = byId(cases, 'r03-kto-06');
    var armageddon = byId(cases, 'chrome-r01-kto-armageddon-jeongcheon-underpass');
    if (nct) {
      var placeAssets = list(nct.placeImageAssets).map(function (asset, index) {
        if (!asset || index !== 0) return asset;
        return Object.assign({}, asset, {
          imageUrl: URLS.nctVenue,
          sourceUrl: URLS.nctVenueSource,
          sourcePageUrl: URLS.nctVenueSource,
          alternateImageUrls: URLS.nctVenueAlternates.slice(),
          imageType: 'PLACE_REFERENCE_IMAGE',
          visualPreviewStatus: 'DIRECT_VENUE_IMAGE_PREVIEW_RENDERED_2026_12_06',
          directHttpStatus: 'WEB_IMAGE_PREVIEW_680PX_2026_12_06',
          appRenderStatus: 'NOT_TESTED',
          assignmentNote: '짱오락실 구리돌다리점의 현재 매장 사진 · 장소 참고사진이며 NCT 127 MV의 실제 촬영 프레임은 아님 · 재사용 권리는 별도 확인'
        });
      });
      nct.placeImageAssets = placeAssets;
      nct.placeImageUrl = URLS.nctVenue;
      nct.placeImageSourceUrl = URLS.nctVenueSource;
      nct.videoThumbnailAssets = upsertVideoThumb(nct.videoThumbnailAssets, {
        assetId: 'ASSET-R15-NCT127-REGULAR-OFFICIAL-MV-THUMB',
        imageUrl: URLS.nctMv, url: URLS.nctMv,
        sourcePageUrl: URLS.nctMvSource,
        imageType: 'VIDEO_THUMBNAIL', displayImageType: 'VIDEO_THUMBNAIL',
        displayImageLabel: 'NCT 127 Regular 공식 MV 썸네일 · 실제 촬영 현장 사진과 구분',
        alternateImageUrls: [URLS.nctMvFallback],
        assignmentNote: 'SMTOWN 공식 NCT 127 Regular (Korean Ver.) MV 썸네일 · 특정 촬영장면/현장사진으로 단정하지 않음 · 외부 썸네일 재사용 권리 미확인'
      });
    }
    if (armageddon) {
      // Preserve the existing Harian Disway still and its ACTUAL_SHOOT_IMAGE role.
      armageddon.videoThumbnailAssets = upsertVideoThumb(armageddon.videoThumbnailAssets, {
        assetId: 'ASSET-R15-AESPA-ARMAGEDDON-OFFICIAL-MV-THUMB',
        imageUrl: URLS.aespaMv, url: URLS.aespaMv,
        sourcePageUrl: URLS.aespaMvSource,
        imageType: 'VIDEO_THUMBNAIL', displayImageType: 'VIDEO_THUMBNAIL',
        displayImageLabel: 'aespa Armageddon 공식 MV 썸네일 · 실제 촬영 사진과 구분',
        alternateImageUrls: [URLS.aespaMvFallback],
        assignmentNote: 'SMTOWN 공식 aespa Armageddon MV 썸네일 · 개별 프레임과 정천 지하보도 세부 촬영지의 동일성은 단정하지 않음 · 외부 썸네일 재사용 권리 미확인'
      });
    }
    return { nct: !!nct, armageddon: !!armageddon };
  }
  function upsertVideoThumb(existing, item) {
    var rows = list(existing).filter(function (asset) { return asset && asset.assetId !== item.assetId; });
    return [item].concat(rows);
  }

  function retryOriginalWithReferrer(img, fallbackHandler) {
    if (!img) return fallbackHandler ? fallbackHandler(img) : undefined;
    var current = String(img.getAttribute('src') || img.currentSrc || img.src || '');
    if (!/^https?:\/\//i.test(current)) return fallbackHandler ? fallbackHandler(img) : undefined;
    if (img.dataset.faR15RetriedUrl !== current) {
      img.dataset.faR15RetriedUrl = current;
      img.dataset.faR15PolicyRetry = 'strict-origin-when-cross-origin';
      img.referrerPolicy = 'strict-origin-when-cross-origin';
      img.style.display = 'block';
      var anchor = img.closest && img.closest('a.visual-image-link');
      if (anchor) anchor.style.display = '';
      var visual = img.closest && img.closest('.visual');
      if (visual) {
        var fallback = visual.querySelector && visual.querySelector('.fallback');
        if (fallback) fallback.style.display = 'none';
      }
      var staticVisual = img.closest && img.closest('.static-visual');
      if (staticVisual) {
        var staticFallback = staticVisual.querySelector && staticVisual.querySelector('.static-image-fallback');
        if (staticFallback) staticFallback.style.display = 'none';
      }
      // Retry exactly the same URL. Do not append cache-busters or alter signed query strings.
      img.removeAttribute('src');
      setTimeout(function () { if (img.isConnected) img.setAttribute('src', current); }, 0);
      return;
    }
    return fallbackHandler ? fallbackHandler(img) : undefined;
  }
  function installEditorialPolicyRetry() {
    if (typeof root.handleImageError === 'function' && !root.handleImageError.__faR15Wrapped) {
      var prior = root.handleImageError;
      var wrapped = function (img) { return retryOriginalWithReferrer(img, prior); };
      wrapped.__faR15Wrapped = true;
      root.handleImageError = wrapped;
    }
    if (typeof root.handleStaticImageError === 'function' && !root.handleStaticImageError.__faR15Wrapped) {
      var priorStatic = root.handleStaticImageError;
      var wrappedStatic = function (img) { return retryOriginalWithReferrer(img, priorStatic); };
      wrappedStatic.__faR15Wrapped = true;
      root.handleStaticImageError = wrappedStatic;
    }
    if (root.document && root.document.querySelectorAll) {
      var failed = root.document.querySelectorAll('.visual img, .static-visual img');
      Array.prototype.forEach.call(failed, function (img) {
        if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) {
          retryOriginalWithReferrer(img, function () {});
        }
      });
    }
  }

  function addPreviewStyle() {
    if (!root.document || !root.document.createElement || !root.document.head) return;
    if (root.document.getElementById('fa-r15-image-recovery-style')) return;
    var style = root.document.createElement('style');
    style.id = 'fa-r15-image-recovery-style';
    style.textContent = [
      '.fa-r15-video-preview{margin:10px 0 12px;padding:10px;border:1px solid rgba(128,128,128,.24);border-radius:12px;max-width:420px;background:rgba(128,128,128,.06)}',
      '.fa-r15-video-preview a{display:block;color:inherit;text-decoration:none}',
      '.fa-r15-video-preview img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:8px;background:#777}',
      '.fa-r15-video-preview .fa-r15-video-label{display:block;margin-top:7px;font-size:12px;line-height:1.45}',
      '.fa-r15-video-preview .fa-r15-video-state{display:none;margin-top:6px;font-size:11px;opacity:.8}',
      '.fa-r15-video-preview .fa-r15-video-fallback{display:none;padding:16px;text-align:center;border-radius:8px;background:rgba(128,128,128,.12);font-size:12px}',
      '@media(max-width:600px){.fa-r15-video-preview{max-width:none}}'
    ].join('\n');
    root.document.head.appendChild(style);
  }
  function renderVideoPreviews() {
    if (!root.document || !root.document.querySelectorAll) return;
    var cases = list(root.FRAME_ATLAS_ACTUAL_SHOOT_CASES);
    var nodes = root.document.querySelectorAll('.case[data-case-id]');
    Array.prototype.forEach.call(nodes, function (article) {
      if (!article || article.querySelector('.fa-r15-video-preview')) return;
      var record = byId(cases, article.getAttribute('data-case-id'));
      var thumbs = list(record && record.videoThumbnailAssets);
      if (!thumbs.length) return;
      var media = article.querySelector('.media-wrap');
      if (!media) return;
      var wrap = root.document.createElement('div');
      wrap.className = 'fa-r15-video-preview';
      wrap.setAttribute('data-fa-r15-video-preview', record.id);
      thumbs.slice(0, 2).forEach(function (asset) {
        var imageUrl = String(asset && (asset.imageUrl || asset.url) || '');
        var source = String(asset && (asset.sourcePageUrl || asset.sourceUrl) || imageUrl);
        if (!/^https:\/\//i.test(imageUrl)) return;
        var item = root.document.createElement('div');
        var link = root.document.createElement('a');
        link.href = source;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        var img = root.document.createElement('img');
        img.src = imageUrl;
        img.alt = String(asset.displayImageLabel || '공식 영상 썸네일');
        img.loading = 'lazy';
        img.decoding = 'async';
        img.referrerPolicy = 'strict-origin-when-cross-origin';
        img.dataset.faR15PreviewImage = '1';
        img.dataset.faR15Fallbacks = JSON.stringify(list(asset.alternateImageUrls));
        var fallback = root.document.createElement('div');
        fallback.className = 'fa-r15-video-fallback';
        fallback.textContent = '영상 썸네일을 불러오지 못했습니다 · 공식 영상 원문에서 확인';
        img.addEventListener('error', function () {
          var candidates = [];
          try { candidates = JSON.parse(img.dataset.faR15Fallbacks || '[]'); } catch (_e) {}
          if (candidates.length) {
            var next = candidates.shift();
            img.dataset.faR15Fallbacks = JSON.stringify(candidates);
            img.referrerPolicy = 'strict-origin-when-cross-origin';
            img.src = next;
          } else {
            img.style.display = 'none';
            fallback.style.display = 'block';
          }
        });
        link.appendChild(img);
        link.appendChild(fallback);
        item.appendChild(link);
        var label = root.document.createElement('span');
        label.className = 'fa-r15-video-label';
        label.textContent = String(asset.displayImageLabel || '공식 영상 썸네일 · 실제 촬영 사진과 구분');
        item.appendChild(label);
        wrap.appendChild(item);
      });
      if (wrap.childNodes.length) media.parentNode.insertBefore(wrap, media.nextSibling);
    });
  }
  function installCasePreviewObserver() {
    if (!root.document || !root.document.body) return;
    renderVideoPreviews();
    if (typeof root.MutationObserver === 'function') {
      var observer = new root.MutationObserver(function () { renderVideoPreviews(); });
      observer.observe(root.document.body, { childList: true, subtree: true });
      root.__FA_R15_CASE_PREVIEW_OBSERVER = observer;
    }
    setTimeout(renderVideoPreviews, 300);
    setTimeout(renderVideoPreviews, 1200);
  }

  var coverIds = repairPlaceCovers();
  var ramReferenceUpdated = repairRamReference();
  var casesUpdated = repairShootCaseData();
  installEditorialPolicyRetry();
  addPreviewStyle();
  installCasePreviewObserver();

  root.FRAME_ATLAS_R15_IMAGE_RECOVERY_STATUS = {
    version: VERSION,
    placeCoverIds: coverIds,
    ramReferenceUpdated: ramReferenceUpdated,
    nctVenueReferenceUpdated: casesUpdated.nct,
    officialVideoThumbnailsAdded: [casesUpdated.nct ? 'r03-kto-06' : null, casesUpdated.armageddon ? 'chrome-r01-kto-armageddon-jeongcheon-underpass' : null].filter(Boolean),
    editorialRetry: 'same-exact-URL-once-with-strict-origin-before-existing-fallbacks',
    userDataChanged: false,
    filesDownloadedOrRehosted: false,
    rightsStatus: 'unknown-unless-source-page-states-public-license'
  };
})(typeof window !== 'undefined' ? window : null);

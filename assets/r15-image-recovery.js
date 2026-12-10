/* FRAME ATLAS v14.31 R15 — narrowly scoped external-image recovery overlay.
 * Base: Stage24-A v14.30 R14 (GitHub main commit e2de28055feb4fb7a9b1b917da09ca7f3a11189c)
 * This file only repairs image URLs/retry/render presentation. It does not fetch, save,
 * mirror, rehost, delete, or change user personal data. All preview roles stay explicit.
 */
(function (root) {
  'use strict';
  if (!root || root.__FA_R15_IMAGE_RECOVERY__) return;
  root.__FA_R15_IMAGE_RECOVERY__ = true;

  var VERSION = 'R09.2026-12-09-KTO-STOP';
  var KTO_HOST_RE = /(?:^|\.)(?:visitkorea\.or\.kr|kto\.or\.kr)$/i;
  function isBlockedImageUrl(value) {
    var raw = String(value == null ? '' : value).trim();
    if (!raw) return false;
    if (raw.indexOf('fa3-upload:') === 0 || raw.indexOf('data:image/') === 0) return false;
    try {
      var baseHref = (root.location && root.location.href) ? root.location.href : 'https://frame-atlas.local/';
      var parsed = new URL(raw, baseHref);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
      return KTO_HOST_RE.test(parsed.hostname || '');
    } catch (_e) {
      return /(?:tong|access|cdn|k-mice|english|korean)\.visitkorea\.or\.kr|visitkorea\.or\.kr|kto\.or\.kr/i.test(raw);
    }
  }
  function filterImageUrl(value) {
    var raw = String(value == null ? '' : value).trim();
    if (!raw || isBlockedImageUrl(raw)) return '';
    return raw;
  }
  function filterImageUrls(values) {
    return list(values).filter(function (v) { return v && !isBlockedImageUrl(v); });
  }
  root.FRAME_ATLAS_IMAGE_POLICY = {
    version: 'R09.2026-12-09-KTO-STOP',
    isKtoImageUrl: isBlockedImageUrl,
    isBlockedImageUrl: isBlockedImageUrl,
    filterImageUrl: filterImageUrl,
    filterImageUrls: filterImageUrls
  };
  root.FRAME_ATLAS_R09_KTO_IMAGE_POLICY_ACTIVE = true;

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
    if (!/^https?:\/\//i.test(current) || isBlockedImageUrl(current)) return fallbackHandler ? fallbackHandler(img) : undefined;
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
    var nodes = root.document.querySelectorAll('.case-detail-view[data-case-id]');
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
      if (wrap.childNodes.length) {
        // P1: video thumbnails belong only to the full case-detail article.
        // Keep the preview within the copy column; never add a new row to the summary grid.
        var copy = article.querySelector('.copy');
        var credit = copy && copy.querySelector('.case-credit');
        if (copy) {
          if (credit && credit.parentNode === copy) copy.insertBefore(wrap, credit.nextSibling);
          else copy.appendChild(wrap);
        }
      }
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


  /* B-Audit-Fix: Repair ONLY the 12 all-candidate-failed editorial records without touching the 1,094 loaded URLs */
  function patchFailed12Editorial(rec) {
    if (!rec || typeof rec !== 'object') return;
    var JUCO_IMG = 'https://rangefinderonline.com/wp-content/uploads/2018/11/PYSK-5.jpg';
    var DREP_IMG = 'https://cdn.visie.io/public/project/52882/image/d-repubblica-jeanne-cadieu-in-napoli-italy-2026-623440_large.webp';
    var VOGUE_MX = 'https://www.discountmags.com/shopimages/products/extras/470387-vogue-mexico-cover-2022-april-1-issue.jpg';
    var VW_SHOW = 'https://cms.showstudio.com/images/IpFH011ttGP2J58r2Lq-_i1cSys=/561016/width-1280/AW2425_VW_Ad_Campaign_07.jpg';
    var VW_HYPB = 'https://image-cdn.hypb.st/https%3A%2F%2Fhypebeast.com%2Fimage%2F2024%2F06%2F27%2FVivienne-Westwood-Reveals-FW24-25-Campaign-0.jpg?fit=max&cbr=1&q=90&w=750&h=500';
    var NADINE_GUARD = 'https://i.guim.co.uk/img/media/00fcca308d8611055fdc29d552753d89018022fd/2040_1620_6780_4068/master/6780.jpg?width=480&dpr=1&s=none&crop=none';
    var NADINE_ARTSY = 'https://d7hftxdivxxvm.cloudfront.net/?height=361&quality=85&resize_to=fit&src=https%3A%2F%2Fd32dm0rphc51dk.cloudfront.net%2FUKdsv3xMwlL8GYTQ9SPPow%2Flarger.jpg&width=445';
    var MIRROU_LIVE = 'https://images.squarespace-cdn.com/content/v1/63dc9eabb92c5a179204529c/1caab07e-4ee0-4f22-b25c-d137a17f8d8a/20261102---NZ-Christmas-Poster-1.5-x-2.0---Final2.jpg';
    var VOGUE_NEW = 'https://www.fashionotography.com/wp-content/uploads/2023/03/Seoul-by-Cho-Giseok-for-Vogue-Global-March-2023-21.webp';
    var ETRO_IMP = 'https://theimpression.com/wp-content/uploads/2026/02/Etro%E2%80%93Spring%E2%80%932026%E2%80%93Ad%E2%80%93Campaign%E2%80%93The%E2%80%93Impression%E2%80%93001.jpg';
    var ETRO_SCH = 'https://schonmagazine.com/wp-content/uploads/2026/02/ETRO-FLUX_SS26-ADV-CAMPAIGN_-1.jpg';
    var VS_CLEAN = 'https://images.vs-static.com/4uadvWM2DVBeHK4jOsRlbHBCV8A=/192x0:2807x3486/1900x0/vogue_scandinavia_iceland_westfjords_saltverk_20b65a60b9/vogue_scandinavia_iceland_westfjords_saltverk_20b65a60b9.jpg';
    var MANGO_NEW = 'https://media.mango.com/is/image/punto/mango-likes-you-landing-hero?wid=2048&hei=3641&fit=crop&align=0.08,0.5';
    var EF_PRIMARY = 'https://www.designscene.net/wp-content/uploads/2026/03/Courtesy-of-Elisabetta-Franchi-Fall-Winter-2026-01.webp';
    var EF_ALT = 'https://assets.tfashion.ai/v3/images/fashion-weeks/shows/fall-winter-2026/milan/elisabetta-franchi/ready_to_wear_womenswear/photos/0052-5b3372fc.jpg?format=auto&width=640';

    var map = {
      'juco-cut-greenhouse-editorial': [JUCO_IMG],
      'juco-greenhouse-71-cut': [JUCO_IMG],
      'd-repubblica-no-trespassing-2026': [DREP_IMG],
      'vogue-mexico-bronx-community-college-2022': [VOGUE_MX],
      'vivienne-westwood-fw2425-margate-caves': [VW_SHOW, VW_HYPB],
      'nadine-ijewere-senegal-fishing-boat-editorial': [NADINE_GUARD, NADINE_ARTSY],
      'mirrou-summer25-windfarm-campaign': [MIRROU_LIVE],
      'vogue-scandinavia-location-roundup-2024': [VS_CLEAN],
      'fashionotography-vogue-global-seoul-cho-giseok-v1343': [VOGUE_NEW],
      'mango-likes-you-sculptural-concrete-terrace-v1344': [MANGO_NEW],
      'elisabetta-franchi-fw26-red-tailoring-v1369': [EF_PRIMARY, EF_ALT],
      'frame-atlas-v1330-r-ed-008': [ETRO_IMP, ETRO_SCH]
    };
    if (!map[rec.id]) return;
    rec.imageUrl = map[rec.id][0];
    rec.imageUrls = map[rec.id].slice();
    rec.imageSources = map[rec.id].map(function (u) { return { url: u, sourceUrl: rec.sourceUrl || '' }; });
  }
  function syncEtroCardDom() {
    if (!root.document || !root.document.querySelectorAll) return;
    var ETRO_IMP = 'https://theimpression.com/wp-content/uploads/2026/02/Etro%E2%80%93Spring%E2%80%932026%E2%80%93Ad%E2%80%93Campaign%E2%80%93The%E2%80%93Impression%E2%80%93001.jpg';
    var ETRO_SCH = 'https://schonmagazine.com/wp-content/uploads/2026/02/ETRO-FLUX_SS26-ADV-CAMPAIGN_-1.jpg';
    var cards = root.document.querySelectorAll('article.card[data-reference-id="frame-atlas-v1330-r-ed-008"]');
    Array.prototype.forEach.call(cards, function (card) {
      var img = card.querySelector('img[data-record-id="frame-atlas-v1330-r-ed-008"], .static-visual img');
      if (!img) return;
      var curSrc = String(img.getAttribute('src') || '');
      if (curSrc.indexOf('rain-mag.com') !== -1 || (img.dataset && img.dataset.recordId === 'frame-atlas-v1330-r-ed-008' && !curSrc)) {
        if (img.dataset) {
          img.dataset.candidateOriginalUrl = ETRO_IMP;
          img.dataset.candidates = JSON.stringify([ETRO_SCH]);
          img.dataset.allCandidates = JSON.stringify([ETRO_IMP, ETRO_SCH]);
          img.dataset.failedCount = '0';
          delete img.dataset.faR15RetriedUrl;
          delete img.dataset.faR15PolicyRetry;
        }
        img.referrerPolicy = 'no-referrer';
        img.style.display = 'block';
        img.setAttribute('src', ETRO_IMP);
        var anchor = card.querySelector('a.visual-image-link');
        if (anchor) anchor.style.display = '';
        var fallback = card.querySelector('.fallback');
        if (fallback) fallback.style.display = 'none';
      }
    });
  }
  function applyFailed12EditorialRecovery() {
    var edRefs = root.FRAME_ATLAS_EDITORIAL_REFERENCES;
    if (edRefs && typeof edRefs === 'object') {
      Object.keys(edRefs).forEach(function (k) { patchFailed12Editorial(edRefs[k]); });
    }
    if (root.FRAME_ATLAS_EDITORIAL_DATA_READY && typeof root.FRAME_ATLAS_EDITORIAL_DATA_READY.then === 'function' && !root.FRAME_ATLAS_EDITORIAL_DATA_READY.__faB12Wrapped) {
      var wrapped = root.FRAME_ATLAS_EDITORIAL_DATA_READY.then(function (data) {
        if (data && Array.isArray(data.references)) data.references.forEach(patchFailed12Editorial);
        if (typeof setTimeout === 'function') setTimeout(syncEtroCardDom, 0);
        return data;
      });
      wrapped.__faB12Wrapped = true;
      root.FRAME_ATLAS_EDITORIAL_DATA_READY = wrapped;
    }
    syncEtroCardDom();
    if (root.document && root.document.addEventListener) {
      root.document.addEventListener('DOMContentLoaded', syncEtroCardDom);
    }
  }
  applyFailed12EditorialRecovery();

  function applyShootAndRefRecovery() {
    var GONGCHON_IMG = 'https://cdn.welfarehello.com/naver-blog/production/iseogu/2024-11/223642668182/iseogu_223642668182_0.png?f=webp&q=80&w=800';
    var GONGCHON_SRC = 'https://www.welfarehello.com/community/hometownNews/%EB%8C%80%ED%91%9C%EC%A0%81%EC%9D%B8-%EC%84%9C%EA%B5%AC-%EC%95%BC%EA%B2%BD-%EB%AA%85%EC%86%8C-%EC%B6%94%EC%B2%9C-%EA%B3%B5%EC%B4%8C4%EA%B5%90-%EC%8B%AC%EA%B3%A12%EA%B5%90--b9ce7dc7-29a8-43ef-ab30-483c725b1e44';
    var NCT_MV_THUMB = 'https://i.ytimg.com/vi/vGuJuW0bDWA/maxresdefault.jpg';
    var NCT_MV_FALLBACK = 'https://i.ytimg.com/vi/vGuJuW0bDWA/hqdefault.jpg';
    var NCT_MV_SRC = 'https://www.youtube.com/watch?v=vGuJuW0bDWA';
    var PARASITE_SET_IMG = 'https://pds.joongang.co.kr/news/component/htmlphoto_mmdata/202212/27/70fe489e-7278-4432-b2b8-2c72557f3254.jpg';
    var PARASITE_SET_SRC = 'https://www.joongang.co.kr/article/25129250';
    var ROLLING_VIDEO_THUMB = 'https://i.ytimg.com/vi/qeAayjjFH0k/maxresdefault.jpg';
    var ROLLING_VIDEO_FALLBACK = 'https://i.ytimg.com/vi/qeAayjjFH0k/hqdefault.jpg';
    var ROLLING_VIDEO_SRC = 'https://www.youtube.com/watch?v=qeAayjjFH0k';
    var ROLLING_PLACE_ALTS = [
      { url: 'https://www.mbzine.com/wp-content/uploads/2020/11/main-9.jpg', source: 'https://www.mbzine.com/archives/13808', caption: '월간모터바이크 · 용인 롤링트라이브 전경' },
      { url: 'https://reitwagen-cdn.baree.net/1_46dcc2fcdf.jpeg', source: 'https://www.reitwagen.co.kr/posts/1779', caption: '라이트바겐 · 용인 롤링트라이브 참고사진' }
    ];

    var cases = list(root.FRAME_ATLAS_ACTUAL_SHOOT_CASES);
    var nct19 = byId(cases, 'r03-kto-19');
    if (nct19) {
      nct19.placeImageUrl = GONGCHON_IMG;
      nct19.placeImageSourceUrl = GONGCHON_SRC;
      nct19.placeImageAssets = [{
        assetId: 'ASSET-R16-GONGCHON4-BRIDGE-001',
        placeId: '', placeName: '공촌4교', manifestPlaceName: '공촌4교',
        imageUrl: GONGCHON_IMG, sourceUrl: GONGCHON_SRC, imageType: 'PLACE_REFERENCE_IMAGE',
        assignmentNote: '인천 서구 공촌4교 야경·교량 전경 참고사진(비-VisitKorea 출처). 실제 MV 프레임 아님.'
      }];
      nct19.videoThumbnailUrl = NCT_MV_THUMB;
      nct19.videoThumbnailSourceUrl = NCT_MV_SRC;
      nct19.videoThumbnailAssets = [{
        assetId: 'ASSET-R16-NCT127-FACTCHECK-MV-THUMB',
        placeId: '', placeName: 'NCT 127 — Fact Check (불가사의; 不可思議) 공식 MV 썸네일',
        imageUrl: NCT_MV_THUMB, alternateImageUrls: [NCT_MV_FALLBACK],
        sourceUrl: NCT_MV_SRC, sourcePageUrl: NCT_MV_SRC,
        imageType: 'VIDEO_THUMBNAIL', displayImageType: 'VIDEO_THUMBNAIL',
        displayImageLabel: '공식 MV 영상 썸네일 · 실제 촬영 현장 사진과 구분'
      }];
      nct19.actualShootImageStatus = 'UNACQUIRED';
    }

    var r11 = byId(cases, 'r03-kto-11');
    if (r11) {
      r11.placeImageUrl = ROLLING_PLACE_ALTS[0].url;
      r11.placeImageSourceUrl = ROLLING_PLACE_ALTS[0].source;
      if (Array.isArray(r11.placeImageAssets) && r11.placeImageAssets[0]) {
        var oldMoto = r11.placeImageAssets[0].imageUrl;
        r11.placeImageAssets[0].imageUrl = ROLLING_PLACE_ALTS[0].url;
        r11.placeImageAssets[0].sourceUrl = ROLLING_PLACE_ALTS[0].source;
        r11.placeImageAssets[0].alternateImageUrls = unique([ROLLING_PLACE_ALTS[1].url, oldMoto].concat(list(r11.placeImageAssets[0].alternateImageUrls)));
      }
      r11.videoThumbnailUrl = ROLLING_VIDEO_THUMB;
      r11.videoThumbnailSourceUrl = ROLLING_VIDEO_SRC;
      r11.videoThumbnailAssets = [{
        assetId: 'ASSET-R16-NCT127-NEOSEOUL-VIDEO-THUMB',
        placeId: '', placeName: 'NCT 127 — NEO SEOUL VIDEO 공식 영상 썸네일',
        imageUrl: ROLLING_VIDEO_THUMB, alternateImageUrls: [ROLLING_VIDEO_FALLBACK],
        sourceUrl: ROLLING_VIDEO_SRC, sourcePageUrl: ROLLING_VIDEO_SRC,
        imageType: 'VIDEO_THUMBNAIL', displayImageType: 'VIDEO_THUMBNAIL',
        displayImageLabel: '공식 NEO SEOUL VIDEO 썸네일 · 실제 촬영 현장 사진과 구분'
      }];
      r11.actualShootImageStatus = 'UNACQUIRED';
    }

    var parasite = byId(cases, 'SC-LINK-CAND-LEGACY-001');
    if (parasite) {
      var pPosters = list(parasite.officialPosterAssets);
      list(parasite.actualShootImageAssets).forEach(function (a) {
        if (a && (a.imageType === 'OFFICIAL_POSTER' || a.displayImageType === 'OFFICIAL_POSTER')) pPosters.push(a);
      });
      parasite.officialPosterAssets = pPosters;
      parasite.actualShootImageAssets = [{
        assetId: 'ASSET-R16-PARASITE-SET-001',
        placeId: '', placeName: '고양아쿠아특수촬영스튜디오 · 기생충 수조 세트 촬영 현장',
        imageUrl: PARASITE_SET_IMG, url: PARASITE_SET_IMG,
        sourceUrl: PARASITE_SET_SRC, sourcePageUrl: PARASITE_SET_SRC,
        imageType: 'ACTUAL_SHOOT_IMAGE', displayImageType: 'ACTUAL_SHOOT_IMAGE',
        displayImageLabel: '실제 촬영 현장 사진 (고양시 제공 · 중앙일보 보도)',
        rightsStatus: 'unknown'
      }];
      parasite.actualShootImageStatus = 'EXTERNAL_URL_LINKED_RIGHTS_UNVERIFIED';
    }

    var myeong = byId(cases, 'SC-LINK-CAND-LEGACY-002');
    if (myeong) {
      var mPosters = list(myeong.officialPosterAssets);
      list(myeong.actualShootImageAssets).forEach(function (a) {
        if (a && (a.imageType === 'OFFICIAL_POSTER' || a.displayImageType === 'OFFICIAL_POSTER')) mPosters.push(a);
      });
      myeong.officialPosterAssets = mPosters;
      myeong.actualShootImageAssets = [];
      myeong.actualShootImageStatus = 'UNACQUIRED';
    }

    var refs = list(root.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES);
    for (var i = 0; i < refs.length; i++) {
      if (refs[i] && refs[i].refId === 'R03-KTO-2829-ac9aba') {
        refs[i].referenceImageUrl = ROLLING_PLACE_ALTS[0].url;
        refs[i].referenceImageSourceUrl = ROLLING_PLACE_ALTS[0].source;
        var existingAssets = list(refs[i].referenceImageAssets);
        ROLLING_PLACE_ALTS.forEach(function (alt, idx) {
          if (!existingAssets.some(function (a) { return a && (a.url === alt.url || a.imageUrl === alt.url); })) {
            existingAssets.push({ assetId: 'ASSET-R16-ROLLINGTRIBE-ALT-00' + (idx + 1), url: alt.url, imageUrl: alt.url, sourcePageUrl: alt.source, type: 'PLACE_REFERENCE_IMAGE', caption: alt.caption });
          }
        });
        refs[i].referenceImageAssets = existingAssets;
      }
      if (refs[i] && refs[i].refId === 'R03-KTO-4041-a3453b') {
        refs[i].referenceImageUrl = GONGCHON_IMG;
        refs[i].referenceImageSourceUrl = GONGCHON_SRC;
        refs[i].referenceImageType = 'PLACE_REFERENCE_IMAGE';
        refs[i].referenceImageAssets = [{
          assetId: 'ASSET-R16-GONGCHON4-BRIDGE-001',
          placeId: '', placeName: '공촌4교', url: GONGCHON_IMG, imageUrl: GONGCHON_IMG,
          sourcePageUrl: GONGCHON_SRC, sourceUrl: GONGCHON_SRC,
          type: 'PLACE_REFERENCE_IMAGE', imageType: 'PLACE_REFERENCE_IMAGE',
          caption: '인천 서구 공촌4교 전경 (웰로)', rightsStatus: 'unknown'
        }];
      }
    }
  }
  applyShootAndRefRecovery();


  var coverIds = repairPlaceCovers();
  var ramReferenceUpdated = repairRamReference();
  var casesUpdated = repairShootCaseData();
  installEditorialPolicyRetry();
  if (root.document && root.document.addEventListener) { root.document.addEventListener("DOMContentLoaded", installEditorialPolicyRetry); setTimeout(installEditorialPolicyRetry, 0); }
  addPreviewStyle();
  installCasePreviewObserver();

  root.FRAME_ATLAS_R15_IMAGE_RECOVERY_STATUS = {
    version: VERSION,
    placeCoverIds: coverIds,
    ramReferenceUpdated: ramReferenceUpdated,
    nctVenueReferenceUpdated: casesUpdated.nct,
    officialVideoThumbnailsAdded: [casesUpdated.nct ? 'r03-kto-06' : null, casesUpdated.armageddon ? 'chrome-r01-kto-armageddon-jeongcheon-underpass' : null].filter(Boolean),
    editorialRetry: 'same-exact-URL-once-with-strict-origin-before-existing-fallbacks',
    videoThumbnailsPlacement: 'case-detail-view-only; inside .copy after .case-credit',
    summaryCardsMutated: false,
    userDataChanged: false,
    filesDownloadedOrRehosted: false,
    rightsStatus: 'unknown-unless-source-page-states-public-license'
  };
})(typeof window !== 'undefined' ? window : null);

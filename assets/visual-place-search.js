/* FRAME ATLAS 3.0 v15.24 — 637-place dynamic empirical taxonomy UI, OR/AND/required/core/sub/exclude & v15.23 preservation. */
(function(){
  'use strict';
  if (window.__faVisualPlaceSearchInstalled) return;
  window.__faVisualPlaceSearchInstalled = true;
  const ENGINE = window.FRAME_ATLAS_VISUAL_SEARCH_ENGINE;
  window.__FA_VPS_BUILD__ = 'v15.25-adaptive-20261208-ui4';
  if (!ENGINE) { console.error('[FRAME ATLAS visual search] search engine is missing.'); return; }

  const MAX_IMAGES = 4, MAX_FILE_BYTES = 12 * 1024 * 1024, AI_MAX_SIDE = 768, AI_JPEG_QUALITY = 0.82, AI_TIMEOUT_MS = 16000;
  const GEMINI_MODEL = 'gemini-3.8-flash';
  const CATEGORY_IDS = [
    'raw-concrete-bunker','industrial-warehouse','brick-workshop-alley','steel-infrastructure',
    'glass-metal-reflection','curved-sculptural','atrium-staircase','white-cube-gallery',
    'studio-filmset','hanok-courtyard','greenhouse-botanical','garden-water','wetland-saltfield',
    'rocky-quarry','beach-sand-horizon','rocky-coast-harbor','city-night-neon','riverfront-bridge'
  ];
  const TAG_GROUPS = [
    {title:'구도와 공간감',ids:['tax-composition-symmetry-center','tax-composition-repetition-rhythm','tax-composition-perspective-vanishing','tax-composition-leading-lines','tax-composition-architectural-framing','tax-composition-foreground-layers','tax-composition-negative-space','tax-composition-scale-contrast','tax-composition-reflection-overlap','tax-composition-silhouette-separation']},
    {title:'빛과 조명',ids:['tax-light-backlight-silhouette','tax-light-side-light-texture','tax-light-hard-sun-shadows','tax-light-soft-diffused','tax-light-window-slit','tax-light-dappled-forest','tax-light-water-reflected','tax-light-night-neon','tax-light-golden-hour','tax-light-small-source-dark']},
    {title:'재료와 색감',ids:['tax-material-monotone-low-saturation','tax-material-earth-tone','tax-material-cool-blue-gray','tax-material-raw-concrete','tax-material-brick-stone','tax-material-glass-mirror','tax-material-metal-steel','tax-material-wood-organic','tax-material-water-reflective','tax-material-primary-complementary']}
  ];
  const CRITERIA_AXES = [
    { key: 'spaceType', label: '공간 유형·장소 특성' },
    { key: 'structure', label: '건축물 형태·구조' },
    { key: 'material', label: '재료·표면 질감' },
    { key: 'composition', label: '구도와 원근' },
    { key: 'light', label: '빛과 그림자' },
    { key: 'palette', label: '색감과 분위기' },
    { key: 'seasonNature', label: '계절·자연환경 (추정)' },
    { key: 'timeWeather', label: '시간대·날씨 (추정)' }
  ];
  const SEASON_OPTIONS = ['봄·신록','여름·녹음','가을·단풍','겨울·설경','바다·해안','숲·정원'];
  const TIME_WEATHER_OPTIONS = ['맑음·직사광','흐림·확산광','골든아워·노을','야간','비·안개'];
  const ALLOWED_CATEGORY_SET = new Set(CATEGORY_IDS);
  const ALLOWED_TAG_SET = new Set(TAG_GROUPS.flatMap(g => g.ids));
  const ALLOWED_REGIONS = new Set(['all', 'metro', 'outside']);
  const EVAL_STORAGE_KEY = 'frame_atlas_visual_eval_v1';
  const EVAL_RATINGS = [
    { score: 4, label: '매우 유사함' },
    { score: 3, label: '유사함' },
    { score: 2, label: '일부 특징만 유사함' },
    { score: 1, label: '유사하지 않음' }
  ];

  let geminiApiKey = '';
  let activeSpeech = null;
  let isSyncingPanelOpen = false;

  const state = {
    panelOpen:false,
    searchPurpose:'balanced',
    searchMode:'similar', // 'strict' | 'similar' | 'best-fit'
    axisPriority:{ spaceType:'auto', structure:'auto', material:'auto', composition:'auto', light:'auto', palette:'auto', seasonNature:'auto', timeWeather:'auto' },
    taxSelections:{}, // { [nodeId]: 'required' | 'core' | 'sub' | 'exclude' }
    taxBrushMode:'core', // mode applied when clicking an unselected taxonomy chip
    showRareTax:false,
    selectedSeasonTerms:new Set(),
    selectedTimeWeatherTerms:new Set(),
    aiSeasonTerms:[],
    aiTimeWeatherTerms:[],
    images:[], selectedTags:new Set(), selectedCategories:new Set(), results:[],
    palette:null, inferredHints:{tagIds:[], details:[]},
    analysisMode:'none', aiSummary:'', aiConflictNote:'', aiTextVsImageNote:'', aiPerImageNotes:[],
    aiCategories:[], aiTags:[], aiStructureTerms:[], aiKeywords:[], aiExcludedCategories:[], aiExcludedTags:[], aiExcludedKeywords:[], aiAnalyzedCount:0, aiUsedText:false,
    pendingAiBatch:null, aiBusy:false, aiConsented:false,
    voiceLocalSupported:false, voiceChecked:false, voiceListening:false,
    focusImageIndex:0, adaptiveData:null, baseCandidatePool:[], baseTotalCount:638, catalogTotalCount:638, imageRefCount:0, displayLimit:12, allRankedRows:[],
    failedImageUrls:new Set(), urlVectorCache:new Map(), inFlightUrlProbes:new Map(),
    searchSessionId:'sess-init', lastCriteria:null, sessionEvaluations:{}, evalRankApplied:false,
    status:'', hasSearched:false, query:'', region:'all', regionManual:false
  };

  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const $ = id => document.getElementById(id);
  const getBridge = () => window.__faAppBridge || {};
  const getPlaces = () => {
    try {
      const b=getBridge();
      if(typeof b.getPlaces==='function') return b.getPlaces().filter(p=>p&&p.id);
    } catch(_e){}
    return [...((window.FRAME_ATLAS_DATA&&window.FRAME_ATLAS_DATA.places)||[]), ...(window.FRAME_ATLAS_ADDITIONS||[])].filter(p=>p&&p.id);
  };
  function getCatalogCount(){const list=getPlaces();return Array.isArray(list)&&list.length?(new Set(list.map(p=>p&&p.id).filter(Boolean)).size||list.length):638;}
  const getReferences = () => {
    const all = window.FRAME_ATLAS_EDITORIAL_REFERENCES || {};
    const activeIds = window.FRAME_ATLAS_EDITORIAL_ACTIVE_IDS;
    if (!Array.isArray(activeIds)) return all;
    return Object.fromEntries(activeIds.filter(id => all[id]).map(id => [id, all[id]]));
  };
  const getTaxonomy = () => window.FRAME_ATLAS_EDITORIAL_TAXONOMY || {};
  const getCategories = () => window.FRAME_ATLAS_EDITORIAL_CATEGORIES || [];
  const getSpeechCtor = () => window.SpeechRecognition || window.webkitSpeechRecognition || null;

  function cleanPhotoUrl(url){
    const s = String(url == null ? '' : url).trim();
    if (!s || s === 'undefined' || s === 'null') return '';
    if (window.FRAME_ATLAS_IMAGE_POLICY && window.FRAME_ATLAS_IMAGE_POLICY.isBlockedImageUrl(s)) return '';
    if (/^(?:https?:)?\/\//i.test(s) || /^assets\//i.test(s) || /^\.\//i.test(s) || /^data:image\//i.test(s) || /^blob:/i.test(s)) return s;
    return '';
  }

  function resolvePlacePhotoState(p){
    if (!p) return { state: 'no-url', url: '', fallbackUrls: [], badge: '이미지 주소 없음', isVerified: false };
    const bridge = getBridge();
    const queue = [];
    const pushUrl = (raw, verifiedHint) => {
      const u = cleanPhotoUrl(raw);
      if (u && !queue.some(x => x.url === u)) queue.push({ url: u, verifiedHint: !!verifiedHint });
    };
    if (typeof bridge.resolvePlaceImages === 'function') {
      try {
        const res = bridge.resolvePlaceImages(p);
        if (res && res.cover) pushUrl(res.cover, !p.photoHold);
        if (res && Array.isArray(res.urls)) res.urls.forEach((u, idx) => pushUrl(u, idx === 0 && !p.photoHold));
      } catch(_e){}
    }
    const primaryRaw = cleanPhotoUrl(p.userSelectedCover || p.selectedCoverImage || p.coverImage || p.localCoverImage || '');
    if (primaryRaw) pushUrl(primaryRaw, !p.photoHold);
    const localIdx = window.FRAME_ATLAS_LOCAL_IMAGE_INDEX && window.FRAME_ATLAS_LOCAL_IMAGE_INDEX[p.id];
    if (localIdx) pushUrl(typeof localIdx === 'string' ? localIdx : (localIdx.coverImage || localIdx.url), !p.photoHold);
    const coverOvr = window.FRAME_ATLAS_PHOTO_COVER_OVERRIDES && window.FRAME_ATLAS_PHOTO_COVER_OVERRIDES[p.id];
    if (coverOvr) pushUrl(typeof coverOvr === 'string' ? coverOvr : (coverOvr.coverImage || coverOvr.url), !p.photoHold);
    const imgLib = window.FRAME_ATLAS_IMAGE_LIBRARY && window.FRAME_ATLAS_IMAGE_LIBRARY[p.id];
    if (imgLib) {
      if (typeof imgLib === 'string') pushUrl(imgLib, false);
      else {
        pushUrl(imgLib.coverImage || imgLib.url, !p.photoHold && !!primaryRaw);
        if (Array.isArray(imgLib.images)) imgLib.images.forEach(u => pushUrl(typeof u === 'string' ? u : (u && (u.url || u.imageUrl || u.src)), false));
        if (Array.isArray(imgLib.candidates)) imgLib.candidates.forEach(u => pushUrl(typeof u === 'string' ? u : (u && (u.url || u.imageUrl || u.src)), false));
      }
    }
    const cands = Array.isArray(p.imageCandidates) ? p.imageCandidates : [];
    cands.forEach(c => {
      if (!c) return;
      const u = cleanPhotoUrl(typeof c === 'string' ? c : (c.url || c.imageUrl || c.src));
      const vc = typeof c === 'object' && (c.placeMatch === 'verified' || c.status === 'verified');
      if (u) pushUrl(u, !p.photoHold && vc);
    });

    const available = queue.filter(x => !state.failedImageUrls.has(x.url));
    const chosen = available[0] || queue[0] || null;
    if (!chosen) return { state: 'no-url', url: '', fallbackUrls: [], badge: '이미지 주소 없음', isVerified: false };
    const fallbackUrls = available.slice(1).map(x => x.url);
    if (!p.photoHold && primaryRaw && chosen.url === primaryRaw) {
      return { state: 'verified', url: chosen.url, fallbackUrls, badge: '대표사진 검증 완료', isVerified: true };
    }
    if (primaryRaw || chosen.verifiedHint) {
      return { state: 'reference-unconfirmed-cover', url: chosen.url, fallbackUrls, badge: '참고 이미지 · 대표사진 미확정', isVerified: false };
    }
    return { state: 'candidate-unverified', url: chosen.url, fallbackUrls, badge: '참고 이미지 · 장소 일치 미확인', isVerified: false };
  }

  async function detectLocalSpeechSupport(){
    const Ctor = getSpeechCtor();
    let supported = false;
    if (Ctor) {
      const hasProcessLocallyProp = !!(Ctor.prototype && 'processLocally' in Ctor.prototype);
      if (typeof Ctor.available === 'function') {
        try {
          const avail = await Ctor.available({ langs: ['ko-KR'], processLocally: true });
          supported = avail === 'available';
        } catch (_e) { supported = false; }
      } else if (hasProcessLocallyProp) {
        supported = true;
      }
    }
    state.voiceLocalSupported = supported;
    state.voiceChecked = true;
    syncAiControls();
    return supported;
  }

  function consentLabelText(){
    const count = state.images.length;
    const qLen = String(state.query || '').trim().length;
    if (count > 0 && qLen > 0) return `현재 업로드된 ${count}장의 축소 이미지(각 768px 이하 JPEG, EXIF 제거)와 입력한 검색 문장(${qLen}자)이 Google Gemini API로 전송되며 무료 등급 데이터 이용 조건·사용량 제한이 적용됨에 동의합니다.`;
    if (count === 0 && qLen > 0) return `이미지 전송 없이 입력한 검색 문장(${qLen}자)만 Google Gemini API로 전송되며 무료 등급 데이터 이용 조건·사용량 제한이 적용됨에 동의합니다.`;
    if (count > 0) return `현재 업로드된 ${count}장의 축소 이미지(각 768px 이하 JPEG, EXIF 제거)가 모두 Google Gemini API로 전송되며 무료 등급 데이터 이용 조건·사용량 제한이 적용됨에 동의합니다.`;
    return '전송할 이미지(최대 4장, 768px 이하 JPEG) 또는 검색 문장이 Google Gemini API로 전송되며 무료 등급 데이터 이용 조건·사용량 제한이 적용됨에 동의합니다.';
  }

  function categoryMarkup(){
    const cats=getCategories();
    return CATEGORY_IDS.map(id=>{const item=cats.find(x=>x.id===id);if(!item)return '';return `<button type="button" class="fa-vps-tag" data-vps-category="${esc(id)}" aria-pressed="${state.selectedCategories.has(id)}">${esc(item.short||item.label)}</button>`;}).join('');
  }
  function tagGroupsMarkup(){
    const facets=ENGINE.facetMap(getTaxonomy());
    return TAG_GROUPS.map(group=>{
      const buttons=group.ids.map(id=>{const item=facets.get(id);if(!item)return '';return `<button type="button" class="fa-vps-tag" data-vps-tag="${esc(id)}" aria-pressed="${state.selectedTags.has(id)}">${esc(item.label)}</button>`;}).join('');
      return `<div class="fa-vps-tag-group"><div class="fa-vps-tag-title">${esc(group.title)}</div><div class="fa-vps-tags">${buttons}</div></div>`;
    }).join('');
  }

  function envChipsMarkup(){
    const sChips = SEASON_OPTIONS.map(t => `<button type="button" class="fa-vps-tag" data-vps-season="${esc(t)}" aria-pressed="${state.selectedSeasonTerms.has(t)}">${esc(t)}</button>`).join('');
    const wChips = TIME_WEATHER_OPTIONS.map(t => `<button type="button" class="fa-vps-tag" data-vps-tw="${esc(t)}" aria-pressed="${state.selectedTimeWeatherTerms.has(t)}">${esc(t)}</button>`).join('');
    return `<div class="fa-vps-tag-group"><div class="fa-vps-tag-title">계절·자연 (직접 지정)</div><div class="fa-vps-tags">${sChips}</div></div>
            <div class="fa-vps-tag-group"><div class="fa-vps-tag-title">시간대·날씨 (직접 지정)</div><div class="fa-vps-tags">${wChips}</div></div>`;
  }

  function renderDynamicTaxonomyBoard(){
    const host=$('faVpsDynamicTaxonomy');if(!host)return;
    const places=getPlaces(), refs=getReferences();
    const summary=ENGINE.getCatalogTaxonomySummary(places, refs);
    const liveCounts=ENGINE.countMatchingPlaces(places, { region: state.region, taxSelections: state.taxSelections, searchMode: state.searchMode }, refs);
    const modeBtns = [
      { m:'required', label:'필수' },
      { m:'core', label:'핵심' },
      { m:'sub', label:'보조' },
      { m:'exclude', label:'제외' }
    ].map(x => `<button type="button" class="fa-vps-prio-btn ${state.taxBrushMode===x.m?'is-active is-'+x.m:''}" data-vps-brush="${x.m}" aria-pressed="${state.taxBrushMode===x.m}">${x.label}</button>`).join('');

    const selectedParentIds = new Set(Object.keys(state.taxSelections).filter(id => state.taxSelections[id] && state.taxSelections[id] !== 'exclude'));
    const modeLabel = m => m==='required'?'필수':(m==='core'?'핵심':(m==='sub'?'보조':'제외'));

    const renderDomainGroups = (domain, title) => {
      const grps = summary.groups.filter(g => g.domain === domain && g.nodes.length > 0);
      const grpHtml = grps.map(g => {
        // Show top-level or parent-expanded nodes; rare nodes (<20) hidden unless showRareTax or selected
        const visibleNodes = g.nodes.filter(n => {
          if (state.taxSelections[n.id]) return true;
          if (n.parentId && selectedParentIds.has(n.parentId)) return true; // hierarchical expansion!
          if (!state.showRareTax && n.parentId && !selectedParentIds.has(n.parentId) && n.count < 20) return false;
          if (!state.showRareTax && n.count < 20) return false;
          return true;
        });
        if (!visibleNodes.length) return '';
        const chips = visibleNodes.map(n => {
          const cur = state.taxSelections[n.id] || '';
          const indent = n.parentId ? ' is-child' : '';
          const badge = cur ? ` · ${modeLabel(cur)}` : '';
          return `<button type="button" class="fa-vps-tag fa-vps-tax-chip${indent}${cur?' is-mode-'+cur:''}" data-vps-taxnode="${esc(n.id)}" aria-pressed="${!!cur}" title="${esc(n.synonyms.length?'동의어 통합: '+n.synonyms.join(', '):'')}">${esc(n.label)} <span class="fa-vps-tax-cnt">${n.count}${esc(badge)}</span></button>`;
        }).join('');
        return `<div class="fa-vps-tax-group"><div class="fa-vps-tax-grp-title">${esc(g.label)}</div><div class="fa-vps-tags">${chips}</div></div>`;
      }).join('');
      return `<div class="fa-vps-tax-domain"><div class="fa-vps-tax-domain-head">${esc(title)}</div>${grpHtml}</div>`;
    };

    const hasSel = Object.keys(state.taxSelections).length > 0;
    const countText = hasSel
      ? `조합 가능 장소: <b>${liveCounts.exactCount}곳</b>${liveCounts.unverifiedCount?` (+근거 미확인 ${liveCounts.unverifiedCount}곳)`:''}`
      : `전체 ${summary.totalPlaces}개 장소 실데이터 기반 (${summary.activeNodeCount}개 활성 분류)`;

    host.innerHTML = `<div class="fa-vps-board-head"><strong>${getCatalogCount()}개 장소 데이터 기반 동적 분류 탐색</strong><small>${countText}</small></div>
      <div class="fa-vps-tax-toolbar">
        <div class="fa-vps-tax-brush"><span>항목 클릭 시 지정:</span>${modeBtns}</div>
        <button type="button" class="btn btn-ghost fa-vps-rare-btn" id="faVpsToggleRare">${state.showRareTax?'자주 쓰이는 항목만 보기':'희소·세부 항목 모두 보기'}</button>
      </div>
      <div class="fa-vps-tax-domains">
        ${renderDomainGroups('place', 'A. 장소 고유 속성 (같은 그룹 내 OR · 다른 그룹 간 AND)')}
        ${renderDomainGroups('photo', 'B. 사진·촬영 환경 속성 (관찰·추정 구분)')}
      </div>`;

    const searchBtn=$('faVpsSearch');
    const nextLabel = hasSel ? `선택 기준으로 장소 찾기 (${liveCounts.exactCount}곳)` : '선택 기준으로 장소 찾기';
    state.searchBtnLabel = nextLabel;
    if(searchBtn && !searchBtn.dataset.vpsBusy) searchBtn.textContent = nextLabel;
  }

  function renderCriteriaBoard(){
    const host=$('faVpsCriteriaBoard');if(!host)return;
    const levels = [
      { v: 'auto', label: '기본' },
      { v: 'core', label: '핵심' },
      { v: 'sub', label: '보조' },
      { v: 'exclude', label: '제외' }
    ];
    const rows = CRITERIA_AXES.map(ax => {
      const cur = state.axisPriority[ax.key] || 'auto';
      const btns = levels.map(lv => `<button type="button" class="fa-vps-prio-btn ${cur===lv.v?'is-active is-'+lv.v:''}" data-vps-axis="${esc(ax.key)}" data-vps-prio="${esc(lv.v)}" aria-pressed="${cur===lv.v}">${esc(lv.label)}</button>`).join('');
      return `<div class="fa-vps-prio-row"><span class="fa-vps-prio-label">${esc(ax.label)}</span><div class="fa-vps-prio-btns">${btns}</div></div>`;
    }).join('');
    host.innerHTML = `<div class="fa-vps-board-head"><strong>축별 유사성 중요도 지정</strong><small>핵심(1~3개 권장) · 보조 · 제외</small></div><div class="fa-vps-prio-grid">${rows}</div>`;
  }

  function renderPurposeButtons(){
    document.querySelectorAll('#faVisualPlaceSearch [data-vps-purpose]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.vpsPurpose === state.searchPurpose)));
    document.querySelectorAll('#faVisualPlaceSearch [data-vps-smode]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.vpsSmode === state.searchMode)));
  }

  function panelMarkup(){
    return `<details class="fa-vps" id="faVisualPlaceSearch">
      <summary><span class="fa-vps-summary-main"><span class="fa-vps-summary-icon" aria-hidden="true">◈</span><span class="fa-vps-summary-copy"><strong>참고이미지보드 · ${getCatalogCount()}개 장소 데이터 기반 통합 탐색</strong><small>실데이터 동적 분류 · 이미지 최대 4장 · 검색 목적 3종 · 핵심/필수/제외</small></span></span><span class="fa-vps-summary-state">열기</span></summary>
      <div class="fa-vps-body">
        <p class="fa-vps-intro">${getCatalogCount()}개 전체 장소 데이터에서 도출된 <b>장소 고유 속성</b>과 <b>사진·촬영 환경 속성</b>을 바탕으로, 이미지·문장·세부 조건을 조합해 검색합니다.</p>
        <div class="fa-vps-upload" id="faVpsDropZone">
          <div class="fa-vps-upload-copy"><strong>참고 이미지 추가 (선택)</strong><small>JPG·PNG·WEBP · 최대 4장 · 파일당 12MB · 업로드 시 서버 전송 없음</small></div>
          <div class="fa-vps-upload-actions"><button type="button" class="btn btn-outline" id="faVpsChooseFiles">이미지 선택</button><button type="button" class="btn btn-ghost" id="faVpsClearImages" ${state.images.length?'':'disabled'}>이미지 지우기</button><input type="file" class="fa-vps-file-input" id="faVpsFiles" accept="image/*" multiple></div>
        </div>
        <div class="fa-vps-previews" id="faVpsPreviews" aria-live="polite"></div>
        <div class="fa-vps-multi-box" id="faVpsMultiImageBar" hidden></div>

        <div class="fa-vps-purpose-bar" id="faVpsPurposeBar">
          <span class="fa-vps-purpose-title">검색 목적</span>
          <div class="fa-vps-purpose-btns">
            <button type="button" class="fa-vps-tag" data-vps-purpose="balanced" aria-pressed="${state.searchPurpose==='balanced'}">종합 검색</button>
            <button type="button" class="fa-vps-tag" data-vps-purpose="place" aria-pressed="${state.searchPurpose==='place'}">장소·공간 중심</button>
            <button type="button" class="fa-vps-tag" data-vps-purpose="mood" aria-pressed="${state.searchPurpose==='mood'}">사진 분위기 중심</button>
          </div>
        </div>
        <div class="fa-vps-purpose-bar" id="faVpsSearchModeBar">
          <span class="fa-vps-purpose-title">검색 방식</span>
          <div class="fa-vps-purpose-btns">
            <button type="button" class="fa-vps-tag" data-vps-smode="strict" aria-pressed="${state.searchMode==='strict'}">엄격 검색 (확인됨만)</button>
            <button type="button" class="fa-vps-tag" data-vps-smode="similar" aria-pressed="${state.searchMode==='similar'}">유사 검색</button>
            <button type="button" class="fa-vps-tag" data-vps-smode="best-fit" aria-pressed="${state.searchMode==='best-fit'}">보유 데이터 최적</button>
          </div>
        </div>

        <div class="fa-vps-fields">
          <div class="fa-vps-field">
            <div class="fa-vps-field-head">
              <label for="faVpsKeywords">촬영 장면 설명 · 자연어 문장 또는 키워드 (직접 수정 가능)</label>
              <button type="button" class="btn btn-outline fa-vps-voice-btn" id="faVpsVoiceBtn" disabled>로컬 음성인식 확인 중</button>
            </div>
            <textarea class="input fa-vps-textarea" id="faVpsKeywords" rows="2" placeholder="예: 서울 근교에 있는 노출 콘크리트 건축물 중 큰 창으로 오후 자연광이 들어오고 미니멀한 촬영이 가능한 장소를 찾아줘. (한옥 말고, 야간 네온 제외)" autocomplete="off"></textarea>
            <small class="fa-vps-voice-hint" id="faVpsVoiceHint">기본은 iPhone·PC 키보드 받아쓰기(마이크) 입력입니다. 음성 파일은 저장하거나 Gemini로 전송하지 않으며 변환된 텍스트만 사용합니다.</small>
          </div>
          <div class="fa-vps-field"><label for="faVpsRegion">탐색 지역</label><select class="select" id="faVpsRegion"><option value="all">전국</option><option value="metro">서울·경기·인천</option><option value="outside">수도권 외</option></select></div>
        </div>

        <div class="fa-vps-profile" id="faVpsProfile" hidden></div>
        <div class="fa-vps-adaptive-board" id="faVpsAdaptiveBoard" hidden></div>
        <details class="fa-vps-advanced fa-vps-tax-details" id="faVpsDynamicTaxonomyDetails"><summary>세부 속성·분류 조건 선택 (A. 장소 고유 속성 · B. 사진·촬영 환경 속성)</summary><div class="fa-vps-dynamic-tax" id="faVpsDynamicTaxonomy"></div></details>
        <details class="fa-vps-advanced"><summary>축별 가중치 및 기존 세부 조건 (공간 18 · 태그 30 · 계절·날씨)</summary>
          <div class="fa-vps-advanced-body">
            <div class="fa-vps-criteria-board" id="faVpsCriteriaBoard"></div>
            <div class="fa-vps-tag-group"><div class="fa-vps-tag-title">공간 구조·장소 유형</div><div class="fa-vps-tags">${categoryMarkup()}</div></div>
            ${tagGroupsMarkup()}${envChipsMarkup()}
          </div>
        </details>

        <details class="fa-vps-ai-box" id="faVpsAiBox">
          <summary><span>선택형 AI 정밀 분석 (개인 Gemini API · 이미지·자연어 복합 지원)</span><small id="faVpsAiKeyBadge">${geminiApiKey?'메모리 키 적용됨':'키 미입력 · 로컬 전용'}</small></summary>
          <div class="fa-vps-ai-body">
            <div class="fa-vps-ai-warning">
              <b>보안 및 개인정보 안내</b>
              <ul>
                <li>API 키는 브라우저 JavaScript 메모리에만 임시 보관되며(새로고침 시 초기화), localStorage·sessionStorage·IndexedDB·코드·캐시에는 저장하지 않습니다.</li>
                <li>브라우저 직접 호출 방식이므로 개발자 도구 또는 실행 중인 스크립트에서 키가 노출될 수 있습니다. 개인 전용 키에 API·웹사이트 제한을 적용하세요.</li>
                <li><b>Gemini 3.8 Flash 무료 등급</b>은 분당·일일 사용량 제한이 있으며, 무료 등급 입력 데이터는 Google 제품 개선에 활용될 수 있고 한도 초과 시 유료 전환이 필요할 수 있습니다.</li>
                <li>이미지가 없을 때는 <b>텍스트만 전송</b>하고, 이미지가 있을 때는 <b>768px 이하 JPEG(EXIF 제거)</b>로 재인코딩해 전송합니다.</li>
              </ul>
            </div>
            <div class="fa-vps-ai-key-row">
              <label for="faVpsGeminiKey">개인 Gemini API 키 (메모리 전용)</label>
              <div class="fa-vps-ai-key-inputs">
                <input type="password" class="input" id="faVpsGeminiKey" placeholder="AIza... (새로고침 시 자동 삭제)" autocomplete="off" spellcheck="false">
                <button type="button" class="btn btn-outline" id="faVpsSaveKey">메모리 적용</button>
                <button type="button" class="btn btn-ghost" id="faVpsClearKey" ${geminiApiKey?'':'disabled'}>키 삭제</button>
              </div>
              <a class="fa-vps-ai-usage-link" href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio 키·사용량 확인 ↗</a>
            </div>
            <label class="fa-vps-ai-consent"><input type="checkbox" id="faVpsGeminiConsent" ${state.aiConsented?'checked':''}><span id="faVpsConsentText">${esc(consentLabelText())}</span></label>
            <div class="fa-vps-ai-actions">
              <button type="button" class="btn btn-primary" id="faVpsRunAi" disabled>AI 정밀 분석 실행 (${esc(GEMINI_MODEL)})</button>
              <span class="fa-vps-ai-hint" id="faVpsAiStatus">이미지 또는 설명 문장 입력, 키 적용, 전송 동의 후 직접 실행할 수 있습니다.</span>
            </div>
            <div class="fa-vps-ai-partial" id="faVpsAiPartialBox" hidden></div>
          </div>
        </details>

        <div class="fa-vps-controls"><button type="button" class="btn btn-primary" id="faVpsSearch">선택 기준으로 장소 찾기</button><button type="button" class="btn btn-outline" id="faVpsReset">조건 초기화</button><span class="fa-vps-status" id="faVpsStatus" aria-live="polite">${getCatalogCount()}개 장소 실데이터 항목을 선택하거나 이미지를 올려 검색할 수 있습니다.</span></div>
        <div class="fa-vps-results" id="faVpsResults" aria-live="polite"><div class="fa-vps-empty">항목을 선택하거나 이미지를 올리면 조건에 맞는 촬영 후보를 찾습니다.</div></div>
        <details class="fa-vps-note"><summary>${getCatalogCount()}개 장소 분류 및 검색 주의사항</summary><p class="fa-vps-disclaimer">모든 분류 항목과 장소 수는 ${getCatalogCount()}개 실제 장소 데이터에서 산출됩니다. 장소 고유 속성과 사진 관찰 속성은 분리되며, 근거가 없는 항목은 미확인으로 표시합니다. 결과가 0개인 경우 억지로 채우지 않고 완화할 조건을 안내합니다.</p></details>
      </div>
    </details>`;
  }

  function mount(){
    const app=document.getElementById('appContent'),search=document.getElementById('searchPanel');
    if(!app||!search)return;
    let root=$('faVisualPlaceSearch');
    if(!root||root.parentElement!==search){
      root&&root.remove();
      search.insertAdjacentHTML('beforeend',panelMarkup());
      root=$('faVisualPlaceSearch');
    }
    if(root&&root.dataset.initialized!=='1') root.dataset.initialized='1';
    if(root){
      isSyncingPanelOpen=true;
      root.open=!!state.panelOpen;
      isSyncingPanelOpen=false;
    }
    const keyword=$('faVpsKeywords');if(keyword)keyword.value=state.query||'';
    const regionSelect=$('faVpsRegion');if(regionSelect)regionSelect.value=state.region||'all';
    renderPreviews();renderProfile();renderDynamicTaxonomyBoard();renderAdaptiveBoard();renderCriteriaBoard();renderPurposeButtons();syncChips();syncAiControls();renderPartialChoice();
    if(!state.voiceChecked) detectLocalSpeechSupport();
    if(state.hasSearched)runSearch();
  }


  function getCurrentSessionEvalMap(){
    const sid = state.searchSessionId || 'sess-init';
    if (!state.sessionEvaluations[sid]) state.sessionEvaluations[sid] = {};
    return state.sessionEvaluations[sid];
  }
  function saveEvaluationsOptIn(){
    try {
      if (typeof localStorage === 'undefined') return false;
      const cur = getCurrentSessionEvalMap();
      const existing = JSON.parse(localStorage.getItem(EVAL_STORAGE_KEY) || '{}');
      existing[state.searchSessionId] = cur;
      localStorage.setItem(EVAL_STORAGE_KEY, JSON.stringify(existing));
      status('현재 검색 세션의 사용자 평가를 별도 저장소에 저장했습니다(개인 메모·프로젝트 미변경).');
      return true;
    } catch(_e) {
      status('평가 저장에 실패했습니다.');
      return false;
    }
  }
  function loadSavedEvaluationsOptIn(){
    try {
      if (typeof localStorage === 'undefined') return {};
      const raw = localStorage.getItem(EVAL_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch(_e) { return {}; }
  }
  function clearSavedEvaluationsOptIn(){
    try { if (typeof localStorage !== 'undefined') localStorage.removeItem(EVAL_STORAGE_KEY); } catch(_e){}
    state.sessionEvaluations[state.searchSessionId] = {};
    state.evalRankApplied = false;
    if (state.hasSearched) renderResultsFromState();
    status('저장된 사용자 평가를 초기화했습니다.');
  }
  function rerankWithSessionEvaluations(rows){
    const pool = (state.allRankedRows && state.allRankedRows.length) ? state.allRankedRows : rows;
    const evMap = getCurrentSessionEvalMap();
    const deltaFor = score => score === 4 ? 0.6 : (score === 3 ? 0.3 : (score === 2 ? 0 : (score === 1 ? -0.6 : 0)));
    return [...pool].sort((a, b) => {
      const ea = evMap[a.place.id], eb = evMap[b.place.id];
      const sa = a.match.similarityScore + (ea && ea.rating ? deltaFor(ea.rating) : 0);
      const sb = b.match.similarityScore + (eb && eb.rating ? deltaFor(eb.rating) : 0);
      return b.match.tierRank - a.match.tierRank || sb - sa || b.match.evidenceScore - a.match.evidenceScore;
    }).slice(0, 12);
  }

  function status(message){state.status=message;const el=$('faVpsStatus');if(el)el.textContent=message;}
  function aiStatus(message){const el=$('faVpsAiStatus');if(el)el.textContent=message;}
  function colorStyle(rgb){return `rgb(${Math.max(0,Math.min(255,rgb.r|0))}, ${Math.max(0,Math.min(255,rgb.g|0))}, ${Math.max(0,Math.min(255,rgb.b|0))})`;}

  function syncAiControls(){
    const badge=$('faVpsAiKeyBadge'),clearBtn=$('faVpsClearKey'),runBtn=$('faVpsRunAi'),consent=$('faVpsGeminiConsent'),consentText=$('faVpsConsentText');
    if(badge)badge.textContent=geminiApiKey?'메모리 키 적용됨':'키 미입력 · 로컬 전용';
    if(clearBtn)clearBtn.disabled=!geminiApiKey;
    if(consent)consent.checked=!!state.aiConsented;
    if(consentText)consentText.textContent=consentLabelText();
    if(runBtn){
      const n=state.images.length, hasText=!!String(state.query||'').trim();
      runBtn.disabled=state.aiBusy||(!n&&!hasText)||!geminiApiKey||!state.aiConsented;
      if(state.aiBusy) runBtn.textContent='AI 분석 중…';
      else if(n&&hasText) runBtn.textContent=`AI 복합 분석 실행 (${GEMINI_MODEL} · 이미지 ${n}장+문장)`;
      else if(n) runBtn.textContent=`AI 정밀 분석 실행 (${GEMINI_MODEL} · 이미지 ${n}장)`;
      else if(hasText) runBtn.textContent=`AI 자연어 분석 실행 (${GEMINI_MODEL} · 문장 전용)`;
      else runBtn.textContent=`AI 정밀 분석 실행 (${GEMINI_MODEL})`;
    }
    const voiceBtn=$('faVpsVoiceBtn'), voiceHint=$('faVpsVoiceHint');
    if(voiceBtn){
      if(!state.voiceChecked){voiceBtn.disabled=true;voiceBtn.textContent='로컬 음성 확인 중';}
      else if(!state.voiceLocalSupported){voiceBtn.disabled=true;voiceBtn.textContent='키보드 받아쓰기 권장';voiceBtn.setAttribute('aria-pressed','false');}
      else{voiceBtn.disabled=false;voiceBtn.textContent=state.voiceListening?'로컬 음성 듣는 중 (중지)':'로컬 음성 입력';voiceBtn.setAttribute('aria-pressed',String(!!state.voiceListening));}
    }
    if(voiceHint){
      voiceHint.textContent = state.voiceChecked && !state.voiceLocalSupported
        ? '클라우드 음성 전송을 막기 위해 브라우저 직접 음성인식은 로컬(온디바이스) 지원 환경에서만 활성화됩니다. iPhone·PC 키보드의 받아쓰기(마이크)를 이용해 주세요. (음성 저장·Gemini 전송 없음)'
        : 'iPhone 키보드 받아쓰기 또는 로컬 온디바이스 음성인식으로 말하면 텍스트로 변환되며, 음성 원본은 저장하거나 Gemini로 전송하지 않습니다.';
    }
  }

  function renderPartialChoice(){
    const box=$('faVpsAiPartialBox');if(!box)return;
    const pending=state.pendingAiBatch;
    if(!pending||!pending.failed.length){box.hidden=true;box.innerHTML='';return;}
    box.hidden=false;
    const failedNames=pending.failed.map(f=>`이미지 ${f.index+1}(${f.name})`).join(', ');
    box.innerHTML=`<p class="fa-vps-ai-partial-copy"><b>일부 이미지 전처리 실패</b>: ${esc(failedNames)} 처리에 실패했습니다. 성공한 <b>${pending.prepared.length}장</b>만으로 AI 분석을 진행할지 선택해 주세요.</p><div class="fa-vps-ai-partial-actions"><button type="button" class="btn btn-primary" id="faVpsAiProceedPartial">성공한 ${pending.prepared.length}장만으로 진행</button><button type="button" class="btn btn-outline" id="faVpsAiCancelPartial">취소하고 로컬 분석 유지</button></div>`;
  }

  function renderPreviews(){
    const host=$('faVpsPreviews');if(!host)return;
    if (state.focusImageIndex >= state.images.length) state.focusImageIndex = Math.max(0, state.images.length - 1);
    host.innerHTML=state.images.map((item,index)=>`<figure class="fa-vps-preview ${index===state.focusImageIndex?'is-focused':''}"><button type="button" class="fa-vps-preview-remove" data-vps-remove="${index}" aria-label="${esc(item.file.name)} 제거">×</button><img src="${esc(item.url)}" alt="업로드한 참고 이미지 ${index+1}" loading="lazy" data-vps-focus-img="${index}"><figcaption title="${esc(item.file.name)}">${esc(item.file.name)}</figcaption></figure>`).join('');
    const clear=$('faVpsClearImages');if(clear)clear.disabled=!state.images.length;
    renderMultiImageBar();
    syncAiControls();
  }

  function renderMultiImageBar(){
    const box=$('faVpsMultiImageBar'); if(!box) return;
    if (!state.images.length) { box.hidden=true; box.innerHTML=''; return; }
    box.hidden=false;
    const profiles = state.images.map(x => x.profile).filter(Boolean);
    const multi = typeof ENGINE.analyzeMultiImageProfiles === 'function'
      ? ENGINE.analyzeMultiImageProfiles(profiles)
      : { imageCount: state.images.length, consistencyLabel: '분석 중' };
    const tabs = state.images.map((item, i) => `<button type="button" class="fa-vps-multi-tab ${i===state.focusImageIndex?'is-active':''}" data-vps-focus-img="${i}">기준 이미지 ${i+1}</button>`).join('');
    box.innerHTML = `<div class="fa-vps-multi-head"><strong>다중 참고 이미지 기준 (${state.images.length}장 · ${esc(multi.consistencyLabel)})</strong><span>클릭한 이미지가 픽셀 비교 기준으로 사용됩니다</span></div><div class="fa-vps-multi-tabs">${tabs}</div>`;
  }

  function renderAdaptiveBoard(){
    const box=$('faVpsAdaptiveBoard'); if(!box) return;
    const activeTaxEntries = Object.entries(state.taxSelections || {}).filter(([,m]) => m && m !== 'none');
    const hasImageOrAi = !!(state.images.length || state.analysisMode === 'ai');
    const taxSummary = ENGINE.getCatalogTaxonomySummary(getPlaces(), getReferences());
    const nodeById = new Map();
    if (taxSummary && Array.isArray(taxSummary.groups)) taxSummary.groups.forEach(g => (g.nodes||[]).forEach(n => nodeById.set(n.id, n)));

    const focused = state.images[state.focusImageIndex] || state.images[0] || null;
    const activeProfile = (focused && focused.profile) || state.palette;
    const localFeatures = typeof ENGINE.extractLocalProfileFeatures === 'function'
      ? ENGINE.extractLocalProfileFeatures(activeProfile)
      : [];
    const aiResult = state.analysisMode === 'ai'
      ? { tags: [...state.aiTags, ...state.aiCategories], taxonomyNodes: [] }
      : null;
    const adaptive = typeof ENGINE.buildAdaptiveSearchItems === 'function'
      ? ENGINE.buildAdaptiveSearchItems({ aiResult, localFeatures, query: state.query, taxSummary })
      : { highRelevance: [], needsReview: [], insufficientData: [], summaryText: '' };
    state.adaptiveData = adaptive;

    box.hidden=false;
    const modeLabelKo = m => m === 'required' ? '필수' : (m === 'core' ? '핵심' : (m === 'sub' ? '보조' : (m === 'exclude' ? '제외' : '')));
    const chipHtml = (item, allowToggle) => {
      const curMode = state.taxSelections[item.id] || '';
      if (!allowToggle) return `<span class="fa-vps-hint-pill" title="${esc(item.reason)}">${esc(item.label)} (${esc(item.confidence)})</span>`;
      const badge = curMode ? ` · ${modeLabelKo(curMode)}` : '';
      return `<button type="button" class="fa-vps-tag fa-vps-tax-chip ${curMode?'is-mode-'+curMode:''}" data-vps-adaptive-node="${esc(item.id)}" aria-pressed="${!!curMode}" title="${esc(item.reason)}">${esc(item.label)}${item.count!=null?`<span class="fa-vps-tax-cnt">${item.count}${esc(badge)}</span>`:''}</button>`;
    };

    const activeFilterHtml = activeTaxEntries.length ? `
      <div class="fa-vps-active-filters" id="faVpsActiveFilters">
        <span class="fa-vps-active-filters-label">적용 중인 필터 (${activeTaxEntries.length}):</span>
        ${activeTaxEntries.map(([nid, m]) => {
          const n = nodeById.get(nid);
          return `<button type="button" class="fa-vps-active-chip is-mode-${esc(m)}" data-vps-remove-tax="${esc(nid)}" title="클릭하면 이 필터만 해제합니다">${esc(n ? n.label : nid)} · ${esc(modeLabelKo(m))} ×</button>`;
        }).join('')}
        <button type="button" class="btn btn-ghost fa-vps-rare-btn" id="faVpsClearFilters">필터만 초기화</button>
      </div>` : '';

    const facets = [
      { title: '1. 이미지 구도·원근', groupIds: ['taxgrp-composition'] },
      { title: '2. 빛·그림자', groupIds: ['taxgrp-light'] },
      { title: '3. 색감·분위기', groupIds: ['taxgrp-mood-env'] },
      { title: '4. 장소 유형·공간 구조', groupIds: ['taxgrp-space-type', 'taxgrp-enclosure', 'taxgrp-structure'] },
      { title: '5. 건축 재료·표면 질감', groupIds: ['taxgrp-material'] },
      { title: '6. 촬영 목적·자연 환경', groupIds: ['taxgrp-nature'] }
    ];
    const facetHtml = facets.map(f => {
      const nodes = (taxSummary.groups || [])
        .filter(g => f.groupIds.includes(g.id))
        .flatMap(g => g.nodes || [])
        .filter(n => !n.parentId || state.taxSelections[n.id])
        .slice(0, 6);
      if (!nodes.length) return '';
      return `<div class="fa-vps-facet-card"><div class="fa-vps-facet-title">${esc(f.title)}</div><div class="fa-vps-adaptive-chips">${nodes.map(n => chipHtml({ id: n.id, label: n.label, count: n.count, reason: '기존 ' + getCatalogCount() + '개 장소 분류 기준 (' + n.count + '곳)' }, true)).join('')}</div></div>`;
    }).join('');

    box.innerHTML = `
      <div class="fa-vps-adaptive-head">
        <strong>적응형 탐색 분류 보드 (전체 ${getCatalogCount()}곳 기준)</strong>
        <small>${esc(adaptive.summaryText || '6개 촬영 축으로 후보를 즉시 좁혀 봅니다')}</small>
      </div>
      ${activeFilterHtml}
      ${hasImageOrAi ? `<div class="fa-vps-adaptive-tiers">
        ${adaptive.highRelevance.length ? `<div class="fa-vps-adaptive-tier"><div class="fa-vps-adaptive-tier-title">핵심 일치 후보 (AI/문장 근거)</div><div class="fa-vps-adaptive-chips">${adaptive.highRelevance.map(x=>chipHtml(x,true)).join('')}</div></div>` : ''}
        ${adaptive.needsReview.length ? `<div class="fa-vps-adaptive-tier"><div class="fa-vps-adaptive-tier-title">검토 필요 (로컬 픽셀 추정 · 클릭해 현재 지정 모드로 필터 반영)</div><div class="fa-vps-adaptive-chips">${adaptive.needsReview.map(x=>chipHtml(x,true)).join('')}</div></div>` : ''}
        ${adaptive.insufficientData.length ? `<div class="fa-vps-adaptive-tier"><div class="fa-vps-adaptive-tier-title">데이터/픽셀 추정 불가 (참고만)</div><div class="fa-vps-adaptive-chips">${adaptive.insufficientData.map(x=>chipHtml(x,false)).join('')}</div></div>` : ''}
      </div>` : ''}
      <div class="fa-vps-facet-grid">${facetHtml}</div>`;
  }

  function probePlaceImageVector(url){
    if (!url || typeof ENGINE.normalizeAssetUrl !== 'function') return Promise.resolve(null);
    const key = ENGINE.normalizeAssetUrl(url);
    if (!key) return Promise.resolve(null);
    if (state.urlVectorCache.has(key)) return Promise.resolve(state.urlVectorCache.get(key));
    if (state.inFlightUrlProbes.has(key)) return state.inFlightUrlProbes.get(key);
    const p = new Promise(resolve => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      const timer = setTimeout(() => { state.urlVectorCache.set(key, null); state.inFlightUrlProbes.delete(key); resolve(null); }, 4500);
      img.onload = () => {
        clearTimeout(timer);
        try {
          const maxS = 96;
          const sc = Math.min(1, maxS / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
          const w = Math.max(8, Math.round((img.naturalWidth || 64) * sc));
          const h = Math.max(8, Math.round((img.naturalHeight || 64) * sc));
          const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
          const ctx = cv.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(img, 0, 0, w, h);
          const vec = ENGINE.analyzePixels(ctx.getImageData(0, 0, w, h).data, w, h);
          state.urlVectorCache.set(key, vec);
          state.inFlightUrlProbes.delete(key);
          resolve(vec);
        } catch(_err) {
          state.urlVectorCache.set(key, null);
          state.inFlightUrlProbes.delete(key);
          resolve(null);
        }
      };
      img.onerror = () => {
        clearTimeout(timer);
        state.urlVectorCache.set(key, null);
        state.inFlightUrlProbes.delete(key);
        resolve(null);
      };
      img.src = url;
    });
    state.inFlightUrlProbes.set(key, p);
    return p;
  }

  function renderProfile(){
    const host=$('faVpsProfile');if(!host)return;
    if(!state.palette && state.analysisMode!=='ai'){host.hidden=true;host.innerHTML='';return;}
    host.hidden=false;
    const aiLabel = state.aiAnalyzedCount && state.aiUsedText
      ? `Gemini 3.8 Flash 복합 분석 (이미지 ${state.aiAnalyzedCount}장 + 문장)`
      : (state.aiAnalyzedCount ? `Gemini 3.8 Flash AI 분석 (${state.aiAnalyzedCount}장)` : 'Gemini 3.8 Flash 자연어 분석 (문장 전용)');
    const modeBadge=state.analysisMode==='ai'
      ? `<span class="fa-vps-mode-badge is-ai">${esc(aiLabel)}</span>`
      : '<span class="fa-vps-mode-badge is-local">로컬 Canvas 추정 (색감·명암·윤곽 참고용 · 구조 미확정)</span>';
    const p=state.palette;
    const rgb=(p&&p.averageColor)||{r:128,g:128,b:128};
    const labels=p?ENGINE.summarizeProfile(p):[];
    const hintBadges=(state.inferredHints.details||[]).map(d=>`<span class="fa-vps-hint-pill" title="${esc(d.reason)}">${esc(d.label)} · 신뢰도 ${esc(d.confidence)}</span>`).join('');
    const aiCopy=state.aiSummary?`<div class="fa-vps-ai-summary"><b>분석 요약 (수정 가능)</b>: ${esc(state.aiSummary)}</div>`:'';
    const textImgCopy=state.aiTextVsImageNote?`<div class="fa-vps-ai-conflict"><b>이미지·문장 비교 (문장 조건 우선)</b>: ${esc(state.aiTextVsImageNote)}</div>`:'';
    const conflictCopy=state.aiConflictNote?`<div class="fa-vps-ai-conflict"><b>상충 특징 구분 안내</b>: ${esc(state.aiConflictNote)}</div>`:'';
    const seasonEstCopy=(state.aiSeasonTerms.length||state.aiTimeWeatherTerms.length)
      ? `<div class="fa-vps-ai-keywords"><b>계절·날씨·시간대 추정치 (색보정·조명 영향 가능 · 확인 사실 아님)</b>: ${esc([...state.aiSeasonTerms,...state.aiTimeWeatherTerms].join(', '))}</div>`
      : '';
    const exclLabels=[...state.aiExcludedCategories,...state.aiExcludedTags,...state.aiExcludedKeywords];
    const exclCopy=exclLabels.length?`<div class="fa-vps-ai-excluded"><b>제외 조건 적용</b>: ${esc(exclLabels.join(', '))}</div>`:'';
    const structCopy=state.aiStructureTerms.length?`<div class="fa-vps-ai-keywords"><b>감지된 건축 구조</b>: ${esc(state.aiStructureTerms.join(', '))}</div>`:'';
    const kwCopy=state.aiKeywords.length?`<div class="fa-vps-ai-keywords"><b>AI 추출 키워드</b>: ${esc(state.aiKeywords.join(', '))}</div>`:'';
    const perImageList=(state.aiPerImageNotes&&state.aiPerImageNotes.length)
      ? `<ul class="fa-vps-ai-per-image">${state.aiPerImageNotes.map(n=>{
          const feats=n.distinctFeatures&&n.distinctFeatures.length?` <span class="fa-vps-ai-feats">(${esc(n.distinctFeatures.join(' · '))})</span>`:'';
          return `<li><b>이미지 ${n.imageIndex}</b>: ${esc(n.summary)}${feats}</li>`;
        }).join('')}</ul>`
      : '';
    host.innerHTML=`<div class="fa-vps-profile-head">${modeBadge}${p?`<span class="fa-vps-swatch" style="background:${colorStyle(rgb)}" title="평균 색상"></span><span class="fa-vps-profile-copy">${esc(labels.join(' · '))}</span>`:''}</div>${hintBadges?`<div class="fa-vps-hint-list">${hintBadges}</div>`:''}${aiCopy}${textImgCopy}${conflictCopy}${seasonEstCopy}${exclCopy}${structCopy}${kwCopy}${perImageList}`;
  }

  function syncChips(){
    document.querySelectorAll('#faVisualPlaceSearch [data-vps-tag]').forEach(btn=>btn.setAttribute('aria-pressed',String(state.selectedTags.has(btn.dataset.vpsTag))));
    document.querySelectorAll('#faVisualPlaceSearch [data-vps-category]').forEach(btn=>btn.setAttribute('aria-pressed',String(state.selectedCategories.has(btn.dataset.vpsCategory))));
    document.querySelectorAll('#faVisualPlaceSearch [data-vps-season]').forEach(btn=>btn.setAttribute('aria-pressed',String(state.selectedSeasonTerms.has(btn.dataset.vpsSeason))));
    document.querySelectorAll('#faVisualPlaceSearch [data-vps-tw]').forEach(btn=>btn.setAttribute('aria-pressed',String(state.selectedTimeWeatherTerms.has(btn.dataset.vpsTw))));
  }

  function imageLoadProfile(url){
    return new Promise((resolve,reject)=>{
      const img=new Image();
      img.onload=()=>{
        let canvas=null;
        try{
          canvas=document.createElement('canvas');
          const maxSide=128;
          const scale=Math.min(1,maxSide/Math.max(img.naturalWidth,img.naturalHeight));
          const width=Math.max(1,Math.round(img.naturalWidth*scale)),height=Math.max(1,Math.round(img.naturalHeight*scale));
          canvas.width=width;canvas.height=height;
          const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw new Error('canvas unavailable');
          ctx.drawImage(img,0,0,width,height);
          const pixels=ctx.getImageData(0,0,width,height);
          resolve(ENGINE.analyzePixels(pixels.data,width,height));
        }catch(err){reject(err);}
        finally{if(canvas){canvas.width=0;canvas.height=0;canvas=null;}img.onload=null;img.onerror=null;}
      };
      img.onerror=()=>{img.onload=null;img.onerror=null;reject(new Error('이미지를 읽을 수 없습니다.'));};
      img.src=url;
    });
  }

  function prepareAiJpeg(url){
    return new Promise((resolve,reject)=>{
      const img=new Image();
      img.onload=()=>{
        let canvas=null;
        try{
          const scale=Math.min(1,AI_MAX_SIDE/Math.max(img.naturalWidth,img.naturalHeight));
          const width=Math.max(1,Math.round(img.naturalWidth*scale)),height=Math.max(1,Math.round(img.naturalHeight*scale));
          canvas=document.createElement('canvas');
          canvas.width=width;canvas.height=height;
          const ctx=canvas.getContext('2d');if(!ctx)throw new Error('canvas unavailable');
          ctx.drawImage(img,0,0,width,height);
          const dataUrl=canvas.toDataURL('image/jpeg',AI_JPEG_QUALITY);
          const base64=dataUrl.split(',')[1]||'';
          if(!base64)throw new Error('JPEG 인코딩 실패');
          resolve({mimeType:'image/jpeg',base64,width,height,approxBytes:Math.round(base64.length*0.75)});
        }catch(err){reject(err);}
        finally{if(canvas){canvas.width=0;canvas.height=0;canvas=null;}img.onload=null;img.onerror=null;}
      };
      img.onerror=()=>{img.onload=null;img.onerror=null;reject(new Error('AI 전처리용 이미지를 읽지 못했습니다.'));};
      img.src=url;
    });
  }

  function updateLocalAnalysis(){
    const focused = state.images[state.focusImageIndex] || state.images[0] || null;
    const profiles = state.images.map(x=>x.profile).filter(Boolean);
    state.palette = (focused && focused.profile) ? focused.profile : ENGINE.combineProfiles(profiles);
    state.inferredHints = ENGINE.inferLocalVisualHints(state.palette);
    if(state.analysisMode!=='ai')state.analysisMode=state.palette?'local':'none';
    renderProfile();
    renderAdaptiveBoard();
  }

  async function addFiles(fileList){
    const all=Array.from(fileList||[]);if(!all.length)return;
    const canAdd=MAX_IMAGES-state.images.length;
    if(canAdd<=0){status('참고 이미지는 최대 4장까지 추가할 수 있습니다. 기존 이미지 중 하나를 제거하세요.');return;}
    state.pendingAiBatch=null;renderPartialChoice();
    let accepted=0;
    for(const file of all){
      if(accepted>=canAdd)break;
      if(!file.type || !file.type.startsWith('image/')){status('이미지 파일만 추가할 수 있습니다.');continue;}
      if(file.size>MAX_FILE_BYTES){status(file.name+' 파일이 12MB를 초과해 제외했습니다.');continue;}
      const item={file,url:URL.createObjectURL(file),profile:null};state.images.push(item);accepted++;
      try{item.profile=await imageLoadProfile(item.url);}catch(_err){item.analysisError=true;}
      renderPreviews();
    }
    if(!accepted)return;
    state.analysisMode='local';
    state.aiSummary='';state.aiConflictNote='';state.aiTextVsImageNote='';state.aiPerImageNotes=[];
    state.aiCategories=[];state.aiTags=[];state.aiStructureTerms=[];state.aiSeasonTerms=[];state.aiTimeWeatherTerms=[];state.aiKeywords=[];state.aiAnalyzedCount=0;
    updateLocalAnalysis();
    runSearch();
  }

  function removeImage(index){
    const item=state.images[index];if(!item)return;
    try{URL.revokeObjectURL(item.url);}catch(_e){}
    state.images.splice(index,1);
    if (state.focusImageIndex >= state.images.length) state.focusImageIndex = Math.max(0, state.images.length - 1);
    state.pendingAiBatch=null;renderPartialChoice();
    const fi=$('faVpsFileInput');if(fi&&!state.images.length)fi.value='';
    state.analysisMode = state.images.length ? 'local' : 'none';
    state.aiSummary='';state.aiConflictNote='';state.aiTextVsImageNote='';state.aiPerImageNotes=[];
    state.aiCategories=[];state.aiTags=[];state.aiStructureTerms=[];state.aiSeasonTerms=[];state.aiTimeWeatherTerms=[];state.aiKeywords=[];state.aiAnalyzedCount=0;
    if(!state.images.length){
      state.palette=null;state.inferredHints={tagIds:[],details:[]};state.adaptiveData=null;
    }
    updateLocalAnalysis();
    renderPreviews();
    if(state.images.length || String(state.query||'').trim() || Object.keys(state.taxSelections).length || state.selectedTags.size || state.selectedCategories.size){runSearch();}
    else{
      state.allRankedRows=[];state.results=[];state.baseCandidatePool=[];
      const host=$('faVpsResults');if(host)host.innerHTML='<div class="fa-vps-empty">항목을 선택하거나 이미지를 올리면 조건에 맞는 촬영 후보를 찾습니다.</div>';
      status('이미지를 모두 제거했습니다. 새 이미지를 올리거나 조건을 선택해 다시 검색할 수 있습니다.');
    }
  }

  function validateAiPayload(raw){
    let obj=raw;
    if(typeof raw==='string') obj=JSON.parse(raw);
    if(!obj || typeof obj!=='object' || Array.isArray(obj)) throw new Error('유효한 JSON 객체가 아닙니다.');
    const region=ALLOWED_REGIONS.has(String(obj.region||'').trim()) ? String(obj.region).trim() : 'all';
    const excludedCategoryIds=[...new Set(ENGINE.asArray(obj.excludedCategoryIds).map(x=>String(x||'').trim()).filter(id=>ALLOWED_CATEGORY_SET.has(id)))].slice(0,4);
    const excludedTagIds=[...new Set(ENGINE.asArray(obj.excludedTagIds).map(x=>String(x||'').trim()).filter(id=>ALLOWED_TAG_SET.has(id)))].slice(0,6);
    const excludedKeywords=[...new Set(ENGINE.asArray(obj.excludedKeywords).map(x=>String(x||'').trim().slice(0,24)).filter(Boolean))].slice(0,6);
    const exclCatSet=new Set(excludedCategoryIds), exclTagSet=new Set(excludedTagIds);
    const categoryIds=[...new Set(ENGINE.asArray(obj.categoryIds).map(x=>String(x||'').trim()).filter(id=>ALLOWED_CATEGORY_SET.has(id)&&!exclCatSet.has(id)))].slice(0,4);
    const tagIds=[...new Set(ENGINE.asArray(obj.tagIds).map(x=>String(x||'').trim()).filter(id=>ALLOWED_TAG_SET.has(id)&&!exclTagSet.has(id)))].slice(0,8);
    const structureTerms=[...new Set(ENGINE.asArray(obj.structureTerms).map(x=>String(x||'').trim().slice(0,20)).filter(Boolean))].slice(0,6);
    const seasonNature=[...new Set(ENGINE.asArray(obj.seasonNature).map(x=>String(x||'').trim().slice(0,20)).filter(Boolean))].slice(0,3);
    const timeWeather=[...new Set(ENGINE.asArray(obj.timeWeather).map(x=>String(x||'').trim().slice(0,20)).filter(Boolean))].slice(0,3);
    const keywords=[...new Set(ENGINE.asArray(obj.keywords).map(x=>String(x||'').trim().slice(0,24)).filter(Boolean))].slice(0,6);
    const commonSummary=String(obj.commonSummary||obj.summary||'').trim().slice(0,180);
    const textVsImageNote=String(obj.textVsImageNote||'').trim().slice(0,180);
    const conflictNote=String(obj.conflictNote||'').trim().slice(0,180);
    const perImageNotes=ENGINE.asArray(obj.perImageNotes).filter(n=>n&&typeof n==='object').slice(0,MAX_IMAGES).map((n,idx)=>({
      imageIndex:Math.max(1,Math.min(MAX_IMAGES,Number(n.imageIndex)||idx+1)),
      summary:String(n.summary||'').trim().slice(0,140),
      distinctFeatures:ENGINE.asArray(n.distinctFeatures).map(x=>String(x||'').trim().slice(0,30)).filter(Boolean).slice(0,4)
    })).filter(n=>n.summary||n.distinctFeatures.length);
    if(!categoryIds.length && !tagIds.length && !structureTerms.length && !keywords.length && !excludedCategoryIds.length && !excludedTagIds.length && !excludedKeywords.length) {
      throw new Error('허용된 공간·태그 ID가 응답에 없습니다.');
    }
    return { region, categoryIds, tagIds, structureTerms, seasonNature, timeWeather, excludedCategoryIds, excludedTagIds, excludedKeywords, keywords, commonSummary, textVsImageNote, conflictNote, perImageNotes };
  }

  async function sendPreparedToGemini(prepared, userQueryText){
    const textTrim=String(userQueryText||'').trim();
    if(!state.aiConsented || !geminiApiKey || (!prepared.length && !textTrim)) return;
    let requestSent=false;
    try{
      const schema={
        type:'object',
        properties:{
          region:{type:'string',enum:['all','metro','outside']},
          categoryIds:{type:'array',items:{type:'string',enum:CATEGORY_IDS}},
          tagIds:{type:'array',items:{type:'string',enum:[...ALLOWED_TAG_SET]}},
          structureTerms:{type:'array',items:{type:'string'}},
          seasonNature:{type:'array',items:{type:'string'}},
          timeWeather:{type:'array',items:{type:'string'}},
          excludedCategoryIds:{type:'array',items:{type:'string',enum:CATEGORY_IDS}},
          excludedTagIds:{type:'array',items:{type:'string',enum:[...ALLOWED_TAG_SET]}},
          excludedKeywords:{type:'array',items:{type:'string'}},
          keywords:{type:'array',items:{type:'string'}},
          commonSummary:{type:'string'},
          textVsImageNote:{type:'string'},
          conflictNote:{type:'string'},
          perImageNotes:{
            type:'array',
            items:{
              type:'object',
              properties:{imageIndex:{type:'integer'},summary:{type:'string'},distinctFeatures:{type:'array',items:{type:'string'}}},
              required:['imageIndex','summary','distinctFeatures']
            }
          }
        },
        required:['region','categoryIds','tagIds','structureTerms','seasonNature','timeWeather','excludedCategoryIds','excludedTagIds','excludedKeywords','keywords','commonSummary','textVsImageNote','conflictNote','perImageNotes']
      };
      const modeDesc = prepared.length && textTrim
        ? `Analyze BOTH the ${prepared.length} reference photo(s) AND the user's Korean search description`
        : (prepared.length ? `Analyze all ${prepared.length} reference photo(s)` : `Analyze the user's Korean search description (no image attached)`);
      const prompt=`${modeDesc} for architectural filming location search using ONLY the allowed schema IDs.
Rules:
1. Extract positive space categoryIds (1-3) and positive composition/light/material tagIds (2-6).
2. Extract architectural structure elements in structureTerms (아트리움, 기둥, 아치, 계단, 복도, 큰 창, 천장, 중정) and 2-5 concise Korean keywords.
3. Estimate seasonNature and timeWeather ONLY if visually evident or stated; otherwise return []. Never claim unverified shooting season/weather as fact.
4. Detect region: "metro", "outside", or "all".
5. CRITICAL NEGATION RULE: Put excluded/negated conditions in excludedCategoryIds, excludedTagIds, or excludedKeywords — NEVER in positive arrays.
6. When both image(s) and user text are provided: explain commonalities and differences in textVsImageNote, and ALWAYS prioritize user text conditions.
7. Describe shared summary in commonSummary, per-image notes in perImageNotes ([] if no images), and conflicts in conflictNote ("" if consistent).${textTrim ? `\n\nUser search description:\n${textTrim}` : ''}`;

      const parts=[{text:prompt}];
      prepared.forEach((p,idx)=>{
        parts.push({text:`참고 이미지 ${idx+1} (원본 순서 ${p.index+1}: ${p.name})`});
        parts.push({inline_data:{mime_type:p.mimeType,data:p.base64}});
      });
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),AI_TIMEOUT_MS);
      requestSent=true;
      const targetLabel = prepared.length && textTrim ? `이미지 ${prepared.length}장+문장` : (prepared.length ? `이미지 ${prepared.length}장` : '자연어 문장');
      aiStatus(`Gemini 3.8 Flash로 ${targetLabel} 정밀 분석 요청 중…`);
      const res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent`,{
        method:'POST',
        headers:{'Content-Type':'application/json','x-goog-api-key':geminiApiKey},
        signal:controller.signal,
        body:JSON.stringify({
          contents:[{parts}],
          generationConfig:{responseMimeType:'application/json',responseJsonSchema:schema,temperature:0.2}
        })
      }).finally(()=>clearTimeout(timer));

      if(!res.ok){
        if(res.status===401||res.status===403) throw new Error('API 키 인증에 실패했습니다 ('+res.status+').');
        if(res.status===429) throw new Error('무료 등급 사용량 한도를 초과했습니다 (429).');
        if(res.status>=500) throw new Error('Gemini 서버 일시 오류입니다 ('+res.status+').');
        throw new Error('Gemini API 응답 오류 ('+res.status+').');
      }
      const data=await res.json();
      const text=data?.candidates?.[0]?.content?.parts?.[0]?.text||'';
      const parsed=validateAiPayload(text);

      state.aiCategories=parsed.categoryIds;
      state.aiTags=parsed.tagIds;
      state.aiStructureTerms=parsed.structureTerms;
      state.aiSeasonTerms=parsed.seasonNature;
      state.aiTimeWeatherTerms=parsed.timeWeather;
      state.aiKeywords=parsed.keywords;
      state.aiExcludedCategories=parsed.excludedCategoryIds;
      state.aiExcludedTags=parsed.excludedTagIds;
      state.aiExcludedKeywords=parsed.excludedKeywords;
      if(!state.regionManual && parsed.region!=='all'){
        state.region=parsed.region;
        const rg=$('faVpsRegion');if(rg)rg.value=parsed.region;
      }
      state.analysisMode='ai';
      state.aiSummary=parsed.commonSummary;
      state.aiTextVsImageNote=parsed.textVsImageNote;
      state.aiConflictNote=parsed.conflictNote;
      state.aiPerImageNotes=parsed.perImageNotes;
      state.aiAnalyzedCount=prepared.length;
      state.aiUsedText=!!textTrim;
      syncChips();renderProfile();renderCriteriaBoard();runSearch({afterAi:true,bypassDedupe:true});
      aiStatus(`Gemini 3.8 Flash ${targetLabel} 분석 완료 · 조건을 직접 조정해 재검색할 수 있습니다.`);
    }catch(err){
      const reason=err&&err.name==='AbortError'?'응답 시간 초과':String(err&&err.message||err);
      state.aiSummary='';state.aiTextVsImageNote='';state.aiConflictNote='';state.aiPerImageNotes=[];state.aiCategories=[];state.aiTags=[];state.aiStructureTerms=[];state.aiSeasonTerms=[];state.aiTimeWeatherTerms=[];state.aiKeywords=[];state.aiExcludedCategories=[];state.aiExcludedTags=[];state.aiExcludedKeywords=[];state.aiAnalyzedCount=0;state.aiUsedText=false;
      runFallbackSearch('');
      aiStatus((requestSent?'외부 전송이 시작된 이후 오류가 발생해 일부 입력이 전송되었을 수 있습니다. ':'')+'사유: '+reason+' · 로컬 분석으로 검색을 계속합니다.');
    }
  }

  async function runGeminiAnalysis(){
    if(state.aiBusy)return;
    const textTrim=String(($('faVpsKeywords')||{}).value||state.query||'').trim();
    state.query=textTrim;
    if(!state.images.length && !textTrim){aiStatus('이미지 또는 검색 문장을 1개 이상 입력하세요.');return;}
    if(!geminiApiKey){runFallbackSearch('개인 Gemini API 키가 없어 로컬 분석을 유지합니다.');return;}
    if(!state.aiConsented){aiStatus('전송 안내 확인 및 동의 체크 후에만 AI 분석을 실행할 수 있습니다.');return;}
    if(typeof navigator!=='undefined' && navigator.onLine===false){
      runFallbackSearch('오프라인 상태입니다. 로컬 분석으로 계속 검색합니다.');return;
    }

    state.pendingAiBatch=null;renderPartialChoice();
    state.aiBusy=true;syncAiControls();
    const total=state.images.length;
    const prepared=[], failed=[];
    try{
      if(total>0){
        for(let i=0;i<total;i++){
          aiStatus(`이미지 ${i+1}/${total}을(를) 768px 이하 JPEG(EXIF 제거)로 순차 준비 중…`);
          const item=state.images[i];
          try{
            const enc=await prepareAiJpeg(item.url);
            prepared.push({index:i,name:item.file.name,...enc});
          }catch(err){
            failed.push({index:i,name:item.file.name,reason:String(err&&err.message||err)});
          }
        }
        if(!prepared.length && !textTrim){
          runFallbackSearch('업로드한 모든 이미지 전처리에 실패해 외부 전송을 중단했습니다. 로컬 분석으로 검색합니다.');
          return;
        }
        if(failed.length){
          state.pendingAiBatch={prepared,failed,userQueryText:textTrim};
          renderPartialChoice();
          aiStatus(`전체 ${total}장 중 ${failed.length}장 전처리 실패 · 아래에서 진행 여부를 선택해 주세요.`);
          return;
        }
      }
      await sendPreparedToGemini(prepared, textTrim);
    }finally{
      state.aiBusy=false;syncAiControls();
    }
  }

  function axisReasonsMarkup(match){
    const ax=match.byAxis||{};
    const parts=[];
    if(ax.categories?.length) parts.push(`<span class="fa-vps-reason-group"><b>공간 유형</b> ${esc(ax.categories.join(', '))}</span>`);
    if(ax.structure?.length) parts.push(`<span class="fa-vps-reason-group"><b>건축 구조</b> ${esc(ax.structure.join(', '))}</span>`);
    if(ax.composition?.length) parts.push(`<span class="fa-vps-reason-group"><b>구도·원근</b> ${esc(ax.composition.join(', '))}</span>`);
    if(ax.materials?.length) parts.push(`<span class="fa-vps-reason-group"><b>재료</b> ${esc(ax.materials.join(', '))}</span>`);
    if(ax.light?.length) parts.push(`<span class="fa-vps-reason-group"><b>빛·조명</b> ${esc(ax.light.join(', '))}</span>`);
    if(ax.palette?.length) parts.push(`<span class="fa-vps-reason-group"><b>색감·분위기</b> ${esc(ax.palette.join(', '))}</span>`);
    if(ax.seasonWeather?.length) parts.push(`<span class="fa-vps-reason-group"><b>계절·날씨</b> ${esc(ax.seasonWeather.join(', '))}</span>`);
    if(ax.keywords?.length) parts.push(`<span class="fa-vps-reason-group"><b>키워드</b> ${esc(ax.keywords.join(', '))}</span>`);

    const coreLine = match.coreMatched?.length ? `<div class="fa-vps-tier-reason is-core"><b>필수·핵심 일치</b>: ${esc(match.coreMatched.join(', '))}</div>` : '';
    const subLine = match.subMatched?.length ? `<div class="fa-vps-tier-reason is-sub"><b>보조 일치</b>: ${esc(match.subMatched.join(', '))}</div>` : '';
    const mismatchLine = match.mismatchedCriteria?.length ? `<div class="fa-vps-tier-reason is-mismatch"><b>불일치</b>: ${esc(match.mismatchedCriteria.slice(0,4).join(', '))}</div>` : '';
    const unverifiedLine = match.unverifiedCriteria?.length
      ? `<div class="fa-vps-missing-axes">데이터 미확인: ${esc(match.unverifiedCriteria.slice(0,3).join(', '))}</div>`
      : (match.missingAxes?.length ? `<div class="fa-vps-missing-axes">미확인·근거 부족: ${esc(match.missingAxes.slice(0,4).join(', '))}</div>` : '');

    return (parts.length?`<div class="fa-vps-reasons">${parts.join('')}</div>`:'') + coreLine + subLine + mismatchLine + unverifiedLine;
  }


  function commentMarkup(row){
    const c = ENGINE.buildRecommendationComment(row, state.lastCriteria || { searchMode: state.searchMode, searchPurpose: state.searchPurpose, analysisMode: state.analysisMode });
    return `<div class="fa-vps-comment-box">
      <div class="fa-vps-comment-head"><b>추천 코멘트</b> <small>${esc(c.sourceLabel)}</small></div>
      <p class="fa-vps-comment-lead">${esc(c.lead)}</p>
      <div class="fa-vps-comment-meta">
        <span><b>핵심</b> ${esc(c.coreText)}</span> · <span><b>보조</b> ${esc(c.subText)}</span><br>
        <span><b>차이</b> ${esc(c.diffText)}</span> · <span><b>미확인</b> ${esc(c.unverifiedText)}</span><br>
        <span><b>근거</b> ${esc(c.evidenceText)}</span>
      </div>
    </div>`;
  }
  function evalMarkup(placeId){
    const evMap = getCurrentSessionEvalMap();
    const cur = evMap[placeId] || {};
    const btns = EVAL_RATINGS.map(r => `<button type="button" class="fa-vps-eval-btn ${cur.rating===r.score?'is-active':''}" data-vps-rate="${esc(placeId)}:${r.score}" aria-pressed="${cur.rating===r.score}">${esc(r.label)}</button>`).join('');
    return `<div class="fa-vps-eval-box" data-vps-eval-place="${esc(placeId)}">
      <div class="fa-vps-eval-btns">${btns}</div>
      <input type="text" class="input fa-vps-eval-note" data-vps-note="${esc(placeId)}" value="${esc(cur.comment||'')}" placeholder="평가 메모 (예: 건축 구조는 비슷하지만 재료는 다름)">
    </div>`;
  }

  function resultCard(row,index){
    const p=row.place,m=row.match;
    const photoState=resolvePlacePhotoState(p);
    const location=[p.regionDetail||p.region,p.category].filter(Boolean).join(' · ');
    const proof=m.provenReferences.slice(0,2),ideas=m.inspirationReferences.slice(0,2);
    const proofText=proof.length?`<div class="fa-vps-evidence">실제 촬영사례 확인 (${m.provenReferences.length}건): ${proof.map(x=>esc(x.title)).join(' · ')}</div>`:'';
    const ideaText=ideas.length?`<p class="fa-vps-reference-note">일반 시각 참고자료 (${m.inspirationReferences.length}건): ${ideas.map(x=>esc(x.title)).join(' · ')} · 실제 촬영 확인과 구분</p>`:'';
    const dataOnlyText=(!proof.length&&!ideas.length)?`<p class="fa-vps-reference-note">장소 데이터 기반 추천 · 촬영사례 연결 없음</p>`:'';

    const mediaBadgeClass = photoState.isVerified ? 'is-verified' : (photoState.url ? 'is-ref' : 'is-empty');
    const fallbacksAttr = photoState.fallbackUrls && photoState.fallbackUrls.length ? ` data-vps-fallbacks="${esc(JSON.stringify(photoState.fallbackUrls))}"` : '';
    const imageMarkup = photoState.url
      ? `<img src="${esc(photoState.url)}" alt="${esc(p.name)} 장소 사진" loading="lazy" referrerpolicy="origin" data-vps-img="1"${fallbacksAttr}><div class="fa-vps-photo-fallback" hidden>실제 이미지<br>로딩 실패</div>`
      : `<div class="fa-vps-photo-fallback">${esc(photoState.badge)}</div>`;

    const focusImg = state.images[state.focusImageIndex] || state.images[0] || null;
    const refThumb = focusImg && photoState.url
      ? `<div class="fa-vps-side-compare" title="업로드 참고 이미지와 장소 사진 나란히 비교"><img src="${esc(focusImg.url)}" alt="참고"><span>vs</span><img src="${esc(photoState.url)}" alt="장소" onerror="this.style.display='none'"></div>`
      : '';

    const pixBadge = focusImg
      ? (m.pixelComparisonStatus === 'probed' && m.pixelVisualSimilarity != null
          ? `<span class="fa-vps-score-pill">픽셀 특징 참고 ${m.pixelVisualSimilarity}%</span>`
          : `<span class="fa-vps-score-pill is-unprobed" data-vps-pix-pid="${esc(p.id)}">픽셀 비교 대기</span>`)
      : '';

    const confClass = m.tier === 'high' ? 'is-high' : ((m.tier === 'color-only' || m.tier === 'unverified-req') ? 'is-low' : 'is-mid');
    return `<article class="fa-vps-card ${m.tier==='color-only'?'is-color-only':''}">
      <div class="fa-vps-card-media-wrap">
        <div class="fa-vps-card-media">${imageMarkup}</div>
        <span class="fa-vps-photo-state ${mediaBadgeClass}">${esc(photoState.badge)}</span>
        ${refThumb}
      </div>
      <div class="fa-vps-card-copy">
        <div class="fa-vps-card-badges">
          <span class="fa-vps-match-count">유사도 순위 #${index+1} (점수 ${m.similarityScore})</span>
          <span class="fa-vps-conf-badge ${confClass}">근거 신뢰도 ${esc(m.evidenceLevel||'보통')} · ${esc(m.confidenceLabel)}</span>
          ${pixBadge}
        </div>
        <h4>${esc(p.name)}</h4>
        <div class="fa-vps-card-meta">${esc(location||'지역·유형 미등록')}</div>
        ${axisReasonsMarkup(m)}
        ${commentMarkup(row)}
        ${proofText}${ideaText}${dataOnlyText}
        ${evalMarkup(p.id)}
        <div class="fa-vps-card-actions"><button type="button" class="btn btn-primary" data-vps-open="${esc(p.id)}">상세·촬영 조건 확인</button><button type="button" class="btn btn-outline" data-compare="${esc(p.id)}">비교에 담기</button></div>
      </div>
    </article>`;
  }

  function renderTierSection(title, subtitle, rows, startIndex){
    if(!rows.length) return '';
    return `<section class="fa-vps-tier-section">
      <div class="fa-vps-tier-head"><strong>${esc(title)} (${rows.length}곳)</strong><small>${esc(subtitle)}</small></div>
      <div class="fa-vps-result-list">${rows.map((r,i)=>resultCard(r,startIndex+i)).join('')}</div>
    </section>`;
  }


  function renderResultsFromState(){
    const host=$('faVpsResults');if(!host)return;
    const baseRows = state.results || [];
    if(!baseRows.length) return;
    const rows = state.evalRankApplied ? rerankWithSessionEvaluations(baseRows) : baseRows;
    const highRows = rows.filter(r => r.match.tier === 'high');
    const genRows = rows.filter(r => r.match.tier === 'general');
    const altRows = rows.filter(r => r.match.tier === 'alternative');
    const colorRows = rows.filter(r => r.match.tier === 'color-only');
    const unvRows = rows.filter(r => r.match.tier === 'unverified-req');

    const purposeName = state.searchPurpose === 'place' ? '장소·공간 중심' : (state.searchPurpose === 'mood' ? '사진 분위기 중심' : '종합 검색');
    const modeText=(state.analysisMode==='ai'
      ? (state.aiAnalyzedCount && state.aiUsedText ? `Gemini 3.8 Flash 복합 (${state.aiAnalyzedCount}장+문장)` : (state.aiAnalyzedCount ? `Gemini 3.8 Flash (${state.aiAnalyzedCount}장)` : 'Gemini 3.8 Flash 자연어'))
      : `${getCatalogCount()}개 실데이터·로컬 기준`) + ` · ${purposeName}`;

    const evalCount = Object.keys(getCurrentSessionEvalMap()).length;
    const evalToolbar = `<div class="fa-vps-eval-toolbar">
      <button type="button" class="btn btn-outline fa-vps-eval-action" id="faVpsApplyEvalRank" ${evalCount?'':'disabled'}>${state.evalRankApplied?'원래 순위로 보기':'내 평가 반영해 현재 결과 재정렬'} (${evalCount})</button>
      <button type="button" class="btn btn-ghost fa-vps-eval-action" id="faVpsSaveEvalLocal" ${evalCount?'':'disabled'}>이 세션 평가 저장(선택)</button>
      <button type="button" class="btn btn-ghost fa-vps-eval-action" id="faVpsClearEvalLocal">평가 초기화</button>
    </div>`;

    const totalMatched = Math.max(rows.length, (state.allRankedRows && state.allRankedRows.length) || 0);
    const catalogTotal = getCatalogCount();
    const imgRefCount = state.imageRefCount || 0;
    const hasImgRef = !!(state.images.length || state.analysisMode === 'ai') && imgRefCount > 0 && imgRefCount < catalogTotal;
    const activeTaxLabels = [];
    const taxSum = ENGINE.getCatalogTaxonomySummary(getPlaces(), getReferences());
    const taxNodeById = new Map();
    if (taxSum && Array.isArray(taxSum.groups)) taxSum.groups.forEach(g => (g.nodes||[]).forEach(n => taxNodeById.set(n.id, n)));
    Object.entries(state.taxSelections || {}).forEach(([nid, mode]) => {
      if (!mode || mode === 'none') return;
      const n = taxNodeById.get(nid);
      const mKo = mode === 'required' ? '필수' : (mode === 'core' ? '핵심' : (mode === 'sub' ? '보조' : '제외'));
      activeTaxLabels.push(`${n ? n.label : nid}(${mKo})`);
    });
    const appliedSummary = activeTaxLabels.length ? `적용 조건: ${activeTaxLabels.join(', ')}` : '적용 조건: 이미지·문장·기본 기준';
    const shownSuffix = totalMatched > rows.length ? ` (상위 ${rows.length}곳 표시)` : '';
    let headCountText = '';
    if (hasImgRef) {
      headCountText = activeTaxLabels.length
        ? `전체 ${catalogTotal}곳 (이미지 분석 참고 후보 ${imgRefCount}곳) → 필터 적용 후 ${totalMatched}곳${shownSuffix}`
        : `전체 ${catalogTotal}곳 중 이미지 분석 참고 후보 ${totalMatched}곳${shownSuffix}`;
    } else {
      headCountText = activeTaxLabels.length
        ? `전체 ${catalogTotal}곳 → 필터 적용 후 ${totalMatched}곳${shownSuffix}`
        : `전체 ${catalogTotal}곳 중 일치 후보 ${totalMatched}곳${shownSuffix}`;
    }

    let relaxHtml = '';
    if (totalMatched > 0 && totalMatched <= 3 && activeTaxLabels.length >= 2 && typeof ENGINE.suggestRelaxations === 'function' && state.lastCriteria) {
      const relaxList = ENGINE.suggestRelaxations(getPlaces(), state.lastCriteria, getReferences());
      if (relaxList.length) {
        relaxHtml = `<div class="fa-vps-relax-hint"><strong>결과가 적어 완화할 수 있는 조건을 안내합니다:</strong><div class="fa-vps-relax-actions">${relaxList.map(r => `<button type="button" class="btn btn-outline fa-vps-rare-btn" data-vps-remove-tax="${esc(r.nodeId)}">'${esc(r.label)}(${esc(r.modeKo)})' 해제 → ${r.resultingCount}곳</button>`).join('')}</div></div>`;
      }
    }
    const showMoreHtml = totalMatched > rows.length
      ? `<div class="fa-vps-show-more-wrap"><button type="button" class="btn btn-outline" id="faVpsShowMore">검색 결과 더 보기 (+${Math.min(12, totalMatched - rows.length)}곳 · ${rows.length}/${totalMatched})</button></div>`
      : '';

    host.innerHTML=`<div class="fa-vps-results-head"><strong>${esc(headCountText)}</strong><small>${esc(modeText)} · ${esc(appliedSummary)}</small></div>${evalToolbar}${relaxHtml}`
      + renderTierSection('상위 정밀 추천', '필수·핵심·다축 일치 근거가 확인된 장소', highRows, 0)
      + renderTierSection('일반 참고 후보', '일부 축 또는 텍스트·데이터 근거 일치', genRows, highRows.length)
      + renderTierSection('가장 가까운 대체 후보 (보유 데이터 최적)', '전체 교집합은 아니나 일부 핵심 조건이 일치하는 대체 장소', altRows, highRows.length + genRows.length)
      + renderTierSection('색감만 일치 (하위 참고)', '공간·구조 근거 미확인 · 색감·톤만 유사', colorRows, highRows.length + genRows.length + altRows.length)
      + renderTierSection('근거 미확인 후보', '필수 조건에 해당하는 데이터가 장소 기록에 없는 후보', unvRows, highRows.length + genRows.length + altRows.length + colorRows.length)
      + showMoreHtml;

    host.querySelectorAll('img[data-vps-img]').forEach(img => {
      img.addEventListener('error', () => {
        const curSrc = img.getAttribute('src') || '';
        if (curSrc) state.failedImageUrls.add(curSrc);
        let q = [];
        try { q = JSON.parse(img.getAttribute('data-vps-fallbacks') || '[]'); } catch(_e){}
        const nextUrl = q.find(u => u && !state.failedImageUrls.has(u));
        if (nextUrl) {
          img.setAttribute('data-vps-fallbacks', JSON.stringify(q.filter(u => u !== nextUrl)));
          img.setAttribute('src', nextUrl);
          return;
        }
        img.style.display='none';
        const fb=img.nextElementSibling;if(fb)fb.hidden=false;
        const badge=img.closest('.fa-vps-card-media-wrap')?.querySelector('.fa-vps-photo-state');
        if(badge){badge.textContent='실제 이미지 로딩 실패';badge.className='fa-vps-photo-state is-empty';}
      });
    });
    const focusImg = state.images[state.focusImageIndex] || state.images[0] || null;
    if (focusImg && focusImg.profile && typeof ENGINE.compareVisualVectors === 'function') {
      rows.forEach(r => {
        const ps = resolvePlacePhotoState(r.place);
        const pill = host.querySelector(`[data-vps-pix-pid="${CSS.escape(r.place.id)}"]`);
        if (!ps.url) {
          if (pill) pill.textContent = '비교 이미지 없음';
          return;
        }
        probePlaceImageVector(ps.url).then(vec => {
          if (!vec) {
            r.match.pixelComparisonStatus = 'cors-blocked';
            if (pill) pill.textContent = '픽셀 비교 미측정(CORS)';
            return;
          }
          const cmp = ENGINE.compareVisualVectors(focusImg.profile, vec);
          r.match.pixelVisualSimilarity = cmp.score;
          r.match.pixelComparisonStatus = cmp.status;
          if (pill && cmp.score != null) {
            pill.classList.remove('is-unprobed');
            pill.textContent = `픽셀 특징 참고 ${cmp.score}%`;
          }
        });
      });
    }
    status(`검색 완료 (${modeText}) · 정밀 ${highRows.length} · 일반 ${genRows.length} · 대체 ${altRows.length} · 색감 ${colorRows.length}`);
  }

  function computeVpsInputSig(){
    try{
      return JSON.stringify({
        q: String(($('faVpsKeywords')||{}).value||state.query||'').trim(),
        r: String(($('faVpsRegion')||{}).value||state.region||'all'),
        p: state.searchPurpose||'',
        m: state.searchMode||'',
        a: state.analysisMode||'',
        img: (state.images||[]).length,
        t: [...(state.selectedTags||[])].sort(),
        c: [...(state.selectedCategories||[])].sort(),
        tx: state.taxSelections||{},
        ap: state.axisPriority||{}
      });
    }catch(_e){return '';}
  }
  function runFallbackSearch(msg){
    if(msg) aiStatus(msg);
    state.analysisMode = state.palette ? 'local' : 'none';
    renderProfile();
    runSearch({fromFallback:true,bypassDedupe:true});
  }
  function runSearch(options){
    options = options || {};
    const _bypassDedupe = !!(options.fromButton || options.force || options.bypassDedupe || options.afterAi || options.afterFallback || options.fromFallback || options.afterLibraryLoad);
    const _sig = computeVpsInputSig();
    if(!_bypassDedupe && _sig && state.hasSearched && state._lastVpsSig === _sig){
      return;
    }
    state._lastVpsSig = _sig;
    const searchBtn=$('faVpsSearch');
    const restoreBtn = () => {
      if (searchBtn) {
        delete searchBtn.dataset.vpsBusy;
        searchBtn.disabled = false;
        searchBtn.removeAttribute('aria-busy');
        searchBtn.textContent = state.searchBtnLabel || '선택 기준으로 장소 찾기';
      }
    };
    const rawQuery=String(($('faVpsKeywords')||{}).value||'').trim();
    state.query=rawQuery;
    let region=String(($('faVpsRegion')||{}).value||state.region||'all');
    const parsedLocal=ENGINE.parseLocalNaturalQuery(rawQuery);
    if(!state.regionManual && region==='all' && parsedLocal.detectedRegion){
      region=parsedLocal.detectedRegion;
      state.region=region;
      const rg=$('faVpsRegion');if(rg)rg.value=region;
    }else{
      state.region=region;
    }

    const tagIds=[...state.selectedTags],categoryIds=[...state.selectedCategories];
    const aiTagIds=state.analysisMode==='ai'?state.aiTags:[];
    const aiCategoryIds=state.analysisMode==='ai'?state.aiCategories:[];
    const inferredTagIds=[...new Set([...(state.inferredHints?.tagIds||[]), ...(parsedLocal.inferredTagIds||[])])];
    const inferredCategoryIds=parsedLocal.inferredCategoryIds||[];
    const inferredDetails=state.inferredHints?.details||[];
    const structureTerms=state.analysisMode==='ai'
      ? [...new Set([...state.aiStructureTerms, ...(parsedLocal.structureTerms||[])])]
      : (parsedLocal.structureTerms||[]);
    const seasonTerms=[...new Set([...state.selectedSeasonTerms, ...(state.analysisMode==='ai'?state.aiSeasonTerms:[])])];
    const timeWeatherTerms=[...new Set([...state.selectedTimeWeatherTerms, ...(state.analysisMode==='ai'?state.aiTimeWeatherTerms:[])])];
    const effectiveQuery = state.analysisMode==='ai' && state.aiKeywords.length
      ? [...new Set([...state.aiKeywords, ...ENGINE.tokens(parsedLocal.positiveQuery)])].join(' ')
      : parsedLocal.positiveQuery;
    const excludedCategoryIds = state.analysisMode==='ai'
      ? [...new Set([...state.aiExcludedCategories, ...(parsedLocal.excludedCategoryIds||[])])]
      : (parsedLocal.excludedCategoryIds||[]);
    const excludedTagIds = state.analysisMode==='ai'
      ? [...new Set([...state.aiExcludedTags, ...(parsedLocal.excludedTagIds||[])])]
      : (parsedLocal.excludedTagIds||[]);
    const excludedKeywords = state.analysisMode==='ai'
      ? [...new Set([...state.aiExcludedKeywords, ...parsedLocal.excludedKeywords])]
      : parsedLocal.excludedKeywords;
    const hasTaxSel = Object.keys(state.taxSelections).length > 0;

    if(!hasTaxSel&&!effectiveQuery&&!tagIds.length&&!categoryIds.length&&!aiTagIds.length&&!aiCategoryIds.length&&!inferredTagIds.length&&!inferredCategoryIds.length&&!structureTerms.length&&!seasonTerms.length&&!timeWeatherTerms.length&&!excludedKeywords.length){
      status(`${getCatalogCount()}개 분류 항목, 참고 이미지 또는 자연어 문장 중 한 가지 이상을 입력·선택하세요.`);return;
    }
    const criteria={
      taxSelections:state.taxSelections,
      searchPurpose:state.searchPurpose,
      searchMode:state.searchMode,
      axisPriority:state.axisPriority,
      query:effectiveQuery, region, tagIds, categoryIds, aiTagIds, aiCategoryIds,
      inferredTagIds, inferredCategoryIds, inferredDetails, structureTerms,
      seasonTerms, timeWeatherTerms,
      excludedCategoryIds, excludedTagIds, excludedKeywords, categories:getCategories()
    };
    const host=$('faVpsResults');if(!host)return;
    if(!window.__faEditorialLibraryFullLoaded&&typeof window.__faEnsureEditorialReferenceLibrary==='function'){
      if (searchBtn) { searchBtn.dataset.vpsBusy='1'; searchBtn.disabled=true; searchBtn.setAttribute('aria-busy','true'); searchBtn.textContent='참고자료 불러오는 중…'; }
      status('에디토리얼 참고자료 데이터를 불러오는 중입니다…');
      window.__faEnsureEditorialReferenceLibrary().then((ok)=>{
        if(!ok) window.__faEditorialLibraryFullLoaded=true;
        restoreBtn();
        runSearch(Object.assign({}, options, {afterLibraryLoad:true, bypassDedupe:true}));
      }).catch(()=>{
        window.__faEditorialLibraryFullLoaded=true;
        restoreBtn();
        runSearch(Object.assign({}, options, {afterLibraryLoad:true, bypassDedupe:true}));
      });
      return;
    }
    const executeSearch = () => {
      try {
        const places=getPlaces(), refs=getReferences();
        state.searchSessionId = 'sess-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,6);
        state.lastCriteria = { ...criteria, analysisMode: state.analysisMode };
        state.evalRankApplied = false;
        if (!options.keepLimit) state.displayLimit = 12;

        // Preserve base candidate pool before taxonomy filters
        const baseCriteria = { ...criteria, taxSelections: {} };
        const hasBaseNonTax = !!(baseCriteria.query || baseCriteria.tagIds.length || baseCriteria.categoryIds.length || baseCriteria.aiTagIds.length || baseCriteria.aiCategoryIds.length || baseCriteria.inferredTagIds.length || baseCriteria.inferredCategoryIds.length || baseCriteria.structureTerms.length || baseCriteria.seasonTerms.length || baseCriteria.timeWeatherTerms.length || baseCriteria.excludedKeywords.length);
        const basePool = hasBaseNonTax ? ENGINE.rankPlaces(places, baseCriteria, refs, getTaxonomy(), 1000) : places.filter(p => ENGINE.regionMatches(p, criteria.region));
        state.catalogTotalCount = getCatalogCount();
        state.baseCandidatePool = basePool;
        state.baseTotalCount = state.catalogTotalCount;
        state.imageRefCount = (state.images.length || state.analysisMode === 'ai') ? basePool.length : 0;

        const allRows=ENGINE.rankPlaces(places,criteria,refs,getTaxonomy(),1000);
        state.allRankedRows=allRows;
        const rows=allRows.slice(0, state.displayLimit || 12);
        state.results=rows;state.hasSearched=true;
        if(!rows.length){
          const diag = ENGINE.explainZeroResults(places, criteria, refs);
          const relaxList = typeof ENGINE.suggestRelaxations === 'function' ? ENGINE.suggestRelaxations(places, criteria, refs) : [];
          const relaxHtml = relaxList.length ? `<div class="fa-vps-relax-actions" style="margin-top:8px">${relaxList.map(r => `<button type="button" class="btn btn-outline fa-vps-rare-btn" data-vps-remove-tax="${esc(r.nodeId)}">'${esc(r.label)}(${esc(r.modeKo)})' 해제 → ${r.resultingCount}곳</button>`).join('')}</div>` : '';
          host.innerHTML=`<div class="fa-vps-empty">${esc(diag)}${relaxHtml}</div>`;
          status('일치하는 장소가 없습니다 (0곳). 조건을 완화해 다시 검색해 보세요.');
        } else {
          renderResultsFromState();
        }
        renderAdaptiveBoard();
        if (options.scrollToResults && typeof host.scrollIntoView === 'function') {
          try { host.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch(_e){}
        }
      } catch (err) {
        console.error('[FRAME ATLAS VisualSearch]', err);
        const msg = (err && err.message) ? err.message : '알 수 없는 오류';
        host.innerHTML=`<div class="fa-vps-empty">검색 실행 중 오류가 발생했습니다: ${esc(msg)}</div>`;
        status('검색 실행 중 오류가 발생했습니다: ' + msg);
      } finally {
        restoreBtn();
      }
    };
    if (options.fromButton && typeof setTimeout === 'function') {
      if (searchBtn) { searchBtn.dataset.vpsBusy='1'; searchBtn.disabled=true; searchBtn.setAttribute('aria-busy','true'); searchBtn.textContent=`${getCatalogCount()}개 장소 검색 중…`; }
      status(`선택한 조건으로 ${getCatalogCount()}개 장소를 다시 계산하는 중입니다…`);
      setTimeout(executeSearch, 0);
    } else {
      executeSearch();
    }
  }

  function stopVoice(){
    if(activeSpeech){try{activeSpeech.stop();}catch(_e){} activeSpeech=null;}
    state.voiceListening=false;syncAiControls();
  }

  async function toggleVoiceInput(){
    if(!state.voiceChecked) await detectLocalSpeechSupport();
    const Ctor=getSpeechCtor();
    if(!Ctor || !state.voiceLocalSupported){
      status('로컬 온디바이스 음성인식이 지원되지 않아 비활성화되었습니다. 키보드 받아쓰기(마이크)를 이용해 주세요.');
      return;
    }
    if(state.voiceListening){stopVoice();return;}
    try{
      const rec=new Ctor();
      rec.lang='ko-KR';rec.interimResults=false;rec.maxAlternatives=1;
      rec.processLocally=true;
      activeSpeech=rec;state.voiceListening=true;syncAiControls();
      status('로컬 온디바이스 음성 인식 중입니다. 촬영 장면을 말씀하시면 문장으로 변환됩니다…');
      rec.onresult=ev=>{
        const transcript=String(ev?.results?.[0]?.[0]?.transcript||'').trim();
        if(transcript){
          const inp=$('faVpsKeywords');
          const prev=String(inp&&inp.value||state.query||'').trim();
          const next=prev?(prev+' '+transcript):transcript;
          state.query=next;if(inp)inp.value=next;
          syncAiControls();
          status('음성이 문장으로 변환되었습니다. 내용을 확인·수정한 뒤 검색하세요.');
        }
      };
      rec.onerror=()=>{stopVoice();status('로컬 음성 인식을 사용할 수 없어 키보드 받아쓰기 또는 직접 입력을 이용해 주세요.');};
      rec.onend=()=>{activeSpeech=null;state.voiceListening=false;syncAiControls();};
      rec.start();
    }catch(_err){stopVoice();status('로컬 음성 인식을 시작할 수 없습니다. 키보드 받아쓰기를 이용해 주세요.');}
  }

  function resetSearch(options){
    options=options||{};
    stopVoice();
    state.images.forEach(x=>{try{URL.revokeObjectURL(x.url);}catch(_e){}});
    state.images=[];state.palette=null;state.inferredHints={tagIds:[],details:[]};
    state.analysisMode='none';state.aiSummary='';state.aiConflictNote='';state.aiTextVsImageNote='';state.aiPerImageNotes=[];
    state.aiCategories=[];state.aiTags=[];state.aiStructureTerms=[];state.aiSeasonTerms=[];state.aiTimeWeatherTerms=[];state.aiKeywords=[];state.aiExcludedCategories=[];state.aiExcludedTags=[];state.aiExcludedKeywords=[];state.aiAnalyzedCount=0;state.aiUsedText=false;
    state.pendingAiBatch=null;renderPartialChoice();
    state.searchPurpose='balanced';state.searchMode='similar';
    state.taxSelections={};state.taxBrushMode='core';state.showRareTax=false;
    Object.keys(state.axisPriority).forEach(k=>{state.axisPriority[k]='auto';});
    state.selectedTags.clear();state.selectedCategories.clear();state.selectedSeasonTerms.clear();state.selectedTimeWeatherTerms.clear();
    state.baseCandidatePool=[];state.baseTotalCount=getCatalogCount();state.catalogTotalCount=getCatalogCount();state.imageRefCount=0;state.displayLimit=12;state.allRankedRows=[];state.adaptiveData=null;
    state.results=[];state.hasSearched=false;state.query='';state.region='all';state.regionManual=false;
    const kw=$('faVpsKeywords');if(kw)kw.value='';const rg=$('faVpsRegion');if(rg)rg.value='all';const input=$('faVpsFiles');if(input)input.value='';
    renderPreviews();renderProfile();renderDynamicTaxonomyBoard();renderAdaptiveBoard();renderCriteriaBoard();renderPurposeButtons();syncChips();
    const host=$('faVpsResults');if(host)host.innerHTML='<div class="fa-vps-empty">항목을 선택하거나 이미지를 올리면 조건에 맞는 촬영 후보를 찾습니다.</div>';
    if(!options.silent)status('이미지·문장·분류 조건을 초기화했습니다.');
  }
  window.FRAME_ATLAS_VISUAL_PLACE_SEARCH_RESET=()=>resetSearch({silent:true});
  window.FRAME_ATLAS_VISUAL_EVALUATIONS_LOAD=loadSavedEvaluationsOptIn;

  async function onClick(e){
    try {
    const choose=e.target.closest&&e.target.closest('#faVpsChooseFiles');if(choose){$('faVpsFiles')?.click();return;}
    const voice=e.target.closest&&e.target.closest('#faVpsVoiceBtn');if(voice){toggleVoiceInput();return;}
    const brush=e.target.closest&&e.target.closest('[data-vps-brush]');if(brush){state.taxBrushMode=brush.dataset.vpsBrush||'core';renderDynamicTaxonomyBoard();return;}
    const toggleRare=e.target.closest&&e.target.closest('#faVpsToggleRare');if(toggleRare){state.showRareTax=!state.showRareTax;renderDynamicTaxonomyBoard();return;}
    const taxNode=e.target.closest&&e.target.closest('[data-vps-taxnode]');if(taxNode){
      const id=taxNode.dataset.vpsTaxnode;
      if(state.taxSelections[id]===state.taxBrushMode) delete state.taxSelections[id];
      else state.taxSelections[id]=state.taxBrushMode;
      renderDynamicTaxonomyBoard();
      renderAdaptiveBoard();
      return;
    }
    const purpose=e.target.closest&&e.target.closest('[data-vps-purpose]');if(purpose){state.searchPurpose=purpose.dataset.vpsPurpose||'balanced';renderPurposeButtons();if(state.hasSearched)runSearch();return;}
    const smode=e.target.closest&&e.target.closest('[data-vps-smode]');if(smode){state.searchMode=smode.dataset.vpsSmode||'similar';renderPurposeButtons();renderDynamicTaxonomyBoard();if(state.hasSearched)runSearch();return;}
    const prio=e.target.closest&&e.target.closest('[data-vps-axis][data-vps-prio]');if(prio){
      const ax=prio.dataset.vpsAxis, lv=prio.dataset.vpsPrio;
      if(ax&&lv){state.axisPriority[ax]=lv;renderCriteriaBoard();if(state.hasSearched)runSearch();}
      return;
    }
    const tag=e.target.closest&&e.target.closest('[data-vps-tag]');if(tag){const id=tag.dataset.vpsTag;state.selectedTags.has(id)?state.selectedTags.delete(id):state.selectedTags.add(id);syncChips();return;}
    const category=e.target.closest&&e.target.closest('[data-vps-category]');if(category){const id=category.dataset.vpsCategory;state.selectedCategories.has(id)?state.selectedCategories.delete(id):state.selectedCategories.add(id);syncChips();return;}
    const season=e.target.closest&&e.target.closest('[data-vps-season]');if(season){const val=season.dataset.vpsSeason;state.selectedSeasonTerms.has(val)?state.selectedSeasonTerms.delete(val):state.selectedSeasonTerms.add(val);syncChips();return;}
    const tw=e.target.closest&&e.target.closest('[data-vps-tw]');if(tw){const val=tw.dataset.vpsTw;state.selectedTimeWeatherTerms.has(val)?state.selectedTimeWeatherTerms.delete(val):state.selectedTimeWeatherTerms.add(val);syncChips();return;}
    const remove=e.target.closest&&e.target.closest('[data-vps-remove]');if(remove){removeImage(Number(remove.dataset.vpsRemove));return;}
    const saveKey=e.target.closest&&e.target.closest('#faVpsSaveKey');if(saveKey){const inp=$('faVpsGeminiKey');const val=String(inp&&inp.value||'').trim();if(!val){aiStatus('API 키를 입력하세요.');return;}geminiApiKey=val;if(inp)inp.value='';syncAiControls();aiStatus('개인 API 키를 브라우저 메모리에 적용했습니다(새로고침 시 삭제).');return;}
    const clearKey=e.target.closest&&e.target.closest('#faVpsClearKey');if(clearKey){geminiApiKey='';const inp=$('faVpsGeminiKey');if(inp)inp.value='';syncAiControls();aiStatus('메모리에서 API 키를 삭제했습니다. 로컬 분석만 사용합니다.');return;}
    const runAi=e.target.closest&&e.target.closest('#faVpsRunAi');if(runAi){runGeminiAnalysis();return;}
    const proceedPartial=e.target.closest&&e.target.closest('#faVpsAiProceedPartial');if(proceedPartial){
      if(!state.pendingAiBatch||state.aiBusy)return;
      const batch=state.pendingAiBatch;state.pendingAiBatch=null;renderPartialChoice();
      state.aiBusy=true;syncAiControls();
      try{await sendPreparedToGemini(batch.prepared, batch.userQueryText);}finally{state.aiBusy=false;syncAiControls();}
      return;
    }
    const cancelPartial=e.target.closest&&e.target.closest('#faVpsAiCancelPartial');if(cancelPartial){
      state.pendingAiBatch=null;renderPartialChoice();
      aiStatus('일부 이미지 전처리 실패로 AI 분석을 취소했습니다. 로컬 분석을 유지합니다.');
      return;
    }
    const rateBtn=e.target.closest&&e.target.closest('[data-vps-rate]');if(rateBtn){
      const [pid, scStr] = String(rateBtn.dataset.vpsRate||'').split(':');
      const sc = Number(scStr);
      if(pid && sc){
        const evMap=getCurrentSessionEvalMap();
        const cur=evMap[pid]||{placeId:pid,sessionId:state.searchSessionId};
        if(cur.rating===sc) delete cur.rating; else { cur.rating=sc; cur.label=(EVAL_RATINGS.find(r=>r.score===sc)||{}).label||''; }
        cur.updatedAt=new Date().toISOString();
        evMap[pid]=cur;
        renderResultsFromState();
      }
      return;
    }
    const applyRank=e.target.closest&&e.target.closest('#faVpsApplyEvalRank');if(applyRank){state.evalRankApplied=!state.evalRankApplied;renderResultsFromState();return;}
    const saveEval=e.target.closest&&e.target.closest('#faVpsSaveEvalLocal');if(saveEval){saveEvaluationsOptIn();return;}
    const clearEval=e.target.closest&&e.target.closest('#faVpsClearEvalLocal');if(clearEval){clearSavedEvaluationsOptIn();return;}
    const search=e.target.closest&&e.target.closest('#faVpsSearch');if(search){e.preventDefault();runSearch({fromButton:true,scrollToResults:true});return;}
    const reset=e.target.closest&&e.target.closest('#faVpsReset');if(reset){resetSearch();return;}
    const focusImgBtn=e.target.closest&&e.target.closest('[data-vps-focus-img]');if(focusImgBtn){
      const idx=Number(focusImgBtn.dataset.vpsFocusImg);
      if(Number.isFinite(idx) && idx>=0 && idx<state.images.length){
        state.focusImageIndex=idx;
        updateLocalAnalysis();
        renderPreviews();
        if(state.hasSearched) runSearch();
      }
      return;
    }
    const adaptiveNode=e.target.closest&&e.target.closest('[data-vps-adaptive-node]');if(adaptiveNode){
      const nid=adaptiveNode.dataset.vpsAdaptiveNode;
      if(nid){
        const brush = state.taxBrushMode || 'core';
        if(state.taxSelections[nid] === brush) delete state.taxSelections[nid];
        else state.taxSelections[nid] = brush;
        renderDynamicTaxonomyBoard();
        renderAdaptiveBoard();
        runSearch();
      }
      return;
    }
    const removeTax=e.target.closest&&e.target.closest('[data-vps-remove-tax]');if(removeTax){
      const nid=removeTax.dataset.vpsRemoveTax;
      if(nid && state.taxSelections[nid]){
        delete state.taxSelections[nid];
        renderDynamicTaxonomyBoard();
        renderAdaptiveBoard();
        if(state.images.length || String(state.query||'').trim() || Object.keys(state.taxSelections).length || state.selectedTags.size || state.selectedCategories.size){
          runSearch();
        } else {
          state.allRankedRows=[]; state.results=[]; state.hasSearched=false;
          const host=$('faVpsResults');if(host)host.innerHTML='<div class="fa-vps-empty">항목을 선택하거나 이미지를 올리면 조건에 맞는 촬영 후보를 찾습니다.</div>';
          status('선택한 필터를 해제했습니다.');
        }
      }
      return;
    }
    const clearFilters=e.target.closest&&e.target.closest('#faVpsClearFilters');if(clearFilters){
      state.taxSelections={};
      renderDynamicTaxonomyBoard();
      renderAdaptiveBoard();
      if(state.images.length || String(state.query||'').trim() || state.selectedTags.size || state.selectedCategories.size){
        runSearch();
      } else {
        state.allRankedRows=[]; state.results=[]; state.hasSearched=false;
        const host=$('faVpsResults');if(host)host.innerHTML='<div class="fa-vps-empty">항목을 선택하거나 이미지를 올리면 조건에 맞는 촬영 후보를 찾습니다.</div>';
        status('적응형 필터를 초기화했습니다.');
      }
      return;
    }
    const showMore=e.target.closest&&e.target.closest('#faVpsShowMore');if(showMore){
      state.displayLimit = (state.displayLimit || 12) + 12;
      state.results = (state.allRankedRows || []).slice(0, state.displayLimit);
      renderResultsFromState();
      return;
    }
    const clear=e.target.closest&&e.target.closest('#faVpsClearImages');if(clear){
      state.images.forEach(x=>{try{URL.revokeObjectURL(x.url);}catch(_e){}});
      const fi=$('faVpsFileInput');if(fi)fi.value='';
      state.images=[];state.focusImageIndex=0;state.palette=null;state.inferredHints={tagIds:[],details:[]};state.adaptiveData=null;
      state.analysisMode='none';state.aiSummary='';state.aiConflictNote='';state.aiTextVsImageNote='';state.aiPerImageNotes=[];state.aiAnalyzedCount=0;
      renderPreviews();renderProfile();renderAdaptiveBoard();
      if(String(state.query||'').trim()||Object.keys(state.taxSelections).length||state.selectedTags.size||state.selectedCategories.size) runSearch(); else {
        state.allRankedRows=[];state.results=[];state.baseCandidatePool=[];
        const host=$('faVpsResults');if(host)host.innerHTML='<div class="fa-vps-empty">항목을 선택하거나 이미지를 올리면 조건에 맞는 촬영 후보를 찾습니다.</div>';
        status('이미지를 모두 제거했습니다. 새 이미지를 올려 다시 검색할 수 있습니다.');
      }
      return;
    }
    const open=e.target.closest&&e.target.closest('[data-vps-open]');if(open){const b=getBridge();if(typeof b.openDetail==='function')b.openDetail(open.dataset.vpsOpen);else status('장소 상세 화면을 열 수 없습니다.');return;}
    } catch (err) {
      console.error('[FRAME ATLAS VisualSearch onClick]', err);
      status('동작 처리 중 오류가 발생했습니다: ' + ((err && err.message) || '알 수 없는 오류'));
    }
  }

  function onChange(e){
    if(e.target&&e.target.id==='faVpsFiles'){const taxDet=$('faVpsDynamicTaxonomyDetails');if(taxDet)taxDet.open=true;addFiles(e.target.files);e.target.value='';}
    else if(e.target&&e.target.id==='faVpsRegion'){state.region=e.target.value||'all';state.regionManual=true;renderDynamicTaxonomyBoard();}
    else if(e.target&&e.target.id==='faVpsGeminiConsent'){state.aiConsented=!!e.target.checked;syncAiControls();}
  }
  function onInput(e){
    if(e.target&&e.target.id==='faVpsKeywords'){state.query=e.target.value||'';syncAiControls();}
    else if(e.target&&e.target.dataset&&e.target.dataset.vpsNote){
      const pid=e.target.dataset.vpsNote;
      const evMap=getCurrentSessionEvalMap();
      const cur=evMap[pid]||{placeId:pid,sessionId:state.searchSessionId};
      cur.comment=String(e.target.value||'').slice(0,200);
      cur.updatedAt=new Date().toISOString();
      evMap[pid]=cur;
    }
  }
  function onDrag(e){const zone=e.target.closest&&e.target.closest('#faVpsDropZone');if(!zone)return;e.preventDefault();if(e.type==='dragover')zone.classList.add('is-dragover');else if(e.type==='dragleave'){if(!zone.contains(e.relatedTarget))zone.classList.remove('is-dragover');}else if(e.type==='drop'){zone.classList.remove('is-dragover');addFiles(e.dataTransfer&&e.dataTransfer.files);}}

  function boot(){
    mount();
    document.addEventListener('click',onClick);
    document.addEventListener('change',onChange);
    document.addEventListener('input',onInput);
    document.addEventListener('toggle',e=>{
      if(e.target&&e.target.id==='faVisualPlaceSearch'){
        if(!isSyncingPanelOpen) state.panelOpen=!!e.target.open;
        if(e.target.open){renderDynamicTaxonomyBoard();renderAdaptiveBoard();if(!window.__faEditorialLibraryFullLoaded&&typeof window.__faEnsureEditorialReferenceLibrary==='function')window.__faEnsureEditorialReferenceLibrary();}
      }
    },true);
    ['dragenter','dragover','dragleave','drop'].forEach(type=>document.addEventListener(type,onDrag));
    const app=document.getElementById('appContent');
    if(app){const observer=new MutationObserver(()=>{if(document.getElementById('searchPanel')&&!document.getElementById('faVisualPlaceSearch'))mount();});observer.observe(app,{childList:true,subtree:true});}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();

/* P1 sticky single search button + safe-area safeguard */
(function(){
  try{
    if(document.getElementById('fa-vps-ux-phase1')) return;
    var st=document.createElement('style');
    st.id='fa-vps-ux-phase1';
    st.textContent='#faVpsSearch{position:sticky;bottom:max(10px,env(safe-area-inset-bottom,0px));z-index:12;}';
    document.head.appendChild(st);
  }catch(_e){}
})();

/* FRAME ATLAS 3.0 v14.03 — browser-local reference-image search interface. */
(function(){
  'use strict';
  if (window.__faVisualPlaceSearchInstalled) return;
  window.__faVisualPlaceSearchInstalled = true;
  const ENGINE = window.FRAME_ATLAS_VISUAL_SEARCH_ENGINE;
  if (!ENGINE) { console.error('[FRAME ATLAS visual search] search engine is missing.'); return; }
  const MAX_IMAGES = 4, MAX_FILE_BYTES = 12 * 1024 * 1024;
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
  const state = { images:[], selectedTags:new Set(), selectedCategories:new Set(), results:[], palette:null, paletteHints:[], status:'', hasSearched:false, query:'', region:'all' };
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const $ = id => document.getElementById(id);
  const getBridge = () => window.__faAppBridge || {};
  const getPlaces = () => { try { const b=getBridge(); return typeof b.getPlaces==='function'?b.getPlaces().filter(p=>p&&p.id):((window.FRAME_ATLAS_DATA&&window.FRAME_ATLAS_DATA.places)||[]); } catch(e){ console.warn('[FRAME ATLAS visual search places]',e); return []; } };
  const getReferences = () => {
    const all = window.FRAME_ATLAS_EDITORIAL_REFERENCES || {};
    const activeIds = window.FRAME_ATLAS_EDITORIAL_ACTIVE_IDS;
    if (!Array.isArray(activeIds)) return all;
    return Object.fromEntries(activeIds.filter(id => all[id]).map(id => [id, all[id]]));
  };
  const getTaxonomy = () => window.FRAME_ATLAS_EDITORIAL_TAXONOMY || {};
  const getCategories = () => window.FRAME_ATLAS_EDITORIAL_CATEGORIES || [];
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
  function panelMarkup(){
    return `<details class="fa-vps" id="faVisualPlaceSearch">
      <summary><span class="fa-vps-summary-main"><span class="fa-vps-summary-icon" aria-hidden="true">◈</span><span class="fa-vps-summary-copy"><strong>참고이미지보드 · 세부 시각 탐색</strong><small>이미지 최대 4장 · 촬영 방향을 보완하는 세부 조건 탐색</small></span></span><span class="fa-vps-summary-state">시작하기</span></summary>
      <div class="fa-vps-body">
        <p class="fa-vps-intro">촬영 방향은 전체 결과의 성격을 고릅니다. 이 보드는 공간 구조·장소 유형·구도·빛·재료·색감의 세부 조건으로 후보를 좁힙니다. 상위 방향과 겹치는 포괄적 무드 태그는 제외했습니다.</p>
        <div class="fa-vps-upload" id="faVpsDropZone">
          <div class="fa-vps-upload-copy"><strong>참고 이미지 추가</strong><small>JPG·PNG·WEBP · 최대 4장 · 파일당 12MB · 브라우저 내 분석 · 서버 전송 없음</small></div>
          <div class="fa-vps-upload-actions"><button type="button" class="btn btn-outline" id="faVpsChooseFiles">이미지 선택</button><button type="button" class="btn btn-ghost" id="faVpsClearImages" ${state.images.length?'':'disabled'}>이미지 지우기</button><input type="file" class="fa-vps-file-input" id="faVpsFiles" accept="image/*" multiple></div>
        </div>
        <div class="fa-vps-previews" id="faVpsPreviews" aria-live="polite"></div>
        <div class="fa-vps-profile" id="faVpsProfile" ${state.palette?'':'hidden'}></div>
        <div class="fa-vps-fields">
          <div class="fa-vps-field"><label for="faVpsKeywords">원하는 장면의 키워드</label><input class="input" id="faVpsKeywords" placeholder="예: 노출 콘크리트, 유리 반사, 역광, 긴 원근" autocomplete="off"></div>
          <div class="fa-vps-field"><label for="faVpsRegion">탐색 지역</label><select class="select" id="faVpsRegion"><option value="all">전국</option><option value="metro">서울·경기·인천</option><option value="outside">수도권 외</option></select></div>
        </div>
        <details class="fa-vps-advanced"><summary>세부 시각 조건 <span style="font-weight:500;color:var(--muted)"> · 공간 유형·구도·빛·재료·색감</span></summary>
          <div class="fa-vps-advanced-body"><div class="fa-vps-tag-group"><div class="fa-vps-tag-title">공간 구조·장소 유형</div><div class="fa-vps-tags">${categoryMarkup()}</div></div>${tagGroupsMarkup()}</div>
        </details>
        <div class="fa-vps-controls"><button type="button" class="btn btn-primary" id="faVpsSearch">유사 장소 찾기</button><button type="button" class="btn btn-outline" id="faVpsReset">조건 초기화</button><span class="fa-vps-status" id="faVpsStatus" aria-live="polite">사진·키워드·시각 조건 중 한 가지 이상을 선택한 뒤 검색하세요.</span></div>
        <div class="fa-vps-results" id="faVpsResults" aria-live="polite"><div class="fa-vps-empty">조건을 추가하면 시각적 특징이 맞는 장소를 찾습니다.</div></div>
        <details class="fa-vps-note"><summary>이미지 검색 기준</summary><p class="fa-vps-disclaimer">이미지는 브라우저에서 색상·채도·밝기·화면비를 추출합니다. 자동 순위에는 색상·채도 단서만 반영합니다. 건물·식물·재료·구도는 자동 인식하지 않습니다. 분류와 키워드로 지정하세요. 추천은 시각 정보 일치 결과이며 촬영 허가나 실제 촬영 적합성을 보증하지 않습니다.</p></details>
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
    const existingOpen=!!(root&&root.open);
    if(root&&root.dataset.initialized!=='1') root.dataset.initialized='1';
    const keyword=$('faVpsKeywords');if(keyword)keyword.value=state.query||'';const regionSelect=$('faVpsRegion');if(regionSelect)regionSelect.value=state.region||'all';
    renderPreviews();renderProfile();syncChips();if(state.hasSearched)runSearch();
    if(existingOpen&&root)root.open=true;
  }
  function status(message){state.status=message;const el=$('faVpsStatus');if(el)el.textContent=message;}
  function colorStyle(rgb){return `rgb(${Math.max(0,Math.min(255,rgb.r|0))}, ${Math.max(0,Math.min(255,rgb.g|0))}, ${Math.max(0,Math.min(255,rgb.b|0))})`;}
  function renderPreviews(){
    const host=$('faVpsPreviews');if(!host)return;
    host.innerHTML=state.images.map((item,index)=>`<figure class="fa-vps-preview"><button type="button" class="fa-vps-preview-remove" data-vps-remove="${index}" aria-label="${esc(item.file.name)} 제거">×</button><img src="${esc(item.url)}" alt="업로드한 참고 이미지 ${index+1}" loading="lazy"><figcaption title="${esc(item.file.name)}">${esc(item.file.name)}</figcaption></figure>`).join('');
    const clear=$('faVpsClearImages');if(clear)clear.disabled=!state.images.length;
  }
  function renderProfile(){
    const host=$('faVpsProfile');if(!host)return;
    if(!state.palette){host.hidden=true;host.innerHTML='';return;}
    host.hidden=false;
    const p=state.palette,rgb=p.averageColor||{r:0,g:0,b:0};
    const labels=ENGINE.summarizeProfile(p);
    const facet=ENGINE.facetMap(getTaxonomy());
    const hints=state.paletteHints.map(id=>facet.get(id)?.label).filter(Boolean);
    host.innerHTML=`<strong>이미지 분석 · 참고용</strong><span class="fa-vps-swatch" style="background:${colorStyle(rgb)}" title="이미지의 평균 색상 참고"></span><span class="fa-vps-profile-copy">${esc(labels.join(' · '))}${hints.length?' · 검색에 반영: '+esc(hints.join(', ')):''}</span>`;
  }
  function syncChips(){
    document.querySelectorAll('#faVisualPlaceSearch [data-vps-tag]').forEach(btn=>btn.setAttribute('aria-pressed',String(state.selectedTags.has(btn.dataset.vpsTag))));
    document.querySelectorAll('#faVisualPlaceSearch [data-vps-category]').forEach(btn=>btn.setAttribute('aria-pressed',String(state.selectedCategories.has(btn.dataset.vpsCategory))));
  }
  function imageLoadProfile(url){
    return new Promise((resolve,reject)=>{
      const img=new Image();img.onload=()=>{
        try{
          const canvas=document.createElement('canvas'),maxSide=128;
          const scale=Math.min(1,maxSide/Math.max(img.naturalWidth,img.naturalHeight));
          const width=Math.max(1,Math.round(img.naturalWidth*scale)),height=Math.max(1,Math.round(img.naturalHeight*scale));
          canvas.width=width;canvas.height=height;
          const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw new Error('canvas unavailable');
          ctx.drawImage(img,0,0,width,height);
          const pixels=ctx.getImageData(0,0,width,height);resolve(ENGINE.analyzePixels(pixels.data,width,height));
        }catch(err){reject(err);}
      };img.onerror=()=>reject(new Error('이미지를 읽을 수 없습니다.'));img.src=url;
    });
  }
  async function addFiles(fileList){
    const all=Array.from(fileList||[]);if(!all.length)return;
    const canAdd=MAX_IMAGES-state.images.length;
    if(canAdd<=0){status('참고 이미지는 최대 4장까지 추가할 수 있습니다. 기존 이미지 중 하나를 제거하세요.');return;}
    let accepted=0;
    for(const file of all){
      if(accepted>=canAdd)break;
      if(!file.type || !file.type.startsWith('image/')){status('이미지 파일만 추가할 수 있습니다.');continue;}
      if(file.size>MAX_FILE_BYTES){status(file.name+' 파일이 12MB를 초과해 제외했습니다.');continue;}
      const item={file,url:URL.createObjectURL(file),profile:null};state.images.push(item);accepted++;
      try{item.profile=await imageLoadProfile(item.url);}catch(err){item.analysisError=true;console.warn('[FRAME ATLAS image profile]',file.name,err);}
      renderPreviews();
    }
    const profiles=state.images.map(x=>x.profile).filter(Boolean);
    state.palette=ENGINE.combineProfiles(profiles);
    state.paletteHints=ENGINE.paletteHints(state.palette);
    renderProfile();
    if(accepted)status(state.images.length+'장 참고 이미지 준비 완료 · 브라우저에서 색감·명암·화면비 분석을 마쳤습니다.');
  }
  function removeImage(index){
    const item=state.images[index];if(!item)return;
    try{URL.revokeObjectURL(item.url);}catch(_e){}
    state.images.splice(index,1);
    const profiles=state.images.map(x=>x.profile).filter(Boolean);
    state.palette=ENGINE.combineProfiles(profiles);state.paletteHints=ENGINE.paletteHints(state.palette);
    renderPreviews();renderProfile();status(state.images.length?'참고 이미지 '+state.images.length+'장 유지':'이미지를 제거했습니다. 키워드와 시각 조건으로도 검색할 수 있습니다.');
  }
  function resultCard(row,index){
    const p=row.place,m=row.match;
    const photo=!p.photoHold?(p.userSelectedCover||p.selectedCoverImage||p.coverImage||p.localCoverImage||''):'';
    const location=[p.regionDetail||p.region,p.category].filter(Boolean).join(' · ');
    const reasons=m.matchedCategories.concat(m.matchedTags,m.matchedKeywords).slice(0,5);
    const proof=m.provenReferences.slice(0,2),ideas=m.inspirationReferences.slice(0,2);
    const proofText=proof.length?`<div class="fa-vps-evidence">실제 촬영 장소가 명시된 자료: ${proof.map(x=>esc(x.title)).join(' · ')}</div>`:'';
    const ideaText=ideas.length?`<p class="fa-vps-reference-note">시각적 참고자료: ${ideas.map(x=>esc(x.title)).join(' · ')} · 실제 촬영지 확인 자료와 구분</p>`:'';
    const imageMarkup=photo?`<img src="${esc(photo)}" alt="${esc(p.name)} 장소 사진" loading="lazy" referrerpolicy="origin">`:'대표사진<br>미확정';
    return `<article class="fa-vps-card"><div class="fa-vps-card-media">${imageMarkup}</div><div class="fa-vps-card-copy"><span class="fa-vps-match-count">검색 조건 ${m.matchedCount}개 일치 · 후보 ${index+1}</span><h4>${esc(p.name)}</h4><div class="fa-vps-card-meta">${esc(location||'지역·유형 미등록')}</div>${reasons.length?`<div class="fa-vps-reasons">${reasons.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:''}${proofText}${ideaText}<div class="fa-vps-card-actions"><button type="button" class="btn btn-primary" data-vps-open="${esc(p.id)}">상세·촬영 조건 확인</button><button type="button" class="btn btn-outline" data-compare="${esc(p.id)}">비교에 담기</button></div></div></article>`;
  }
  function runSearch(){
    const query=String(($('faVpsKeywords')||{}).value||'').trim();
    const region=String(($('faVpsRegion')||{}).value||'all');state.query=query;state.region=region;
    const tagIds=[...state.selectedTags],categoryIds=[...state.selectedCategories],paletteHints=state.paletteHints;
    if(!query&&!tagIds.length&&!categoryIds.length&&!paletteHints.length){
      status('참고 이미지, 키워드 또는 시각 조건 중 한 가지 이상을 입력·선택하세요.');return;
    }
    const criteria={query,region,tagIds,categoryIds,paletteHints,categories:getCategories()};
    const host=$('faVpsResults');if(!host)return;
    if(!window.__faEditorialLibraryFullLoaded&&typeof window.__faEnsureEditorialReferenceLibrary==='function'){
      status('에디토리얼 참고자료 데이터를 불러오는 중입니다…');
      window.__faEnsureEditorialReferenceLibrary().then(()=>{runSearch();});
      return;
    }
    const rows=ENGINE.rankPlaces(getPlaces(),criteria,getReferences(),getTaxonomy(),12);
    state.results=rows;state.hasSearched=true;
    if(!rows.length){
      host.innerHTML='<div class="fa-vps-empty">입력한 조건과 직접 연결되는 장소가 없습니다. 조건을 조금 줄이거나 유사한 표현의 키워드를 사용해 보세요. 장소 분류·시각 특성 데이터가 아직 충분하지 않은 곳은 결과에서 빠질 수 있습니다.</div>';
      status('일치하는 장소가 없습니다. 조건을 넓혀 다시 검색해 보세요.');return;
    }
    host.innerHTML=`<div class="fa-vps-results-head"><strong>촬영 후보 ${rows.length}곳</strong><small>최대 12곳 · 시각 조건과 장소 설명·참고 분류의 일치 근거순</small></div><div class="fa-vps-result-list">${rows.map(resultCard).join('')}</div>`;
    status('검색 완료 · '+rows.length+'곳을 찾았습니다. 각 카드에서 추천 근거와 실제 촬영지 확인 여부를 구분해 보세요.');
  }
  function resetSearch(options){
    options=options||{};
    state.images.forEach(x=>{try{URL.revokeObjectURL(x.url);}catch(_e){}});state.images=[];state.palette=null;state.paletteHints=[];state.selectedTags.clear();state.selectedCategories.clear();state.results=[];state.hasSearched=false;state.query='';state.region='all';
    const kw=$('faVpsKeywords');if(kw)kw.value='';const rg=$('faVpsRegion');if(rg)rg.value='all';const input=$('faVpsFiles');if(input)input.value='';
    renderPreviews();renderProfile();syncChips();const host=$('faVpsResults');if(host)host.innerHTML='<div class="fa-vps-empty">조건을 추가하면 시각적 특징이 맞는 장소를 찾습니다.</div>';
    if(!options.silent)status('이미지·시각 조건을 초기화했습니다.');
  }
  window.FRAME_ATLAS_VISUAL_PLACE_SEARCH_RESET=()=>resetSearch({silent:true});
  function onClick(e){
    const choose=e.target.closest&&e.target.closest('#faVpsChooseFiles');if(choose){$('faVpsFiles')?.click();return;}
    const tag=e.target.closest&&e.target.closest('[data-vps-tag]');if(tag){const id=tag.dataset.vpsTag;state.selectedTags.has(id)?state.selectedTags.delete(id):state.selectedTags.add(id);syncChips();return;}
    const category=e.target.closest&&e.target.closest('[data-vps-category]');if(category){const id=category.dataset.vpsCategory;state.selectedCategories.has(id)?state.selectedCategories.delete(id):state.selectedCategories.add(id);syncChips();return;}
    const remove=e.target.closest&&e.target.closest('[data-vps-remove]');if(remove){removeImage(Number(remove.dataset.vpsRemove));return;}
    const search=e.target.closest&&e.target.closest('#faVpsSearch');if(search){runSearch();return;}
    const reset=e.target.closest&&e.target.closest('#faVpsReset');if(reset){resetSearch();return;}
    const clear=e.target.closest&&e.target.closest('#faVpsClearImages');if(clear){state.images.forEach(x=>{try{URL.revokeObjectURL(x.url);}catch(_e){}});state.images=[];state.palette=null;state.paletteHints=[];renderPreviews();renderProfile();if($('faVpsFiles'))$('faVpsFiles').value='';status('이미지를 모두 제거했습니다.');return;}
    const open=e.target.closest&&e.target.closest('[data-vps-open]');if(open){const b=getBridge();if(typeof b.openDetail==='function')b.openDetail(open.dataset.vpsOpen);else status('장소 상세 화면을 열 수 없습니다. 페이지를 새로고침해 주세요.');return;}
  }
  function onChange(e){if(e.target&&e.target.id==='faVpsFiles'){addFiles(e.target.files);e.target.value='';}else if(e.target&&e.target.id==='faVpsRegion'){state.region=e.target.value||'all';}}
  function onInput(e){if(e.target&&e.target.id==='faVpsKeywords')state.query=e.target.value||'';}
  function onDrag(e){const zone=e.target.closest&&e.target.closest('#faVpsDropZone');if(!zone)return;e.preventDefault();if(e.type==='dragover')zone.classList.add('is-dragover');else if(e.type==='dragleave'){if(!zone.contains(e.relatedTarget))zone.classList.remove('is-dragover');}else if(e.type==='drop'){zone.classList.remove('is-dragover');addFiles(e.dataTransfer&&e.dataTransfer.files);}}

  function registerManual(){
    try{
      const list=window.FA_MANUAL;if(!Array.isArray(list)||list.some(x=>x&&x.id==='visual-moodboard-place-search-v1393'))return;
      list.push({id:'visual-moodboard-place-search-v1393',title:'참고 이미지 추가 검색',html:'<p class="mn-lead">마음에 드는 화보나 무드보드의 시각적 특징을 출발점으로 삼아 FRAME ATLAS의 실제 장소 후보를 찾는 기능입니다.</p><ol><li>통합 검색 안의 <b>참고 이미지·무드보드</b>를 펼칩니다.</li><li>참고 이미지 최대 4장을 추가합니다. 이미지는 브라우저 안에서만 분석하며 서버로 전송하거나 개인 기록으로 저장하지 않습니다.</li><li>이미지에서 추출한 평균 색상·채도·밝기·화면비를 확인합니다. 자동 검색에는 색상·채도 단서만 반영하고, 밝기·화면비는 참고 정보로 표시합니다. 이미지 속 건축물·식물·재료·구도를 자동 인식하는 기능은 아직 아닙니다.</li><li>원하는 키워드를 입력하고, 공간 유형·분위기·구도·빛·재료 조건을 선택합니다. 이미지 없이 키워드와 조건만으로도 검색할 수 있습니다.</li><li><b>유사 장소 찾기</b>를 누르면 등록된 장소 설명과 연결된 에디토리얼 분류에 근거해 후보를 정렬합니다. 카드의 일치 태그를 읽고, <b>상세·촬영 조건 확인</b>에서 촬영 허가·대관·운영·주차 정보를 별도로 판단합니다.</li><li>실제 촬영 장소가 원문에 확인된 사례는 별도로 표시합니다. 일반적인 분위기·분류 참고자료는 해당 장소에서 촬영한 화보가 아닙니다. 후보를 비교하려면 <b>비교에 담기</b>를 사용합니다.</li></ol><div class="mn-note"><b>검색 결과 해석:</b> 일치 항목 수는 입력한 시각 조건과 장소 데이터의 연결 개수이며, AI 이미지 유사도나 실제 촬영 성공 확률이 아닙니다. 촬영 허가·실제 접근·사진 재사용 권리도 자동 확인되지 않습니다. 의미적 이미지 인식은 이후 별도 모델 도입과 정확도 검증이 필요한 후속 과제입니다.</div>'});
      window.FA_MANUAL=list;
    }catch(e){console.warn('[FRAME ATLAS] visual search manual not registered',e);}
  }
  function boot(){
    registerManual();
    mount();
    document.addEventListener('click',onClick);
    document.addEventListener('change',onChange);
    document.addEventListener('input',onInput);
    document.addEventListener('toggle',e=>{if(e.target&&e.target.id==='faVisualPlaceSearch'&&e.target.open&&!window.__faEditorialLibraryFullLoaded&&typeof window.__faEnsureEditorialReferenceLibrary==='function')window.__faEnsureEditorialReferenceLibrary();},true);
    ['dragenter','dragover','dragleave','drop'].forEach(type=>document.addEventListener(type,onDrag));
    const app=document.getElementById('appContent');
    if(app){const observer=new MutationObserver(()=>{if(document.getElementById('searchPanel')&&!document.getElementById('faVisualPlaceSearch'))mount();});observer.observe(app,{childList:true,subtree:true});}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();

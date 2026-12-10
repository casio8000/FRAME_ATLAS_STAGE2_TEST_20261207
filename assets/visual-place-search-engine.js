/* FRAME ATLAS 3.0 v15.24-R2 — refined 637-place empirical taxonomy, upward parent roll-up invariant, IDF specificity ranking & strict place/photo separation. */
(function(root, factory){
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.FRAME_ATLAS_VISUAL_SEARCH_ENGINE = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function(){
  'use strict';
  const STOP = new Set(['사진','장소','촬영','공간','화보','모델','인물','패션','건축','도시','자연','실내','실외','참고','자료','좋은','대한','통한','있는','없는','그리고','또는','찾아줘','가능한','느낌','분위기','중심','근교','있는곳','보여줘','추천','들어오고','photo','image','images','place','location','fashion','editorial','model','shoot']);
  const REF_TAG_FIELDS = ['moodTagIds','compositionTagIds','angleTagIds','lightTagIds','colorTagIds','originTagIds','referenceKindTagIds'];
  const PLACE_TEXT_FIELDS = ['name','en','region','regionDetail','category','spaceTypes','moodTags','summary','photoProfile','visualStrengths','bestConcepts','constraints','searchTerms','editorialCategoryLabels','editorialVisualSearchKo','editorialVisualFocus','editorialCategoryPrimary','compositionTips','aliases','shootingPermission'];
  const STRUCTURE_TERMS = ['아트리움','기둥','아치','계단','복도','벽면','큰 창','창문','천장','지붕','중정','다리','교량','터널','옥상','통로','난간','보이드','격자'];

  const TAXONOMY_GROUPS = [
    { id: 'taxgrp-space-type', label: '장소 유형·기능', domain: 'place' },
    { id: 'taxgrp-enclosure', label: '실내·외 및 공간 환경', domain: 'place' },
    { id: 'taxgrp-structure', label: '건축 요소·구조', domain: 'place' },
    { id: 'taxgrp-material', label: '재료·표면 질감', domain: 'place' },
    { id: 'taxgrp-nature', label: '주변 자연환경·수공간', domain: 'place' },
    { id: 'taxgrp-composition', label: '사진 구도·원근', domain: 'photo' },
    { id: 'taxgrp-light', label: '빛과 그림자', domain: 'photo' },
    { id: 'taxgrp-mood-env', label: '색감·시간대·계절 분위기', domain: 'photo' }
  ];

  // Refined non-bloated 2~3 level hierarchy (all counts empirically verified > 0 across 637 places; parent rolls up children).
  const TAXONOMY_NODES = [
    // A. Space Type
    { id: 'tx-sp-museum', groupId: 'taxgrp-space-type', domain: 'place', label: '미술관·전시공간', re: /(미술관|박물관|갤러리|화이트\s*큐브)/, synonyms: ['화이트 큐브','갤러리'] },
    { id: 'tx-sp-studio', groupId: 'taxgrp-space-type', domain: 'place', label: '촬영 스튜디오·세트', re: /(스튜디오|호리존|렌탈\s*스튜디오|필름\s*세트)/, synonyms: ['호리존','렌탈 스튜디오'] },
    { id: 'tx-sp-hanok', groupId: 'taxgrp-space-type', domain: 'place', label: '한옥·전통건축', re: /(한옥|고택|기와|서원|향교)/, synonyms: ['고택','기와','서원'] },
    { id: 'tx-sp-industrial', groupId: 'taxgrp-space-type', domain: 'place', label: '산업·창고·폐허', re: /(폐공장|물류\s*창고|산업\s*유산|폐허|벙커|비축기지)/, synonyms: ['폐공장','창고','벙커'] },
    { id: 'tx-sp-hotel', groupId: 'taxgrp-space-type', domain: 'place', label: '호텔·컨벤션·복합문화', re: /(호텔|컨벤션|리조트|복합문화공간)/, synonyms: ['컨벤션','리조트'] },

    // A. Enclosure & Outdoor sub-types (strict field-scoped)
    { id: 'tx-enc-indoor', groupId: 'taxgrp-enclosure', domain: 'place', label: '실내', re: /^(?:실내|인테리어|아트리움|스튜디오)$/, fieldScope: 'spaceTypes', synonyms: ['내부'] },
    { id: 'tx-enc-semi', groupId: 'taxgrp-enclosure', domain: 'place', label: '반실외·필로티·아케이드', re: /(반실외|반야외|필로티|아케이드|처마|회랑|온실)/, synonyms: ['필로티','처마','회랑'] },
    { id: 'tx-enc-open', groupId: 'taxgrp-enclosure', domain: 'place', label: '개방감·대공간', re: /(개방감|높은\s*천장|층고|광활|대형\s*홀|아레나)/, synonyms: ['높은 천장','층고'] },
    { id: 'tx-enc-dense', groupId: 'taxgrp-enclosure', domain: 'place', label: '폐쇄·지하·골목', re: /(폐쇄|지하\s*벙커|지하\s*공간|좁은\s*골목|밀폐)/, synonyms: ['지하','벙커'] },
    { id: 'tx-enc-outdoor', groupId: 'taxgrp-enclosure', domain: 'place', label: '실외·야외 전체', re: /^(?:실외|야외|외부)$/, fieldScope: 'spaceTypes', synonyms: ['야외'] },
    { id: 'tx-enc-out-arch', groupId: 'taxgrp-enclosure', domain: 'place', parentId: 'tx-enc-outdoor', label: '건축 외부·광장·루프탑', re: /(건물\s*외관|파사드|입면|야외\s*광장|루프탑|옥상)/, synonyms: ['파사드','루프탑'] },
    { id: 'tx-enc-out-garden', groupId: 'taxgrp-enclosure', domain: 'place', parentId: 'tx-enc-outdoor', label: '정원·중정', re: /(정원|중정|가든|수목원)/, synonyms: ['중정','가든'] },
    { id: 'tx-enc-out-forest', groupId: 'taxgrp-enclosure', domain: 'place', parentId: 'tx-enc-outdoor', label: '숲·수목', re: /(숲속|산림|소나무\s*숲|대나무|메타세쿼이아|편백)/, synonyms: ['산림','수목'] },
    { id: 'tx-enc-out-water', groupId: 'taxgrp-enclosure', domain: 'place', parentId: 'tx-enc-outdoor', label: '수변·해안', re: /(해변|모래사장|갯바위|항구|수변\s*공원|강변|호숫가)/, synonyms: ['해변','수변'] },
    { id: 'tx-enc-out-ind', groupId: 'taxgrp-enclosure', domain: 'place', parentId: 'tx-enc-outdoor', label: '산업 야외공간', re: /(야외\s*공장|폐공장|부두|컨테이너|채석장|비축기지)/, synonyms: ['채석장','컨테이너'] },

    // A. Architecture Structure (2-3 levels, tight regexes)
    { id: 'tx-st-vertical', groupId: 'taxgrp-structure', domain: 'place', label: '수직 구조', re: /(수직\s*구조|수직성|수직\s*라인|타워)/, synonyms: ['수직성'] },
    { id: 'tx-st-column', groupId: 'taxgrp-structure', domain: 'place', parentId: 'tx-st-vertical', label: '기둥·열주', re: /(기둥|열주|필로티)/, synonyms: ['열주'] },
    { id: 'tx-st-column-rep', groupId: 'taxgrp-structure', domain: 'place', parentId: 'tx-st-column', label: '기둥 반복', re: /(기둥\s*반복|열주\s*반복|연속\s*기둥|필로티\s*기둥)/, synonyms: ['연속 기둥'] },
    { id: 'tx-st-arch', groupId: 'taxgrp-structure', domain: 'place', label: '아치·곡선 구조', re: /(아치|곡선\s*구조|아치형|유선형)/, synonyms: ['아치형','유선형'] },
    { id: 'tx-st-stairs', groupId: 'taxgrp-structure', domain: 'place', label: '계단·아트리움', re: /(계단|아트리움|보이드|경사로)/, synonyms: ['아트리움','보이드'] },
    { id: 'tx-st-corridor', groupId: 'taxgrp-structure', domain: 'place', label: '복도·긴 통로', re: /(복도|긴\s*통로|회랑)/, synonyms: ['회랑'] },
    { id: 'tx-st-window', groupId: 'taxgrp-structure', domain: 'place', label: '큰 창·채광창', re: /(큰\s*창|통창|채광창|대형\s*창)/, synonyms: ['통창'] },
    { id: 'tx-st-linear', groupId: 'taxgrp-structure', domain: 'place', label: '직선·기하학 구조', re: /(직선\s*구조|기하학적|모던\s*건축|미니멀\s*건축)/, synonyms: ['기하학'] },
    { id: 'tx-st-repeat', groupId: 'taxgrp-structure', domain: 'place', label: '구조적 반복 패턴', re: /(반복\s*구조|리듬감\s*있는\s*구조)/, synonyms: ['리듬감'] },
    { id: 'tx-st-rep-grid', groupId: 'taxgrp-structure', domain: 'place', parentId: 'tx-st-repeat', label: '격자 패턴·그리드', re: /(격자\s*패턴|격자\s*구조|그리드|모듈\s*반복)/, synonyms: ['그리드'] },
    { id: 'tx-st-rep-win', groupId: 'taxgrp-structure', domain: 'place', parentId: 'tx-st-repeat', label: '창문 반복', re: /(창문\s*반복|연속\s*창|격자\s*창|창살)/, synonyms: ['연속 창'] },

    // A. Materials (2-3 levels; parent rolls up all children!)
    { id: 'tx-mat-concrete', groupId: 'taxgrp-material', domain: 'place', label: '콘크리트 전체', re: /(콘크리트)/, synonyms: ['시멘트'] },
    { id: 'tx-mat-exposed-concrete', groupId: 'taxgrp-material', domain: 'place', parentId: 'tx-mat-concrete', label: '노출 콘크리트', re: /(노출\s*콘크리트)/, synonyms: ['노출콘크리트'] },
    { id: 'tx-mat-formwork-concrete', groupId: 'taxgrp-material', domain: 'place', parentId: 'tx-mat-exposed-concrete', label: '거푸집 무늬 콘크리트', re: /(거푸집|송판)/, synonyms: ['송판 노출 콘크리트'] },

    { id: 'tx-mat-wood', groupId: 'taxgrp-material', domain: 'place', label: '목재·우드 전체', re: /(목재|원목|우드|목조|목구조)/, synonyms: ['원목','목조'] },
    { id: 'tx-mat-wood-trad', groupId: 'taxgrp-material', domain: 'place', parentId: 'tx-mat-wood', label: '전통 목구조·한옥', re: /(전통\s*목구조|한옥|고택|대들보|서까래|마루)/, synonyms: ['한옥 목구조'] },
    { id: 'tx-mat-wood-mod', groupId: 'taxgrp-material', domain: 'place', parentId: 'tx-mat-wood', label: '현대 목재 마감', re: /(목재\s*마감|우드\s*마감|원목\s*인테리어|우드\s*월|목재\s*벽)/, synonyms: ['원목 인테리어'] },
    { id: 'tx-mat-wood-louver', groupId: 'taxgrp-material', domain: 'place', parentId: 'tx-mat-wood', label: '목재 루버', re: /(목재\s*루버|우드\s*루버|루버|격자\s*목재)/, synonyms: ['우드 루버'] },

    { id: 'tx-mat-glass', groupId: 'taxgrp-material', domain: 'place', label: '유리·외벽 전체', re: /(통유리|글라스|유리\s*외벽|유리창)/, synonyms: ['글라스'] },
    { id: 'tx-mat-glass-clear', groupId: 'taxgrp-material', domain: 'place', parentId: 'tx-mat-glass', label: '투명 통유리', re: /(통유리|투명\s*유리|전면\s*유리|대형\s*유리창)/, synonyms: ['전면 유리'] },
    { id: 'tx-mat-glass-curtain', groupId: 'taxgrp-material', domain: 'place', parentId: 'tx-mat-glass', label: '유리 커튼월·외벽', re: /(커튼월|유리\s*외벽|글라스\s*파사드|유리\s*파사드)/, synonyms: ['커튼월'] },
    { id: 'tx-mat-reflective-glass', groupId: 'taxgrp-material', domain: 'place', parentId: 'tx-mat-glass', label: '반사유리·거울', re: /(반사\s*유리|유리\s*반사|미러\s*글라스|거울\s*벽|거울\s*반사)/, synonyms: ['미러 글라스'] },
    { id: 'tx-mat-glass-roof', groupId: 'taxgrp-material', domain: 'place', parentId: 'tx-mat-glass', label: '유리 지붕·천창·온실', re: /(유리\s*지붕|유리\s*천장|온실\s*유리|글라스\s*돔|천창)/, synonyms: ['유리 천장'] },

    { id: 'tx-mat-metal', groupId: 'taxgrp-material', domain: 'place', label: '금속·철골 전체', re: /(금속|메탈|스틸|철제)/, synonyms: ['스틸','메탈'] },
    { id: 'tx-mat-metal-frame', groupId: 'taxgrp-material', domain: 'place', parentId: 'tx-mat-metal', label: '철골 프레임·트러스', re: /(철골\s*프레임|스틸\s*프레임|트러스|H빔|철골\s*구조)/, synonyms: ['트러스'] },
    { id: 'tx-mat-metal-panel', groupId: 'taxgrp-material', domain: 'place', parentId: 'tx-mat-metal', label: '금속 외벽·패널', re: /(금속\s*외벽|메탈\s*외벽|금속\s*패널|알루미늄\s*패널|코르텐|징크)/, synonyms: ['코르텐','징크'] },
    { id: 'tx-mat-metal-struct', groupId: 'taxgrp-material', domain: 'place', parentId: 'tx-mat-metal', label: '금속 구조물·교량·탱크', re: /(철제\s*구조|철골\s*구조물|철교|크레인|탱크|컨테이너|파이프)/, synonyms: ['컨테이너','탱크'] },

    { id: 'tx-mat-brick', groupId: 'taxgrp-material', domain: 'place', label: '벽돌·적벽돌', re: /(벽돌|적벽돌|조적)/, synonyms: ['적벽돌'] },
    { id: 'tx-mat-stone', groupId: 'taxgrp-material', domain: 'place', label: '석재·화강암·바위', re: /(석재|화강암|대리석|돌담|암석|채석)/, synonyms: ['화강암','돌담'] },

    // A. Nature
    { id: 'tx-nat-forest', groupId: 'taxgrp-nature', domain: 'place', label: '숲·수목·정원', re: /(숲|수목|정원|보타닉|온실)/, synonyms: ['정원','수목'] },
    { id: 'tx-nat-water', groupId: 'taxgrp-nature', domain: 'place', label: '수공간·수면', re: /(수면|연못|호수|수공간|해변|갯바위)/, synonyms: ['연못','호수'] },

    // B. Photo & Shoot Environment
    { id: 'tx-ph-symmetry', groupId: 'taxgrp-composition', domain: 'photo', label: '대칭 구도', re: /(대칭\s*구도|좌우\s*대칭|중앙\s*구도)/, tagIds: ['tax-composition-symmetry-center'], synonyms: ['중앙 구도'] },
    { id: 'tx-ph-perspective', groupId: 'taxgrp-composition', domain: 'photo', label: '깊은 원근·소실점', re: /(원근감|소실점|깊이감|리딩\s*라인)/, tagIds: ['tax-composition-perspective-vanishing','tax-composition-leading-lines'], synonyms: ['소실점'] },
    { id: 'tx-ph-minimal', groupId: 'taxgrp-composition', domain: 'photo', label: '미니멀·여백', re: /(미니멀|여백|정제된|절제된)/, tagIds: ['tax-composition-negative-space'], synonyms: ['여백','절제'] },
    { id: 'tx-ph-water-refl', groupId: 'taxgrp-composition', domain: 'photo', label: '수면 반사', re: /(수면\s*반사|물\s*반사|수면\s*반영)/, tagIds: ['tax-composition-reflection-overlap','tax-material-water-reflective'], synonyms: ['물 반사'] },

    { id: 'tx-ph-natural-light', groupId: 'taxgrp-light', domain: 'photo', label: '자연광', re: /(자연광|자연\s*채광)/, tagIds: ['tax-light-soft-diffused','tax-light-window-slit'], synonyms: ['자연 채광'] },
    { id: 'tx-ph-side-light', groupId: 'taxgrp-light', domain: 'photo', parentId: 'tx-ph-natural-light', label: '측면광·사광', re: /(측면광|사광|측광)/, tagIds: ['tax-light-side-light-texture'], synonyms: ['사광'] },
    { id: 'tx-ph-skylight', groupId: 'taxgrp-light', domain: 'photo', parentId: 'tx-ph-natural-light', label: '천장 자연광·천창', re: /(천창|천장\s*자연광|톱라이트|상부\s*채광)/, synonyms: ['천창'] },
    { id: 'tx-ph-long-shadow', groupId: 'taxgrp-light', domain: 'photo', label: '긴 그림자·강한 음영', re: /(긴\s*그림자|강한\s*그림자|강한\s*음영|명암\s*대비)/, tagIds: ['tax-light-hard-sun-shadows'], synonyms: ['강한 음영'] },
    { id: 'tx-ph-backlight', groupId: 'taxgrp-light', domain: 'photo', label: '역광·실루엣 전체', re: /(역광)/, tagIds: ['tax-light-backlight-silhouette'], synonyms: [] },
    { id: 'tx-ph-silhouette', groupId: 'taxgrp-light', domain: 'photo', parentId: 'tx-ph-backlight', label: '인물 실루엣', re: /(인물\s*실루엣|실루엣\s*촬영|실루엣)/, tagIds: ['tax-composition-silhouette-separation'], synonyms: ['실루엣'] },
    { id: 'tx-ph-diffused', groupId: 'taxgrp-light', domain: 'photo', label: '확산광·흐린 날', re: /(확산광|흐린\s*날|부드러운\s*빛|은은한\s*빛)/, tagIds: ['tax-light-soft-diffused'], synonyms: ['흐린 날'] },

    { id: 'tx-ph-low-sat', groupId: 'taxgrp-mood-env', domain: 'photo', label: '저채도·모노톤', re: /(저채도|모노톤|무채색)/, tagIds: ['tax-material-monotone-low-saturation'], synonyms: ['모노톤'] },
    { id: 'tx-ph-warm', groupId: 'taxgrp-mood-env', domain: 'photo', label: '웜톤·골든아워', re: /(웜톤|골든아워|노을|석양)/, tagIds: ['tax-light-golden-hour','tax-material-earth-tone'], synonyms: ['골든아워'] },
    { id: 'tx-ph-night', groupId: 'taxgrp-mood-env', domain: 'photo', label: '야간·야경', re: /(야간|야경)/, tagIds: ['tax-light-night-neon'], synonyms: ['야경'] },
    { id: 'tx-ph-blue-neon', groupId: 'taxgrp-mood-env', domain: 'photo', label: '청색·네온 조명', re: /(네온|청색\s*조명|블루\s*조명|인공\s*조명)/, tagIds: ['tax-light-night-neon','tax-material-cool-blue-gray'], synonyms: ['네온'] },
    { id: 'tx-ph-autumn', groupId: 'taxgrp-mood-env', domain: 'photo', label: '가을·단풍', re: /(가을|단풍|억새)/, synonyms: ['단풍'] }
  ];

  const CONTRADICTION_RULES = {
    'hanok-courtyard': /(노출\s*콘크리트|브루탈|공장|창고|네온|스튜디오)/,
    'raw-concrete-bunker': /(한옥|기와|고택|초가)/,
    'industrial-warehouse': /(한옥|기와|고택)/,
    'tax-material-wood-organic': /(노출\s*콘크리트|스틸|철골)/,
    'tax-material-raw-concrete': /(한옥|목조|목재)/,
    'tax-light-night-neon': /(자연광\s*전용|주간\s*촬영만)/,
    'tax-light-soft-diffused': /(야간\s*네온|강한\s*직사광)/
  };

  const LOCAL_NL_RULES = [
    { re: /(노출\s*콘크리트|콘크리트|시멘트|브루탈)/, tags: ['tax-material-raw-concrete'], cats: ['raw-concrete-bunker'], structs: [] },
    { re: /(벽돌|적벽돌|석조|돌담)/, tags: ['tax-material-brick-stone'], cats: ['brick-workshop-alley'], structs: ['벽면'] },
    { re: /(유리|거울|통유리|반사)/, tags: ['tax-material-glass-mirror'], cats: ['glass-metal-reflection'], structs: ['큰 창'] },
    { re: /(철골|메탈|스틸|금속|공장|창고)/, tags: ['tax-material-metal-steel'], cats: ['industrial-warehouse','steel-infrastructure'], structs: ['기둥','천장'] },
    { re: /(목재|나무|우드|한옥|기와|고택)/, tags: ['tax-material-wood-organic'], cats: ['hanok-courtyard'], structs: ['기둥','중정','지붕'] },
    { re: /(수면|연못|호수|물가|정원)/, tags: ['tax-material-water-reflective'], cats: ['garden-water'], structs: [] },
    { re: /(큰\s*창|창문|채광|창가|슬릿|빛줄기)/, tags: ['tax-light-window-slit'], cats: [], structs: ['큰 창','창문'] },
    { re: /(자연광|확산광|부드러운\s*빛|은은한)/, tags: ['tax-light-soft-diffused'], cats: [], structs: [] },
    { re: /(역광|실루엣)/, tags: ['tax-light-backlight-silhouette','tax-composition-silhouette-separation'], cats: [], structs: [] },
    { re: /(강한\s*그림자|직사광|하드)/, tags: ['tax-light-hard-sun-shadows'], cats: [], structs: [] },
    { re: /(골든아워|노을|석양|오후\s*햇살)/, tags: ['tax-light-golden-hour'], cats: [], structs: [] },
    { re: /(야간|밤|네온|야경)/, tags: ['tax-light-night-neon'], cats: ['city-night-neon'], structs: [] },
    { re: /(미니멀|여백|단순|깔끔|화이트\s*큐브)/, tags: ['tax-composition-negative-space'], cats: ['white-cube-gallery'], structs: ['벽면'] },
    { re: /(대칭|중앙\s*구도)/, tags: ['tax-composition-symmetry-center'], cats: [], structs: [] },
    { re: /(원근|소실점|긴\s*복도|복도|통로)/, tags: ['tax-composition-perspective-vanishing','tax-composition-leading-lines'], cats: [], structs: ['복도','통로'] },
    { re: /(아치|곡선|조형)/, tags: [], cats: ['curved-sculptural'], structs: ['아치'] },
    { re: /(계단|아트리움|중정|보이드)/, tags: [], cats: ['atrium-staircase'], structs: ['계단','아트리움'] },
    { re: /(기둥|열주)/, tags: ['tax-composition-repetition-rhythm'], cats: [], structs: ['기둥'] },
    { re: /(온실|식물원|보타닉)/, tags: ['tax-light-dappled-forest'], cats: ['greenhouse-botanical'], structs: ['천장'] },
    { re: /(해변|모래사장|바다)/, tags: [], cats: ['beach-sand-horizon'], structs: [] },
    { re: /(갯바위|해안|항구)/, tags: [], cats: ['rocky-coast-harbor'], structs: [] },
    { re: /(채석장|절벽|암벽)/, tags: [], cats: ['rocky-quarry'], structs: [] },
    { re: /(한강|다리|교량|강변)/, tags: [], cats: ['riverfront-bridge'], structs: ['다리'] }
  ];

  let cachedTaxonomyIndex = null;
  let cachedTaxonomySig = '';

  function asArray(value){ return Array.isArray(value) ? value : (value == null ? [] : [value]); }
  function normalize(value){
    return String(value == null ? '' : value).normalize('NFKC').toLocaleLowerCase('ko-KR')
      .replace(/[·•,，;；|/\\_–—:(){}\[\]<>]+/g,' ')
      .replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');
  }
  function tokens(value){ return normalize(value).split(' ').filter(x=>x.length>1 && !STOP.has(x)); }
  function toReferenceMap(references){
    if (Array.isArray(references)) return Object.fromEntries(references.map((r,i)=>[r && (r.id || String(i)),r]).filter(x=>x[1]));
    return references && typeof references === 'object' ? references : {};
  }
  function facetMap(taxonomy){
    const out = new Map();
    const facets = taxonomy && taxonomy.facets || {};
    Object.entries(facets).forEach(([axis,rows])=>asArray(rows).forEach(row=>{
      if(row && row.id) out.set(row.id,{...row,axis});
    }));
    return out;
  }
  function placeStructuredText(place){
    return PLACE_TEXT_FIELDS.map(k => place && place[k]).flat(Infinity).filter(Boolean).join(' ');
  }
  function placeBlob(place, linkedRefs){
    const fields = PLACE_TEXT_FIELDS.map(k=>place && place[k]).filter(Boolean);
    const refFields = linkedRefs.flatMap(ref=>[
      ref.title,ref.publication,ref.credit,ref.study,ref.technique,ref.visualDescription,ref.categoryLabels,
      ref.groups,ref.legacyCategoryLabels
    ]);
    return normalize(fields.concat(refFields).flat(Infinity).join(' '));
  }
  function collectLinkedReferences(place, referenceMap){
    const ids = asArray(place && place.editorialReferenceIds);
    return ids.map(id=>({id,ref:referenceMap[id]})).filter(x=>x.ref && x.ref.recordStatus !== 'inactive' && x.ref.recordStatus !== 'rejected');
  }
  function exactPlaceProof(ref, place){
    const targetNames = [place && place.name].concat(asArray(place && place.aliases)).map(normalize).filter(Boolean);
    const confirmed = asArray(ref && ref.confirmedPlaceNames).map(normalize).filter(Boolean);
    return confirmed.some(name=>targetNames.includes(name));
  }

  const STATUS_RANK = { confirmed: 3, 'photo-observed': 2, estimated: 1 };

  function buildCatalogTaxonomyIndex(places, references){
    const list = asArray(places).filter(p => p && p.id);
    const referenceMap = toReferenceMap(references);
    const refCount = Object.keys(referenceMap).length;
    const sig = list.length + ':' + refCount;
    if (cachedTaxonomyIndex && cachedTaxonomySig === sig) return cachedTaxonomyIndex;

    const byNode = new Map();
    TAXONOMY_NODES.forEach(n => byNode.set(n.id, { ...n, placeIds: new Set(), statusByPlace: new Map(), sourceByPlace: new Map() }));

    const byPlace = new Map();
    let conflictCount = 0;

    for (const p of list) {
      const linked = collectLinkedReferences(p, referenceMap);
      const structuredRaw = placeStructuredText(p);
      const spaceTypesArr = asArray(p.spaceTypes).map(x => String(x || '').trim()).filter(Boolean);
      const provenRefs = linked.filter(x => exactPlaceProof(x.ref, p));
      const inspRefs = linked.filter(x => !exactPlaceProof(x.ref, p));
      const provenText = provenRefs.map(x => [x.ref.title, x.ref.visualDescription, x.ref.technique, x.ref.categoryLabels].flat(Infinity).join(' ')).join(' ');
      const provenTagSet = new Set(provenRefs.flatMap(x => REF_TAG_FIELDS.flatMap(k => asArray(x.ref[k]))));
      const inspText = inspRefs.map(x => [x.ref.title, x.ref.visualDescription, x.ref.technique].flat(Infinity).join(' ')).join(' ');
      const inspTagSet = new Set(inspRefs.flatMap(x => REF_TAG_FIELDS.flatMap(k => asArray(x.ref[k]))));

      const pRecord = { id: p.id, name: p.name, nodeStatuses: {}, conflicts: [] };

      for (const node of TAXONOMY_NODES) {
        let structHit = false;
        if (node.fieldScope === 'spaceTypes') {
          structHit = spaceTypesArr.some(st => node.re.test(st));
        } else {
          structHit = node.re.test(structuredRaw);
        }
        const photoHit = (provenText && node.re.test(provenText)) || (Array.isArray(node.tagIds) && node.tagIds.some(t => provenTagSet.has(t)));
        const estHit = (inspText && node.re.test(inspText)) || (Array.isArray(node.tagIds) && node.tagIds.some(t => inspTagSet.has(t)));

        let st = null, src = '';
        if (structHit) { st = 'confirmed'; src = 'place-fields'; }
        else if (photoHit) { st = 'photo-observed'; src = 'confirmed-ref'; }
        else if (estHit) { st = 'estimated'; src = 'inspiration-ref'; }

        if (st) {
          if (st === 'estimated' && node.id === 'tx-mat-exposed-concrete' && /(한옥|목조)/.test(structuredRaw)) {
            conflictCount++;
            pRecord.conflicts.push({ nodeId: node.id, reason: '확정 장소 데이터(한옥/목조)와 참고 추정(노출 콘크리트) 상충' });
            continue;
          }
          const entry = byNode.get(node.id);
          entry.placeIds.add(p.id);
          entry.statusByPlace.set(p.id, st);
          entry.sourceByPlace.set(p.id, src);
          pRecord.nodeStatuses[node.id] = st;
        }
      }
      byPlace.set(p.id, pRecord);
    }

    // Upward hierarchical roll-up invariant: every parent includes unique Place IDs of all descendants!
    // Guarantees parent.placeIds.size >= max(child.placeIds.size) with zero double-counting.
    let changed = true;
    while (changed) {
      changed = false;
      for (const node of TAXONOMY_NODES) {
        if (!node.parentId) continue;
        const child = byNode.get(node.id);
        const parent = byNode.get(node.parentId);
        if (!child || !parent) continue;
        for (const pid of child.placeIds) {
          const childSt = child.statusByPlace.get(pid);
          const curSt = parent.statusByPlace.get(pid);
          if (!parent.placeIds.has(pid)) {
            parent.placeIds.add(pid);
            parent.statusByPlace.set(pid, childSt);
            parent.sourceByPlace.set(pid, 'rollup:' + node.id);
            const pRec = byPlace.get(pid);
            if (pRec) pRec.nodeStatuses[parent.id] = childSt;
            changed = true;
          } else if (STATUS_RANK[childSt] > STATUS_RANK[curSt]) {
            parent.statusByPlace.set(pid, childSt);
            const pRec = byPlace.get(pid);
            if (pRec) pRec.nodeStatuses[parent.id] = childSt;
            changed = true;
          }
        }
      }
    }

    // Recompute summary metrics after roll-up
    let fullyClassified = 0, partiallyClassified = 0, unverifiedPlaces = 0;
    const statusTotals = { confirmed: 0, 'photo-observed': 0, estimated: 0 };
    for (const p of list) {
      const pRec = byPlace.get(p.id);
      let hasPlace = false, hasPhoto = false;
      for (const [nid, st] of Object.entries(pRec.nodeStatuses)) {
        statusTotals[st]++;
        const n = byNode.get(nid);
        if (n && n.domain === 'place') hasPlace = true; else if (n && n.domain === 'photo') hasPhoto = true;
      }
      if (hasPlace && hasPhoto) fullyClassified++;
      else if (hasPlace || hasPhoto) partiallyClassified++;
      else unverifiedPlaces++;
    }

    const activeNodes = [...byNode.values()].filter(n => n.placeIds.size > 0);
    const activeNodeMap = new Map(activeNodes.map(n => [n.id, n]));
    const summary = {
      totalPlaces: list.length,
      uniquePlaceIds: byPlace.size,
      fullyClassified,
      partiallyClassified,
      unverifiedPlaces,
      conflictCount,
      activeNodeCount: activeNodes.length,
      synonymMergeCount: activeNodes.reduce((s, n) => s + (n.synonyms ? n.synonyms.length : 0), 0),
      statusTotals,
      groups: TAXONOMY_GROUPS.map(g => ({
        ...g,
        nodes: activeNodes.filter(n => n.groupId === g.id).map(n => {
          let strictConfirmedCount = 0, photoObservedCount = 0, estimatedCount = 0;
          for (const st of n.statusByPlace.values()) {
            if (st === 'confirmed') strictConfirmedCount++;
            else if (st === 'photo-observed') photoObservedCount++;
            else estimatedCount++;
          }
          return {
            id: n.id, label: n.label, parentId: n.parentId || null, groupId: n.groupId, domain: n.domain,
            count: n.placeIds.size,
            confirmedCount: strictConfirmedCount + photoObservedCount,
            strictConfirmedCount,
            photoObservedCount,
            estimatedCount,
            synonyms: n.synonyms || []
          };
        })
      }))
    };

    cachedTaxonomyIndex = { groups: TAXONOMY_GROUPS, nodes: activeNodes, nodeMap: activeNodeMap, byPlace, summary, totalPlacesCount: list.length };
    cachedTaxonomySig = sig;
    return cachedTaxonomyIndex;
  }

  function getCatalogTaxonomySummary(places, references){
    return buildCatalogTaxonomyIndex(places, references).summary;
  }

  function evaluateTaxonomyFilter(placeId, taxSelections, taxIndex, searchMode){
    const mode = searchMode || 'similar';
    const sel = taxSelections || {};
    const nodeIds = Object.keys(sel).filter(id => sel[id] && sel[id] !== 'none');
    if (!nodeIds.length) return { eligible: true, requiredUnverified: false, isAlternative: false, matchedNodes: [], unverifiedRequiredNodes: [], missingNodes: [], bonusScore: 0, coreCount: 0 };

    const pRec = taxIndex.byPlace.get(placeId);
    const nodeMap = taxIndex.nodeMap;
    const totalN = Math.max(1, taxIndex.totalPlacesCount || 637);

    for (const id of nodeIds) {
      if (sel[id] === 'exclude') {
        const st = pRec && pRec.nodeStatuses[id];
        if (st === 'confirmed' || st === 'photo-observed') {
          return { eligible: false, excluded: true, requiredUnverified: false, matchedNodes: [], unverifiedRequiredNodes: [], bonusScore: 0, coreCount: 0 };
        }
      }
    }

    const byGroup = new Map();
    for (const id of nodeIds) {
      if (sel[id] === 'exclude') continue;
      const node = nodeMap.get(id);
      if (!node) continue;
      if (!byGroup.has(node.groupId)) byGroup.set(node.groupId, []);
      byGroup.get(node.groupId).push({ id, mode: sel[id], label: node.label, count: node.placeIds.size });
    }
    if (!byGroup.size) return { eligible: true, requiredUnverified: false, matchedNodes: [], unverifiedRequiredNodes: [], bonusScore: 0, coreCount: 0 };

    let bonusScore = 0, coreCount = 0;
    const matchedNodes = [], unverifiedRequiredNodes = [], missingNodes = [];
    let requiredUnverified = false, missedGroups = 0;
    const hasNonSubSelection = nodeIds.some(id => sel[id] === 'required' || sel[id] === 'core');

    for (const [_grpId, items] of byGroup.entries()) {
      let groupMatched = false;
      for (const item of items) {
        const st = pRec && pRec.nodeStatuses[item.id];
        const allowedInMode = mode === 'strict' ? (st === 'confirmed' || st === 'photo-observed') : !!st;
        if (allowedInMode) {
          groupMatched = true;
          matchedNodes.push({ id: item.id, label: item.label, status: st, mode: item.mode });
          const stMult = st === 'confirmed' ? 1.05 : (st === 'photo-observed' ? 0.92 : 0.42);
          const idfBonus = Math.min(1.2, Math.log2(totalN / Math.max(1, item.count)) * 0.22);
          if (item.mode === 'required') bonusScore += (2.4 + idfBonus) * stMult;
          else if (item.mode === 'core') { bonusScore += (2.1 + idfBonus) * stMult; coreCount++; }
          else bonusScore += (0.85 + idfBonus * 0.45) * stMult;
        } else {
          if (item.mode === 'required') unverifiedRequiredNodes.push(item.label + ' (미확인)');
          missingNodes.push(item.label);
        }
      }
      if (!groupMatched) {
        const hasReq = items.some(x => x.mode === 'required');
        const allSub = items.every(x => x.mode === 'sub');
        if (hasReq) {
          return { eligible: false, requiredUnverified: false, isAlternative: false, matchedNodes: [], unverifiedRequiredNodes: [], missingNodes: [], bonusScore: 0, coreCount: 0 };
        }
        if (allSub && hasNonSubSelection) {
          continue; // 보조(sub) 조건은 미충족 시 제외하지 않고 순위 가산점만 생략
        }
        missedGroups++;
        if (mode !== 'best-fit') {
          return { eligible: false, requiredUnverified: false, isAlternative: false, matchedNodes: [], unverifiedRequiredNodes: [], missingNodes: [], bonusScore: 0, coreCount: 0 };
        }
      }
    }

    if (mode === 'best-fit' && !matchedNodes.length) {
      return { eligible: false, requiredUnverified: false, isAlternative: false, matchedNodes: [], unverifiedRequiredNodes: [], missingNodes: [], bonusScore: 0, coreCount: 0 };
    }
    const isAlternative = missedGroups > 0 && !requiredUnverified;
    return { eligible: true, requiredUnverified, isAlternative, matchedNodes, unverifiedRequiredNodes, missingNodes, bonusScore, coreCount };
  }

  function countMatchingPlaces(places, criteria, references){
    const taxIndex = buildCatalogTaxonomyIndex(places, references);
    const sel = (criteria && criteria.taxSelections) || {};
    let confirmedOrObserved = 0, unverified = 0;
    for (const p of asArray(places)) {
      if (!p || !p.id || !regionMatches(p, criteria && criteria.region)) continue;
      const ev = evaluateTaxonomyFilter(p.id, sel, taxIndex, criteria && criteria.searchMode);
      if (!ev.eligible) continue;
      if (ev.requiredUnverified) unverified++;
      else confirmedOrObserved++;
    }
    return { exactCount: confirmedOrObserved, unverifiedCount: unverified, total: confirmedOrObserved + unverified };
  }

  function tagText(tag){ return [tag && tag.label].concat(asArray(tag && tag.aliases)).filter(Boolean).join(' '); }
  function classifyTagAxis(id){
    const s = String(id||'');
    if (s.startsWith('tax-composition-') || s.startsWith('tax-angle-')) return 'composition';
    if (s.startsWith('tax-light-')) return 'light';
    if (s.startsWith('tax-material-monotone') || s.startsWith('tax-material-earth') || s.startsWith('tax-material-cool') || s.startsWith('tax-material-primary')) return 'palette';
    if (s.startsWith('tax-material-')) return 'material';
    if (s.startsWith('tax-color-')) return 'palette';
    return 'other';
  }
  function hasComparisonPhoto(p){
    if(!p) return false;
    const cov = String(p.userSelectedCover || p.selectedCoverImage || p.coverImage || p.localCoverImage || '').trim();
    if (cov && cov !== 'undefined' && cov !== 'null') return true;
    const cands = Array.isArray(p.imageCandidates) ? p.imageCandidates.filter(c => c && (c.url || c.imageUrl || c.src)) : [];
    return cands.length > 0;
  }

  function combinedAxisWeight(purpose, axisPriority, axisKey, isManual){
    const pr = (axisPriority && axisPriority[axisKey]) || 'auto';
    if (pr === 'exclude') return 0;
    let base = pr === 'core' ? 1.9 : (pr === 'sub' ? 1.15 : 0.70);
    if (isManual && pr === 'auto') base = 1.25;
    let delta = 0;
    if (purpose === 'place') {
      if (axisKey === 'spaceType' || axisKey === 'structure' || axisKey === 'material') delta = 0.25;
      else if (axisKey === 'light' || axisKey === 'palette' || axisKey === 'composition' || axisKey === 'seasonNature' || axisKey === 'timeWeather') delta = -0.15;
    } else if (purpose === 'mood') {
      if (axisKey === 'light' || axisKey === 'palette' || axisKey === 'composition' || axisKey === 'seasonNature' || axisKey === 'timeWeather') delta = 0.25;
      else if (axisKey === 'spaceType' || axisKey === 'structure' || axisKey === 'material') delta = -0.15;
    }
    return Math.min(2.15, Math.max(0.45, base + delta));
  }

  function parseLocalNaturalQuery(query){
    const raw = String(query || '').trim();
    if (!raw) return { positiveQuery: '', excludedKeywords: [], excludedTagIds: [], excludedCategoryIds: [], inferredTagIds: [], inferredCategoryIds: [], structureTerms: [], detectedRegion: null };
    const excludedKeywords = [], excludedTagIds = [], excludedCategoryIds = [];
    const cleaned = raw.replace(/([^\s,.;!?]+(?:\s+[^\s,.;!?]+){0,1})\s*(?:말고|제외(?:하고|한)?|빼고|아닌|없이)/g, (_, phrase) => {
      tokens(phrase).forEach(t => { if (!excludedKeywords.includes(t)) excludedKeywords.push(t); });
      LOCAL_NL_RULES.forEach(rule => {
        if (rule.re.test(phrase)) {
          rule.tags.forEach(id => { if (!excludedTagIds.includes(id)) excludedTagIds.push(id); });
          rule.cats.forEach(id => { if (!excludedCategoryIds.includes(id)) excludedCategoryIds.push(id); });
        }
      });
      return ' ';
    });

    let detectedRegion = null;
    if (/(수도권\s*외|지방|제주|부산|강원|경주|전주|여수|울산|광주|대구|대전)/.test(cleaned)) detectedRegion = 'outside';
    else if (/(서울|경기|인천|수도권|근교)/.test(cleaned)) detectedRegion = 'metro';

    const exclTagSet = new Set(excludedTagIds), exclCatSet = new Set(excludedCategoryIds);
    const inferredTagIds = [], inferredCategoryIds = [], structureTerms = [];
    LOCAL_NL_RULES.forEach(rule => {
      if (rule.re.test(cleaned)) {
        rule.tags.forEach(id => { if (!exclTagSet.has(id) && !inferredTagIds.includes(id)) inferredTagIds.push(id); });
        rule.cats.forEach(id => { if (!exclCatSet.has(id) && !inferredCategoryIds.includes(id)) inferredCategoryIds.push(id); });
        rule.structs.forEach(s => { if (!structureTerms.includes(s)) structureTerms.push(s); });
      }
    });
    STRUCTURE_TERMS.forEach(term => {
      if (cleaned.includes(term) && !excludedKeywords.includes(term) && !structureTerms.includes(term)) structureTerms.push(term);
    });

    const excludedSet = new Set(excludedKeywords);
    const posWords = tokens(cleaned).filter(w => !excludedSet.has(w) && !/^(수도권|근교|지역|외)$/.test(w));
    return {
      positiveQuery: posWords.join(' '),
      excludedKeywords,
      excludedTagIds,
      excludedCategoryIds,
      inferredTagIds,
      inferredCategoryIds,
      structureTerms,
      detectedRegion
    };
  }

  function scorePlace(place, criteria, references, taxonomy, taxIndex){
    criteria = criteria || {};
    const purpose = criteria.searchPurpose || 'balanced';
    const axisPriority = criteria.axisPriority || {};
    const referenceMap = toReferenceMap(references);
    const linked = collectLinkedReferences(place, referenceMap);
    const blob = placeBlob(place, linked.map(x=>x.ref));
    const facets = facetMap(taxonomy);
    const linkedTagSets = linked.map(x=>new Set(REF_TAG_FIELDS.flatMap(k=>asArray(x.ref[k]))));

    const emptyMatch = (excluded=false) => ({
      score: 0, tier: 'color-only', tierRank: 1, confidenceLabel: '낮음', colorOnlyMatch: false,
      requiredUnverified: false,
      meaningfulAxesCount: 0, matchedAxes: [], missingAxes: [],
      coreMatched: [], subMatched: [], mismatchedCriteria: [], unverifiedCriteria: [],
      taxonomyMatches: [],
      matchedTags: [], matchedCategories: [], matchedKeywords: [],
      byAxis: { categories: [], structure: [], materials: [], composition: [], light: [], palette: [], seasonWeather: [], keywords: [] },
      matchedCount: 0, provenReferences: [], inspirationReferences: [], references: [], excluded
    });

    let taxEval = { eligible: true, requiredUnverified: false, isAlternative: false, matchedNodes: [], unverifiedRequiredNodes: [], missingNodes: [], bonusScore: 0, coreCount: 0 };
    if (taxIndex && criteria.taxSelections && Object.keys(criteria.taxSelections).length) {
      taxEval = evaluateTaxonomyFilter(place.id, criteria.taxSelections, taxIndex, criteria.searchMode);
      if (!taxEval.eligible) return emptyMatch(!!taxEval.excluded);
    }

    const selectedTags = [...new Set(asArray(criteria.tagIds).filter(Boolean))];
    const selectedCategories = [...new Set(asArray(criteria.categoryIds).filter(Boolean))];
    const aiTagsRaw = [...new Set(asArray(criteria.aiTagIds).filter(Boolean))];
    const aiCategoriesRaw = [...new Set(asArray(criteria.aiCategoryIds).filter(Boolean))];
    const inferredTagsRaw = [...new Set(asArray(criteria.inferredTagIds).concat(asArray(criteria.paletteHints)).filter(Boolean))];
    const inferredCatsRaw = [...new Set(asArray(criteria.inferredCategoryIds).filter(Boolean))];
    const structureTermsRaw = [...new Set(asArray(criteria.structureTerms).map(normalize).filter(Boolean))];
    const seasonTermsRaw = [...new Set(asArray(criteria.seasonTerms).map(x=>String(x||'').trim()).filter(Boolean))];
    const timeWeatherTermsRaw = [...new Set(asArray(criteria.timeWeatherTerms).map(x=>String(x||'').trim()).filter(Boolean))];

    const excludedCategories = new Set(asArray(criteria.excludedCategoryIds).filter(Boolean));
    const excludedTags = new Set(asArray(criteria.excludedTagIds).filter(Boolean));
    const excludedWordsList = [...asArray(criteria.excludedKeywords)];

    if (axisPriority.spaceType === 'exclude') [...selectedCategories, ...aiCategoriesRaw, ...inferredCatsRaw].forEach(id => excludedCategories.add(id));
    [...selectedTags, ...aiTagsRaw, ...inferredTagsRaw].forEach(id => {
      const ax = classifyTagAxis(id);
      const axisKey = ax === 'other' ? 'composition' : ax;
      if (axisPriority[axisKey] === 'exclude') excludedTags.add(id);
    });
    if (axisPriority.structure === 'exclude') structureTermsRaw.forEach(t => excludedWordsList.push(t));
    if (axisPriority.seasonNature === 'exclude') seasonTermsRaw.forEach(t => excludedWordsList.push(t));
    if (axisPriority.timeWeather === 'exclude') timeWeatherTermsRaw.forEach(t => excludedWordsList.push(t));

    for (const cid of excludedCategories) {
      const directCat = asArray(place && place.editorialCategoryIds).includes(cid) || (place && place.editorialCategoryPrimary === cid);
      if (directCat) return emptyMatch(true);
    }
    for (const tid of excludedTags) {
      const tag = facets.get(tid);
      const refHit = linkedTagSets.some(set => set.has(tid));
      const directHit = tag && normalize(tag.label) && blob.includes(normalize(tag.label));
      if (refHit || directHit) return emptyMatch(true);
    }
    const excludedWords = [...new Set(excludedWordsList.flatMap(tokens))];
    if (excludedWords.some(w => blob.includes(w))) return emptyMatch(true);

    const selectedTagSet = new Set(selectedTags.filter(id => !excludedTags.has(id)));
    const selectedCatSet = new Set(selectedCategories.filter(id => !excludedCategories.has(id)));
    const aiTags = aiTagsRaw.filter(id => !selectedTagSet.has(id) && !excludedTags.has(id));
    const aiCategories = aiCategoriesRaw.filter(id => !selectedCatSet.has(id) && !excludedCategories.has(id));
    const inferredTags = inferredTagsRaw.filter(id => !selectedTagSet.has(id) && !aiTags.includes(id) && !excludedTags.has(id));
    const inferredCategories = inferredCatsRaw.filter(id => !selectedCatSet.has(id) && !aiCategories.includes(id) && !excludedCategories.has(id));
    const inferredDetailMap = new Map(asArray(criteria.inferredDetails).filter(d=>d&&d.id).map(d=>[d.id,d]));

    const matchedTags = [], matchedCategories = [], matchedKeywords = [];
    const coreMatched = [], subMatched = [], mismatchedCriteria = [], unverifiedCriteria = [...taxEval.unverifiedRequiredNodes];
    const byAxis = { categories: [], structure: [], materials: [], composition: [], light: [], palette: [], seasonWeather: [], keywords: [] };
    let score = taxEval.bonusScore;

    taxEval.matchedNodes.forEach(mn => {
      const statusKo = mn.status === 'confirmed' ? '확인됨' : (mn.status === 'photo-observed' ? '사진 관찰' : '추정');
      const lbl = `${mn.label} (${statusKo})`;
      if (mn.mode === 'core' || mn.mode === 'required') coreMatched.push(lbl);
      else subMatched.push(lbl);
      const nodeObj = taxIndex.nodeMap.get(mn.id);
      if (nodeObj) {
        if (nodeObj.groupId === 'taxgrp-space-type' || nodeObj.groupId === 'taxgrp-enclosure') byAxis.categories.push(lbl);
        else if (nodeObj.groupId === 'taxgrp-structure') byAxis.structure.push(lbl);
        else if (nodeObj.groupId === 'taxgrp-material') byAxis.materials.push(lbl);
        else if (nodeObj.groupId === 'taxgrp-composition') byAxis.composition.push(lbl);
        else if (nodeObj.groupId === 'taxgrp-light') byAxis.light.push(lbl);
        else if (nodeObj.groupId === 'taxgrp-mood-env' || nodeObj.groupId === 'taxgrp-nature') byAxis.palette.push(lbl);
      }
    });

    const recordTierMatch = (axisKey, label) => {
      const pr = axisPriority[axisKey] || 'auto';
      if (pr === 'core') coreMatched.push(label);
      else if (pr === 'sub') subMatched.push(label);
    };

    const applyTag = (id, refW, directW, suffix, isManual) => {
      const tag = facets.get(id); if(!tag) return false;
      const ax = classifyTagAxis(id);
      const axisKey = ax === 'other' ? 'composition' : ax;
      const mult = combinedAxisWeight(purpose, axisPriority, axisKey, isManual);
      if (mult <= 0) return false;
      const text = normalize(tagText(tag));
      const words = tokens(text);
      const direct = !!text && (blob.includes(text) || words.filter(w=>blob.includes(w)).length >= Math.max(1,Math.ceil(words.length*0.5)));
      const refIndex = linkedTagSets.findIndex(set=>set.has(id));
      if(direct || refIndex>=0){
        score += (refIndex>=0 ? refW : directW) * mult;
        const label = (tag.label || id) + (suffix || '');
        matchedTags.push(label);
        if (ax === 'composition') byAxis.composition.push(label);
        else if (ax === 'light') byAxis.light.push(label);
        else if (ax === 'material') byAxis.materials.push(label);
        else if (ax === 'palette') byAxis.palette.push(label);
        recordTierMatch(axisKey, label);
        return true;
      } else if (isManual || axisPriority[axisKey] === 'core') {
        const contraRe = CONTRADICTION_RULES[id];
        if (contraRe && contraRe.test(blob)) mismatchedCriteria.push((tag.label || id) + ' (상충 특징)');
        else unverifiedCriteria.push((tag.label || id) + ' (데이터 미확인)');
      }
      return false;
    };

    [...selectedTagSet].forEach(id => applyTag(id, 2.8, 2.0, '', true));
    aiTags.forEach(id => applyTag(id, 1.85, 1.35, ' (AI)', false));
    inferredTags.forEach(id => {
      const detail = inferredDetailMap.get(id);
      const isLowConf = detail && detail.confidence === '낮음';
      const isSymmetry = id === 'tax-composition-symmetry-center';
      const refWeight = isSymmetry ? (isLowConf ? 0.55 : 0.75) : (isLowConf ? 0.70 : 1.00);
      const directWeight = isSymmetry ? (isLowConf ? 0.35 : 0.50) : (isLowConf ? 0.45 : 0.65);
      applyTag(id, refWeight, directWeight, ' (추정)', false);
    });

    const applyCategory = (id, directW, refW, suffix, isManual) => {
      const mult = combinedAxisWeight(purpose, axisPriority, 'spaceType', isManual);
      if (mult <= 0) return false;
      const directCategory = asArray(place && place.editorialCategoryIds).includes(id) || (place && place.editorialCategoryPrimary===id);
      const refMatch = linked.some(x=>asArray(x.ref.categoryIds || x.ref.frameAtlasCategoryIds).includes(id));
      const category = asArray(criteria.categories).find(x=>x.id===id);
      const catLabel = (category && category.label) || id;
      if(directCategory || refMatch){
        score += (directCategory ? directW : refW) * mult;
        const label = catLabel + (suffix || '');
        matchedCategories.push(label);
        byAxis.categories.push(label);
        recordTierMatch('spaceType', label);
        return true;
      } else if (isManual || axisPriority.spaceType === 'core') {
        const contraRe = CONTRADICTION_RULES[id];
        if (contraRe && contraRe.test(blob)) mismatchedCriteria.push(catLabel + ' (상충 유형)');
        else unverifiedCriteria.push(catLabel + ' (데이터 미확인)');
      }
      return false;
    };

    [...selectedCatSet].forEach(id => applyCategory(id, 3.6, 1.9, '', true));
    aiCategories.forEach(id => applyCategory(id, 2.3, 1.25, ' (AI)', false));
    inferredCategories.forEach(id => applyCategory(id, 1.5, 0.85, ' (문장 추정)', false));

    if (axisPriority.structure !== 'exclude') {
      const structMult = combinedAxisWeight(purpose, axisPriority, 'structure', false);
      structureTermsRaw.forEach(term => {
        if (blob.includes(term)) {
          score += 1.55 * structMult;
          byAxis.structure.push(term);
          recordTierMatch('structure', term);
        } else if (axisPriority.structure === 'core') {
          unverifiedCriteria.push('구조: ' + term + ' (데이터 미확인)');
        }
      });
    }

    const evalEnvTerms = (terms, axisKey, prefix) => {
      if (!terms.length || axisPriority[axisKey] === 'exclude') return;
      const mult = combinedAxisWeight(purpose, axisPriority, axisKey, false);
      terms.forEach(rawTerm => {
        const subWords = tokens(rawTerm);
        const hit = subWords.some(w => blob.includes(w));
        if (hit) {
          score += 1.2 * mult;
          byAxis.seasonWeather.push(rawTerm);
          recordTierMatch(axisKey, rawTerm);
        } else {
          unverifiedCriteria.push(prefix + ': ' + rawTerm + ' (장소 데이터 미확인)');
        }
      });
    };
    evalEnvTerms(seasonTermsRaw, 'seasonNature', '계절');
    evalEnvTerms(timeWeatherTermsRaw, 'timeWeather', '시간·날씨');

    const excludedWordSet = new Set(excludedWords);
    const keywordTokens = [...new Set(tokens(criteria.query || ''))].filter(w => !excludedWordSet.has(w) && !structureTermsRaw.includes(w));
    keywordTokens.forEach(word=>{
      if(blob.includes(word)){
        score += 1.35;
        matchedKeywords.push(word);
        byAxis.keywords.push(word);
      }
    });

    const uniqueByAxis = {
      categories: [...new Set(byAxis.categories)],
      structure: [...new Set(byAxis.structure)],
      materials: [...new Set(byAxis.materials)],
      composition: [...new Set(byAxis.composition)],
      light: [...new Set(byAxis.light)],
      palette: [...new Set(byAxis.palette)],
      seasonWeather: [...new Set(byAxis.seasonWeather)],
      keywords: [...new Set(byAxis.keywords)]
    };

    const meaningfulAxes = [];
    if (uniqueByAxis.categories.length) meaningfulAxes.push('공간 유형');
    if (uniqueByAxis.structure.length) meaningfulAxes.push('건축 구조');
    if (uniqueByAxis.composition.length) meaningfulAxes.push('구도·원근');
    if (uniqueByAxis.materials.length) meaningfulAxes.push('재료');
    if (uniqueByAxis.light.length) meaningfulAxes.push('빛·조명');

    const allAxesNames = ['공간 유형','건축 구조','구도·원근','재료','빛·조명','색감·분위기'];
    const matchedAxes = [...meaningfulAxes, ...(uniqueByAxis.palette.length ? ['색감·분위기'] : [])];
    const missingAxes = allAxesNames.filter(a => !matchedAxes.includes(a));

    const meaningfulAxesCount = meaningfulAxes.length;
    const colorOnlyMatch = meaningfulAxesCount === 0 && uniqueByAxis.keywords.length === 0 && uniqueByAxis.seasonWeather.length === 0 && uniqueByAxis.palette.length > 0 && !taxEval.matchedNodes.length;

    const referencesEvidence = linked.map(({id,ref})=>({
      id,
      title: ref.searchTitle || ref.title || id,
      scope: exactPlaceProof(ref,place) ? 'confirmed-location' : (ref.referenceScope || 'type-inspiration'),
      confirmedAtThisPlace: exactPlaceProof(ref,place),
      url: ref.sourceUrl || ''
    }));
    const provenReferences = referencesEvidence.filter(x=>x.confirmedAtThisPlace).slice(0,3);
    const inspirationReferences = referencesEvidence.filter(x=>!x.confirmedAtThisPlace).slice(0,3);
    const photoAvailable = hasComparisonPhoto(place);

    let tier = 'general', tierRank = 2, confidenceLabel = '보통';
    // Strict separation: similarityScore reflects ONLY visual/spatial feature match; evidenceScore reflects data/photo sufficiency.
    const confirmedTaxCount = taxEval.matchedNodes.filter(n => n.status === 'confirmed').length;
    const observedTaxCount = taxEval.matchedNodes.filter(n => n.status === 'photo-observed').length;
    const estimatedTaxCount = taxEval.matchedNodes.filter(n => n.status === 'estimated').length;
    const evidenceScore = Number(((provenReferences.length * 1.2) + (inspirationReferences.length * 0.35) + (photoAvailable ? 0.8 : 0) + (confirmedTaxCount * 0.45) + (observedTaxCount * 0.35) + ((Number(place && place.photoPotentialScore) || 0) * 0.02)).toFixed(2));
    const evidenceLevel = (provenReferences.length >= 1 || (photoAvailable && confirmedTaxCount >= 1)) ? '높음' : ((photoAvailable || confirmedTaxCount >= 1 || inspirationReferences.length >= 1) ? '보통' : '낮음');

    if (taxEval.requiredUnverified) {
      tier = 'unverified-req';
      tierRank = 0;
      confidenceLabel = '필수 조건 근거 미확인';
    } else if (taxEval.isAlternative) {
      tier = 'alternative';
      tierRank = 1;
      confidenceLabel = '보유 데이터 대체 후보 (' + taxEval.matchedNodes.length + '/' + (taxEval.matchedNodes.length + taxEval.missingNodes.length) + ' 일치)';
    } else if (colorOnlyMatch) {
      tier = 'color-only';
      tierRank = 1;
      confidenceLabel = '낮음 · 색감만 일치';
      score = Math.min(score, 1.49);
    } else if (meaningfulAxesCount >= 2 || coreMatched.length >= 1 || (meaningfulAxesCount >= 1 && (selectedCatSet.size || selectedTagSet.size || score >= 3.0))) {
      tier = 'high';
      tierRank = 3;
      if (!photoAvailable && !provenReferences.length) {
        confidenceLabel = '보통 (비교 이미지 없음)';
      } else {
        confidenceLabel = (meaningfulAxesCount >= 3 || coreMatched.length >= 2) ? '높음' : '보통';
      }
    } else {
      tier = 'general';
      tierRank = 2;
      confidenceLabel = meaningfulAxesCount === 1 ? '보통 (일부 축 일치)' : '낮음 (텍스트·데이터 근거)';
    }

    const uniqueTags = [...new Set(matchedTags)];
    const uniqueCats = [...new Set(matchedCategories)];
    const uniqueWords = [...new Set(matchedKeywords)];
    const placeTaxCount = taxEval.matchedNodes.filter(n => n.domain === 'place').length;
    const photoTaxCount = taxEval.matchedNodes.filter(n => n.domain !== 'place').length;
    const placeAttributeScore = Number(((uniqueByAxis.categories.length * 2.2) + (uniqueByAxis.structure.length * 1.55) + (uniqueByAxis.materials.length * 1.35) + (placeTaxCount * 1.4)).toFixed(2));
    const photoEnvScore = Number(((uniqueByAxis.composition.length * 1.45) + (uniqueByAxis.light.length * 1.45) + (uniqueByAxis.palette.length * 0.9) + (uniqueByAxis.seasonWeather.length * 1.2) + (photoTaxCount * 1.35)).toFixed(2));
    const userCriteriaScore = Number(((uniqueByAxis.keywords.length * 1.35) + (taxEval.matchedNodes.length * 1.2) + (coreMatched.length * 0.8)).toFixed(2));

    return {
      score: Number(score.toFixed(2)),
      similarityScore: Number(score.toFixed(2)),
      placeAttributeScore,
      userCriteriaScore,
      photoEnvScore,
      pixelVisualSimilarity: null,
      pixelComparisonStatus: 'unprobed',
      evidenceScore,
      evidenceLevel,
      evidenceBreakdown: { confirmed: confirmedTaxCount, photoObserved: observedTaxCount, estimated: estimatedTaxCount, provenRefs: provenReferences.length, inspirationRefs: inspirationReferences.length, hasPhoto: photoAvailable },
      tier, tierRank, confidenceLabel, colorOnlyMatch,
      requiredUnverified: taxEval.requiredUnverified,
      isAlternative: !!taxEval.isAlternative,
      missingNodes: taxEval.missingNodes || [],
      meaningfulAxesCount, matchedAxes, missingAxes,
      coreMatched: [...new Set(coreMatched)],
      subMatched: [...new Set(subMatched)],
      mismatchedCriteria: [...new Set(mismatchedCriteria)],
      unverifiedCriteria: [...new Set(unverifiedCriteria)],
      taxonomyMatches: taxEval.matchedNodes,
      matchedTags: uniqueTags,
      matchedCategories: uniqueCats,
      matchedKeywords: uniqueWords,
      byAxis: uniqueByAxis,
      matchedCount: uniqueTags.length + uniqueCats.length + uniqueWords.length + uniqueByAxis.structure.length + uniqueByAxis.seasonWeather.length + taxEval.matchedNodes.length,
      provenReferences,
      inspirationReferences,
      references: referencesEvidence
    };
  }
  function regionMatches(place, region){
    if(!region || region==='all') return true;
    const text=normalize([place && place.region,place && place.regionDetail,place && place.address].join(' '));
    const metro=/(서울|경기|인천|수도권)/.test(text);
    return region==='metro' ? metro : !metro;
  }
  function rankPlaces(places, criteria, references, taxonomy, limit){
    const taxIndex = (criteria && criteria.taxSelections && Object.keys(criteria.taxSelections).length)
      ? buildCatalogTaxonomyIndex(places, references)
      : null;
    const rows=asArray(places).filter(Boolean).filter(p=>regionMatches(p,criteria && criteria.region)).map((place,index)=>({
      place,index,match:scorePlace(place,criteria,references,taxonomy,taxIndex)
    })).filter(x=>x.match.score>0);
    rows.sort((a,b)=>
      b.match.tierRank - a.match.tierRank ||
      b.match.coreMatched.length - a.match.coreMatched.length ||
      b.match.meaningfulAxesCount - a.match.meaningfulAxesCount ||
      b.match.similarityScore - a.match.similarityScore ||
      b.match.evidenceScore - a.match.evidenceScore ||
      a.index - b.index
    );
    return rows.slice(0,Math.max(1,Math.min(1000,Number(limit)||12)));
  }

  function explainZeroResults(places, criteria, references){
    const sel = (criteria && criteria.taxSelections) || {};
    const activeIds = Object.keys(sel).filter(id => sel[id] && sel[id] !== 'none');
    if (!activeIds.length) return '입력한 조건(제외 조건 포함)과 직접 연결되는 장소가 없습니다. 조건을 조금 줄이거나 유사한 표현으로 검색해 보세요.';
    const taxIndex = buildCatalogTaxonomyIndex(places, references);
    const details = activeIds.map(id => {
      const n = taxIndex.nodeMap.get(id);
      return n ? `'${n.label}'(${sel[id]==='exclude'?'제외':n.placeIds.size+'곳'})` : id;
    });
    const bestCnt = countMatchingPlaces(places, { ...criteria, searchMode: 'best-fit' }, references);
    return `선택하신 조건 [${details.join(' + ')}]의 교집합은 0곳입니다(개별 보유 데이터는 존재하나 동시 충족 장소 없음). '보유 데이터 최적 검색'을 선택하면 가장 가까운 대체 후보 ${bestCnt.exactCount}곳을 확인할 수 있습니다.`;
  }

  function rgbToHsl(r,g,b){
    r/=255;g/=255;b/=255;const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;
    let h=0,s=0,l=(max+min)/2;
    if(d!==0){s=d/(1-Math.abs(2*l-1));switch(max){case r:h=((g-b)/d)%6;break;case g:h=(b-r)/d+2;break;default:h=(r-g)/d+4;}h*=60;if(h<0)h+=360;}
    return {h,s,l};
  }
  function analyzePixels(data,width,height){
    if(!data || !Number.isFinite(width) || !Number.isFinite(height) || width<=0 || height<=0) throw new Error('이미지 픽셀 정보를 읽을 수 없습니다.');
    const totalPixels = width * height;
    const lum = new Float32Array(totalPixels);
    const alpha = new Uint8Array(totalPixels);
    let count=0,lSum=0,l2=0,sSum=0,hx=0,hy=0,rSum=0,gSum=0,bSum=0,darkCount=0,brightCount=0;
    const bins=new Array(12).fill(0);
    let borderCount=0,borderLSum=0,borderL2=0;
    const bx0=Math.floor(width*0.18), bx1=Math.ceil(width*0.82);
    const by0=Math.floor(height*0.18), by1=Math.ceil(height*0.82);

    for(let y=0;y<height;y++){
      for(let x=0;x<width;x++){
        const pIdx = y * width + x;
        const i = pIdx * 4;
        const a = data[i+3];
        alpha[pIdx] = a;
        if(a<30) continue;
        const r=data[i],g=data[i+1],b=data[i+2];
        const l=(r*0.2126+g*0.7152+b*0.0722)/255;
        lum[pIdx] = l;
        const hsl=rgbToHsl(r,g,b);
        count++;lSum+=l;l2+=l*l;sSum+=hsl.s;rSum+=r;gSum+=g;bSum+=b;
        if(l<0.18) darkCount++;
        if(l>0.85) brightCount++;
        if(hsl.s>0.08){
          const rad=hsl.h*Math.PI/180;
          hx+=Math.cos(rad)*hsl.s;hy+=Math.sin(rad)*hsl.s;
          bins[Math.floor(hsl.h/30)%12]++;
        }
        if(x<bx0 || x>=bx1 || y<by0 || y>=by1){
          borderCount++;borderLSum+=l;borderL2+=l*l;
        }
      }
    }
    if(!count) throw new Error('이미지에서 색상 정보를 추출하지 못했습니다.');
    const meanBrightness=lSum/count;
    const meanSaturation=sSum/count;
    const contrast=Math.sqrt(Math.max(0,l2/count-meanBrightness*meanBrightness));
    const darkRatio=darkCount/count;
    const brightRatio=brightCount/count;
    const borderBrightnessMean=borderCount?(borderLSum/borderCount):meanBrightness;
    const borderBrightnessStd=borderCount?Math.sqrt(Math.max(0,borderL2/borderCount-borderBrightnessMean*borderBrightnessMean)):contrast;

    let pixSymSum=0,pixSymCount=0;
    const halfW=Math.floor(width/2);
    for(let y=0;y<height;y++){
      const rowOff=y*width;
      for(let x=0;x<halfW;x++){
        const pL=rowOff+x, pR=rowOff+(width-1-x);
        if(alpha[pL]<30 || alpha[pR]<30) continue;
        pixSymSum += Math.abs(lum[pL]-lum[pR]);
        pixSymCount++;
      }
    }
    const pixelSymmetry = pixSymCount ? Math.max(0, Math.min(1, 1 - (pixSymSum / pixSymCount))) : 0;

    const sobelMag = new Float32Array(totalPixels);
    const sobelGx = new Float32Array(totalPixels);
    const sobelGy = new Float32Array(totalPixels);
    let edgeTotal=0, interiorN=0, vertContour=0, horizContour=0, diagContour=0;
    let borderEdgeSum=0, borderEdgeN=0, centerEdgeSum=0, centerEdgeN=0;
    const EDGE_THRESH=0.14;
    for(let y=1;y<height-1;y++){
      for(let x=1;x<width-1;x++){
        const p=y*width+x;
        if(alpha[p]<30) continue;
        interiorN++;
        const tl=lum[(y-1)*width+(x-1)], tc=lum[(y-1)*width+x], tr=lum[(y-1)*width+(x+1)];
        const ml=lum[y*width+(x-1)], mr=lum[y*width+(x+1)];
        const bl=lum[(y+1)*width+(x-1)], bc=lum[(y+1)*width+x], br=lum[(y+1)*width+(x+1)];
        const gx=(tr+2*mr+br)-(tl+2*ml+bl);
        const gy=(bl+2*bc+br)-(tl+2*tc+tr);
        const mag=Math.sqrt(gx*gx+gy*gy);
        sobelMag[p]=mag;sobelGx[p]=gx;sobelGy[p]=gy;
        const isBorder=(x<bx0 || x>=bx1 || y<by0 || y>=by1);
        const isEdge=mag>=EDGE_THRESH?1:0;
        if(isBorder){borderEdgeSum+=isEdge;borderEdgeN++;}else{centerEdgeSum+=isEdge;centerEdgeN++;}
        if(!isEdge) continue;
        edgeTotal++;
        const ax=Math.abs(gx), ay=Math.abs(gy);
        if(ax >= ay * 1.732) vertContour++;
        else if(ay >= ax * 1.732) horizContour++;
        else diagContour++;
      }
    }
    const edgeDensity=interiorN?(edgeTotal/interiorN):0;
    const verticalRatio=edgeTotal?(vertContour/edgeTotal):0;
    const horizontalRatio=edgeTotal?(horizContour/edgeTotal):0;
    const diagonalRatio=edgeTotal?(diagContour/edgeTotal):0;
    const borderEdgeDensity=borderEdgeN?(borderEdgeSum/borderEdgeN):0;
    const centerEdgeDensity=centerEdgeN?(centerEdgeSum/centerEdgeN):0;

    let dotMag=0, normL=0, normR=0, orientSum=0, orientW=0;
    for(let y=1;y<height-1;y++){
      const row=y*width;
      for(let x=1;x<halfW;x++){
        const pL=row+x;
        if(alpha[pL]<30) continue;
        const rx=width-1-x;
        let bestPR=row+rx, bestDiff=Math.abs(sobelMag[pL]-sobelMag[bestPR]);
        for(let dx=-1;dx<=1;dx+=2){
          const cx=rx+dx;
          if(cx>=1 && cx<width-1){
            const d=Math.abs(sobelMag[pL]-sobelMag[row+cx]);
            if(d<bestDiff){bestDiff=d;bestPR=row+cx;}
          }
        }
        if(alpha[bestPR]<30) continue;
        const mL=sobelMag[pL], mR=sobelMag[bestPR];
        dotMag+=mL*mR; normL+=mL*mL; normR+=mR*mR;
        if(mL>=0.10 || mR>=0.10){
          const wp=Math.max(mL,mR);
          if(mL>0.04 && mR>0.04){
            const cosO=(-sobelGx[pL]*sobelGx[bestPR] + sobelGy[pL]*sobelGy[bestPR])/(mL*mR);
            if(cosO>0) orientSum+=cosO*wp;
          }
          orientW+=wp;
        }
      }
    }
    const edgeMagCosine=(normL>0 && normR>0)?(dotMag/Math.sqrt(normL*normR)):0;
    const edgeOrientSymmetry=orientW>0?(orientSum/orientW):0;
    const edgeSymmetry=0.55*edgeMagCosine + 0.45*edgeOrientSymmetry;
    const edgeGate=Math.min(1, edgeDensity / 0.08);
    const symmetryScore=Math.max(0, Math.min(1, edgeGate * (0.45*edgeMagCosine + 0.35*edgeOrientSymmetry + 0.20*pixelSymmetry)));

    const hueStrength=Math.sqrt(hx*hx+hy*hy);
    const dominantHue=hueStrength>0.01?(Math.atan2(hy,hx)*180/Math.PI+360)%360:null;
    const dominantBin=bins.indexOf(Math.max(...bins));
    return {
      width,height,aspectRatio:Number((width/height).toFixed(3)),
      meanBrightness:Number(meanBrightness.toFixed(3)),
      meanSaturation:Number(meanSaturation.toFixed(3)),
      contrast:Number(contrast.toFixed(3)),
      darkRatio:Number(darkRatio.toFixed(3)),
      brightRatio:Number(brightRatio.toFixed(3)),
      edgeDensity:Number(edgeDensity.toFixed(3)),
      pixelSymmetry:Number(pixelSymmetry.toFixed(3)),
      edgeSymmetry:Number(edgeSymmetry.toFixed(3)),
      symmetryScore:Number(symmetryScore.toFixed(3)),
      verticalRatio:Number(verticalRatio.toFixed(3)),
      horizontalRatio:Number(horizontalRatio.toFixed(3)),
      diagonalRatio:Number(diagonalRatio.toFixed(3)),
      borderEdgeDensity:Number(borderEdgeDensity.toFixed(3)),
      centerEdgeDensity:Number(centerEdgeDensity.toFixed(3)),
      borderBrightnessStd:Number(borderBrightnessStd.toFixed(3)),
      dominantHue:dominantHue==null?null:Number(dominantHue.toFixed(1)),
      averageColor:{r:Math.round(rSum/count),g:Math.round(gSum/count),b:Math.round(bSum/count)},
      dominantHueBin:dominantBin
    };
  }
  function inferLocalVisualHints(profile){
    if(!profile) return { tagIds: [], details: [] };
    const details = [];
    const add = (id, label, confidence, reason) => {
      if(!details.some(x=>x.id===id)) details.push({ id, label, confidence, reason, source:'local-estimate' });
    };
    const sat = Number(profile.meanSaturation)||0;
    const bright = Number(profile.meanBrightness)||0;
    const contrast = Number(profile.contrast)||0;
    const darkRatio = Number(profile.darkRatio)||0;
    const brightRatio = Number(profile.brightRatio)||0;
    const sym = Number(profile.symmetryScore)||0;
    const edgeSym = Number(profile.edgeSymmetry)||0;
    const edgeDensity = Number(profile.edgeDensity)||0;
    const diag = Number(profile.diagonalRatio)||0;
    const vert = Number(profile.verticalRatio)||0;
    const horiz = Number(profile.horizontalRatio)||0;
    const borderEdge = Number(profile.borderEdgeDensity)||0;
    const centerEdge = Number(profile.centerEdgeDensity)||0;
    const borderStd = Number(profile.borderBrightnessStd)||0;
    const hue = profile.dominantHue;

    if(sat<0.17) add('tax-material-monotone-low-saturation', '모노톤·저채도 색감 추정', '보통', '낮은 평균 채도');
    if(hue!=null && hue>=12 && hue<=58 && sat>=0.12 && sat<=0.62) add('tax-material-earth-tone', '어스톤 계열 색감 추정', '보통', '난색 계열 색상 분포');
    if(hue!=null && hue>=185 && hue<=255) add('tax-material-cool-blue-gray', '쿨 블루·그레이 색감 추정', '보통', '한색 계열 색상 분포');
    if(sat>=0.52) add('tax-material-primary-complementary', '고채도 원색 대비 추정', '보통', '높은 평균 채도');

    if(sym>=0.72 && edgeDensity>=0.05 && edgeSym>=0.65 && (vert>=0.18 || diag>=0.20 || horiz>=0.30)){
      const conf = (sym>=0.84 && edgeSym>=0.78) ? '보통' : '낮음';
      add('tax-composition-symmetry-center', '좌우 구조 대칭 추정', conf, '에지 구조 대칭도 '+Math.round(sym*100)+'% · 에지 밀도 '+Math.round(edgeDensity*100)+'%');
    }
    if(diag>=0.36 && edgeDensity>=0.05 && (vert>=0.20 || contrast>=0.20)) add('tax-composition-leading-lines', '사선·원근 흐름 추정', '낮음', '대각선·수직 윤곽 혼합 비율');
    if(borderEdge<0.08 && borderStd<0.12 && centerEdge>=borderEdge*1.4 && centerEdge>=0.04) add('tax-composition-negative-space', '여백 중심 배치 추정', '낮음', '외곽 낮은 윤곽 밀도 및 균일 명도');

    if(bright<0.28 && sat>=0.25 && brightRatio>=0.02) add('tax-light-night-neon', '야간·점광원 조명 추정', '낮음', '저명도 배경과 국부 명부/채도');
    else if(darkRatio>=0.28 && brightRatio>=0.08 && contrast>=0.26) add('tax-light-backlight-silhouette', '고대비·역광 가능성 추정', '낮음', '암부와 명부의 동시 고비율');
    else if(contrast>=0.27 && darkRatio>=0.22) add('tax-light-hard-sun-shadows', '강한 명암 대비 조명 추정', '낮음', '높은 명암 표준편차');
    else if(contrast>0 && contrast<=0.175 && bright>=0.38 && bright<=0.78 && darkRatio<0.05) add('tax-light-soft-diffused', '부드러운 확산광 추정', '보통', '완만한 명암 분포 및 낮은 암부 비율');

    return { tagIds: details.map(d=>d.id), details };
  }
  function paletteHints(profile){
    return inferLocalVisualHints(profile).tagIds;
  }
  function summarizeProfile(profile){
    if(!profile) return [];
    const labels=[];
    const sat=Number(profile.meanSaturation)||0,bright=Number(profile.meanBrightness)||0,ratio=Number(profile.aspectRatio)||1,sym=Number(profile.symmetryScore)||0,ed=Number(profile.edgeDensity)||0;
    if(sat<0.17) labels.push('저채도'); else if(sat>=0.52) labels.push('높은 채도'); else labels.push('중간 채도');
    if(bright<0.28) labels.push('어두운 톤'); else if(bright>0.68) labels.push('밝은 톤'); else labels.push('중간 밝기');
    if(ratio<0.82) labels.push('세로형 프레임'); else if(ratio>1.22) labels.push('가로형 프레임'); else labels.push('정방형에 가까운 프레임');
    if(sym>=0.72 && ed>=0.05) labels.push('구조 대칭도 '+Math.round(sym*100)+'%');
    const hue=profile.dominantHue;
    if(hue!=null){if(hue>=12&&hue<=58)labels.push('웜 계열');else if(hue>=185&&hue<=255)labels.push('쿨 블루 계열');else if(hue>=70&&hue<=165)labels.push('그린 계열');}
    return labels;
  }
  function combineProfiles(profiles){
    const list=asArray(profiles).filter(Boolean);if(!list.length)return null;
    const avg=key=>list.reduce((s,p)=>s+(Number(p[key])||0),0)/list.length;
    const hueValues=list.filter(p=>p.dominantHue!=null).map(p=>p.dominantHue);
    let hue=null;if(hueValues.length){const x=hueValues.reduce((s,h)=>s+Math.cos(h*Math.PI/180),0),y=hueValues.reduce((s,h)=>s+Math.sin(h*Math.PI/180),0);hue=(Math.atan2(y,x)*180/Math.PI+360)%360;}
    const rgb={r:Math.round(list.reduce((s,p)=>s+(Number(p.averageColor&&p.averageColor.r)||0),0)/list.length),g:Math.round(list.reduce((s,p)=>s+(Number(p.averageColor&&p.averageColor.g)||0),0)/list.length),b:Math.round(list.reduce((s,p)=>s+(Number(p.averageColor&&p.averageColor.b)||0),0)/list.length)};
    return {
      width:Math.round(avg('width')),height:Math.round(avg('height')),
      aspectRatio:Number(avg('aspectRatio').toFixed(3)),
      meanBrightness:Number(avg('meanBrightness').toFixed(3)),
      meanSaturation:Number(avg('meanSaturation').toFixed(3)),
      contrast:Number(avg('contrast').toFixed(3)),
      darkRatio:Number(avg('darkRatio').toFixed(3)),
      brightRatio:Number(avg('brightRatio').toFixed(3)),
      edgeDensity:Number(avg('edgeDensity').toFixed(3)),
      pixelSymmetry:Number(avg('pixelSymmetry').toFixed(3)),
      edgeSymmetry:Number(avg('edgeSymmetry').toFixed(3)),
      symmetryScore:Number(avg('symmetryScore').toFixed(3)),
      verticalRatio:Number(avg('verticalRatio').toFixed(3)),
      horizontalRatio:Number(avg('horizontalRatio').toFixed(3)),
      diagonalRatio:Number(avg('diagonalRatio').toFixed(3)),
      borderEdgeDensity:Number(avg('borderEdgeDensity').toFixed(3)),
      centerEdgeDensity:Number(avg('centerEdgeDensity').toFixed(3)),
      borderBrightnessStd:Number(avg('borderBrightnessStd').toFixed(3)),
      dominantHue:hue==null?null:Number(hue.toFixed(1)),
      averageColor:rgb
    };
  }

  function buildRecommendationComment(row, criteria){
    const m = row && row.match || {};
    const mode = (criteria && criteria.searchMode) || 'similar';
    const purpose = (criteria && criteria.searchPurpose) || 'balanced';
    const purposeKo = purpose === 'place' ? '장소·공간 중심' : (purpose === 'mood' ? '사진 분위기 중심' : '종합 검색');
    const matchedSummary = [...(m.coreMatched||[]), ...(m.subMatched||[]), ...(m.matchedCategories||[]), ...(m.matchedTags||[])].slice(0, 4).join(', ') || '키워드·색감 단서';

    let lead = '';
    if (mode === 'strict') {
      lead = `엄격 검색 기준(${purposeKo})에서 확인·관찰 근거로 필수 조건(${matchedSummary})을 충족합니다.`;
    } else if (mode === 'best-fit' && m.isAlternative) {
      const missTxt = (m.missingNodes && m.missingNodes.length) ? m.missingNodes.join(', ') : '일부 조건';
      lead = `보유 데이터 최적 검색 기준 가장 가까운 대체 후보입니다. (${matchedSummary} 일치, ${missTxt}은(는) 미보유/대체됨)`;
    } else {
      lead = `유사 검색(${purposeKo})에서 ${matchedSummary} 특징이 일치합니다.`;
    }

    const eb = m.evidenceBreakdown || {};
    const evidenceSources = [];
    if (eb.confirmed) evidenceSources.push(`장소 데이터 확인 ${eb.confirmed}건`);
    if (eb.photoObserved) evidenceSources.push(`사진 관찰 ${eb.photoObserved}건`);
    if (eb.estimated) evidenceSources.push(`참고 추정 ${eb.estimated}건`);
    if (eb.provenRefs) evidenceSources.push(`실제 촬영사례 ${eb.provenRefs}건`);

    return {
      sourceLabel: (criteria && criteria.analysisMode === 'ai') ? 'AI 분석+검색 근거 기반 코멘트' : '검색 근거 기반 규칙 코멘트',
      lead,
      coreText: (m.coreMatched && m.coreMatched.length) ? m.coreMatched.join(', ') : '해당 없음',
      subText: (m.subMatched && m.subMatched.length) ? m.subMatched.join(', ') : '해당 없음',
      diffText: (m.mismatchedCriteria && m.mismatchedCriteria.length)
        ? m.mismatchedCriteria.join(', ')
        : ((m.missingNodes && m.missingNodes.length) ? '미충족: ' + m.missingNodes.join(', ') : '명시적 상충 없음'),
      unverifiedText: (m.unverifiedCriteria && m.unverifiedCriteria.length)
        ? m.unverifiedCriteria.join(', ')
        : ((m.missingAxes && m.missingAxes.length) ? m.missingAxes.join(', ') : '없음'),
      evidenceText: evidenceSources.length ? evidenceSources.join(' · ') : '기본 장소 텍스트 매칭'
    };
  }

  const LEGACY_TO_TAXONOMY_MAP = Object.freeze({
    'tax-material-monotone-low-saturation': ['tx-ph-low-sat'],
    'tax-material-earth-tone': ['tx-ph-warm'],
    'tax-material-cool-blue-gray': ['tx-ph-blue-neon'],
    'tax-material-primary-complementary': [],
    'tax-composition-symmetry-center': ['tx-ph-symmetry'],
    'tax-composition-leading-lines': ['tx-ph-perspective'],
    'tax-composition-perspective-vanishing': ['tx-ph-perspective'],
    'tax-composition-negative-space': ['tx-ph-minimal'],
    'tax-composition-reflection-overlap': ['tx-ph-water-refl'],
    'tax-material-water-reflective': ['tx-ph-water-refl', 'tx-nat-water'],
    'tax-light-night-neon': ['tx-ph-night', 'tx-ph-blue-neon'],
    'tax-light-backlight-silhouette': ['tx-ph-backlight', 'tx-ph-silhouette'],
    'tax-composition-silhouette-separation': ['tx-ph-silhouette'],
    'tax-light-hard-sun-shadows': ['tx-ph-long-shadow'],
    'tax-light-soft-diffused': ['tx-ph-diffused', 'tx-ph-natural-light'],
    'tax-light-side-light-texture': ['tx-ph-side-light'],
    'tax-light-window-slit': ['tx-ph-natural-light', 'tx-st-window'],
    'tax-light-golden-hour': ['tx-ph-warm']
  });

  function mapSignalsToTaxonomyNodes(signals){
    const mapped = new Set();
    const details = [];
    asArray(signals).forEach(sig => {
      const id = typeof sig === 'string' ? sig : (sig && sig.id);
      if (!id) return;
      if (id.startsWith('tx-')) {
        mapped.add(id);
        details.push({ rawId: id, mappedTxIds: [id] });
      } else if (Object.prototype.hasOwnProperty.call(LEGACY_TO_TAXONOMY_MAP, id)) {
        const targets = LEGACY_TO_TAXONOMY_MAP[id];
        targets.forEach(t => mapped.add(t));
        details.push({ rawId: id, mappedTxIds: targets.slice() });
      }
    });
    return { txIds: [...mapped], details };
  }

  function extractLocalProfileFeatures(profile){
    if (!profile) return [];
    const hints = inferLocalVisualHints(profile);
    return asArray(hints.details)
      .filter(d => d && d.id !== 'tx-st-vertical')
      .map(d => {
        const mappedTxIds = (LEGACY_TO_TAXONOMY_MAP[d.id] || []).filter(tid => tid !== 'tx-st-vertical');
        return {
          id: d.id,
          label: d.label,
          confidence: d.confidence || '낮음',
          reason: d.reason || '로컬 픽셀 통계 추정',
          source: 'local-canvas',
          tier: 'estimated',
          mappedTxIds
        };
      });
  }

  function analyzeMultiImageProfiles(profiles){
    const list = asArray(profiles).filter(Boolean);
    if (!list.length) return { combinedProfile: null, imageCount: 0, consistencyLabel: '없음', summaryLabels: [], localFeatures: [] };
    const combinedProfile = combineProfiles(list);
    let consistencyLabel = '단일 이미지 분석';
    if (list.length > 1) {
      const bVals = list.map(p => Number(p.meanBrightness) || 0);
      const sVals = list.map(p => Number(p.meanSaturation) || 0);
      const bSpan = Math.max(...bVals) - Math.min(...bVals);
      const sSpan = Math.max(...sVals) - Math.min(...sVals);
      consistencyLabel = (bSpan <= 0.18 && sSpan <= 0.18) ? '일관된 톤·분위기' : '복합 톤·분위기 혼합';
    }
    return {
      combinedProfile,
      imageCount: list.length,
      consistencyLabel,
      summaryLabels: summarizeProfile(combinedProfile),
      localFeatures: extractLocalProfileFeatures(combinedProfile)
    };
  }

  function buildAdaptiveSearchItems(input){
    const cfg = input || {};
    const aiResult = cfg.aiResult || null;
    const localFeatures = asArray(cfg.localFeatures);
    const taxSummary = cfg.taxSummary || null;
    const nodeLookup = new Map();
    if (taxSummary && Array.isArray(taxSummary.groups)) {
      taxSummary.groups.forEach(g => asArray(g.nodes).forEach(n => nodeLookup.set(n.id, n)));
    }

    const highRelevance = [];
    const needsReview = [];
    const insufficientData = [];
    const seenIds = new Set();

    // 1. AI vision signals (only AI/query signals can enter highRelevance)
    if (aiResult) {
      const aiNodes = asArray(aiResult.taxonomyNodes || aiResult.taxIds || aiResult.tags);
      aiNodes.forEach(item => {
        const rawId = typeof item === 'string' ? item : (item && item.id);
        const mapped = mapSignalsToTaxonomyNodes([rawId]).txIds;
        const targets = mapped.length ? mapped : (rawId && nodeLookup.has(rawId) ? [rawId] : []);
        const conf = (item && item.confidence) || '높음';
        targets.forEach(txId => {
          if (seenIds.has(txId)) return;
          seenIds.add(txId);
          const node = nodeLookup.get(txId);
          const entry = {
            id: txId,
            label: (node && node.label) || (item && item.label) || txId,
            source: 'ai-vision',
            confidence: conf,
            reason: (item && item.reason) || 'AI 이미지 분석 결과',
            count: node ? node.count : null
          };
          if (conf === '높음' || conf === 'high') highRelevance.push(entry);
          else needsReview.push(entry);
        });
      });
    }

    // 2. Local canvas pixel features: NEVER placed into highRelevance
    localFeatures.forEach(f => {
      const targets = asArray(f.mappedTxIds).filter(txId => txId !== 'tx-st-vertical');
      if (!targets.length) {
        insufficientData.push({
          id: f.id,
          label: f.label,
          source: 'local-canvas',
          confidence: f.confidence || '낮음',
          reason: f.reason || '픽셀 통계만으로는 장소·건축 분류를 확정할 수 없음'
        });
        return;
      }
      targets.forEach(txId => {
        if (seenIds.has(txId)) return;
        seenIds.add(txId);
        const node = nodeLookup.get(txId);
        needsReview.push({
          id: txId,
          label: (node && node.label) || f.label,
          source: 'local-canvas',
          confidence: f.confidence || '보통',
          reason: (f.reason ? f.reason + ' · ' : '') + '로컬 픽셀 추정(검토 필요)',
          count: node ? node.count : null
        });
      });
    });

    return {
      highRelevance,
      needsReview,
      insufficientData,
      autoSelectedIds: highRelevance.map(x => x.id),
      summaryText: highRelevance.length
        ? `핵심 일치 후보 ${highRelevance.length}개 · 검토 필요 ${needsReview.length}개`
        : `로컬 픽셀 추정 ${needsReview.length}개 (검토 후 적용 권장)`
    };
  }

  function compareVisualVectors(profileA, profileB){
    if (!profileA || !profileB) return { score: null, status: 'unprobed', breakdown: null };
    const num = (o, k, d=0) => Number.isFinite(Number(o[k])) ? Number(o[k]) : d;
    const bDiff = Math.abs(num(profileA, 'meanBrightness') - num(profileB, 'meanBrightness'));
    const sDiff = Math.abs(num(profileA, 'meanSaturation') - num(profileB, 'meanSaturation'));
    const cDiff = Math.abs(num(profileA, 'contrast') - num(profileB, 'contrast'));
    const eDiff = Math.abs(num(profileA, 'edgeDensity') - num(profileB, 'edgeDensity'));
    const symDiff = Math.abs(num(profileA, 'symmetryScore') - num(profileB, 'symmetryScore'));

    let hueScore = 0.7;
    if (profileA.dominantHue != null && profileB.dominantHue != null) {
      const dh = Math.abs(Number(profileA.dominantHue) - Number(profileB.dominantHue));
      const circ = Math.min(dh, 360 - dh);
      hueScore = Math.max(0, 1 - circ / 180);
    }
    let rgbScore = 0.7;
    if (profileA.averageColor && profileB.averageColor) {
      const dr = (profileA.averageColor.r - profileB.averageColor.r) / 255;
      const dg = (profileA.averageColor.g - profileB.averageColor.g) / 255;
      const db = (profileA.averageColor.b - profileB.averageColor.b) / 255;
      rgbScore = Math.max(0, 1 - Math.sqrt((dr*dr + dg*dg + db*db) / 3));
    }
    const raw = (
      0.22 * Math.max(0, 1 - bDiff * 1.4) +
      0.18 * Math.max(0, 1 - sDiff * 1.4) +
      0.14 * Math.max(0, 1 - cDiff * 1.8) +
      0.14 * Math.max(0, 1 - eDiff * 2.5) +
      0.10 * Math.max(0, 1 - symDiff * 1.3) +
      0.12 * hueScore +
      0.10 * rgbScore
    );
    const score = Number(Math.max(0, Math.min(100, raw * 100)).toFixed(1));
    return {
      score,
      status: 'probed',
      breakdown: {
        brightness: Number((Math.max(0, 1 - bDiff * 1.4) * 100).toFixed(0)),
        saturation: Number((Math.max(0, 1 - sDiff * 1.4) * 100).toFixed(0)),
        hue: Number((hueScore * 100).toFixed(0)),
        structureEdge: Number((Math.max(0, 1 - eDiff * 2.5) * 100).toFixed(0))
      }
    };
  }

  function normalizeAssetUrl(url){
    if (!url || typeof url !== 'string') return '';
    return url.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  }

  function resolveAssetId(url, registry){
    if (!url) return null;
    const norm = normalizeAssetUrl(url);
    const reg = registry || (typeof global !== 'undefined' && global.FRAME_ATLAS_IMAGE_ASSET_REGISTRY) || null;
    if (!reg) return null;
    const list = Array.isArray(reg) ? reg : (Array.isArray(reg.assets) ? reg.assets : Object.values(reg.assetsById || reg.byId || {}));
    for (const item of list) {
      if (!item || !item.assetId) continue;
      if (item.imageUrl === url || (norm && normalizeAssetUrl(item.imageUrl) === norm)) {
        return item.assetId;
      }
    }
    return null;
  }

  function suggestRelaxations(places, criteria, references){
    const sel = (criteria && criteria.taxSelections) || {};
    const activeIds = Object.keys(sel).filter(id => sel[id] && sel[id] !== 'none');
    if (activeIds.length < 2) return [];
    const taxIndex = buildCatalogTaxonomyIndex(places, references);
    const suggestions = [];
    for (const dropId of activeIds) {
      const nextSel = { ...sel };
      delete nextSel[dropId];
      const cnt = countMatchingPlaces(places, { ...criteria, taxSelections: nextSel }, references);
      if (cnt.exactCount > 0) {
        const node = taxIndex.nodeMap.get(dropId);
        const modeKo = sel[dropId] === 'required' ? '필수' : (sel[dropId] === 'core' ? '핵심' : (sel[dropId] === 'sub' ? '보조' : '제외'));
        suggestions.push({
          nodeId: dropId,
          label: node ? node.label : dropId,
          modeKo,
          resultingCount: cnt.exactCount
        });
      }
    }
    return suggestions.sort((a, b) => b.resultingCount - a.resultingCount).slice(0, 3);
  }

  return {
    asArray,normalize,tokens,facetMap,buildRecommendationComment,
    buildCatalogTaxonomyIndex,getCatalogTaxonomySummary,evaluateTaxonomyFilter,countMatchingPlaces,explainZeroResults,
    parseLocalNaturalQuery,scorePlace,rankPlaces,regionMatches,rgbToHsl,analyzePixels,inferLocalVisualHints,paletteHints,summarizeProfile,combineProfiles,exactPlaceProof,
    LEGACY_TO_TAXONOMY_MAP,mapSignalsToTaxonomyNodes,extractLocalProfileFeatures,analyzeMultiImageProfiles,buildAdaptiveSearchItems,compareVisualVectors,normalizeAssetUrl,resolveAssetId,suggestRelaxations
  };
});

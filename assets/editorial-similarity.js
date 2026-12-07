/* FRAME ATLAS 3.0 v12.93 — transparent editorial matching based on categories, visual tags and text descriptors. */
(function(root, factory){
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.FRAME_ATLAS_EDITORIAL_MATCHING = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function(){
  'use strict';
  const STOP = new Set(['사진','장소','촬영','공간','참고','참고자료','화보','모델','인물','패션','건축','도시','자연','실내','실외','국내','해외','위치','좋은','주요','기타','전경','외관','내부','외부','photo','photos','place','location','editorial','reference','fashion','model','interior','exterior','site','shoot']);
  const SYNONYMS = [
    {key:/미니멀|minimal|저채도|모노톤|절제/, label:'미니멀·저채도', terms:['고요 미니멀','모노톤 저채도','넓은 여백 인물 소형 배치']},
    {key:/콘크리트|브루탈|산업적|거친|공장|창고/, label:'거친 재료·산업적 질감', terms:['노출 콘크리트','산업적 거친','사광 표면 질감']},
    {key:/계단|복도|통로|원근|소실점|선도선|긴 공간/, label:'원근·선도선', terms:['강한 원근 소실점','선도선 길 안내선','반복 패턴 리듬']},
    {key:/유리|거울|반사|glass|mirror/, label:'유리·반사', terms:['유리 거울','반사 중첩','물 반사 표면']},
    {key:/수변|해안|바다|강변|호수|물|수면|water|coast|river|lake/, label:'물·반사 표면', terms:['물 반사 표면','수면 반사광','반사 중첩']},
    {key:/야간|밤|네온|night|neon/, label:'야간·시네마틱', terms:['야간 인공광 네온','어둡고 시네마틱','어두운 공간의 작은 광원']},
    {key:/역광|실루엣|backlight|silhouette/, label:'역광·실루엣', terms:['역광 실루엣','인물 배경 실루엣 분리']},
    {key:/숲|정원|식생|나무|식물|forest|garden|botanical/, label:'자연·식생', terms:['자연적 유기적','나뭇잎 사이 빛']},
    {key:/대칭|기하학|반복|패턴|격자|symmetry|geometry/, label:'기하학·반복 패턴', terms:['대칭 중앙 구도','반복 패턴 리듬','문 창 기둥 프레이밍']},
    {key:/골든아워|석양|노을|저녁|golden hour|sunset/, label:'저녁빛·골든아워', terms:['저녁 골든아워','따뜻한 어스톤']}
  ];
  function normalize(value){
    return String(value == null ? '' : value).normalize('NFKC').toLocaleLowerCase('ko-KR')
      .replace(/[·•,，;；|/\\_–—:(){}\[\]<>]+/g,' ')
      .replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');
  }
  function asArray(v){ return Array.isArray(v) ? v : (v == null ? [] : [v]); }
  function tagEntries(data){
    const map = new Map();
    const facets = data && data.facets || {};
    for (const [axis, rows] of Object.entries(facets)) for (const row of (Array.isArray(rows)?rows:[])) map.set(row.id,{...row,axis});
    return map;
  }
  function labelsFor(ids, map){ return asArray(ids).map(id=>map.get(id)).filter(Boolean).flatMap(t=>[t.label,...asArray(t.aliases)]).filter(Boolean); }
  function referenceText(ref, data){
    const tags=tagEntries(data);
    const sub=(data && data.subcategories || []).find(x=>x.id===ref.primarySubcategoryId);
    const major=(data && data.majorCategories || []).find(x=>x.id===sub?.majorCategoryId);
    const frameCats=(data && data.frameAtlasCategoryMap || []).filter(x=>(ref.frameAtlasCategoryIds||[]).includes(x.id));
    const fields=[ref.title,ref.publication,ref.credit,ref.study,ref.technique,ref.visualDescription,ref.classificationEvidence,ref.kind,ref.groups,ref.categoryLabels,ref.legacyCategoryLabels,sub?.label,sub?.description,sub?.searchKeywords,major?.label,major?.description,frameCats.map(x=>[x.label,x.family,x.keywords].join(' ')),
      labelsFor(ref.moodTagIds,tags),labelsFor(ref.compositionTagIds,tags),labelsFor(ref.angleTagIds,tags),labelsFor(ref.lightTagIds,tags),labelsFor(ref.colorTagIds,tags),labelsFor(ref.originTagIds,tags),labelsFor(ref.referenceKindTagIds,tags)];
    return normalize(fields.flat(Infinity).filter(Boolean).join(' '));
  }
  function scoreReference(ref, context, data){
    context=context||{}; const categoryIds=new Set(asArray(context.categoryIds).filter(Boolean));
    const refCategoryIds=new Set(asArray(ref.frameAtlasCategoryIds));
    const categoryMatches=[...refCategoryIds].filter(id=>categoryIds.has(id));
    const categoryMap=new Map(asArray(data && data.frameAtlasCategoryMap).map(x=>[x.id,x]));
    const categoryLabels=categoryMatches.map(id=>categoryMap.get(id)?.label||id);
    const blob=referenceText(ref,data); const terms=[]; const seen=new Set();
    for(const raw of asArray(context.visualTerms).flat(Infinity)){
      const term=String(raw||'').trim(); const n=normalize(term);
      if(!n || n.length<2 || STOP.has(n) || seen.has(n)) continue;
      seen.add(n); terms.push({raw:term,normalized:n});
    }
    let score=categoryMatches.length*4; const matchedTerms=[];
    for(const t of terms){
      if(blob.includes(t.normalized)) {score+=2; matchedTerms.push(t.raw); continue;}
      const tokens=t.normalized.split(' ').filter(x=>x.length>1&&!STOP.has(x));
      if(tokens.length>=2){
        const hits=[...new Set(tokens.filter(x=>blob.includes(x)))];
        if(hits.length>=Math.max(2,Math.ceil(tokens.length*0.6))){score+=1.1;matchedTerms.push(t.raw);}
      }
    }
    const synonymMatches=[]; const termBlob=normalize(terms.map(t=>t.raw).join(' '));
    for(const group of SYNONYMS){
      if(!group.key.test(termBlob)) continue;
      if(group.terms.some(label=>blob.includes(normalize(label)))) {score+=1.25;synonymMatches.push(group.label);}
    }
    const uniqTerms=[...new Set(matchedTerms)];
    return {score:Number(score.toFixed(2)),categoryMatches,categoryLabels,matchedTerms:uniqTerms.slice(0,5),synonymMatches,hasEvidence:score>0};
  }
  function rankReferences(refs, context, data){
    return asArray(refs).map((ref,index)=>({ref,index,match:scoreReference(ref,context,data)}))
      .sort((a,b)=>b.match.score-a.match.score || b.match.categoryMatches.length-a.match.categoryMatches.length || a.index-b.index);
  }
  return {normalize,referenceText,scoreReference,rankReferences};
});

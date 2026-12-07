/* FRAME ATLAS 3.0 v13.93 — local moodboard profile + transparent place matching. */
(function(root, factory){
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.FRAME_ATLAS_VISUAL_SEARCH_ENGINE = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function(){
  'use strict';
  const STOP = new Set(['사진','장소','촬영','공간','화보','모델','인물','패션','건축','도시','자연','실내','실외','참고','자료','좋은','대한','통한','있는','없는','그리고','또는','photo','image','images','place','location','fashion','editorial','model','shoot']);
  const REF_TAG_FIELDS = ['moodTagIds','compositionTagIds','angleTagIds','lightTagIds','colorTagIds','originTagIds','referenceKindTagIds'];
  const PLACE_TEXT_FIELDS = ['name','en','region','regionDetail','category','spaceTypes','moodTags','summary','photoProfile','visualStrengths','bestConcepts','constraints','searchTerms','editorialCategoryLabels','editorialVisualSearchKo','editorialVisualFocus','editorialCategoryPrimary','compositionTips','aliases','shootingPermission'];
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
  function tagText(tag){ return [tag && tag.label].concat(asArray(tag && tag.aliases)).filter(Boolean).join(' '); }
  function scorePlace(place, criteria, references, taxonomy){
    criteria = criteria || {};
    const referenceMap = toReferenceMap(references);
    const linked = collectLinkedReferences(place, referenceMap);
    const blob = placeBlob(place, linked.map(x=>x.ref));
    const facets = facetMap(taxonomy);
    const selectedTags = [...new Set(asArray(criteria.tagIds).filter(Boolean))];
    const automaticTags = [...new Set(asArray(criteria.paletteHints).filter(Boolean))];
    const selectedCategories = [...new Set(asArray(criteria.categoryIds).filter(Boolean))];
    const matchedTags = [], matchedCategories = [], matchedKeywords = [];
    let score = 0;
    const linkedTagSets = linked.map(x=>new Set(REF_TAG_FIELDS.flatMap(k=>asArray(x.ref[k]))));
    selectedTags.forEach(id=>{
      const tag = facets.get(id); if(!tag) return;
      const text = normalize(tagText(tag));
      const words = tokens(text);
      const direct = !!text && (blob.includes(text) || words.filter(w=>blob.includes(w)).length >= Math.max(1,Math.ceil(words.length*0.5)));
      const refIndex = linkedTagSets.findIndex(set=>set.has(id));
      if(direct || refIndex>=0){
        score += (refIndex>=0 ? 3.1 : 2.25);
        matchedTags.push(tag.label || id);
      }
    });
    automaticTags.forEach(id=>{
      if(selectedTags.includes(id)) return;
      const tag = facets.get(id); if(!tag) return;
      const text = normalize(tagText(tag));
      const words=tokens(text);const direct = !!text && (blob.includes(text) || words.some(w=>blob.includes(w)));
      const refIndex = linkedTagSets.findIndex(set=>set.has(id));
      if(direct || refIndex>=0){score += refIndex>=0 ? 1.25 : 0.75; matchedTags.push((tag.label||id)+' · 이미지 색감 단서');}
    });
    selectedCategories.forEach(id=>{
      const directCategory = asArray(place && place.editorialCategoryIds).includes(id) || place && place.editorialCategoryPrimary===id;
      const refMatch = linked.some(x=>asArray(x.ref.categoryIds || x.ref.frameAtlasCategoryIds).includes(id));
      if(directCategory || refMatch){
        score += directCategory ? 4.0 : 2.0;
        const category = asArray(criteria.categories).find(x=>x.id===id);
        matchedCategories.push(category && category.label || id);
      }
    });
    const keywordTokens = [...new Set(tokens(criteria.query || ''))];
    keywordTokens.forEach(word=>{
      if(blob.includes(word)){score += 1.35; matchedKeywords.push(word);}
    });
    const uniqueTags = [...new Set(matchedTags)];
    const uniqueCats = [...new Set(matchedCategories)];
    const uniqueWords = [...new Set(matchedKeywords)];
    const referencesEvidence = linked.map(({id,ref})=>({
      id,
      title: ref.searchTitle || ref.title || id,
      scope: exactPlaceProof(ref,place) ? 'confirmed-location' : (ref.referenceScope || 'type-inspiration'),
      confirmedAtThisPlace: exactPlaceProof(ref,place),
      url: ref.sourceUrl || ''
    }));
    const provenReferences = referencesEvidence.filter(x=>x.confirmedAtThisPlace).slice(0,3);
    const inspirationReferences = referencesEvidence.filter(x=>!x.confirmedAtThisPlace).slice(0,3);
    return {
      score:Number(score.toFixed(2)),
      matchedTags:uniqueTags,
      matchedCategories:uniqueCats,
      matchedKeywords:uniqueWords,
      matchedCount:uniqueTags.length+uniqueCats.length+uniqueWords.length,
      provenReferences,
      inspirationReferences,
      references:referencesEvidence
    };
  }
  function regionMatches(place, region){
    if(!region || region==='all') return true;
    const text=normalize([place && place.region,place && place.regionDetail,place && place.address].join(' '));
    const metro=/(서울|경기|인천|수도권)/.test(text);
    return region==='metro' ? metro : !metro;
  }
  function rankPlaces(places, criteria, references, taxonomy, limit){
    const rows=asArray(places).filter(Boolean).filter(p=>regionMatches(p,criteria && criteria.region)).map((place,index)=>({
      place,index,match:scorePlace(place,criteria,references,taxonomy)
    })).filter(x=>x.match.score>0);
    rows.sort((a,b)=>b.match.score-a.match.score || b.match.matchedCount-a.match.matchedCount || (Number(b.place.photoPotentialScore)||0)-(Number(a.place.photoPotentialScore)||0) || a.index-b.index);
    return rows.slice(0,Math.max(1,Math.min(50,Number(limit)||12)));
  }
  function rgbToHsl(r,g,b){
    r/=255;g/=255;b/=255;const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;
    let h=0,s=0,l=(max+min)/2;
    if(d!==0){s=d/(1-Math.abs(2*l-1));switch(max){case r:h=((g-b)/d)%6;break;case g:h=(b-r)/d+2;break;default:h=(r-g)/d+4;}h*=60;if(h<0)h+=360;}
    return {h,s,l};
  }
  function analyzePixels(data,width,height){
    if(!data || !Number.isFinite(width) || !Number.isFinite(height) || width<=0 || height<=0) throw new Error('이미지 픽셀 정보를 읽을 수 없습니다.');
    const stride=Math.max(4,Math.floor((data.length/4)/2400))*4;
    let count=0,lSum=0,l2=0,sSum=0,hx=0,hy=0,rSum=0,gSum=0,bSum=0;
    const bins=new Array(12).fill(0);
    for(let i=0;i+3<data.length;i+=stride){
      const a=data[i+3];if(a<30)continue;
      const r=data[i],g=data[i+1],b=data[i+2],hsl=rgbToHsl(r,g,b),l=(r*0.2126+g*0.7152+b*0.0722)/255;
      count++;lSum+=l;l2+=l*l;sSum+=hsl.s;rSum+=r;gSum+=g;bSum+=b;
      if(hsl.s>0.08){const rad=hsl.h*Math.PI/180;hx+=Math.cos(rad)*hsl.s;hy+=Math.sin(rad)*hsl.s;bins[Math.floor(hsl.h/30)%12]++;}
    }
    if(!count) throw new Error('이미지에서 색상 정보를 추출하지 못했습니다.');
    const meanBrightness=lSum/count,meanSaturation=sSum/count,contrast=Math.sqrt(Math.max(0,l2/count-meanBrightness*meanBrightness));
    const hueStrength=Math.sqrt(hx*hx+hy*hy),dominantHue=hueStrength>0.01?(Math.atan2(hy,hx)*180/Math.PI+360)%360:null;
    const dominantBin=bins.indexOf(Math.max(...bins));
    return {
      width,height,aspectRatio:Number((width/height).toFixed(3)),
      meanBrightness:Number(meanBrightness.toFixed(3)),meanSaturation:Number(meanSaturation.toFixed(3)),
      contrast:Number(contrast.toFixed(3)),dominantHue:dominantHue==null?null:Number(dominantHue.toFixed(1)),
      averageColor:{r:Math.round(rSum/count),g:Math.round(gSum/count),b:Math.round(bSum/count)},
      dominantHueBin:dominantBin
    };
  }
  function paletteHints(profile){
    if(!profile) return [];
    const out=[];const sat=Number(profile.meanSaturation)||0,hue=profile.dominantHue;
    if(sat<0.17) out.push('tax-material-monotone-low-saturation');
    if(hue!=null && hue>=12 && hue<=58 && sat>=0.12 && sat<=0.62) out.push('tax-material-earth-tone');
    if(hue!=null && hue>=185 && hue<=255) out.push('tax-material-cool-blue-gray');
    if(sat>=0.52) out.push('tax-material-primary-complementary');
    return out;
  }
  function summarizeProfile(profile){
    if(!profile) return [];
    const labels=[];
    const sat=Number(profile.meanSaturation)||0,bright=Number(profile.meanBrightness)||0,ratio=Number(profile.aspectRatio)||1;
    if(sat<0.17) labels.push('저채도'); else if(sat>=0.52) labels.push('높은 채도'); else labels.push('중간 채도');
    if(bright<0.28) labels.push('어두운 톤'); else if(bright>0.68) labels.push('밝은 톤'); else labels.push('중간 밝기');
    if(ratio<0.82) labels.push('세로형 프레임'); else if(ratio>1.22) labels.push('가로형 프레임'); else labels.push('정방형에 가까운 프레임');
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
    return {width:Math.round(avg('width')),height:Math.round(avg('height')),aspectRatio:Number(avg('aspectRatio').toFixed(3)),meanBrightness:Number(avg('meanBrightness').toFixed(3)),meanSaturation:Number(avg('meanSaturation').toFixed(3)),contrast:Number(avg('contrast').toFixed(3)),dominantHue:hue==null?null:Number(hue.toFixed(1)),averageColor:rgb};
  }
  return {asArray,normalize,tokens,facetMap,scorePlace,rankPlaces,regionMatches,rgbToHsl,analyzePixels,paletteHints,summarizeProfile,combineProfiles,exactPlaceProof};
});

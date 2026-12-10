/* FRAME ATLAS 3.0 · R14 Autonomous UX & Feature Enhancements (Detail & Lightbox)
 * 1. One-Click Location Scout Brief Copy on Place Detail
 * 2. Cross-Discovery Bridge (Place <-> Shoot Cases <-> Editorial References)
 * 3. Nearby & Visually Similar Places Recommendation (Haversine + Mood/Category match)
 * 4. Gallery Lightbox Preview on Place Detail
 */
(function(root){
 'use strict';
 if(!root||root.__faR14SmartFeaturesInstalled)return;
 root.__faR14SmartFeaturesInstalled=true;

 function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
 function coordMap(){
  var raw=root.FRAME_ATLAS_FINAL_MAP_COORDINATES||{};
  var rows=Array.isArray(raw)?raw:(Array.isArray(raw.places)?raw.places:(Array.isArray(raw.entries)?raw.entries:Object.values(raw)));
  var map=new Map();
  rows.forEach(function(r){
   if(!r)return;
   var id=r.id||r.placeId||r.place_id;
   var lat=Number(r.lat!=null?r.lat:r.latitude);
   var lon=Number(r.lon!=null?r.lon:(r.lng!=null?r.lng:r.longitude));
   if(id&&Number.isFinite(lat)&&Number.isFinite(lon)&&lat>=33&&lat<=39.5&&lon>=124&&lon<=132){
    map.set(id,{lat:lat,lon:lon});
   }
  });
  return map;
 }
 function haversineKm(a,b){
  if(!a||!b)return Infinity;
  var R=6371,dLat=(b.lat-a.lat)*Math.PI/180,dLon=(b.lon-a.lon)*Math.PI/180;
  var la1=a.lat*Math.PI/180,la2=b.lat*Math.PI/180;
  var h=Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(la1)*Math.cos(la2)*Math.sin(dLon/2)*Math.sin(dLon/2);
  return 2*R*Math.asin(Math.min(1,Math.sqrt(h)));
 }

 function getPlaces(){
  try{
   if(typeof root.allPlaces==='function')return root.allPlaces();
   if(root.__faAppBridge&&typeof root.__faAppBridge.getPlaces==='function')return root.__faAppBridge.getPlaces();
  }catch(_e){}
  return [].concat((root.FRAME_ATLAS_DATA&&root.FRAME_ATLAS_DATA.places)||[],root.FRAME_ATLAS_ADDITIONS||[]);
 }

 function currentDetailPlace(){
  var titleEl=document.querySelector('.detail-hero-copy h1');
  if(!titleEl)return null;
  var title=titleEl.textContent.trim();
  var places=getPlaces();
  return places.find(function(p){return p&&p.name===title;})||null;
 }

 function buildScoutBrief(p,coords){
  var c=coords.get(p.id);
  var lines=[
   '[FRAME ATLAS 촬영 스카우팅 브리프]',
   '장소명: '+(p.name||'-')+(p.en?' ('+p.en+')':''),
   '지역/분류: '+[p.regionDetail||p.region,p.category].filter(Boolean).join(' · '),
   '주소: '+(p.address||'상세 주소 확인 필요'),
   c?('좌표: '+c.lat.toFixed(5)+', '+c.lon.toFixed(5)):'좌표: 미등록',
   '촬영 허가: '+(p.shootingPermission||'현장 확인 필요'),
   '이용 요금/주차: '+[p.fee,p.parking].filter(Boolean).join(' / ')||'확인 필요',
   '시각적 강점: '+((p.visualStrengths||p.moodTags||[]).slice(0,5).join(', ')||'-'),
   '추천 렌즈/구도: '+((p.recommendedLenses||[]).join(', ')||'-')
  ];
  if(p.officialUrl)lines.push('공식/참고 URL: '+p.officialUrl);
  return lines.join('\n');
 }

 function enhanceDetailView(){
  var row=document.querySelector('.detail-action-row');
  var main=document.querySelector('.detail-main');
  if(!row||!main)return;
  var p=currentDetailPlace();
  if(!p)return;
  var coords=coordMap();

  if(!document.getElementById('faR14CopyBriefBtn')){
   var btn=document.createElement('button');
   btn.type='button';
   btn.id='faR14CopyBriefBtn';
   btn.className='btn btn-outline';
   btn.textContent='스카우팅 브리프 복사';
   btn.addEventListener('click',function(){
    var text=buildScoutBrief(p,coords);
    if(typeof root.copyPlaceText==='function'){
     root.copyPlaceText(text,'스카우팅 브리프를 클립보드에 복사했습니다.','브리프 복사에 실패했습니다.');
    }else if(navigator.clipboard&&navigator.clipboard.writeText){
     navigator.clipboard.writeText(text).then(function(){if(typeof root.toast==='function')root.toast('스카우팅 브리프를 복사했습니다.');}).catch(function(){});
    }
   });
   row.appendChild(btn);
  }

  if(!document.getElementById('faR14CrossBridge')){
   var rel=root.FRAME_ATLAS_RELATIONS;
   var linkedCases=(rel&&typeof rel.forPlace==='function')?rel.forPlace(p.id).filter(function(r){return r.subjectType==='shootCase'&&r.role==='FILMED_AT';}).length:0;
   var edCats=(typeof root.classifyEditorialCategories==='function')?root.classifyEditorialCategories(p):[];
   var bridge=document.createElement('div');
   bridge.id='faR14CrossBridge';
   bridge.className='fa-r14-cross-bridge';
   bridge.innerHTML='<span class="fa-r14-bridge-badge">통합 연계</span>'+
    '<a href="#actualShootCasesPanel" class="fa-r14-bridge-link">실제 촬영 사례 <strong>'+linkedCases+'</strong>건</a>'+
    '<a href="#editorialReferencePanel" class="fa-r14-bridge-link">에디토리얼 카테고리 <strong>'+edCats.length+'</strong>개</a>'+
    '<a href="editorial-reference-gallery.html?place='+encodeURIComponent(p.id)+'&placeName='+encodeURIComponent(p.name||'')+'" class="fa-r14-bridge-link">412건 화보 아카이브 ↗</a>';
   row.insertAdjacentElement('afterend',bridge);
  }

  if(!document.getElementById('faR14NearbyPanel')){
   var myCoord=coords.get(p.id);
   var myTags=new Set([].concat(p.moodTags||[],p.editorialCategoryIds||[],p.spaceTypes||[]));
   var places=getPlaces();
   var scored=places.filter(function(other){return other&&other.id!==p.id;}).map(function(other){
    var oCoord=coords.get(other.id);
    var dist=(myCoord&&oCoord)?haversineKm(myCoord,oCoord):Infinity;
    var shared=0;
    [].concat(other.moodTags||[],other.editorialCategoryIds||[],other.spaceTypes||[]).forEach(function(t){if(myTags.has(t))shared++;});
    var score=(dist<15?4:(dist<40?2:0))+shared*1.5+(other.region===p.region?1:0);
    return {place:other,dist:dist,shared:shared,score:score};
   }).filter(function(x){return x.score>=2.5;}).sort(function(a,b){return b.score-a.score||a.dist-b.dist;}).slice(0,4);

   if(scored.length){
    var panel=document.createElement('section');
    panel.className='panel';
    panel.id='faR14NearbyPanel';
    var itemsHtml=scored.map(function(item){
     var o=item.place;
     var img=(typeof root.coverFor==='function')?root.coverFor(o):(o.selectedCoverImage||o.coverImage||'');
     if(root.FRAME_ATLAS_IMAGE_POLICY&&typeof root.FRAME_ATLAS_IMAGE_POLICY.filterImageUrl==='function')img=root.FRAME_ATLAS_IMAGE_POLICY.filterImageUrl(img);
     var distText=Number.isFinite(item.dist)?(item.dist<1?(Math.round(item.dist*1000)+'m'):(item.dist.toFixed(1)+'km')):(o.region||'유사 무드');
     var badge=Number.isFinite(item.dist)&&item.dist<30?('거리 약 '+distText):('유사 무드 '+item.shared+'개');
     return '<button type="button" class="fa-r14-nearby-card" data-r14-open-place="'+esc(o.id)+'">'+
      '<span class="fa-r14-nearby-thumb">'+(img?'<img src="'+esc(img)+'" alt="'+esc(o.name)+'" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display=\'none\'">':'')+'</span>'+
      '<span class="fa-r14-nearby-copy"><strong>'+esc(o.name)+'</strong><small>'+esc([o.regionDetail||o.region,o.category].filter(Boolean).join(' · '))+'</small><span class="fa-r14-nearby-badge">'+esc(badge)+'</span></span>'+
     '</button>';
    }).join('');
    panel.innerHTML='<div class="panel-kicker">NEARBY &amp; SIMILAR LOCATIONS</div><h2>주변 · 유사 촬영 장소 추천</h2><p>좌표 거리와 공간 무드·분류를 함께 고려해 연계 답사하기 좋은 장소를 골랐습니다.</p><div class="fa-r14-nearby-grid">'+itemsHtml+'</div>';
    main.appendChild(panel);
    panel.querySelectorAll('[data-r14-open-place]').forEach(function(el){
     el.addEventListener('click',function(){
      if(typeof root.openDetail==='function')root.openDetail(el.getAttribute('data-r14-open-place'),el);
     });
    });
   }
  }
 }

 function ensureLightbox(){
  var box=document.getElementById('faR14Lightbox');
  if(box)return box;
  box=document.createElement('div');
  box.id='faR14Lightbox';
  box.className='fa-r14-lightbox';
  box.hidden=true;
  box.innerHTML='<div class="fa-r14-lightbox-inner"><button type="button" class="fa-r14-lightbox-close" aria-label="미리보기 닫기">×</button><img src="" alt=""><div class="fa-r14-lightbox-meta"><span id="faR14LightboxTitle"></span><a id="faR14LightboxSource" href="#" target="_blank" rel="noopener noreferrer">출처 원문 열기 ↗</a></div></div>';
  document.body.appendChild(box);
  box.addEventListener('click',function(e){if(e.target===box||e.target.closest('.fa-r14-lightbox-close'))box.hidden=true;});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!box.hidden)box.hidden=true;});
  return box;
 }

 function wireGalleryLightbox(){
  if(root.__faR14LightboxWired)return;
  root.__faR14LightboxWired=true;
  document.addEventListener('click',function(e){
   var img=e.target&&e.target.closest?e.target.closest('#photoGallery .gallery-img img'):null;
   if(!img||!img.src)return;
   var item=img.closest('.gallery-item');
   var title=(item&&item.querySelector('.gallery-caption strong')&&item.querySelector('.gallery-caption strong').textContent)||img.alt||'장소 사진';
   var link=item&&item.querySelector('.gallery-caption a[href^="http"]');
   var box=ensureLightbox();
   box.querySelector('img').src=img.src;
   box.querySelector('img').alt=title;
   var t=document.getElementById('faR14LightboxTitle');if(t)t.textContent=title;
   var s=document.getElementById('faR14LightboxSource');
   if(s){if(link){s.href=link.href;s.style.display='inline';}else{s.style.display='none';}}
   box.hidden=false;
  });
 }

 wireGalleryLightbox();
 if(typeof MutationObserver==='function'){
  var observer=new MutationObserver(function(){enhanceDetailView();});
  if(document.body)observer.observe(document.body,{childList:true,subtree:true});
  else document.addEventListener('DOMContentLoaded',function(){observer.observe(document.body,{childList:true,subtree:true});enhanceDetailView();});
 }
 if(typeof root.addEventListener==='function')root.addEventListener('DOMContentLoaded',enhanceDetailView);
})(typeof window!=='undefined'?window:null);

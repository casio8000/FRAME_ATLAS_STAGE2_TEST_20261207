'use strict';
const V="fa3-v14-30-20261206-r14-comprehensive-redesign";
const SHELL=[
  "./",
  "index.html",
  "runtime-audit.js",
  "assets/place-content-relations.js",
  "assets/stage21-visual-fixes.css",
  "assets/stage22-map-project-darkmode.css",
  "v14.25-requested-completion.css",
  "assets/mobile-iphone-optimized-r01.css",
  "v14.20-user-requested-fixes.js",
  "v14.20-user-requested-fixes.css",
  "assets/geocoder-provider-config-v14.18.js",
  "assets/image-url-audit-v14.20.js",
  "assets/image-asset-trust-v14.25.js",
  "assets/address-map-v14.18.js",
  "assets/address-geocoder-request-v14.20.js",
  "assets/map-navigation-links-v14.20.js",
  "assets/map-engine-kakao-adapter-r0912.js",
  "assets/address-coordinate-overrides-r0914-1-additions.js",
  "assets/glass-house-coordinate-r09-14-5.js",
  "assets/actual-shoot-cases.js",
  "assets/shoot-location-references.js",
  "assets/shoot-case-library.js",
  "catalog-evidence-v12.88.js",
  "editorial-reference-gallery.html",
  "assets/editorial-gallery-data-loader-v14.20.js",
  "assets/image-library.js",
  "assets/place-image-repairs-r09-14-7.js",
  "assets/place-image-repairs-r09-14-10.js",
  "assets/place-image-workflow-repair-r10.js",
  "assets/place-image-stability-r12.js",
  "assets/place-image-r14-fixes.js",
  "assets/r14-design-system.css",
  "assets/r14-smart-features.js",
  "assets/image-original-archive-g6-r01.js",
  "assets/c13-c14-safe-workflow-v1.js",
  "assets/photo-external-fallbacks-r09-14-5.js",
  "assets/place-image-selection-r09-14-6.js",
  "assets/photo-cover-overrides-stage21.js",
  "assets/photo-cover-overrides-stage22-r08.js",
  "assets/photo-cover-overrides-stage23-r09-5-verified-additions.js",
  "assets/photo-cover-overrides-stage23-r09-6-review-hold.js",
  "assets/photo-cover-address-assignment-stage23-r09-7.js",
  "assets/editorial-reference-library.js",
  "assets/editorial-reference-meta.js",
  "assets/photo-mood-references-v14.17.js",
  "places-200.js",
  "places-additions.js",
  "assets/national-distribution-v1.js",
  "assets/map-coordinates-637-final.js",
  "assets/place-address-research-stage22-r04.js",
  "assets/place-address-research-stage22-r05.js",
  "assets/place-address-research-stage22-r06.js",
  "assets/place-address-research-stage22-r08.js",
  "assets/editorial-similarity.js",
  "assets/visual-place-search.css",
  "assets/visual-place-search-engine.js",
  "assets/visual-place-search.js",
  "assets/shootcase-evidence-v14.16.json",
  "assets/shootcase-evidence-v14.16.js",
  "assets/location-resolution.R01.js",
  "assets/location-resolution.R09.14.7-visual-reference-additions.js",
  "assets/location-resolution.R09.14.7-place-image-index.js",
  "assets/shoot-location-reference-library.js",
  "shoot-case-library.html",
  "assets/catalog-provenance-v12.96.json",
  "assets/logo-naver.svg",
  "assets/logo-google.svg",
  "assets/logo-bing.svg",
  "manifest.webmanifest",
  "icons/apple-touch-icon.png",
  "icons/favicon-16.png",
  "icons/favicon-32.png",
  "icons/favicon.ico",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-512-maskable.png"
];
const COHORT=new Set(["assets/image-original-archive-g6-r01.js","assets/shootcase-evidence-v14.16.js","assets/location-resolution.R01.js","index.html","runtime-audit.js","v14.25-requested-completion.css","assets/map-coordinates-637-final.js","assets/map-engine-kakao-adapter-r0912.js","assets/address-coordinate-overrides-r0914-1-additions.js","shoot-case-library.html","editorial-reference-gallery.html","assets/place-content-relations.js","assets/shoot-case-library.js","assets/place-image-selection-r09-14-6.js","assets/place-image-repairs-r09-14-7.js",
  "assets/place-image-repairs-r09-14-10.js",
  "assets/place-image-workflow-repair-r10.js",
  "assets/place-image-stability-r12.js",
  "assets/place-image-r14-fixes.js",
  "assets/r14-design-system.css",
  "assets/r14-smart-features.js",
  "assets/c13-c14-safe-workflow-v1.js","assets/image-asset-trust-v14.25.js","assets/location-resolution.R09.14.7-visual-reference-additions.js","assets/location-resolution.R09.14.7-place-image-index.js","assets/shoot-location-reference-library.js","assets/actual-shoot-cases.js","assets/shoot-location-references.js","assets/mobile-iphone-optimized-r01.css"]);
const shellUrl=f=>new URL(f,self.registration.scope).href;
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(f=>new Request(shellUrl(f),{cache:'reload'}))))));
// Do not take control of documents still open under the older release.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('fa3-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),scope=new URL(self.registration.scope);
 if(e.request.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 const file=u.pathname.slice(scope.pathname.length)||'index.html';
 // A migration seed may be deliberately unavailable; leave its existing network-only load path alone.
 if(file==='local-migration/seed-backup.js')return;
 // Build provenance must come from the preview server, never from Cache Storage.
 if(file==='DEPLOYMENT_BUILD.json'){
  e.respondWith(fetch(e.request,{cache:'no-store'}));
  return;
 }
 e.respondWith((async()=>{
  const cache=await caches.open(V);
  if(COHORT.has(file)){
   const cached=await cache.match(shellUrl(file));
   if(cached)return cached;
   try{
    const net=await fetch(e.request);
    if(net&&net.ok)await cache.put(shellUrl(file),net.clone()).catch(()=>{});
    return net;
   }catch(_err){return Response.error();}
  }
  try{
   const response=await fetch(e.request);
   if(response.ok)await cache.put(e.request,response.clone()).catch(()=>{});
   return response;
  }catch(_){
   const saved=await cache.match(e.request);if(saved)return saved;
   // Only extensionless app navigations can use the offline app shell.
   const isAppRoute=e.request.mode==='navigate'&&!file.split('/').filter(Boolean).pop()?.includes('.');
   return isAppRoute?(await cache.match(shellUrl('index.html')))||Response.error():Response.error();
  }
 })());
});

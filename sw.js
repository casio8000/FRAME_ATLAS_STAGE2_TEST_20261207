'use strict';
const V="fa3-v15-30-black-cherry-luxury-20261217-r5-int";
const SHELL=[
  "./",
  "index.html",
  "assets/fa-pdf-viewer-v15.30.js",
  "assets/address-coordinate-queue-stage23-r09-6.js",
  "assets/address-coordinate-overrides-stage23-r09-5.js",
  "assets/app-shell.css",
  "runtime-audit.js",
  "assets/place-content-relations.js",
  "assets/place-save-bridge.js",
  "assets/stage21-visual-fixes.css",
  "assets/stage22-map-project-darkmode.css",
  "v14.25-requested-completion.css",
  "assets/mobile-iphone-optimized-r01.css",
  "assets/mobile-iphone-optimized-r02.css",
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
  "assets/r15-image-recovery.js",
  "assets/image-asset-local-index.js",
  "assets/images/fallback/fa3-001__c5cd07bbbf.jpg",
  "assets/images/fallback/fa3-004__4f529c99f5.jpg",
  "assets/images/fallback/fa3-012__df26a93cae.jpg",
  "assets/image-asset-runtime-v15.js",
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
  "assets/place-address-research-stage22-r09.js",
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
  "icons/icon-512-maskable.png",
  "assets/home-layout-v15.11-r08.css",
  "assets/ui-cleanup-v15.12-r09.css",
  "assets/ui-consistency-v15.13-r10.css",
  "assets/ui-polish-v15.14-r11.css",
  "assets/ui-arrows-v15.15-r12.css",
  "assets/rental-personal-refresh-v1.js"
,
  "assets/fonts/CormorantGaramond-Regular.woff2",
  "assets/fonts/CormorantGaramond-Italic.woff2",
  "assets/fonts/CormorantGaramond-Bold.woff2",
  "assets/fonts/CormorantGaramond-BoldItalic.woff2",
  "assets/fonts/FONT_LICENSE_NOTICE.txt",
  "assets/brand-logos/logo-a-wordmark-light.svg",
  "assets/brand-logos/logo-a-wordmark-dark.svg",
  "assets/brand-logos/logo-b-monogram-light.svg",
  "assets/brand-logos/logo-b-monogram-dark.svg",
  "assets/brand-logos/logo-c-emblem-light.svg",
  "assets/brand-logos/logo-c-emblem-dark.svg",
  "assets/brand-logos/logo-abc-comparison.png"
,
  "assets/fonts/MaruBuri-Regular.woff2",
  "assets/fonts/MaruBuri-SemiBold.woff2",
  "assets/fonts/MaruBuri-Bold.woff2",
  "assets/fonts/PretendardVariable.woff2",
  "icons/bcl-apple-touch-icon.png",
  "icons/bcl-favicon-16.png",
  "icons/bcl-favicon-32.png",
  "icons/bcl-favicon.ico",
  "icons/bcl-icon-192.png",
  "icons/bcl-icon-512-maskable.png",
  "icons/bcl-icon-512.png"
];
const COHORT=new Set(["assets/image-original-archive-g6-r01.js","assets/shootcase-evidence-v14.16.js","assets/location-resolution.R01.js","index.html","runtime-audit.js","v14.25-requested-completion.css","assets/map-coordinates-637-final.js","assets/map-engine-kakao-adapter-r0912.js","assets/address-coordinate-overrides-r0914-1-additions.js","shoot-case-library.html","editorial-reference-gallery.html","assets/place-content-relations.js",
  "assets/place-save-bridge.js","assets/shoot-case-library.js","assets/place-image-selection-r09-14-6.js","assets/place-image-repairs-r09-14-7.js",
  "assets/place-image-repairs-r09-14-10.js",
  "assets/place-image-workflow-repair-r10.js",
  "assets/place-image-stability-r12.js",
  "assets/place-image-r14-fixes.js",
  "assets/r15-image-recovery.js",
  "assets/r14-design-system.css",
  "assets/r14-smart-features.js",
  "assets/c13-c14-safe-workflow-v1.js","assets/image-asset-trust-v14.25.js","assets/location-resolution.R09.14.7-visual-reference-additions.js","assets/location-resolution.R09.14.7-place-image-index.js","assets/shoot-location-reference-library.js","assets/actual-shoot-cases.js","assets/shoot-location-references.js","assets/mobile-iphone-optimized-r01.css","assets/mobile-iphone-optimized-r02.css","assets/image-asset-local-index.js","assets/image-asset-runtime-v15.js","assets/home-layout-v15.11-r08.css","assets/ui-cleanup-v15.12-r09.css","assets/ui-consistency-v15.13-r10.css",
  "assets/ui-polish-v15.14-r11.css","assets/ui-arrows-v15.15-r12.css","assets/visual-place-search.css","assets/visual-place-search-engine.js","assets/visual-place-search.js","assets/rental-personal-refresh-v1.js","assets/data-source-config-v15.js","assets/stage22-map-project-darkmode.css","places-additions.js","assets/national-distribution-v1.js"]);
const shellUrl=f=>new URL(f,self.registration.scope).href;
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(f=>new Request(shellUrl(f),{cache:'reload'})))));});
// Do not take control of documents still open under the older release; delete old caches only after full SHELL verification.
self.addEventListener('activate', e => e.waitUntil((async () => {
  if (!(await caches.has(V))) return;

  const cur = await caches.open(V);
  const missing = [];

  for (const file of SHELL) {
    const response = await cur.match(shellUrl(file));
    if (!response || !response.ok) missing.push(file);
  }

  if (missing.length) {
    console.error('[FRAME ATLAS SW] Incomplete shell cache:', missing);
    return;
  }

  if (self.clients && typeof self.clients.claim === 'function') { await self.clients.claim().catch(()=>{}); }
  const keys = await caches.keys();
  await Promise.all(
    keys
      .filter(key => key.startsWith('fa3-') && key !== V)
      .map(key => caches.delete(key))
  );
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),scope=new URL(self.registration.scope);
 if(/(?:^|\.)(?:visitkorea\.or\.kr|kto\.or\.kr)$/i.test(u.hostname))return;
 if(e.request.method!=='GET')return;
 const isRemoteData=(u.origin!==scope.origin&&u.protocol==='https:'&&(/\.workers\.dev$/i.test(u.hostname)||/\.(?:json|js|jpe?g|png|webp)$/i.test(u.pathname)));
 if(isRemoteData){
  const isManifest=/\/DATA_MANIFEST\.json$/i.test(u.pathname);
  e.respondWith((async()=>{
   const cache=await caches.open(V);
   if(isManifest){
    try{const net=await fetch(e.request,{cache:'no-store'});if(net&&net.ok)await cache.put(e.request,net.clone()).catch(()=>{});return net;}catch(_e){const saved=await cache.match(e.request);return saved||Response.error();}
   }
   const cached=await cache.match(e.request);
   try{const net=await fetch(e.request);if(net&&net.ok)await cache.put(e.request,net.clone()).catch(()=>{});return net;}catch(_e){return cached||Response.error();}
  })());
  return;
 }
 if(u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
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
   try{
    const net=await fetch(e.request,{cache:'no-store'});
    if(net&&net.ok){await cache.put(shellUrl(file),net.clone()).catch(()=>{});return net;}
   }catch(_err){}
   const cached=await cache.match(shellUrl(file));
   return cached||Response.error();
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

self.addEventListener('message',e=>{if(e&&e.data&&e.data.type==='SKIP_WAITING'&&typeof self.skipWaiting==='function'){self.skipWaiting();}});

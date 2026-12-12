/* FRAME ATLAS R09.12 — Kakao Maps JS SDK adapter with a Leaflet-compatible surface.
 * The public browser JavaScript key is domain-restricted in Kakao Developers.
 * Existing Leaflet rendering remains a safe fallback when Kakao SDK auth/network fails.
 */
(function(root){
  'use strict';
  var KEY='fa3KakaoMapJavascriptKey_r098';
  // Kakao JavaScript platform key for FRAME ATLAS 3.0 (public browser key; domain allowlist is enforced by Kakao).
  var DEFAULT_JS_KEY='f484068ef321a957800a02f4c6f4d7d7';
  var SDK_SCRIPT_ID='faKakaoMapSdkR0910';
  var SDK_TIMEOUT_MS=20000;
  function getStoredKey(){try{return String(root.localStorage.getItem(KEY)||'').trim();}catch(_e){return '';}}
  function getKakaoKey(){return getStoredKey()||DEFAULT_JS_KEY;}
  function saveKakaoKey(value){
    var key=String(value||'').trim();
    if(!key)return {ok:false,reason:'교체할 카카오 지도 JavaScript 키를 입력하세요.'};
    if(key.length<12||key.length>160||/\s/.test(key))return {ok:false,reason:'JavaScript 키 형식을 확인하세요.'};
    try{root.localStorage.setItem(KEY,key);return {ok:true};}catch(_e){return {ok:false,reason:'브라우저 저장소에 키를 보관할 수 없습니다.'};}
  }
  function clearKakaoKey(){try{root.localStorage.removeItem(KEY);return {ok:true};}catch(_e){return {ok:false,reason:'브라우저 저장소의 키 설정을 초기화하지 못했습니다.'};}}
  function removeScript(script){try{if(script&&script.parentNode)script.parentNode.removeChild(script);else if(script&&typeof script.remove==='function')script.remove();}catch(_e){}}
  function attr(script,name){try{return script&&script.getAttribute?script.getAttribute(name):'';}catch(_e){return '';}}
  function setAttr(script,name,value){try{if(script&&script.setAttribute)script.setAttribute(name,value);}catch(_e){}}
  function validKoreaPoint(x,y){
    var lon=Number(x),lat=Number(y);
    if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat<33||lat>39.5||lon<124||lon>132)return null;
    return {lat:lat,lon:lon};
  }
  function numberWithSub(main,sub){var a=String(main||'').trim(),b=String(sub||'').trim();return a?(b?a+'-'+b:a):'';}
  function localAdminFields(source){
    var r1=String(source&&source.region_1depth_name||'').trim();
    var r2=String(source&&source.region_2depth_name||'').trim();
    var r3=String(source&&source.region_3depth_name||'').trim();
    var r3h=String(source&&source.region_3depth_h_name||'').trim();
    var p=r2.split(/\s+/).filter(Boolean),city=p[0]||'',district=p.length>1?p.slice(1).join(' '):(/(?:구)$/.test(city)?city:'');
    return {state:r1,city:city,city_district:district||(/(?:구)$/.test(city)?city:''),county:/(?:군)$/.test(city)?city:'',municipality:r2,town:r3h,village:r3,suburb:r3,neighbourhood:r3h,hamlet:r3};
  }
  function normalizeKakaoDocuments(documents){
    if(!Array.isArray(documents))return [];
    var out=[];
    documents.forEach(function(doc){
      if(!doc||typeof doc!=='object')return;
      var road=doc.road_address;
      if(road&&typeof road==='object'){
        var rp=validKoreaPoint(road.x!=null?road.x:doc.x,road.y!=null?road.y:doc.y);
        var roadName=String(road.road_name||'').trim();
        var house=numberWithSub(road.main_building_no,road.sub_building_no);
        var underground=String(road.underground_yn||'').trim().toUpperCase();
        if(rp&&roadName&&house&&(underground==='Y'||underground==='N'))out.push({lat:String(rp.lat),lon:String(rp.lon),country_code:'kr',display_name:String(road.address_name||doc.address_name||''),address:Object.assign({road:roadName,house_number:house,underground_yn:underground},localAdminFields(road))});
      }
      var parcel=doc.address;
      if(parcel&&typeof parcel==='object'){
        var pp=validKoreaPoint(parcel.x!=null?parcel.x:doc.x,parcel.y!=null?parcel.y:doc.y);
        var mountain=String(parcel.mountain_yn||'').trim().toUpperCase();
        var parcelNumber=(mountain==='Y'?'산':'')+numberWithSub(parcel.main_address_no,parcel.sub_address_no);
        if(pp&&parcelNumber&&(mountain==='Y'||mountain==='N'))out.push({lat:String(pp.lat),lon:String(pp.lon),country_code:'kr',display_name:String(parcel.address_name||doc.address_name||''),address:Object.assign({house_number:parcelNumber,mountain_yn:mountain},localAdminFields(parcel))});
      }
    });
    return out;
  }
  function waitForMapsApi(){
    return new Promise(function(resolve){
      var maps=root.kakao&&root.kakao.maps;
      if(!maps||typeof maps.load!=='function'){resolve(false);return;}
      var settled=false;
      var timer=root.setTimeout(function(){finish(false);},SDK_TIMEOUT_MS);
      function finish(ok){if(settled)return;settled=true;root.clearTimeout(timer);resolve(!!ok);}
      try{maps.load(function(){finish(!!(root.kakao&&root.kakao.maps&&root.kakao.maps.Map&&root.kakao.maps.LatLng&&root.kakao.maps.CustomOverlay));});}
      catch(_e){finish(false);}
    });
  }
  function loadSdk(key){
    if(root.kakao&&root.kakao.maps&&root.kakao.maps.Map&&root.kakao.maps.LatLng&&root.kakao.maps.CustomOverlay&&root.kakao.maps.services&&typeof root.kakao.maps.services.Geocoder==='function')return Promise.resolve(true);
    if(root.__faKakaoSdkPromise)return root.__faKakaoSdkPromise;
    var pending=new Promise(function(resolve){
      var done=false,script=root.document.getElementById(SDK_SCRIPT_ID);
      function finish(ok){if(done)return;done=true;if(!ok){removeScript(script);}resolve(!!ok);}
      function activate(){
        setAttr(script,'data-fa-kakao-sdk-status','loaded');
        waitForMapsApi().then(finish).catch(function(){finish(false);});
      }
      function failed(){setAttr(script,'data-fa-kakao-sdk-status','failed');finish(false);}
      if(script){
        var state=attr(script,'data-fa-kakao-sdk-status');
        if(state==='loading'){
          script.addEventListener('load',activate,{once:true});
          script.addEventListener('error',failed,{once:true});
          return;
        }
        if(state==='loaded'){
          activate();
          return;
        }
        // An untagged/failed element may be a remnant of an earlier broken loader. Remove and retry cleanly.
        removeScript(script);script=null;
      }
      script=root.document.createElement('script');script.id=SDK_SCRIPT_ID;script.async=true;
      setAttr(script,'data-fa-kakao-sdk-status','loading');
      script.src='https://dapi.kakao.com/v2/maps/sdk.js?appkey='+encodeURIComponent(key)+'&libraries=services&autoload=false';
      script.onload=activate;script.onerror=failed;
      root.document.head.appendChild(script);
    });
    root.__faKakaoSdkPromise=pending.then(function(ok){if(!ok)root.__faKakaoSdkPromise=null;return ok;},function(){root.__faKakaoSdkPromise=null;return false;});
    return root.__faKakaoSdkPromise;
  }
  function kakaoCompat(){
    var km=root.kakao.maps;
    function latLng(point){return new km.LatLng(Number(point[0]),Number(point[1]));}
    function MapFacade(id,options){
      options=options||{};
      this.container=typeof id==='string'?root.document.getElementById(id):id;
      this._minLevel=1;this._maxLevel=14;this._maxBounds=null;this._clampingCenter=false;
      this._wheelThreshold=Math.max(48,Number(options.wheelPxPerZoomLevel)||64);this._wheelRemainder=0;this._wheelIdleTimer=0;this._wheelEnabled=options.scrollWheelZoom!==false;this._zoomStep=Math.max(.1,Math.min(.5,Number(options.zoomDelta)||.25));this._requestedLevel=null;this._zoomCommandUntil=0;this._zoomResetTimer=0;this._zoomSeq=0;this._lastZoomDirection=0;this._zoomControlNode=null;this._lastPointerPoint=null;
      // Kakao owns the native map. Wheel input is handled here in controlled increments
      // rather than letting the SDK zoom on every small wheel delta.
      this.native=new km.Map(this.container,{center:new km.LatLng(36.35,127.8),level:9,draggable:options.dragging!==false,scrollwheel:false,disableDoubleClickZoom:options.doubleClickZoom===false});
      if(typeof this.native.setDraggable==='function'){this.native.setDraggable(options.dragging!==false);}
      if(typeof this.native.setZoomable==='function'){this.native.setZoomable(options.touchZoom!==false);}
      this._touchControlState={
        draggableRequested:options.dragging!==false,
        zoomableRequested:options.touchZoom!==false,
        draggableApplied:typeof this.native.getDraggable==='function'?!!this.native.getDraggable():(options.dragging!==false),
        zoomableApplied:typeof this.native.getZoomable==='function'?!!this.native.getZoomable():(options.touchZoom!==false)
      };
      this._events={};this._layers=[];this._openPopup=null;this._tilesLoaded=false;
      var self=this;
      if(km.event&&typeof km.event.addListener==='function'){
        km.event.addListener(this.native,'tilesloaded',function(){self._tilesLoaded=true;self._emit('tilesloaded',{});});
        km.event.addListener(this.native,'zoom_changed',function(){var actual=Number(self.native.getLevel());if(Number.isFinite(actual)&&(Date.now()>=self._zoomCommandUntil||self._requestedLevel===null)){self._requestedLevel=actual;self._lastZoomDirection=0;}self._emit('zoomend',{});});
        km.event.addListener(this.native,'center_changed',function(){self._clampCenterToBounds();});
      }
      this._outsideClick=function(event){
        var target=event.target;
        if(target&&target.closest&&target.closest('.fa-kakao-marker-holder,.fa19-kakao-popup-root'))return;
        self._closePopup();
      };
      this._wheelHandler=function(event){
        if(!self._wheelEnabled||!event||!Number(event.deltaY))return;
        if(event.cancelable)event.preventDefault();if(event.stopImmediatePropagation)event.stopImmediatePropagation();
        var delta=Number(event.deltaY);if(event.deltaMode===1)delta*=16;else if(event.deltaMode===2)delta*=Math.max(240,Number(self.container&&self.container.clientHeight)||600);
        if((delta>0&&self._wheelRemainder<0)||(delta<0&&self._wheelRemainder>0)){self._wheelRemainder=0;}
        if(self._wheelIdleTimer)root.clearTimeout(self._wheelIdleTimer);
        self._wheelIdleTimer=root.setTimeout(function(){self._wheelRemainder=0;self._wheelIdleTimer=0;},220);
        self._wheelRemainder+=delta;
        var direction=0;if(self._wheelRemainder>=self._wheelThreshold)direction=1;else if(self._wheelRemainder<=-self._wheelThreshold)direction=-1;
        if(direction){
          self._wheelRemainder=Math.max(-self._wheelThreshold*0.5,Math.min(self._wheelThreshold*0.5,self._wheelRemainder-(direction*self._wheelThreshold)));
          var wheelPt=null;
          try{
            var wRect=self.container.getBoundingClientRect();
            var wx=event.clientX-wRect.left,wy=event.clientY-wRect.top;
            if(wx>=0&&wy>=0&&wx<=wRect.width&&wy<=wRect.height){wheelPt={x:wx,y:wy};self._lastPointerPoint=wheelPt;}
          }catch(_we){}
          self._changeLevel(direction,wheelPt);
        }
      };
      this._pinchSyncHandler=function(event){
        if(event&&event.touches&&event.touches.length>=2){
          self._requestedLevel=null;self._zoomCommandUntil=0;self._lastZoomDirection=0;
          if(self._zoomResetTimer){root.clearTimeout(self._zoomResetTimer);self._zoomResetTimer=0;}
        }
      };
      if(this.container){this.container.addEventListener('click',this._outsideClick);this._pointerMoveHandler=function(event){
        if(!event||!self.container)return;
        if(event.target&&event.target.closest&&event.target.closest('.fa-kakao-map-zoom,.leaflet-control,.leaflet-control-zoom,button'))return;
        var rect=self.container.getBoundingClientRect();
        var x=event.clientX-rect.left,y=event.clientY-rect.top;
        if(x>=0&&y>=0&&x<=rect.width&&y<=rect.height){self._lastPointerPoint={x:x,y:y};}
      };
      this.container.addEventListener('mousemove',this._pointerMoveHandler,{passive:true});
      this.container.addEventListener('wheel',this._wheelHandler,{passive:false,capture:true});this.container.addEventListener('touchstart',this._pinchSyncHandler,{passive:true,capture:true});}
      this.native.setMinLevel(this._minLevel);this.native.setMaxLevel(this._maxLevel);
    }
    MapFacade.prototype.getZoom=function(){var level=Number.isFinite(this._requestedLevel)?this._requestedLevel:Number(this.native.getLevel());return 18-level;};
    MapFacade.prototype._changeLevel=function(direction,anchorPoint){
      var nativeLevel=Number(this.native.getLevel());
      var sign=direction<0?-1:1,step=1;
      var reversed=this._lastZoomDirection!==0&&this._lastZoomDirection!==sign;
      var current=(reversed&&Number.isFinite(nativeLevel))?nativeLevel:(Number.isFinite(this._requestedLevel)?this._requestedLevel:nativeLevel);
      if(!Number.isFinite(current))return this;
      var desired=Math.max(this._minLevel,Math.min(this._maxLevel,Math.round(current+(sign*step))));
      if(Math.abs(desired-current)<.001)return this;
      var seq=++this._zoomSeq;
      this._lastZoomDirection=sign;
      this._requestedLevel=desired;
      this._zoomCommandUntil=Date.now()+520;
      if(this._zoomResetTimer)root.clearTimeout(this._zoomResetTimer);
      try{
        var levelOpts={animate:false};
        if(anchorPoint&&this.native&&typeof this.native.getProjection==='function'){
          try{
            var proj=this.native.getProjection();
            if(proj&&typeof proj.coordsFromContainerPoint==='function'){
              var anchorCoords=proj.coordsFromContainerPoint(new km.Point(anchorPoint.x,anchorPoint.y));
              if(anchorCoords){levelOpts.anchor=anchorCoords;}
            }
          }catch(_ae){}
        }
        this.native.setLevel(desired,levelOpts);
      }catch(error){
        this._zoomCommandUntil=0;
        this._lastZoomDirection=0;
        this._requestedLevel=Number.isFinite(nativeLevel)?nativeLevel:current;
        return this;
      }
      var self=this;
      this._zoomResetTimer=root.setTimeout(function(){
        if(seq!==self._zoomSeq)return;
        var observed=Number(self.native.getLevel());
        if(Number.isFinite(observed))self._requestedLevel=observed;
        self._zoomCommandUntil=0;
        self._lastZoomDirection=0;
      },560);
      return this;
    };
    MapFacade.prototype.getTouchState=function(){
      return {
        draggable:this.native&&typeof this.native.getDraggable==='function'?!!this.native.getDraggable():!!(this._touchControlState&&this._touchControlState.draggableApplied),
        zoomable:this.native&&typeof this.native.getZoomable==='function'?!!this.native.getZoomable():!!(this._touchControlState&&this._touchControlState.zoomableApplied)
      };
    };
    MapFacade.prototype.zoomIn=function(){return this._changeLevel(-1,this._lastPointerPoint||null);};
    MapFacade.prototype.zoomOut=function(){return this._changeLevel(1,this._lastPointerPoint||null);};
    MapFacade.prototype.setView=function(point,zoom){this._requestedLevel=null;this._zoomCommandUntil=0;this.native.setCenter(latLng(point));if(Number.isFinite(Number(zoom)))this.native.setLevel(Math.max(this._minLevel,Math.min(this._maxLevel,Math.round(18-Number(zoom)))));return this;};
    MapFacade.prototype.setMinZoom=function(zoom){var z=Number(zoom);if(!Number.isFinite(z))return this;this._maxLevel=Math.max(this._minLevel,Math.min(14,Math.round(18-z)));try{this.native.setMaxLevel(this._maxLevel);}catch(_e){}return this;};
    MapFacade.prototype.setMaxZoom=function(zoom){var z=Number(zoom);if(!Number.isFinite(z))return this;this._minLevel=Math.max(1,Math.min(this._maxLevel,Math.round(18-z)));try{this.native.setMinLevel(this._minLevel);}catch(_e){}return this;};
    MapFacade.prototype.setMaxBounds=function(bounds){
      var pts=bounds&&Array.isArray(bounds.points)?bounds.points:Array.isArray(bounds)?bounds:[];if(pts.length<2)return this;
      var a=pts[0],b=pts[1];this._maxBounds={south:Math.min(Number(a[0]),Number(b[0])),north:Math.max(Number(a[0]),Number(b[0])),west:Math.min(Number(a[1]),Number(b[1])),east:Math.max(Number(a[1]),Number(b[1]))};
      this._clampCenterToBounds();return this;
    };
    MapFacade.prototype._clampCenterToBounds=function(){
      if(!this._maxBounds||this._clampingCenter)return;
      try{var c=this.native.getCenter(),lat=Number(c.getLat()),lng=Number(c.getLng()),b=this._maxBounds;
        var nextLat=Math.max(b.south,Math.min(b.north,lat)),nextLng=Math.max(b.west,Math.min(b.east,lng));
        if(Math.abs(nextLat-lat)>.000001||Math.abs(nextLng-lng)>.000001){this._clampingCenter=true;this.native.setCenter(new km.LatLng(nextLat,nextLng));this._clampingCenter=false;}
      }catch(_e){this._clampingCenter=false;}
    };
    MapFacade.prototype.fitBounds=function(bounds,options){
      this._requestedLevel=null;this._zoomCommandUntil=0;
      var pts=(bounds&&Array.isArray(bounds.points))?bounds.points:(Array.isArray(bounds)?bounds:[]);if(!pts.length)return this;
      var b=new km.LatLngBounds();pts.forEach(function(p){if(Number.isFinite(Number(p[0]))&&Number.isFinite(Number(p[1])))b.extend(latLng(p));});
      var pad=options&&options.padding,top=0,right=0,bottom=0,left=0;
      if(Array.isArray(pad)&&pad.length===2){
        if(Array.isArray(pad[0])){top=Number(pad[0][0])||0;left=Number(pad[0][1])||0;bottom=Number(pad[1][0])||0;right=Number(pad[1][1])||0;}
        else{top=bottom=Number(pad[0])||0;left=right=Number(pad[1])||0;}
      }
      this.native.setBounds(b,top,right,bottom,left);
      if(options&&Number.isFinite(Number(options.maxZoom))){
        var minAllowedLevel=Math.max(this._minLevel,Math.min(this._maxLevel,Math.round(18-Number(options.maxZoom))));
        if(Number(this.native.getLevel())<minAllowedLevel){this.native.setLevel(minAllowedLevel);}
      }
      return this;
    };
    MapFacade.prototype.invalidateSize=function(){try{this.native.relayout();}catch(_e){}return this;};
    MapFacade.prototype.on=function(name,fn){(this._events[name]||(this._events[name]=[])).push(fn);return this;};
    MapFacade.prototype._emit=function(name,event){(this._events[name]||[]).forEach(function(fn){try{fn(event);}catch(e){root.setTimeout(function(){throw e;},0);}});};
    MapFacade.prototype._closePopup=function(){if(this._openPopup){try{this._openPopup.setMap(null);}catch(_e){}this._openPopup=null;}};
    MapFacade.prototype.addLayer=function(layer){if(layer&&typeof layer._attach==='function')layer._attach(this);return this;};
    MapFacade.prototype.removeLayer=function(layer){if(layer&&typeof layer._detach==='function')layer._detach();return this;};
    MapFacade.prototype.remove=function(){if(this._zoomResetTimer)root.clearTimeout(this._zoomResetTimer);this._zoomResetTimer=0;if(this._wheelIdleTimer)root.clearTimeout(this._wheelIdleTimer);this._wheelIdleTimer=0;if(this.container&&this._pinchSyncHandler)this.container.removeEventListener('touchstart',this._pinchSyncHandler,true);this._requestedLevel=null;this._closePopup();if(this._zoomControlNode&&this._zoomControlNode.parentNode)this._zoomControlNode.parentNode.removeChild(this._zoomControlNode);this._zoomControlNode=null;this._layers.slice().forEach(function(x){if(x&&typeof x._detach==='function')x._detach();});this._layers=[];if(this.container&&this._outsideClick)this.container.removeEventListener('click',this._outsideClick);if(this.container&&this._pointerMoveHandler)this.container.removeEventListener('mousemove',this._pointerMoveHandler);if(this.container&&this._wheelHandler)this.container.removeEventListener('wheel',this._wheelHandler,true);};
    function LayerGroup(){this.layers=[];this.map=null;}
    LayerGroup.prototype.addTo=function(map){map.addLayer(this);return this;};
    LayerGroup.prototype.addLayer=function(layer){
      if(!layer||typeof layer._setMap!=='function'){
        throw new TypeError('Kakao map layer rejected an incompatible marker. Use markers from the active map adapter.');
      }
      if(this.layers.indexOf(layer)<0)this.layers.push(layer);
      if(this.map)layer._setMap(this.map);
      return this;
    };
    LayerGroup.prototype.removeLayer=function(layer){var i=this.layers.indexOf(layer);if(i>=0){this.layers.splice(i,1);try{layer._setMap(null);}catch(_e){}}return this;};
    LayerGroup.prototype.eachLayer=function(fn){if(typeof fn==='function')this.layers.slice().forEach(fn);return this;};
    LayerGroup.prototype.clearLayers=function(){this.layers.forEach(function(x){if(x&&typeof x._setMap==='function'){try{x._setMap(null);}catch(_e){}}});this.layers=[];return this;};
    LayerGroup.prototype._attach=function(map){this.map=map;if(map._layers.indexOf(this)<0)map._layers.push(this);this.layers.forEach(function(x){if(x&&typeof x._setMap==='function')x._setMap(map);});};
    LayerGroup.prototype._detach=function(){this.layers.forEach(function(x){if(x&&typeof x._setMap==='function')x._setMap(null);});if(this.map){var i=this.map._layers.indexOf(this);if(i>=0)this.map._layers.splice(i,1);}this.map=null;};
    function Marker(point,options){this.point=[Number(point[0]),Number(point[1])];this.options=options||{};this.icon=this.options.icon||{};this._map=null;this._overlay=null;this._popupHtml='';this._popupOverlay=null;this._popupEl=null;}
    Marker.prototype.on=function(name,fn){if(name==='click')this._click=fn;return this;};
    Marker.prototype.getElement=function(){return this._holder||null;};
    Marker.prototype.bindPopup=function(html){this._popupHtml=String(html||'');return this;};
    Marker.prototype.getLatLng=function(){return {lat:this.point[0],lng:this.point[1]};};
    Marker.prototype._setMap=function(map){
      if(this._overlay){try{this._overlay.setMap(null);}catch(_e){}this._overlay=null;}
      if(this._popupOverlay){try{this._popupOverlay.setMap(null);}catch(_e){}this._popupOverlay=null;}
      this._map=map||null;if(!map)return;
      var holder=root.document.createElement('div');holder.className='fa-kakao-marker-holder';holder.style.width=(this.icon.iconSize&&this.icon.iconSize[0]||25)+'px';holder.style.height=(this.icon.iconSize&&this.icon.iconSize[1]||31)+'px';holder.style.cursor='pointer';holder.title=String(this.options.title||'장소 지도 마커');holder.innerHTML=this.icon.html||'<span>•</span>';
      var self=this, activate=function(e){e.preventDefault();e.stopPropagation();if(self._click)self._click(e);else self._openPopup();};
      holder.addEventListener('click',activate);
      if(this.options.keyboard&&this._click){holder.tabIndex=0;holder.setAttribute('role','button');holder.setAttribute('aria-label',holder.title);holder.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' ')activate(e);});}
      this._holder=holder;
      this._overlay=new km.CustomOverlay({map:map.native,position:latLng(this.point),content:holder,xAnchor:.5,yAnchor:1,zIndex:Number(this.options.zIndexOffset)||10,clickable:true});
    };
    Marker.prototype._openPopup=function(){
      if(!this._map||!this._popupHtml)return;
      this._map._closePopup();
      var el=root.document.createElement('div');el.className='fa19-kakao-popup-root';el.innerHTML=this._popupHtml;
      this._popupEl=el;
      this._popupOverlay=new km.CustomOverlay({map:this._map.native,position:latLng(this.point),content:el,xAnchor:.5,yAnchor:1.08,zIndex:10000,clickable:true});
      this._map._openPopup=this._popupOverlay;
      this._map._emit('popupopen',{popup:{getElement:function(){return el;}}});
      var mapObj=this._map;
      if(mapObj&&mapObj.container&&mapObj.native&&typeof mapObj.native.panBy==='function'){
        root.requestAnimationFrame(function(){
          try{
            var cr=mapObj.container.getBoundingClientRect(),pr=el.getBoundingClientRect();
            if(!pr.width||!pr.height)return;
            var dx=0,dy=0;
            if(pr.top<cr.top+12)dy=pr.top-(cr.top+12);
            if(pr.left<cr.left+12)dx=pr.left-(cr.left+12);
            else if(pr.right>cr.right-12)dx=pr.right-(cr.right-12);
            if(dx||dy)mapObj.native.panBy(dx,dy);
          }catch(_e){}
        });
      }
    };
    var L={map:function(id,options){return new MapFacade(id,options);},marker:function(point,options){return new Marker(point,options);},divIcon:function(options){return options||{};},layerGroup:function(){return new LayerGroup();},latLngBounds:function(points){return {points:(points||[]).map(function(p){return [Number(p[0]),Number(p[1])];})};},control:{zoom:function(){return {addTo:function(map){
      if(!map||!map.container)return this;
      var host=map.container;host.classList.add('fa-kakao-map-host');
      var existing=host.querySelector('.fa-kakao-map-zoom');if(existing)return this;
      var control=root.document.createElement('div');control.className='fa-kakao-map-zoom';control.setAttribute('role','group');control.setAttribute('aria-label','지도 확대 및 축소');
      var plus=root.document.createElement('button');plus.type='button';plus.className='fa-kakao-map-zoom-in';plus.textContent='+';plus.setAttribute('aria-label','지도 확대');plus.title='지도 확대';
      var minus=root.document.createElement('button');minus.type='button';minus.className='fa-kakao-map-zoom-out';minus.textContent='−';minus.setAttribute('aria-label','지도 축소');minus.title='지도 축소';
      [plus,minus].forEach(function(button){['pointerdown','mousedown','touchstart','dblclick'].forEach(function(type){button.addEventListener(type,function(event){event.stopPropagation();},{passive:true});});});
      plus.addEventListener('click',function(event){event.preventDefault();event.stopPropagation();map.zoomIn();});
      minus.addEventListener('click',function(event){event.preventDefault();event.stopPropagation();map.zoomOut();});
      control.appendChild(plus);control.appendChild(minus);host.appendChild(control);map._zoomControlNode=control;
      this.remove=function(){try{control.remove();}catch(_e){}};return this;
    }};}}};
    return L;
  }
  function hasServiceGeocoder(){
    var services=root.kakao&&root.kakao.maps&&root.kakao.maps.services;
    return !!(services&&typeof services.Geocoder==='function');
  }
  function addressSearch(query,options){
    if(!hasServiceGeocoder())return Promise.reject(new Error('KAKAO_MAP_SERVICES_UNAVAILABLE'));
    var km=root.kakao.maps,services=km.services,opts=options||{};
    var analyze=(services.AnalyzeType&&services.AnalyzeType.EXACT)||'EXACT';
    var size=Math.max(1,Math.min(30,Number(opts.size)||10));
    return new Promise(function(resolve,reject){
      try{
        var geocoder=new services.Geocoder();
        geocoder.addressSearch(String(query||''),function(documents,status){
          var ok=services.Status&&services.Status.OK||'OK';
          var zero=services.Status&&services.Status.ZERO_RESULT||'ZERO_RESULT';
          if(status===ok){resolve(normalizeKakaoDocuments(documents));return;}
          if(status===zero){resolve([]);return;}
          reject(new Error('KAKAO_ADDRESS_SEARCH_'+String(status||'ERROR')));
        },{analyze_type:analyze,size:size,page:1});
      }catch(error){reject(error);}
    });
  }
  async function load(options){
    var key=getKakaoKey();
    if(key){
      var ok=await loadSdk(key);
      if(ok){try{return {provider:'kakao',loaded:true,L:kakaoCompat()};}catch(_e){}}
      var fallback=options&&typeof options.fallback==='function'?await options.fallback():false;
      return {provider:'leaflet',loaded:!!fallback,reason:'kakao_sdk_failed',message:'카카오 지도 인증·도메인·네트워크 연결을 확인하세요.'};
    }
    var loaded=options&&typeof options.fallback==='function'?await options.fallback():false;
    return {provider:'leaflet',loaded:!!loaded,reason:'kakao_key_missing'};
  }
  root.FRAME_ATLAS_MAP_ENGINE_R0912={getKakaoKey:getKakaoKey,getKeySource:function(){return getStoredKey()?'browser-override':'bundled-domain-restricted';},saveKakaoKey:saveKakaoKey,clearKakaoKey:clearKakaoKey,hasServiceGeocoder:hasServiceGeocoder,addressSearch:addressSearch,load:load};
  root.FRAME_ATLAS_MAP_ENGINE_R0911=root.FRAME_ATLAS_MAP_ENGINE_R0912;
  root.FRAME_ATLAS_MAP_ENGINE_R0910=root.FRAME_ATLAS_MAP_ENGINE_R0912;
  root.FRAME_ATLAS_MAP_ENGINE_R098=root.FRAME_ATLAS_MAP_ENGINE_R0912;
})(typeof window!=='undefined'?window:globalThis);

/* R09.14.6: deterministic place-image order. Never promote an arbitrary external URL above the selected cover. */
(function(root){
  if(!root)return;
  function defaultRef(item){return item&&String(item.src||item.imageUrl||'').trim()||'';}
  function evidenceRank(item){
    var match=String(item&&item.placeMatch||'').toLowerCase();
    var role=String(item&&item.role||'').toLowerCase();
    if(item&&(item.userUploaded===true||role==='user_candidate'))return 600;
    if(['confirmed','verified','exact'].includes(match))return 500;
    if(['source-matched-candidate','source-page-associated','source-article','candidate-page-associated-not-independently-verified','candidate-source-page-associated; exact-vantage-unverified','likely'].includes(match))return 400;
    if(match==='area_reference'||role==='area_reference')return 320;
    if(role==='fallback_candidate')return 300;
    if(role==='secondary_candidate')return 250;
    return 200;
  }
  function order(preferred,items,options){
    options=options||{};
    var toRef=typeof options.toRef==='function'?options.toRef:defaultRef;
    var isFailed=typeof options.isFailed==='function'?options.isFailed:function(){return false;};
    var toDisplay=typeof options.toDisplay==='function'?options.toDisplay:function(x){return x;};
    var keyFor=typeof options.keyFor==='function'?options.keyFor:function(x){return x;};
    var limit=Number.isFinite(options.limit)?Math.max(1,options.limit):14;
    var out=[],seen=new Set();
    function add(ref){
      ref=String(ref||'').trim();var key=ref?String(keyFor(ref)||ref):'';if(!ref||!key||isFailed(ref)||seen.has(key))return;
      seen.add(key);var value=toDisplay(ref);if(value)out.push(value);
    }
    // A user/designated cover always remains first; alternate hosts only matter after it fails.
    add(preferred);
    var indexed=(Array.isArray(items)?items:[]).map(function(item,index){return{item:item,index:index,rank:evidenceRank(item)};});
    indexed.sort(function(a,b){return b.rank-a.rank||a.index-b.index;});
    indexed.forEach(function(entry){add(toRef(entry.item));});
    return out.slice(0,limit);
  }
  root.FRAME_ATLAS_PLACE_IMAGE_SELECTION={version:'R09.14.6',order:order,evidenceRank:evidenceRank};
})(typeof window!=='undefined'?window:null);

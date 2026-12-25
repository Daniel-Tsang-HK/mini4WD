/* Live localization for the cloned Mini 4WD Lab editor. Every supported site locale has its own dictionary; dynamic checker/status sentences are composed from translated fragments. */
(function(){
  const all=window.MINI4WD_TRACK_I18N||{},root=document.getElementById('tte-root');if(!root)return;
  const origText=new WeakMap(),origAttr=new WeakMap();let active=false,busy=false,lang='en',dict={},values=new Set();
  const norm=s=>s.replace(/\s+/g,' ').trim();
  function setLang(code){lang=code||'en';dict=all[lang]||all.en||{};values=new Set(Object.values(dict));active=lang!=='en'&&Object.keys(dict).length>0;}
  const trw=w=>dict[w]||w;
  function translate(raw){
    const lead=(raw.match(/^\s*/)||[''])[0],tail=(raw.match(/\s*$/)||[''])[0],key=norm(raw);
    if(!key)return raw;
    const exact=dict[key];if(exact!==undefined)return lead+exact+tail;
    let m,out=key;
    if(m=key.match(/^Open end on (.+)$/))out=trw('Open end on')+' '+trw(m[1]);
    else if(m=key.match(/^(.+) overlaps (.+)$/))out=trw(m[1])+' '+trw('overlaps')+' '+trw(m[2]);
    else if(m=key.match(/^(\d+) (piece is|pieces are) outside the space$/))out=m[1]+' '+trw(m[2]);
    else if(m=key.match(/^(\d+) unconnected ends\. Add a piece here or close the loop\.$/))out=m[1]+' '+trw('unconnected ends. Add a piece here or close the loop.');
    else if(m=key.match(/^The track exceeds the space by (.+)\. Use Fit to Track or move the pieces in\.$/))out=trw('The track exceeds the space by')+' '+m[1]+'. '+trw('Use Fit to Track or move the pieces in.');
    else if(m=key.match(/^(\d+) open ends?$/))out=m[1]+' '+trw('open ends');
    else if(m=key.match(/^(\d+) (issue|issues)$/))out=m[1]+' '+trw('issues');
    else if(m=key.match(/^(\d+) more\. Fix these first, then check again\.$/))out=m[1]+' '+trw('more. Fix these first, then check again.');
    else if((m=key.match(/^(.+)\. Show on the plan\.$/)))out=(dict[m[1]]||m[1])+'. '+trw('Show on the plan.');
    else if(m=key.match(/^Saved · (.+)$/))out=trw('Saved')+' · '+m[1];
    else if(m=key.match(/^Footprint: (.+)$/))out=trw('Footprint')+': '+m[1];
    else if(m=key.match(/^Fits space(.*)$/))out=trw('Fits space ✓')+m[1].replace('✓','');
    else if(m=key.match(/^Left: (.+)$/))out=trw('Left')+': '+m[1];
    else if(m=key.match(/^Right: (.+)$/))out=trw('Right')+': '+m[1];
    else if(m=key.match(/^Top: (.+)$/))out=trw('Top')+': '+m[1];
    else if(m=key.match(/^Bottom: (.+)$/))out=trw('Bottom')+': '+m[1];
    else if(m=key.match(/^(\d+(?:\.\d+)?) m · (\d+) pcs$/))out=m[1]+' m · '+m[2]+' '+trw('pcs');
    else if(m=key.match(/^(\d+) pcs$/))out=m[1]+' '+trw('pcs');
    else if(key==='Closed loop ✓')out=trw('Closed loop');
    return out===key&&out===raw?raw:lead+out+tail;
  }
  function trNode(node){
    if(busy||!node||!node.parentNode)return;const raw=node.nodeValue,out=translate(raw),key=norm(raw);
    if(!origText.has(node))origText.set(node,raw);
    if(!active)return;
    if(out!==raw){origText.set(node,raw);if(values.has(raw)&&!dict[key]){/* already localized */}node.__localized=true;busy=true;node.nodeValue=out;busy=false;}
  }
  function trAttr(el,name){
    if(busy)return;let raw=el.getAttribute(name);if(!raw)return;if(!origAttr.has(el))origAttr.set(el,{});let store=origAttr.get(el);if(!(name in store))store[name]=raw;
    if(!active)return;
    let out=translate(raw);if(out!==raw){origAttr.get(el)[name]=raw;el.__locAttr=true;busy=true;el.setAttribute(name,out);busy=false;}
  }
  function walk(node){if(node.nodeType===3)trNode(node);else if(node.nodeType===1){for(const n of ['placeholder','title','aria-label'])if(node.hasAttribute(n))trAttr(node,n);for(const c of node.childNodes)walk(c);}}
  function restore(node){if(node.nodeType===3){if(origText.has(node)){busy=true;node.nodeValue=origText.get(node);busy=false;}}else if(node.nodeType===1){let store=origAttr.get(node);if(store){busy=true;for(const [n,v] of Object.entries(store))node.setAttribute(n,v);busy=false;}}for(const c of node.childNodes||[])restore(c);}
  new MutationObserver(muts=>{if(busy)return;for(const m of muts){if(m.type==='characterData')trNode(m.target);else for(const n of m.addedNodes)walk(n);if(m.type==='attributes'&&m.target.nodeType===1){for(const n of ['placeholder','title','aria-label'])if(m.target.hasAttribute(n))trAttr(m.target,n)}}}).observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label']});
  window.setTrackLocale=function(code){
    if(code===lang){if(active)walk(root);return;}
    if(active){active=false;restore(root);}
    lang=code;setLang(code);if(active)walk(root);
  };
  document.addEventListener('mini4wd-locale',e=>window.setTrackLocale(e.detail));
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{if(window.TRACK_LOCALE)window.setTrackLocale(window.TRACK_LOCALE)});else if(window.TRACK_LOCALE)window.setTrackLocale(window.TRACK_LOCALE);
})();

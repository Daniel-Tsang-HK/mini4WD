
/* Translate every live text node inside the cloned Monkee Mods editor; restore English on switch. */
(function(){
  const dict=(window.MONKEE_I18N||{})['zh-Hant']||{};
  const root=document.getElementById('tte-root');if(!root)return;
  const origText=new WeakMap(),origAttr=new WeakMap();let active=false,busy=false;
  const norm=s=>s.replace(/\s+/g,' ').trim();
  const translatedValues=new Set(Object.values(dict));
  const patterns=[[/\bFootprint:/g,'佔用尺寸：'],[/Fits space/g,'符合空間'],[/\bClosed loop\b/g,'完整閉合'],[/\bLeft:/g,'左側：'],[/\bRight:/g,'右側：'],[/\bTop:/g,'上方：'],[/\bBottom:/g,'下方：'],[/\bpcs\b/g,'件'],[/\bpc\b/g,'件']];
  function trNode(node){if(!active||busy||!node||!node.parentNode)return;const raw=node.nodeValue,key=norm(raw),val=dict[key];if(!origText.has(node))origText.set(node,raw);let out=val;if(!out){out=raw;for(const [re,to] of patterns)out=out.replace(re,to)}if(out!==raw){if(!translatedValues.has(raw)&&!patterns.some(([re])=>re.test(raw)))origText.set(node,raw);busy=true;node.nodeValue=out;busy=false;return}if(translatedValues.has(raw))return;const stored=origText.get(node);if(raw!==stored&&!patterns.some(([re])=>re.test(raw))){origText.set(node,raw)}}
  function trAttr(el,name){if(!active||busy)return;let key=el.getAttribute(name);if(!key)return;if(!origAttr.has(el))origAttr.set(el,{});let store=origAttr.get(el);if(!(name in store))store[name]=key;let base=store[name],val=dict[base.trim()];if(val){if(key!==val){busy=true;el.setAttribute(name,val);busy=false}return}if(translatedValues.has(key))return;if(key!==base)store[name]=key;}
  function walk(node){if(node.nodeType===3)trNode(node);else if(node.nodeType===1){for(let n of ['placeholder','title','aria-label'])if(node.hasAttribute(n))trAttr(node,n);for(let c of node.childNodes)walk(c);}}
  function restore(node){if(node.nodeType===3){if(origText.has(node)){busy=true;node.nodeValue=origText.get(node);busy=false;}}else if(node.nodeType===1){let store=origAttr.get(node);if(store){busy=true;for(let [n,v] of Object.entries(store))node.setAttribute(n,v);busy=false;}}for(let c of node.childNodes||[])restore(c);}
  new MutationObserver(muts=>{if(busy)return;for(const m of muts){if(m.type==='characterData')trNode(m.target);else for(const n of m.addedNodes)walk(n);if(m.type==='attributes'&&m.target.nodeType===1){for(let n of ['placeholder','title','aria-label'])if(m.target.hasAttribute(n))trAttr(m.target,n)}}}).observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label']});
  window.setMonkeeLocale=function(code){let next=code==='zh-Hant';if(next===active){if(next)walk(root);return}if(!next){active=false;restore(root);return}active=true;walk(root);};
  const sel=document.getElementById('clone-language');if(sel)sel.addEventListener('change',()=>window.setMonkeeLocale(sel.value));
  document.addEventListener('DOMContentLoaded',()=>{if(sel)window.setMonkeeLocale(sel.value)});
  if(document.readyState!=='loading'){if(sel)window.setMonkeeLocale(sel.value)}
})();

/* Presents the generated Course Pieces cards as one adaptive, localized dropdown.
   The original card buttons stay in the DOM (hidden) so every editor hotkey,
   colour swatch, keyboard shortcut and placement handler keeps working. */
(function(){
  let select=null,grid=null,headingEl=null,timer=null,last='';
  function build(){
    grid=document.getElementById('tte-piece-grid');if(!grid)return;
    let cards=Array.from(grid.querySelectorAll('.tte-piece-card'));if(!cards.length)return;
    if(!select){
      let heading=headingEl;
      select=document.createElement('select');select.id='tte-piece-picker';select.className='tte-piece-picker';
      select.setAttribute('aria-label',heading?.querySelector('h2')?.textContent||'Course Pieces');
      (heading||grid).insertAdjacentElement('afterend',select);
      select.addEventListener('change',()=>{let card=Array.from(grid.querySelectorAll('.tte-piece-card')).find(x=>x.dataset.pieceType===select.value);if(card)card.click();});
    }
    let key=cards.map(c=>c.dataset.pieceType+'|'+c.textContent).join('~');
    if(key!==last){
      last=key;let headingText=(headingEl?.querySelector('h2')?.textContent||document.querySelector('.tte-piece-picker')?.getAttribute('aria-label')||'').trim();
      select.replaceChildren();
      let placeholder=new Option('— '+headingText+' —','');placeholder.disabled=true;select.add(placeholder);
      for(let c of cards){let name=c.querySelector('.tte-piece-name')?.textContent.trim()||c.dataset.pieceType;let dist=c.querySelector('.tte-piece-meta span')?.textContent.trim()||'';let o=new Option(dist?name+' · '+dist:name,c.dataset.pieceType);select.add(o)}
      select.setAttribute('aria-label',headingText||'Course Pieces');
    }
    let liveHeading=(headingEl?.querySelector('h2')?.textContent||'').trim();
    if(liveHeading&&select.options[0]?.value===''){select.options[0].textContent='— '+liveHeading+' —';select.setAttribute('aria-label',liveHeading)}
    let active=grid.querySelector('.tte-piece-card.is-active');select.value=active?active.dataset.pieceType:'';
  }
  function schedule(){clearTimeout(timer);timer=setTimeout(build,0)}
  function start(){grid=document.getElementById('tte-piece-grid');if(!grid)return;headingEl=grid.previousElementSibling;build();new MutationObserver(schedule).observe(grid,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class']});new MutationObserver(schedule).observe(headingEl||grid,{childList:true,subtree:true,characterData:true})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

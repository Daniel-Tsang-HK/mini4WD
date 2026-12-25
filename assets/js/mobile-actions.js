/* Keep selection/placement actions outside the drawing surface on small screens. */
(function(){
  const mq=window.matchMedia('(max-width: 820px)');
  let bar=null,slot=null,originalParent=null,originalNext=null;
  function apply(){
    if(!bar||!slot)return;
    if(mq.matches){if(bar.parentElement!==slot)slot.appendChild(bar);}
    else if(bar.parentElement!==originalParent){originalParent.insertBefore(bar,originalNext);}
  }
  function setup(){
    bar=document.getElementById('tte-context-bar');
    const work=document.querySelector('.tte-workspace');
    if(!bar||!work||!work.parentElement)return;
    originalParent=bar.parentElement;originalNext=bar.nextSibling;
    slot=document.createElement('div');slot.id='mini4wd-mobile-actions';slot.className='mini4wd-mobile-actions';
    work.parentElement.insertBefore(slot,work.nextSibling);
    apply();if(mq.addEventListener)mq.addEventListener('change',apply);else mq.addListener(apply);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();

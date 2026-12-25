/* Mobile-only: place view switch, status/zoom HUD, bottom tabs and selection actions ABOVE the drawing surface. */
(function(){
  const mq=window.matchMedia('(max-width: 820px)');
  let dock=null,parts=null;
  function enter(){
    if(dock)return;
    const stage=document.querySelector('.tte-stage');if(!stage||!stage.parentElement)return;
    const view=document.querySelector('.tte-view-switch'),footer=document.querySelector('.tte-stage-footer'),ctx=document.getElementById('tte-context-bar'),tabs=document.querySelector('.tte-mobile-tabs');
    if(!view||!footer||!ctx||!tabs)return;
    const work=stage.parentElement;parts={stage,view,footer,ctx,tabs};
    dock=document.createElement('div');dock.id='mini4wd-mobile-dock';dock.className='mini4wd-mobile-dock';
    const mode=document.createElement('div');mode.className='mini4wd-mobile-modebar';mode.append(tabs,view);
    dock.append(mode,footer,ctx);work.insertBefore(dock,stage);
  }
  function leave(){
    if(!dock||!parts)return;
    const {stage,view,footer,ctx,tabs}=parts;
    // Desktop: restore the original in-stage overlay controls and the outside tab bar.
    stage.append(view,ctx,footer);
    const root=document.querySelector('.tte');if(root)root.append(tabs);
    dock.remove();dock=null;parts=null;
  }
  function apply(){if(mq.matches)enter();else leave();}
  function setup(){apply();if(mq.addEventListener)mq.addEventListener('change',apply);else mq.addListener(apply);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();

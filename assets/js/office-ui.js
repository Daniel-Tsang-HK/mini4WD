/* Mobile + desktop Office-style command menus. All original controls keep their listeners; only their presentation is regrouped. */
(function(){
  'use strict';
  function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
  function start(){
    const tte=document.querySelector('.tte'),dlg=document.getElementById('tte-root')||document;
    if(!tte||tte.classList.contains('office-ready'))return;
    const $=id=>document.getElementById(id);
    const tr=key=>{const all=window.MINI4WD_TRACK_I18N||{},l=window.TRACK_LOCALE||document.documentElement.lang||'en';return (all[l]&&all[l][key])||(all.en&&all.en[key])||key;};
    const textTable=[],iconTips=[];
    function labelText(node,key){textTable.push([node,key]);return node;}
    function syncLabels(){for(const [node,key] of textTable)node.textContent=tr(key);for(const [node,key] of iconTips){const tip=tr(key);node.title=tip;node.setAttribute('aria-label',tip);node.setAttribute('data-tip',tip);}}
    const ribbon=el('div','office-ribbon');ribbon.id='office-ribbon';
    const left=el('div','office-menus');
    const desktop=el('div','office-desktop-menus');
    const mobile=el('details','office-mobile-menu');mobile.id='office-mobile-menu';
    const mSummary=labelText(el('summary','office-mobile-summary'),'Menu');mobile.appendChild(mSummary);
    const mPanel=el('div','office-mobile-panel');
    const mHead=el('div','office-mobile-head');const mTitle=labelText(el('strong','office-mobile-title'),'Menu');
    const mClose=labelText(el('button','office-mobile-close','×'),'Close');mClose.type='button';mClose.setAttribute('aria-label',tr('Close'));mHead.append(mTitle,mClose);mPanel.appendChild(mHead);
    const mSections=el('div','office-mobile-sections');mPanel.appendChild(mSections);mobile.appendChild(mPanel);
    const defs=[['file','File'],['settings','Settings'],['edit','Edit'],['components','Components'],['view','View']];
    const details={},pops={},sections={};
    for(const [key,en] of defs){
      const d=el('details','office-menu');d.dataset.group=key;
      const sm=labelText(el('summary','office-menu-tab'),en);d.appendChild(sm);desktop.appendChild(d);details[key]=d;
      const pop=el('div','office-pop');pop.dataset.group=key;pops[key]=pop;d.appendChild(pop);
      const sec=el('section','office-section');sec.dataset.group=key;const h=labelText(el('h3','office-section-title'),en);sec.appendChild(h);sections[key]=sec;
    }
    const quick=el('div','office-quick');quick.id='office-quick';
    const viewSwitch=tte.querySelector('.tte-view-switch');
    if(viewSwitch){viewSwitch.classList.add('office-quick-view');quick.appendChild(viewSwitch);}
    const undoBtn=$('tte-undo'),redoBtn=$('tte-redo');
    for(const [histBtn,histCls] of [[undoBtn,'office-quick-undo'],[redoBtn,'office-quick-redo']]){if(histBtn){histBtn.classList.remove('tte-btn');histBtn.classList.add('office-quick-btn','office-quick-history',histCls);quick.appendChild(histBtn);}}
    if(undoBtn){undoBtn.innerHTML='<svg class="office-undo-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z"></path></svg>';iconTips.push([undoBtn,'Undo']);}
    if(redoBtn){redoBtn.innerHTML='<svg class="office-redo-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M18.4 10.6C16.55 8.99 14.15 8 11.5 8c-4.65 0-8.58 3.03-9.96 7.22L3.9 16c1.05-3.19 4.05-5.5 7.6-5.5 1.95 0 3.73.72 5.12 1.88L13 16h9V7l-3.6 3.6z"></path></svg>';iconTips.push([redoBtn,'Redo']);}
    const checkBtn=$('tte-mobile-toggle-inspector');
    if(checkBtn){checkBtn.classList.remove('tte-mobile-tab');checkBtn.classList.add('office-quick-btn','office-quick-check');quick.appendChild(checkBtn);}
    const exportBtn=$('tte-open-export');
    if(exportBtn){exportBtn.classList.remove('tte-btn');exportBtn.classList.add('office-quick-btn','office-quick-export');quick.appendChild(exportBtn);}
    const helpBtn=$('tte-open-help');if(helpBtn)helpBtn.classList.add('office-quick-btn','office-quick-help');
    left.append(desktop,mobile);ribbon.append(left,quick);
    const topbar=tte.querySelector('.tte-topbar'),palette=$('tte-palette-panel'),stage=tte.querySelector('.tte-stage');

    // FILE: printing and clearing only. Login / account / cloud save / saved-library / gallery are intentionally omitted.
    sections.file.append($('tte-print-btn'),$('tte-clear-btn'));

    // SETTINGS: the original track-space fields and their action buttons.
    const settingsGroup=topbar.querySelector('.tte-topbar-group:first-child');if(settingsGroup)sections.settings.appendChild(settingsGroup);

    // EDIT: history, drawing tools and the selected-component commands previously floating on the canvas.
    sections.edit.append(palette.querySelector('.tte-tools'),$('tte-context-bar'));

    // COMPONENTS: lane mode, palette colors, the adaptive component picker and snapping options.
    const swatches=$('tte-swatches');
    sections.components.append(palette.querySelector('.tte-seg'),swatches?swatches.parentElement:el('div'),$('tte-piece-picker'),palette.querySelector('.tte-toggles'));

    // VIEW: zoom/framing controls and the 3D camera/car controls. Original JS toggles these rows in 2D/3D just as before.
    const zoomRow=$('tte-hud-right');sections.view.append(zoomRow,$('tte-3d-bar'));

    // Remove obsolete save/account/library dialogs and buttons after the editor has initialized.
    ['tte-save-btn','tte-open-gallery'].forEach(id=>{const n=$(id);if(n)n.remove();});
    ['tte-save-dialog','tte-login-dialog','tte-gallery-dialog'].forEach(id=>{const n=$(id);if(n&&n.parentNode)n.parentNode.removeChild(n);});
    tte.insertBefore(ribbon,tte.firstElementChild);
    tte.classList.add('office-ready');

    const mq=window.matchMedia('(max-width: 820px)');
    function closeMenus(except){for(const d of Object.values(details))if(d!==except)d.open=false;if(mobile!==except)mobile.open=false;}
    function arrange(){
      closeMenus();
      if(mq.matches){for(const [key] of defs)mSections.appendChild(sections[key]);if(helpBtn)quick.insertBefore(helpBtn,checkBtn||null);}
      else{for(const [key] of defs)pops[key].appendChild(sections[key]);if(helpBtn)zoomRow.appendChild(helpBtn);}
    }
    for(const d of [...Object.values(details),mobile]){
      d.addEventListener('toggle',()=>{if(d.open)closeMenus(d);});
    }
    // Mouse-only: when the pointer leaves an open dropdown, hide it after a short grace period so crossing the summary→panel gap keeps it open.
    const leaveTimers=new WeakMap();
    for(const d of [...Object.values(details),mobile]){
      d.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse')return;let t=leaveTimers.get(d);if(t){clearTimeout(t);leaveTimers.delete(d);}});
      d.addEventListener('pointerleave',e=>{if(e.pointerType!=='mouse')return;let t=leaveTimers.get(d);if(t)clearTimeout(t);leaveTimers.set(d,setTimeout(()=>{leaveTimers.delete(d);if(d.open)d.open=false;},180));});
    }
    document.addEventListener('pointerdown',e=>{if(!e.target.closest('#office-ribbon'))closeMenus();},true);
    mClose.addEventListener('click',()=>{mobile.open=false;});
    quick.addEventListener('click',e=>{if(e.target.closest('button'))closeMenus();});
    if(mq.addEventListener)mq.addEventListener('change',arrange);else mq.addListener(arrange);
    arrange();

    // Check is the original inspector toggle. On desktop force the shared backdrop visible while it is open.
    if(checkBtn){checkBtn.addEventListener('click',()=>{setTimeout(()=>{const insp=$('tte-inspector-panel'),backdrop=$('tte-sheet-backdrop');if(insp&&backdrop)backdrop.hidden=insp.dataset.mobileHidden==='true';},0);});}
    document.addEventListener('mini4wd-locale',()=>{setTimeout(()=>{syncLabels();mClose.setAttribute('aria-label',tr('Close'));if(window.officeContextLabels)window.officeContextLabels();},0);});
    syncLabels();

    // Custom right-click / context menu built from live callback data supplied by the editor.
    const cm=el('div','office-context-menu');cm.id='office-context-menu';cm.hidden=true;cm.setAttribute('role','menu');
    const colorRow=el('div','office-context-color');const colorLabel=el('span','office-context-label');const colorDots=el('div','office-context-swatches');colorRow.append(colorLabel,colorDots);
    const del=el('button','office-context-delete');del.type='button';del.dataset.action='delete';cm.append(colorRow,del);document.body.appendChild(cm);
    let data=null;
    function hideContext(){cm.hidden=true;data=null;}
    function drawLabels(){colorLabel.textContent=tr('Color');del.textContent=tr('Delete');}
    window.officeContextLabels=drawLabels;drawLabels();
    window.officeHideContextMenu=hideContext;
    window.officeContextMenu=function(x,y,target){
      if(!target){hideContext();return;}
      data=target;drawLabels();colorDots.replaceChildren();
      (target.colors||[]).forEach((color,i)=>{const fill=typeof color==='string'?color:(color&&color.fill)||'#d1d5db',cname=typeof color==='object'&&color?color.name||fill:fill,paint=color&&color.tricolor?`linear-gradient(180deg, ${color.tricolor[0]} 33%, ${color.tricolor[1]} 33% 66%, ${color.tricolor[2]} 66%)`:color&&color.rainbow5?`linear-gradient(180deg, ${color.rainbow5[0]} 20%, ${color.rainbow5[1]} 20% 40%, ${color.rainbow5[2]} 40% 60%, ${color.rainbow5[3]} 60% 80%, ${color.rainbow5[4]} 80%)`:fill;const b=el('button','office-context-swatch');b.type='button';b.style.background=paint;b.style.backgroundColor=fill;b.title=cname;b.setAttribute('aria-label',tr('Color')+' '+(i+1));b.setAttribute('aria-pressed',String(i===Number(target.current||0)));if(i===Number(target.current||0))b.classList.add('is-active');b.addEventListener('click',()=>{try{target.setColor(i);}finally{hideContext();}});colorDots.appendChild(b);});
      cm.hidden=false;const r=cm.getBoundingClientRect();cm.style.left=Math.max(6,Math.min(x,window.innerWidth-r.width-6))+'px';cm.style.top=Math.max(6,Math.min(y,window.innerHeight-r.height-6))+'px';
    };
    del.addEventListener('click',()=>{if(!data)return;const run=data.remove;hideContext();try{run();}catch(e){console.error(e);}});
    document.addEventListener('pointerdown',e=>{if(!cm.hidden&&!e.target.closest('#office-context-menu'))hideContext();},true);
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!cm.hidden)hideContext();});
    window.addEventListener('blur',hideContext);window.addEventListener('resize',()=>{hideContext();arrange();});
    window.officeHideAll=()=>{hideContext();closeMenus();};
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!cm.hidden)hideContext();});
  }
  if(document.readyState==='complete')setTimeout(start,0);else window.addEventListener('load',start,{once:true});
})();

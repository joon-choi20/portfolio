/* Interaction layer: custom cursor, image viewing, and basic site binding. */
(function(){
  'use strict';
  var gallerySelector='.side-image > img, .detail-image > img';
  if(window.SITE&&SITE.name){document.querySelectorAll('.site-name,.footer-name').forEach(function(el){el.textContent=SITE.name;});}

  function initCursor(){
    const fine=matchMedia('(any-pointer: fine)');
    const forced=matchMedia('(forced-colors: active)');
    const cursor = document.createElement('div');
    cursor.className = 'cursor-dot';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<svg class="cursor-orbit" viewBox="0 0 30 30" fill="none"><circle cx="15" cy="15" r="13" stroke="currentColor" stroke-width="1" stroke-dasharray="27 13.84" stroke-linecap="round"/></svg>';
    document.body.appendChild(cursor);
    const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    let x=0,y=0,inside=false,frame=0,failed=new WeakMap();
    // Measure the composited background and the image pixel under the pointer.
    function background(el){
      let layers=[];
      for(let node=el;node;node=node.parentElement){
        const c=getComputedStyle(node).backgroundColor.match(/[\d.]+/g);
        if(c&&c.length>=3){const a=c.length>3?Number(c[3]):1;if(a>0)layers.push([+c[0],+c[1],+c[2],a]);if(a===1)break;}
      }
      let rgb=[255,255,255];for(let i=layers.length-1;i>=0;i--){const c=layers[i];rgb=rgb.map((v,k)=>c[k]*c[3]+v*(1-c[3]));}return rgb;
    }
    function pixel(el){
      const bg=background(el);if(!ctx||!(el instanceof HTMLImageElement)||!el.complete||!el.naturalWidth||failed.get(el)===el.currentSrc)return bg;
      const r=el.getBoundingClientRect(),nw=el.naturalWidth,nh=el.naturalHeight;
      if(!r.width||!r.height)return bg;
      const fit=getComputedStyle(el).objectFit;let w=r.width,h=r.height;
      if(fit==='contain'||fit==='cover'||fit==='scale-down'||fit==='none'){
        let scale=fit==='cover'?Math.max(w/nw,h/nh):Math.min(w/nw,h/nh);
        if(fit==='scale-down')scale=Math.min(1,scale);if(fit==='none')scale=1;
        w=nw*scale;h=nh*scale;
      }
      // All portfolio images use centered object-position.
      const u=(x-r.left-(r.width-w)/2)/w,v=(y-r.top-(r.height-h)/2)/h;
      if(u<0||u>=1||v<0||v>=1)return bg;
      try{
        ctx.clearRect(0,0,1,1);ctx.imageSmoothingEnabled=false;
        ctx.drawImage(el,Math.floor(u*nw),Math.floor(v*nh),1,1,0,0,1,1);
        const d=ctx.getImageData(0,0,1,1).data,a=d[3]/255;return bg.map((b,i)=>d[i]*a+b*(1-a));
      }catch(e){failed.set(el,el.currentSrc);canvas.width=1;return bg;}
    }
    function conceal() {
      cursor.classList.remove('is-visible', 'is-orbiting', 'is-zooming');
      document.documentElement.classList.remove('has-custom-cursor');
    }
    function hide() {
      inside = false;
      conceal();
    }
    function paint(){
      frame=0;if(!inside||!fine.matches||forced.matches){hide();return;}
      const el=document.elementFromPoint(x,y);
      if (!el || el.closest('input, textarea, [contenteditable=true], select')) { conceal(); return; }
      const headerLink = el.closest('.site-header a');
      const backdrop = headerLink
        ? document.elementsFromPoint(x, y).find(node => !node.closest('.site-header')) ?? el
        : el;
      const rgb = pixel(backdrop);
      const brightness = (.2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2]) / 255;
      cursor.style.color = brightness <= .5 ? '#fff' : '#000';
      cursor.classList.toggle('is-orbiting', Boolean(headerLink));
      cursor.classList.toggle('is-zooming', el.matches(gallerySelector));
      cursor.classList.add('is-visible');document.documentElement.classList.add('has-custom-cursor');
    }
    function schedule(){if(inside&&!frame)frame=requestAnimationFrame(paint);}
    function move(e){
      if(e.pointerType==='touch'||!fine.matches||forced.matches){hide();return;}
      x=e.clientX;y=e.clientY;inside=true;
      cursor.style.transform=`translate3d(${x}px,${y}px,0)`;schedule();
    }
    document.addEventListener('pointermove',move,{passive:true});
    document.documentElement.addEventListener('pointerleave',hide);window.addEventListener('blur',hide);
    window.addEventListener('pageswap', hide);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)hide();});
    window.addEventListener('scroll',schedule,{capture:true,passive:true});window.addEventListener('resize',schedule);
    document.addEventListener('load',schedule,true);document.addEventListener('click',schedule,true);
    window.addEventListener('portfolio:cursor-refresh',schedule);
    document.addEventListener('keydown',e=>{if(e.key==='Tab')hide();});
    fine.addEventListener('change',hide);forced.addEventListener('change',hide);
  }

  function prepareGalleryImages(){
    document.querySelectorAll(gallerySelector).forEach(function(image){
      image.tabIndex=0;
      image.setAttribute('role','button');
      image.setAttribute('aria-label','View image: '+(image.alt||'Project image'));
      image.setAttribute('aria-haspopup','dialog');
    });
  }

  function initLightbox() {
    var overlay = document.createElement('div');
    overlay.className = 'portfolio-lightbox';
    overlay.hidden = true;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Image viewer');
    overlay.tabIndex = -1;
    overlay.innerHTML =
      '<div class="lightbox-top"><span class="lightbox-index tabular"></span><button class="lightbox-close" type="button" data-lightbox-close>Close</button></div>' +
      '<div class="lightbox-stage"><button class="lightbox-step" type="button" aria-label="Previous image" data-lightbox-prev>←</button>' +
      '<figure class="lightbox-figure"><img class="lightbox-image" alt=""></figure>' +
      '<button class="lightbox-step" type="button" aria-label="Next image" data-lightbox-next>→</button></div>' +
      '<div class="lightbox-caption"></div>';
    document.body.appendChild(overlay);

    var image = overlay.querySelector('.lightbox-image');
    var indexText = overlay.querySelector('.lightbox-index');
    var caption = overlay.querySelector('.lightbox-caption');
    var previousFocus = null;
    var entries = [];
    var current = 0;

    function collectImages(clicked) {
      entries = Array.prototype.slice.call(document.querySelectorAll(gallerySelector));
      var inSide = clicked.closest('.side-item');
      var inWork = clicked.closest('.work-card');
      if (inSide) {
        var sideProject = inSide.closest('.side-project');
        entries = entries.filter(function (node) {
          return node.closest('.side-item') && node.closest('.side-project') === sideProject;
        });
      }
      else if (inWork) entries = entries.filter(function (node) { return node.closest('.work-card'); });
      else entries = entries.filter(function (node) { return node.closest('.detail-gallery'); });
      current = Math.max(0, entries.indexOf(clicked));
    }
    function imageCaption(node) {
      var sideCaption = node.closest('.side-item') && node.closest('.side-item').querySelector('.side-caption');
      var workCaption = node.closest('.work-card') && node.closest('.work-card').querySelector('.work-caption h2');
      var figureCaption = node.closest('.story-figure') && node.closest('.story-figure').querySelector('figcaption');
      return sideCaption ? sideCaption.textContent.trim() : workCaption ? workCaption.textContent.trim() : figureCaption ? figureCaption.textContent.trim() : (node.alt || 'Project image');
    }
    function show(index) {
      if (!entries.length) return;
      current = (index + entries.length) % entries.length;
      var node = entries[current];
      image.src = node.currentSrc || node.src;
      image.alt = node.alt || '';
      caption.textContent = imageCaption(node);
      indexText.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(entries.length).padStart(2, '0');
      overlay.querySelector('[data-lightbox-prev]').disabled = entries.length < 2;
      overlay.querySelector('[data-lightbox-next]').disabled = entries.length < 2;
    }
    function open(node) {
      collectImages(node);
      if (!entries.length) return;
      previousFocus = node;
      show(current);
      overlay.hidden = false;
      document.body.classList.add('lightbox-open');
      document.querySelectorAll('.site-header, main, .site-footer').forEach(function(el){el.inert = true;});
      overlay.querySelector('.lightbox-close').focus();
    }
    function close() {
      if (overlay.hidden) return;
      overlay.hidden = true;
      document.body.classList.remove('lightbox-open');
      document.querySelectorAll('.site-header, main, .site-footer').forEach(function(el){el.inert = false;});
      image.removeAttribute('src');
      if (previousFocus && previousFocus.focus) previousFocus.focus({preventScroll:true});
    }

    document.addEventListener('click', function (event) {
      var target = event.target.closest(gallerySelector);
      if (target) { event.preventDefault(); open(target); }
    });
    overlay.addEventListener('click', function (event) {
      if (event.target === overlay || event.target.closest('[data-lightbox-close]')) close();
      if (event.target.closest('[data-lightbox-prev]')) show(current - 1);
      if (event.target.closest('[data-lightbox-next]')) show(current + 1);
    });
    document.addEventListener('keydown', function (event) {
      if (overlay.hidden) {
        var target = event.target.closest && event.target.closest(gallerySelector);
        if (target && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); open(target); }
        return;
      }
      if (event.key === 'Escape') { event.preventDefault(); close(); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); show(current - 1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); show(current + 1); }
      if (event.key === 'Tab') {
        var buttons=Array.from(overlay.querySelectorAll('button:not(:disabled)')),first=buttons[0],last=buttons[buttons.length-1];
        if(event.shiftKey&&(document.activeElement===first||!overlay.contains(document.activeElement))){event.preventDefault();last.focus();}
        else if(!event.shiftKey&&(document.activeElement===last||!overlay.contains(document.activeElement))){event.preventDefault();first.focus();}
      }
    });

    var touchStart = null;
    var stage = overlay.querySelector('.lightbox-stage');
    stage.addEventListener('touchstart', function (event) {
      touchStart = event.touches.length === 1 ? {x:event.touches[0].clientX,y:event.touches[0].clientY} : null;
    }, { passive: true });
    stage.addEventListener('touchcancel', function () { touchStart = null; });
    stage.addEventListener('touchend', function (event) {
      if (touchStart === null || !event.changedTouches.length) return;
      var delta = event.changedTouches[0].clientX - touchStart.x;
      if (Math.abs(delta) > 48 && Math.abs(delta)>Math.abs(event.changedTouches[0].clientY-touchStart.y)) show(current + (delta < 0 ? 1 : -1));
      touchStart = null;
    }, { passive: true });
  }

  initCursor();
  if(document.querySelector(gallerySelector)||document.querySelector('#project-details, #sides-grid')){
    prepareGalleryImages();
    window.addEventListener('portfolio:layout',prepareGalleryImages);
    initLightbox();
  }
})();

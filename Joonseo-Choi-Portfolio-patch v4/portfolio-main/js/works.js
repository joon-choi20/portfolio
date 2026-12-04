/* Visual index + native scroll-snap canvas. One project per desktop frame. */
(function(){
  'use strict';
  const root=document.getElementById('works'),rail=document.getElementById('project-index'),scroller=document.querySelector('.work-scroll');
  if(!root||!rail||!scroller)return;
  const projects=Array.isArray(window.PROJECTS)?window.PROJECTS:[];
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const sizes={'assets/project1.jpg':[1500,1500],'assets/project3.jpg':[5000,3600],'assets/project2.jpg':[2048,1365],'assets/project4.jpg':[1500,1043]};
  const image=(p,thumb,i)=>{const size=sizes[p.cover];return p.cover?`<img src="${esc(p.cover)}" alt="${thumb?'':esc(p.title)}" ${size?`width="${size[0]}" height="${size[1]}"`:''} ${thumb||i===0?'loading="eager"':'loading="lazy"'} ${!thumb&&i===0?'fetchpriority="high"':''} decoding="async">`:'';};
  const legacy=new URLSearchParams(location.search).get('view')==='index';
  const prev=document.getElementById('slide-prev'),next=document.getElementById('slide-next'),count=document.getElementById('slide-count');
  if(legacy){
    document.body.classList.add('text-index-mode');
    rail.closest('.project-rail').hidden=true;
    root.innerHTML=`<div class="index-heading"><h1>Index</h1><a href="index.html">Gallery</a></div><div class="minimal-index">${projects.map(p=>`<a href="${esc(p.link||'index.html')}"><span>${esc(p.title)}</span><span>${esc(p.type||p.category||'')}</span><span>${esc(p.year)}</span></a>`).join('')}</div>`;
    return;
  }
  root.innerHTML=`<div class="works-grid">${projects.map((p,i)=>{const c=`<div class="work-image">${image(p,false,i)}</div><div class="work-caption"><h2>${esc(p.title)}</h2><span class="work-type">${esc(p.type||p.category||'')}</span><span class="work-year">${esc(p.year)}${p.link?'&nbsp; ↗':''}</span></div>`;return `<article class="work-card" id="work-${i}">${p.link?`<a class="work-card-link" href="${esc(p.link.replace(/\/$/, "/index.html"))}" aria-label="${esc(p.title)} — view project">${c}</a>`:`<div class="work-card-link">${c}</div>`}</article>`;}).join('')}</div>`;
  rail.innerHTML=`<div class="project-index-grid">${projects.map((p,i)=>`<a class="project-index-card" href="#work-${i}" data-slide="${i}" aria-label="Show ${esc(p.title)}"><span class="project-index-thumb">${image(p,true,i)}</span><span class="project-index-title">${esc(p.title)}</span></a>`).join('')}</div>`;
  const cards=Array.from(root.querySelectorAll('.work-card')),links=Array.from(rail.querySelectorAll('a'));
  const desktop=matchMedia('(min-width: 960px)'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let active=0,scheduled=false;
  const number=n=>String(n).padStart(2,'0');
  function mark(index){
    if(index<0||index>=cards.length)return;
    active=index;
    links.forEach((a,i)=>{if(i===index)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
    count.textContent=number(index+1)+' / '+number(cards.length);
    prev.disabled=index===0;next.disabled=index===cards.length-1;
    // Keep the thumbnail in view, without moving the project canvas.
    const a=links[index],box=rail.getBoundingClientRect();
    if(desktop.matches&&a&&box.height){const ar=a.getBoundingClientRect();if(ar.top<box.top)rail.scrollTop+=ar.top-box.top;else if(ar.bottom>box.bottom)rail.scrollTop+=ar.bottom-box.bottom;}
  }
  function go(index,instant=false,updateHash=true){
    if(!cards.length)return;
    index=Math.max(0,Math.min(cards.length-1,index));
    const card=cards[index],behavior=instant||reduce.matches?'instant':'smooth';
    if(desktop.matches)scroller.scrollTo({top:scroller.scrollTop+card.getBoundingClientRect().top-scroller.getBoundingClientRect().top,behavior});
    else card.scrollIntoView({block:'start',behavior});
    mark(index);
    if(updateHash){try{history.replaceState(null,'','#'+card.id);}catch(e){}}
  }
  function update(){
    scheduled=false;if(!cards.length)return;
    const top=desktop.matches?scroller.getBoundingClientRect().top:document.querySelector('.site-header').getBoundingClientRect().bottom;
    const index=cards.reduce((best,c,i)=>Math.abs(c.getBoundingClientRect().top-top)<Math.abs(cards[best].getBoundingClientRect().top-top)?i:best,0);
    if(index!==active)mark(index);
  }
  function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(update);}}
  scroller.addEventListener('scroll',schedule,{passive:true});window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
  rail.addEventListener('click',e=>{const a=e.target.closest('[data-slide]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();go(Number(a.dataset.slide));});
  prev.addEventListener('click',()=>go(active-1));next.addEventListener('click',()=>go(active+1));
  scroller.addEventListener('keydown',e=>{if(e.target!==scroller)return;if(['ArrowRight','ArrowDown','PageDown','ArrowLeft','ArrowUp','PageUp','Home','End'].includes(e.key)&&desktop.matches){e.preventDefault();go(e.key==='Home'?0:e.key==='End'?cards.length-1:active+(['ArrowRight','ArrowDown','PageDown'].includes(e.key)?1:-1));}});
  const fromHash=()=>cards.findIndex(c=>'#'+c.id===location.hash);
  window.addEventListener('hashchange',()=>{const i=fromHash();if(i>=0)go(i,true,false);});
  if(cards.length){mark(0);if(fromHash()>=0)requestAnimationFrame(()=>go(fromHash(),true,false));}else{count.textContent='';prev.disabled=next.disabled=true;}
})();

/* Same-size, uncropped archive tiles. */
(function(){
  'use strict';
  const items=Array.isArray(window.SIDE_ITEMS)?window.SIDE_ITEMS:[],grid=document.getElementById('sides-grid'),filters=document.getElementById('side-filters');
  if(!grid||!filters)return;
  const categories=['All',...new Set(items.map(i=>i.category).filter(Boolean))];
  let active='All';
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  function render(){
    filters.innerHTML=categories.map(c=>`<button type="button" data-filter="${esc(c)}" aria-pressed="${c===active}">${esc(c)}</button>`).join('');
    const shown=items.filter(i=>active==='All'||i.category===active);
    grid.innerHTML=shown.map((i,n)=>`<article class="side-item"><div class="side-image"><img src="${esc(i.image)}" alt="${esc(i.alt||i.caption)}" loading="${n<6?'eager':'lazy'}" decoding="async"></div><p class="side-caption">${esc(i.caption)}</p></article>`).join('')||'<p>No entries.</p>';
    window.dispatchEvent(new Event('portfolio:layout'));
  }
  filters.addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;active=b.dataset.filter;render();filters.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});grid.closest('.pane-scroll')?.scrollTo({top:0,behavior:'instant'});});
  render();
})();

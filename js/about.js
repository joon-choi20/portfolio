/* Data-driven CV: no portrait and no unconfigured contact fields. */
(function(){
  'use strict';
  const root=document.getElementById('about'),s=window.SITE||{},a=s.about||{};
  if(!root)return;
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const email=(s.email||'').trim();
  const valid=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)&&!/^(your@email\.com|hello@yourdomain\.com)$/i.test(email);
  const social=(Array.isArray(s.links)?s.links:[]).filter(l=>Array.isArray(l)&&/^https?:\/\//i.test(l[1]||'')&&!/#$/.test(l[1]||'')).map(l=>`<a href="${esc(l[1])}" rel="noopener noreferrer" target="_blank">${esc(l[0])}</a>`).join('');
  const contact=(valid?`<a href="mailto:${esc(email)}">${esc(email)}</a>`:'')+social;
  const bio=(Array.isArray(a.bio)?a.bio:[a.bio]).filter(Boolean).map(paragraph=>`<p>${esc(paragraph)}</p>`).join('');
  const sections=(Array.isArray(a.sections)?a.sections:[]).filter(c=>Array.isArray(c.rows)&&c.rows.length).map(c=>`<section class="cv-section"><h2>${esc(c.title)}</h2><div>${c.rows.map(row=>`<p class="cv-row">${row[0]?`<span>${esc(row[0])}</span>`:''}${esc(row[1])}</p>`).join('')}</div></section>`).join('');
  root.innerHTML=`<div class="cv-intro"><h1>${esc(s.name||'Joonseo Choi')}</h1><p class="cv-role">Industrial Designer<br>${esc(s.location||'')}</p><div class="cv-bio">${bio}</div></div><div class="cv-details">${sections}<div id="contact">${contact?`<section class="cv-section"><h2>Contact</h2><div class="cv-links">${contact}</div></section>`:''}</div></div>`;
})();

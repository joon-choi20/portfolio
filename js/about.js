/* About page content and credits. */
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
  const sections = (Array.isArray(a.sections) ? a.sections : [])
    .filter(section => Array.isArray(section.rows) && section.rows.length)
    .map(section => {
      const rows = section.rows.map(([date, description]) =>
        `<p class="cv-row">${esc(description)}${date ? `<span>${esc(date)}</span>` : ''}</p>`
      ).join('');
      return `<section class="cv-section"><h2>${esc(section.title)}</h2><div>${rows}</div></section>`;
    }).join('');
  root.innerHTML = `
    <div class="cv-intro">
      <h1 class="cv-heading">About ${esc(s.name || 'Joonseo Choi')}</h1>
      <div class="cv-bio">${bio}</div>
    </div>
    <div class="cv-details">
      ${sections}
      <div id="contact">${contact ? `<section class="cv-section"><h2>Contact</h2><div class="cv-links">${contact}</div></section>` : ''}</div>
    </div>`;
})();

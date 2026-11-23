/* About 페이지: data/site.js 내용으로 채움 */
(function () {
  var S = window.SITE, A = S.about, root = document.getElementById('about');
  if (!root) return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var secs = A.sections.filter(function (s) { return s.rows && s.rows.length; }).map(function (s) {
    var solo = s.rows.every(function (r) { return !r[0]; });
    return '<section class="cv' + (solo ? ' solo' : '') + '"><h2>' + esc(s.title) + '</h2><ul>' +
      s.rows.map(function (r) { return '<li>' + (solo ? '' : '<span>' + esc(r[0]) + '</span>') + '<span>' + esc(r[1]) + '</span></li>'; }).join('') +
      '</ul></section>';
  }).join('');
  var links = S.links.map(function (l) { return '<a href="' + esc(l[1]) + '" target="_blank" rel="noopener">' + esc(l[0]) + '</a>'; }).join('');
  root.innerHTML =
    '<div class="about-left"><img src="' + esc(A.photo) + '" alt="' + esc(S.name) + '" class="about-photo"></div>' +
    '<div class="about-right">' +
      '<h1 class="about-name">' + esc(S.name) + '</h1>' +
      '<p class="about-edu">' + esc(A.edu) + '</p>' +
      '<p class="about-desc">' + A.bio.map(esc).join('<br>') + '</p>' +
      secs +
      '<section class="cv"><h2>Contact</h2><p class="about-contact"><a href="mailto:' + esc(S.email) + '">' + esc(S.email) + '</a></p><div class="contact-links">' + links + '</div></section>' +
    '</div>';
})();

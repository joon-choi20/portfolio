/* 홈: 프로젝트 피드 / 인덱스 보기 + 분류 필터 */
(function () {
  var P = window.PROJECTS || [];
  var root = document.getElementById('works');
  if (!root) return;

  var view = location.hash === '#index' ? 'index' : 'feed';
  var cat = 'All';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function main(p) { return p.category.split('/')[0].trim(); }
  var cats = ['All'];
  P.forEach(function (p) { if (cats.indexOf(main(p)) < 0) cats.push(main(p)); });

  function bar() {
    var chips = cats.length > 2
      ? cats.map(function (c) {
          return '<button class="chip" data-cat="' + esc(c) + '" aria-pressed="' + (c === cat) + '">' + esc(c) + '</button>';
        }).join('')
      : '';
    var toggle = ['feed', 'index'].map(function (v) {
      return '<button class="chip" data-view="' + v + '" aria-pressed="' + (v === view) + '">' + (v === 'feed' ? 'Feed' : 'Index') + '</button>';
    }).join('');
    return '<div class="view-bar"><div class="chips">' + chips + '</div><div class="chips">' + toggle + '</div></div>';
  }

  function feedItem(p) {
    var a = p.link ? function (inner, cls) { return '<a class="' + cls + '" href="' + esc(p.link) + '">' + inner + '</a>'; }
                   : function (inner, cls) { return '<span class="' + cls + '">' + inner + '</span>'; };
    var cl = p.category + (p.client ? ' / ' + p.client : '');
    return '<article class="work">' +
      '<div class="work-meta">' +
        '<p class="work-cat">' + esc(cl) + '</p>' +
        '<h2 class="work-title">' + (p.link ? '<a href="' + esc(p.link) + '">' + esc(p.title) + '</a>' : esc(p.title)) + '</h2>' +
        '<p class="work-type">' + esc(p.type) + '</p>' +
        '<p class="work-year">' + esc(p.year) + '</p>' +
        (p.desc ? '<p class="work-desc">' + esc(p.desc) + '</p>' : '') +
        (p.link ? '<a class="work-more" href="' + esc(p.link) + '">More..</a>' : '') +
      '</div>' +
      a('<img src="' + esc(p.cover) + '" alt="' + esc(p.title) + '" loading="lazy">', 'work-img') +
    '</article>';
  }

  function indexRow(p) {
    var inner =
      '<img class="i-thumb" src="' + esc(p.cover) + '" alt="" loading="lazy">' +
      '<span class="i-year">' + esc(p.year) + '</span>' +
      '<span class="i-title">' + esc(p.title) + '</span>' +
      '<span class="i-type">' + esc(p.type) + '</span>' +
      '<span class="i-cat">' + esc(p.category) + (p.client ? ' / ' + esc(p.client) : '') + '</span>';
    return '<li>' + (p.link
      ? '<a class="index-row" href="' + esc(p.link) + '">' + inner + '</a>'
      : '<div class="index-row">' + inner + '</div>') + '</li>';
  }

  function render() {
    var list = P.filter(function (p) { return cat === 'All' || main(p) === cat; });
    var body = view === 'feed'
      ? '<div class="works-feed">' + list.map(feedItem).join('') + '</div>'
      : '<ul class="index-list">' + list.map(indexRow).join('') + '</ul>';
    root.innerHTML = bar() + '<div class="works-body">' + body + '</div>';
    root.querySelectorAll('[data-view]').forEach(function (b) {
      b.onclick = function () { view = b.dataset.view; history.replaceState(null, '', view === 'index' ? '#index' : location.pathname + location.search); render(); };
    });
    root.querySelectorAll('[data-cat]').forEach(function (b) {
      b.onclick = function () { cat = b.dataset.cat; render(); };
    });
  }
  render();
})();

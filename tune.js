/* =========================================================
   Tune panel (개발용 조정 패널)
   - 주소 뒤에 ?tune 을 붙여 접속하면 나타납니다.  예) .../portfolio/?tune
   - 끄려면 ?tune=off
   - 방문자에게는 보이지 않습니다. 필요 없으면 HTML의 <script src="...tune.js"> 줄을 지우세요.
========================================================= */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.has('tune')) sessionStorage.setItem('tune-on', '1');
  if (q.get('tune') === 'off') {
    sessionStorage.removeItem('tune-on');
    sessionStorage.removeItem('tune-vars');
  }
  if (!sessionStorage.getItem('tune-on')) return;

  var root = document.documentElement;
  var cls = document.body.classList;
  var page = cls.contains('project-detail') ? 'detail'
           : cls.contains('about-page') ? 'about'
           : cls.contains('contact-page') ? 'contact' : 'main';

  // [페이지, 라벨, 변수, 최소, 최대, 단위(step)]
  var C = [
    ['all', '배경색', '--bg', 'color'],
    ['all', '글자색', '--fg', 'color'],
    ['all', '메뉴 색', '--muted', 'color'],
    ['all', '보조 글자색', '--faint', 'color'],
    ['all', '좌우 여백', '--page-x', 0, 160, 'px'],
    ['all', '헤더 위아래 여백', '--header-y', 0, 100, 'px'],
    ['all', '이름 크기', '--title-size', 12, 48, 'px'],
    ['all', '메뉴 크기', '--nav-size', 10, 24, 'px'],

    ['main', '소개 문장 크기', '--subtitle-size', 10, 28, 'px'],
    ['main', '소개 아래 간격', '--subtitle-gap', 0, 120, 'px'],
    ['main', '정보 영역 너비', '--feed-meta-w', 140, 480, 'px'],
    ['main', '정보/이미지 간격', '--feed-col-gap', 0, 160, 'px'],
    ['main', '프로젝트 사이 간격', '--feed-gap', 0, 240, 'px'],
    ['main', '이미지 비율 (가로/세로)', '--feed-ratio', 0.6, 2.4, '', 0.01],
    ['main', '정보 글자 크기', '--meta-size', 10, 22, 'px'],
    ['main', '프로젝트 제목 크기', '--work-title', 12, 48, 'px'],
    ['main', '인덱스 줄 간격', '--index-row-y', 4, 40, 'px'],
    ['main', '호버 투명도', '--hover-dim', 0.3, 1, '', 0.01],

    ['detail', '글/이미지 사이 간격', '--detail-gap', 0, 200, 'px'],
    ['detail', '위아래 여백', '--detail-pad-y', 0, 200, 'px'],
    ['detail', '글 영역 최대 너비', '--detail-left-max', 240, 800, 'px'],
    ['detail', '제목 크기', '--detail-title', 16, 64, 'px'],
    ['detail', '본문 크기', '--detail-body', 11, 24, 'px'],
    ['detail', '본문 줄간격', '--detail-lh', 1, 2.4, '', 0.05],
    ['detail', '이미지 사이 간격', '--detail-img-gap', 0, 120, 'px'],
    ['detail', '이미지 최대 너비', '--detail-img-max', 600, 2000, 'px'],

    ['about', '사진/글 간격', '--about-gap', 0, 160, 'px'],
    ['about', '이름 크기', '--about-name', 16, 64, 'px'],
    ['about', '본문 크기', '--about-body', 11, 24, 'px'],
    ['about', '본문 줄간격', '--about-lh', 1, 2.4, '', 0.05],

    ['contact', '메일 주소 크기', '--contact-mail', 12, 64, 'px']
  ].filter(function (c) { return c[0] === 'all' || c[0] === page; });

  function readVar(v) { return getComputedStyle(root).getPropertyValue(v).trim(); }
  function hex(v) {
    v = (v || '').trim();
    if (/^#[0-9a-f]{3}$/i.test(v)) return '#' + v.slice(1).split('').map(function (x) { return x + x; }).join('');
    return /^#[0-9a-f]{6}$/i.test(v) ? v : '#000000';
  }

  // 기본값은 CSS에서 읽고, 저장된 조정값을 그 위에 적용
  var defaults = {};
  C.forEach(function (c) { defaults[c[2]] = readVar(c[2]); });
  var vars = {};
  try { vars = JSON.parse(sessionStorage.getItem('tune-vars') || '{}'); } catch (e) {}
  Object.keys(vars).forEach(function (k) { root.style.setProperty(k, vars[k]); });

  function save() { sessionStorage.setItem('tune-vars', JSON.stringify(vars)); }
  function set(v, val) {
    root.style.setProperty(v, val);
    if (val === defaults[v]) delete vars[v]; else vars[v] = val;
    save();
  }

  /* ---------- UI ---------- */
  var S = 'font:12px/1.4 -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;color:#111;';
  var panel = document.createElement('div');
  panel.style.cssText = S + 'position:fixed;right:12px;bottom:12px;width:290px;max-height:78vh;overflow:auto;' +
    'background:rgba(255,255,255,.96);border:1px solid #d8d8d8;border-radius:8px;box-shadow:0 6px 24px rgba(0,0,0,.12);z-index:99999;';

  var head = document.createElement('div');
  head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:10px 12px;position:sticky;top:0;background:#fff;border-bottom:1px solid #eee;';
  head.innerHTML = '<b style="font-weight:600">조정 패널</b>';
  var fold = document.createElement('button');
  fold.textContent = '접기 (T)';
  fold.style.cssText = 'border:0;background:none;color:#888;cursor:pointer;font:inherit;';
  head.appendChild(fold);
  panel.appendChild(head);

  var body = document.createElement('div');
  body.style.cssText = 'padding:6px 12px 12px;';
  panel.appendChild(body);

  var inputs = {};
  function row(c) {
    var v = c[2], wrap = document.createElement('div');
    wrap.style.cssText = 'padding:7px 0;border-bottom:1px solid #f2f2f2;';
    var lab = document.createElement('div');
    lab.textContent = c[1];
    lab.style.cssText = 'color:#666;margin-bottom:4px;';
    wrap.appendChild(lab);
    var line = document.createElement('div');
    line.style.cssText = 'display:flex;gap:8px;align-items:center;';

    if (c[3] === 'color') {
      var col = document.createElement('input');
      col.type = 'color';
      col.value = hex(vars[v] || defaults[v]);
      col.style.cssText = 'width:36px;height:24px;padding:0;border:1px solid #ddd;background:none;';
      var txt = document.createElement('input');
      txt.type = 'text';
      txt.value = col.value;
      txt.style.cssText = 'width:80px;font:inherit;padding:3px 5px;border:1px solid #ddd;border-radius:4px;';
      col.oninput = function () { txt.value = col.value; set(v, col.value); };
      txt.onchange = function () { if (/^#[0-9a-f]{6}$/i.test(txt.value)) { col.value = txt.value; set(v, txt.value); } };
      line.appendChild(col); line.appendChild(txt);
      inputs[v] = function () { col.value = txt.value = hex(defaults[v]); };
    } else {
      var unit = c[5] || '', step = c[6] || (unit === 'px' ? 1 : 1);
      var cur = parseFloat(vars[v] || defaults[v]);
      var rng = document.createElement('input');
      rng.type = 'range'; rng.min = c[3]; rng.max = c[4]; rng.step = step; rng.value = cur;
      rng.style.cssText = 'flex:1;min-width:0;';
      var num = document.createElement('input');
      num.type = 'number'; num.min = c[3]; num.max = c[4]; num.step = step; num.value = cur;
      num.style.cssText = 'width:58px;font:inherit;padding:3px 5px;border:1px solid #ddd;border-radius:4px;';
      function apply(x) { set(v, x + unit); }
      rng.oninput = function () { num.value = rng.value; apply(rng.value); };
      num.oninput = function () { if (num.value !== '') { rng.value = num.value; apply(num.value); } };
      line.appendChild(rng); line.appendChild(num);
      inputs[v] = function () { rng.value = num.value = parseFloat(defaults[v]); };
    }
    wrap.appendChild(line);
    return wrap;
  }
  C.forEach(function (c) { body.appendChild(row(c)); });

  var actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:8px;margin-top:12px;';
  function btn(t, primary) {
    var b = document.createElement('button');
    b.textContent = t;
    b.style.cssText = 'flex:1;padding:8px 0;font:inherit;border-radius:6px;cursor:pointer;border:1px solid ' +
      (primary ? '#111' : '#ccc') + ';background:' + (primary ? '#111' : '#fff') + ';color:' + (primary ? '#fff' : '#111') + ';';
    return b;
  }
  var copy = btn('CSS 복사', true), reset = btn('초기화', false);
  actions.appendChild(copy); actions.appendChild(reset);
  body.appendChild(actions);

  var note = document.createElement('div');
  note.style.cssText = 'margin-top:10px;color:#999;';
  note.textContent = '바꾼 값은 다른 페이지로 이동해도 유지돼요. 복사한 내용을 style.css 맨 위 :root 안에서 같은 이름의 줄과 바꿔 넣으세요.';
  body.appendChild(note);

  copy.onclick = function () {
    var keys = Object.keys(vars);
    var out = keys.length
      ? ':root {\n' + keys.map(function (k) { return '  ' + k + ': ' + vars[k] + ';'; }).join('\n') + '\n}'
      : '/* 바뀐 값 없음 */';
    function done() { note.textContent = keys.length ? keys.length + '개 값을 복사했어요.' : '바뀐 값이 없어요.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(out).then(done, function () { window.prompt('복사하세요', out); });
    } else { window.prompt('복사하세요', out); }
  };
  reset.onclick = function () {
    Object.keys(vars).forEach(function (k) { root.style.removeProperty(k); });
    vars = {}; save();
    Object.keys(inputs).forEach(function (k) { inputs[k](); });
    note.textContent = '초기화했어요.';
  };

  var folded = false;
  function toggle() {
    folded = !folded;
    body.style.display = folded ? 'none' : '';
    fold.textContent = folded ? '펼치기 (T)' : '접기 (T)';
  }
  fold.onclick = toggle;
  document.addEventListener('keydown', function (e) {
    if (e.key.toLowerCase() === 't' && !/input|textarea/i.test(e.target.tagName)) toggle();
  });

  document.body.appendChild(panel);
})();

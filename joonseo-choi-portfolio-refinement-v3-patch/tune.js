/* =========================================================
   Tune panel — development-only visual controls
   Open /portfolio/?tune ; close with ?tune=off or press T.
   ========================================================= */
(function () {
  'use strict';
  var store;
  try { store = window.sessionStorage; store.getItem('tune-on'); } catch (e) { var local = {}; store = {getItem:function(k){return local[k] || null;},setItem:function(k,v){local[k]=String(v);},removeItem:function(k){delete local[k];}}; }
  var query = new URLSearchParams(location.search);
  if (query.has('tune')) store.setItem('tune-on', '1');
  if (query.get('tune') === 'off') {
    store.removeItem('tune-on');
    store.removeItem('tune-split-vars');
  }
  if (!store.getItem('tune-on')) return;

  var root = document.documentElement;
  var bodyClass = document.body.classList;
  var page = bodyClass.contains('project-detail') ? 'detail' : 'workspace';
  var controls = [
    ['all', 'Background', '--bg', 'color'],
    ['all', 'Text', '--fg', 'color'],
    ['all', 'Secondary text', '--muted', 'color'],
    ['all', 'Divider', '--line', 'color'],
    ['all', 'Pane padding', '--page-x', 8, 36, 'px'],
    ['all', 'Header height', '--header-height', 36, 72, 'px'],
    ['all', 'Navigation size', '--nav-size', 10, 18, 'px'],
    ['workspace', 'Index width weight', '--index-share', 18, 38, 'fr'],
    ['workspace', 'Canvas width weight', '--canvas-share', 62, 82, 'fr'],
    ['workspace', 'Project spacing', '--feed-gap', 14, 70, 'px'],
    ['workspace', 'Project title', '--work-title', 12, 24, 'px'],
    ['workspace', 'Caption size', '--meta-size', 10, 16, 'px'],
    ['workspace', 'CV name size', '--about-name', 14, 26, 'px'],
    ['workspace', 'CV body size', '--about-body', 11, 17, 'px'],
    ['detail', 'Information width weight', '--detail-share', 18, 38, 'fr'],
    ['detail', 'Image width weight', '--viewer-share', 62, 82, 'fr'],
    ['detail', 'Project title size', '--detail-title', 18, 38, 'px'],
    ['detail', 'Body size', '--detail-body', 12, 18, 'px'],
    ['detail', 'Image gap', '--detail-img-gap', 4, 32, 'px'],
    ['detail', 'Chapter spacing', '--story-chapter-gap', 16, 80, 'px'],
  ].filter(function (control) { return control[0] === 'all' || control[0] === page; });

  function readVar(name) { return getComputedStyle(root).getPropertyValue(name).trim(); }
  function normalizeColor(value) {
    value = String(value || '').trim();
    if (/^#[0-9a-f]{3}$/i.test(value)) return '#' + value.slice(1).split('').map(function (x) { return x + x; }).join('');
    return /^#[0-9a-f]{6}$/i.test(value) ? value : '#000000';
  }
  var defaults = {};
  controls.forEach(function (control) { defaults[control[2]] = readVar(control[2]); });
  var values = {};
  try { values = JSON.parse(store.getItem('tune-split-vars') || '{}'); } catch (error) { values = {}; }
  Object.keys(values).forEach(function (name) { root.style.setProperty(name, values[name]); });

  function save() { store.setItem('tune-split-vars', JSON.stringify(values)); }
  function update(name, value) {
    root.style.setProperty(name, value);
    if (value === defaults[name]) delete values[name]; else values[name] = value;
    save();
  }

  var panel = document.createElement('aside');
  panel.setAttribute('aria-label', 'Visual tuning panel');
  panel.style.cssText = 'position:fixed;right:12px;bottom:12px;width:min(300px,calc(100vw - 24px));max-height:78vh;overflow:auto;background:rgba(255,255,255,.98);border:1px solid #d8d8d8;border-radius:0;box-shadow:none;z-index:99999;color:#111;font:11px/1.45 -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;';
  var header = document.createElement('div');
  header.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:10px 12px;position:sticky;top:0;background:#fff;border-bottom:1px solid #e5e5e5;';
  var title = document.createElement('strong'); title.textContent = 'Visual Tuning'; title.style.fontWeight = '600';
  var fold = document.createElement('button'); fold.type = 'button'; fold.textContent = 'Collapse (T)';
  fold.style.cssText = 'border:0;background:none;color:#737373;cursor:pointer;font:inherit;';
  header.appendChild(title); header.appendChild(fold); panel.appendChild(header);
  var content = document.createElement('div'); content.style.cssText = 'padding:6px 12px 12px;'; panel.appendChild(content);
  var resetters = {};

  controls.forEach(function (control) {
    var name = control[2], unit = control[5] || '', step = control[6] || 1;
    var row = document.createElement('div'); row.style.cssText = 'padding:8px 0;border-bottom:1px solid #eee;';
    var label = document.createElement('div'); label.textContent = control[1]; label.style.cssText = 'margin-bottom:5px;color:#555;'; row.appendChild(label);
    var line = document.createElement('div'); line.style.cssText = 'display:flex;gap:8px;align-items:center;';
    if (control[3] === 'color') {
      var color = document.createElement('input'); color.type = 'color'; color.value = normalizeColor(values[name] || defaults[name]); color.style.cssText = 'width:36px;height:24px;padding:0;border:1px solid #ddd;background:none;';
      var text = document.createElement('input'); text.type = 'text'; text.value = color.value; text.style.cssText = 'width:82px;padding:4px;border:1px solid #ddd;border-radius:0;font:inherit;';
      color.addEventListener('input', function () { text.value = color.value; update(name, color.value); });
      text.addEventListener('change', function () { if (/^#[0-9a-f]{6}$/i.test(text.value)) { color.value = text.value; update(name, text.value); } });
      line.appendChild(color); line.appendChild(text);
      resetters[name] = function () { color.value = text.value = normalizeColor(defaults[name]); };
    } else {
      var current = parseFloat(values[name] || defaults[name]);
      var range = document.createElement('input'); range.type = 'range'; range.min = control[3]; range.max = control[4]; range.step = step; range.value = current; range.style.cssText = 'flex:1;min-width:0;';
      var number = document.createElement('input'); number.type = 'number'; number.min = control[3]; number.max = control[4]; number.step = step; number.value = current; number.style.cssText = 'width:62px;padding:4px;border:1px solid #ddd;border-radius:0;font:inherit;';
      function apply(value) { update(name, value + unit); }
      range.addEventListener('input', function () { number.value = range.value; apply(range.value); });
      number.addEventListener('input', function () { if (number.value !== '') { range.value = number.value; apply(number.value); } });
      line.appendChild(range); line.appendChild(number);
      resetters[name] = function () { range.value = number.value = parseFloat(defaults[name]); };
    }
    row.appendChild(line); content.appendChild(row);
  });

  var actions = document.createElement('div'); actions.style.cssText = 'display:flex;gap:8px;margin-top:12px;';
  function makeButton(text, primary) {
    var button = document.createElement('button'); button.type = 'button'; button.textContent = text;
    button.style.cssText = 'flex:1;padding:8px 0;border:1px solid ' + (primary ? '#111' : '#ccc') + ';border-radius:0;background:' + (primary ? '#111' : '#fff') + ';color:' + (primary ? '#fff' : '#111') + ';font:inherit;cursor:pointer;';
    return button;
  }
  var copy = makeButton('Copy CSS', true), reset = makeButton('Reset', false);
  actions.appendChild(copy); actions.appendChild(reset); content.appendChild(actions);
  var note = document.createElement('p'); note.style.cssText = 'margin:10px 0 0;color:#737373;font-size:10px;'; note.textContent = 'Copy CSS values into :root at the top of style.css to make them permanent.'; content.appendChild(note);
  copy.addEventListener('click', function () {
    var keys = Object.keys(values);
    var output = keys.length ? ':root {\n' + keys.map(function (key) { return '  ' + key + ': ' + values[key] + ';'; }).join('\n') + '\n}' : '/* No changes */';
    function done() { note.textContent = keys.length ? keys.length + ' CSS values copied.' : 'No changed values to copy.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(output).then(done, function () { window.prompt('Copy CSS values', output); });
    else window.prompt('Copy CSS values', output);
  });
  reset.addEventListener('click', function () {
    Object.keys(values).forEach(function (name) { root.style.removeProperty(name); });
    values = {}; save(); Object.keys(resetters).forEach(function (name) { resetters[name](); }); note.textContent = 'Values reset.';
  });
  var collapsed = false;
  function toggle() { collapsed = !collapsed; content.style.display = collapsed ? 'none' : ''; fold.textContent = collapsed ? 'Expand (T)' : 'Collapse (T)'; }
  fold.addEventListener('click', toggle);
  document.addEventListener('keydown', function (event) { if (event.key.toLowerCase() === 't' && !/input|textarea/i.test(event.target.tagName)) toggle(); });
  document.body.appendChild(panel);
})();

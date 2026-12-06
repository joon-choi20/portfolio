(() => {
  const key = 'portfolio-entry-seen';
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
  } catch {
    return;
  }

  const root = document.documentElement;
  const start = performance.now();
  const minimum = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 420;
  let completionTimer;
  root.classList.add('site-entry-active');
  const deadline = window.setTimeout(finish, 1800);

  function finish() {
    window.clearTimeout(deadline);
    window.clearTimeout(completionTimer);
    root.classList.remove('site-entry-active');
    window.removeEventListener('load', loaded);
    window.removeEventListener('keydown', finish);
    window.removeEventListener('pagehide', finish);
  }

  function loaded() {
    const remaining = minimum - (performance.now() - start);
    if (remaining > 0) completionTimer = window.setTimeout(finish, remaining);
    else finish();
  }

  window.addEventListener('load', loaded, { once: true });
  window.addEventListener('keydown', finish, { once: true });
  window.addEventListener('pagehide', finish, { once: true });
})();

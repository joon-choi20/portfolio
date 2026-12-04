(() => {
  const tiles = [...document.querySelectorAll('.tile')];
  const panel = document.querySelector('.reading');
  const story = panel.querySelector('.story');
  const close = panel.querySelector('.dismiss');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let selected;

  function show() {
    const previous = selected;
    selected = tiles.find(tile => location.hash === '#' + tile.dataset.id);
    panel.hidden = !selected;
    document.querySelector('.spread').classList.toggle('is-open', !!selected);
    story.replaceChildren();
    if (!selected) {
      if (previous) previous.focus();
      return;
    }
    story.append(document.querySelector('#gallery-' + selected.dataset.id).content.cloneNode(true));
    panel.scrollTop = 0;
    close.focus({preventScroll:true});
  }

  tiles.forEach((tile, i) => {
    const id = tile.dataset.id;
    const sources = [tile.firstElementChild.src, ...Array.from(document.querySelector('#gallery-' + id).content.querySelectorAll('img'), img => img.src)];
    let slide = 0;
    let loading = false;
    setInterval(async () => {
      if (document.hidden || reduced.matches || loading) return;
      loading = true;
      const next = new Image();
      slide = (slide + 1) % sources.length;
      next.src = sources[slide];
      next.alt = '';
      try {
        await next.decode();
        if (document.hidden || reduced.matches) return;
        const previous = tile.firstElementChild;
        tile.append(next);
        const fade = next.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 900,
          easing: 'ease-in-out'
        });
        await fade.finished;
        previous.remove();
      } catch {} finally { loading = false; }
    }, 10000 + i * 1000);
    tile.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      location.hash = id;
    });
  });
  function dismiss() {
    history.replaceState(null, '', location.pathname + location.search);
    show();
  }
  close.addEventListener('click', dismiss);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && selected) dismiss();
  });
  window.addEventListener('hashchange', show);
  show();
})();

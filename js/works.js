(() => {
  const grid = document.querySelector('.studio-grid');
  const works = document.getElementById('works');
  const panel = document.getElementById('project-details');
  const story = panel.querySelector('.story');
  const galleryUI = document.getElementById('reading-gallery-ui');
  const standalone = panel.querySelector('.standalone-project');
  const close = panel.querySelector('.dismiss');
  const singleColumn = matchMedia('(max-width: 700px)');
  const desktopPointer = matchMedia('(min-width: 701px) and (hover: hover) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let selected;
  let restoreFocus = false;
  let panelOpening;

  const pathFor = href => new URL(href, document.baseURI).pathname.replace(/\/(?:index\.html)?$/, '');
  const existingCards = new Map([...grid.querySelectorAll('a.studio-card')].map(card => [pathFor(card.href), card]));
  const fallbackWip = grid.querySelector('.studio-wip');
  const fallbackMarkup = fallbackWip?.innerHTML;

  function projectTile(project) {
    const published = Boolean(project.cover && project.link);
    let tile = published ? existingCards.get(pathFor(project.link)) : null;
    if (!tile) {
      tile = document.createElement(published ? 'a' : 'article');
      tile.className = published ? 'studio-card' : 'studio-card studio-wip';
      tile.innerHTML = fallbackMarkup;
      if (published) {
        const image = new Image();
        image.alt = '';
        image.loading = 'lazy';
        image.decoding = 'async';
        tile.querySelector('.studio-thumb').append(image);
      }
    }
    tile.querySelector('h2').textContent = project.title;
    tile.querySelector('.studio-caption span').textContent = project.year || '';
    if (published) {
      tile.href = project.link;
      const image = tile.querySelector('img');
      if (project.cover !== image.getAttribute('src')) image.src = project.cover;
    }
    return tile;
  }

  const tiles = Array.isArray(window.PROJECTS) && window.PROJECTS.length && fallbackMarkup
    ? window.PROJECTS.map(projectTile)
    : [...grid.querySelectorAll('.studio-card')];
  grid.replaceChildren(...tiles, panel);
  const cards = tiles.filter(tile => tile.matches('a'));
  const galleryFor = card => card.dataset.id && document.getElementById('gallery-' + card.dataset.id);

  function positionPanel() {
    const index = tiles.indexOf(selected);
    const rowEnd = singleColumn.matches ? index : Math.min(Math.floor(index / 2) * 2 + 1, tiles.length - 1);
    tiles[rowEnd].after(panel);
  }

  function updateGalleryControls() {
    const gallery = story.querySelector('.reading-gallery');
    if (!gallery) return;
    story.querySelector('[data-gallery-step="-1"]').disabled = gallery.scrollLeft <= 1;
    story.querySelector('[data-gallery-step="1"]').disabled = gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 1;
  }

  function prepareGallery() {
    const gallery = story.querySelector('.detail-gallery');
    const figures = gallery?.querySelectorAll('.story-figure');
    if (!figures?.length) return;

    for (const group of gallery.querySelectorAll('.image-group')) {
      const note = group.querySelector('.image-note');
      if (note) group.querySelector('.story-figure')?.append(note);
    }

    const [controls, end] = galleryUI.content.cloneNode(true).children;
    gallery.id = 'reading-gallery';
    gallery.classList.add('reading-gallery');
    gallery.setAttribute('role', 'region');
    gallery.setAttribute('aria-label', 'Project images');
    gallery.tabIndex = 0;
    gallery.before(controls);
    gallery.replaceChildren(...figures, end);

    function scrollImages(direction) {
      const gap = parseFloat(getComputedStyle(gallery).columnGap);
      const step = figures[0].getBoundingClientRect().width + gap;
      gallery.scrollBy({ left: direction * step, behavior: reduced.matches ? 'instant' : 'smooth' });
    }

    controls.addEventListener('click', event => {
      const button = event.target.closest('[data-gallery-step]');
      if (button) scrollImages(Number(button.dataset.galleryStep));
    });
    gallery.addEventListener('keydown', event => {
      if (event.target !== gallery) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        scrollImages(event.key === 'ArrowRight' ? 1 : -1);
      } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        gallery.scrollTo({
          left: event.key === 'End' ? gallery.scrollWidth : 0,
          behavior: reduced.matches ? 'instant' : 'smooth'
        });
      }
    });
    gallery.addEventListener('scroll', updateGalleryControls, { passive: true });
    updateGalleryControls();
  }

  function showProject({ instant = false } = {}) {
    const next = cards.find(card => galleryFor(card) && location.hash === '#' + card.dataset.id);
    if (selected === next) return;

    panelOpening?.cancel();
    const previous = selected;
    selected = next;
    previous?.setAttribute('aria-expanded', 'false');
    panel.hidden = !selected;
    if (!selected) {
      story.replaceChildren();
      if (restoreFocus) {
        restoreFocus = false;
        requestAnimationFrame(() => {
          if (selected) return;
          previous.focus({ preventScroll: true });
          previous.scrollIntoView({ block: 'nearest' });
        });
      }
      return;
    }

    selected.setAttribute('aria-expanded', 'true');
    standalone.href = selected.href;
    positionPanel();
    const template = galleryFor(selected);
    story.replaceChildren(template.content.cloneNode(true));
    prepareGallery();
    window.dispatchEvent(new Event('portfolio:layout'));
    close.focus({ preventScroll: true });
    const animate = !instant && !reduced.matches;
    panel.scrollIntoView({ behavior: animate ? 'smooth' : 'instant' });
    if (animate) {
      panelOpening = panel.animate([
        { gridTemplateRows: 'minmax(0, 0fr)', opacity: .4 },
        { gridTemplateRows: 'minmax(0, 1fr)', opacity: 1 }
      ], { duration: 320, easing: getComputedStyle(panel).getPropertyValue('--studio-ease').trim() });
    }
  }

  cards.forEach(card => {
    if (!galleryFor(card)) return;
    card.setAttribute('aria-controls', panel.id);
    card.setAttribute('aria-expanded', 'false');
    card.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const hash = '#' + card.dataset.id;
      if (!selected) history.pushState({ studioProject: true }, '', hash);
      else history.replaceState(history.state, '', hash);
      showProject();
    });
  });

  const intro = document.querySelector('.studio-intro');
  const reel = intro.querySelector('.studio-reel');
  const track = reel.querySelector('.studio-reel-track');
  let gestureStart;
  let targetX;
  let reelFrame;
  let preparingReel = false;
  let reelReady = false;

  function positionReel() {
    reelFrame = undefined;
    if (targetX === undefined) return;
    const bounds = intro.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (targetX - bounds.left) / bounds.width));
    const distance = track.scrollWidth - reel.clientWidth;
    track.style.transform = `translate3d(${-progress * distance}px, 0, 0)`;
    intro.classList.add('is-previewing');
  }

  function scheduleReel() {
    if (reelReady && targetX !== undefined && reelFrame === undefined) {
      reelFrame = requestAnimationFrame(positionReel);
    }
  }

  const siteRoot = new URL('.', document.baseURI);
  const previews = window.REEL_IMAGES || {};
  const reelImageLimit = 18;
  const pick = items => items[Math.floor(Math.random() * items.length)];

  async function readImage(image, base) {
    const src = image.getAttribute('src');
    if (!src) return null;
    const source = new URL(src, base);
    const key = source.origin === siteRoot.origin && source.pathname.startsWith(siteRoot.pathname)
      ? decodeURIComponent(source.pathname.slice(siteRoot.pathname.length)) : '';
    const preview = previews[key];
    let width = preview?.[1] || Number(image.getAttribute('width'));
    let height = preview?.[2] || Number(image.getAttribute('height'));
    if (!width || !height) {
      const original = new Image();
      original.src = source.href;
      try { await original.decode(); } catch { return null; }
      width = original.naturalWidth;
      height = original.naturalHeight;
    }
    return { source: source.href, preview: preview?.[0], width, height, alt: image.alt };
  }

  async function projectImages(card) {
    const cover = card.querySelector('.studio-thumb img');
    const fallback = galleryFor(card)?.content.querySelectorAll('img') || [];
    let projectGallery = fallback;
    let base = document.baseURI;
    try {
      const response = await fetch(card.href, { signal: AbortSignal.timeout?.(3500) });
      if (response.ok) {
        const page = document.createElement('template');
        page.innerHTML = await response.text();
        const details = page.content.querySelectorAll('.detail-gallery img');
        if (details.length) {
          projectGallery = details;
          base = response.url;
        }
      }
    } catch { /* The inline gallery still provides published images when available. */ }
    const sources = await Promise.all([
      readImage(cover, document.baseURI),
      ...Array.from(projectGallery, image => readImage(image, base))
    ]);
    const images = [...new Map(sources.filter(Boolean).map(image => [image.source, image])).values()];
    return { card, pending: images };
  }

  function addSlide(card, picture) {
    const link = document.createElement('a');
    link.href = card.href;
    link.tabIndex = -1;
    link.style.aspectRatio = `${picture.width} / ${picture.height}`;
    const image = new Image();
    image.alt = picture.alt || card.querySelector('h2').textContent;
    image.decoding = 'async';
    image.loading = picture.preview ? 'eager' : 'lazy';
    if (picture.preview) image.addEventListener('error', () => { image.src = picture.source; }, { once: true });
    image.src = picture.preview || picture.source;
    link.append(image);
    track.append(link);
  }

  function interleave(groups) {
    let remaining = groups.reduce((count, group) => count + group.pending.length, 0);
    let previous;
    for (let shown = 0; shown < reelImageLimit && remaining; shown += 1) {
      const available = groups.filter(group => group !== previous && group.pending.length);
      if (!available.length) break;
      // Reserve the next turn for the largest group when it would otherwise have too few gaps.
      const next = available.find(group => group.pending.length > remaining / 2) || pick(available);
      const [picture] = next.pending.splice(Math.floor(Math.random() * next.pending.length), 1);
      addSlide(next.card, picture);
      remaining -= 1;
      previous = next;
    }
  }

  async function prepareReel() {
    if (preparingReel || !desktopPointer.matches || reduced.matches) return;
    preparingReel = true;
    const groups = (await Promise.all(cards.map(projectImages))).filter(group => group.pending.length);
    if (groups.length < 2) return;
    interleave(groups);
    reelReady = true;
    scheduleReel();
  }

  function resetReel() {
    gestureStart = undefined;
    targetX = undefined;
    intro.classList.remove('is-previewing');
  }

  if (scrollY <= 24 && (!location.hash || location.hash === '#top')) {
    window.addEventListener('load', prepareReel, { once: true });
  }
  intro.addEventListener('pointermove', event => {
    if (!desktopPointer.matches || reduced.matches || event.pointerType !== 'mouse' || event.buttons || scrollY > 24) return;
    if (targetX === undefined) {
      gestureStart ??= { x: event.clientX, y: event.clientY };
      const horizontal = Math.abs(event.clientX - gestureStart.x);
      const vertical = Math.abs(event.clientY - gestureStart.y);
      if (vertical >= 20 && vertical >= horizontal) {
        gestureStart = { x: event.clientX, y: event.clientY };
        return;
      }
      if (horizontal < 24 || horizontal <= vertical) return;
    }
    targetX = event.clientX;
    if (!preparingReel) prepareReel();
    scheduleReel();
  }, { passive: true });
  reel.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.target.closest('a')) return;
    if (reelFrame !== undefined) cancelAnimationFrame(reelFrame);
    reelFrame = undefined;
    track.style.transform = getComputedStyle(track).transform;
  });
  intro.addEventListener('pointerleave', resetReel);
  window.addEventListener('scroll', () => { if (scrollY > 24 && gestureStart !== undefined) resetReel(); }, { passive: true });
  window.addEventListener('resize', scheduleReel);
  window.addEventListener('blur', resetReel);
  window.addEventListener('pagehide', resetReel);
  desktopPointer.addEventListener('change', resetReel);
  reduced.addEventListener('change', () => {
    resetReel();
    if (reduced.matches) panelOpening?.cancel();
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' || event.key === 'Tab') resetReel(); });
  reel.addEventListener('transitionend', event => {
    if (event.propertyName === 'transform' || event.propertyName === 'opacity') {
      window.dispatchEvent(new Event('portfolio:cursor-refresh'));
    }
  });

  function dismiss() {
    if (restoreFocus) return;
    restoreFocus = true;
    if (history.state?.studioProject) history.back();
    else {
      history.replaceState(null, '', '#works');
      showProject();
    }
  }

  panel.addEventListener('click', event => {
    if (event.target.closest('.dismiss')) dismiss();
  });
  window.addEventListener('resize', updateGalleryControls);
  document.addEventListener('keydown', event => {
    if (!event.defaultPrevented && event.key === 'Escape' && selected) dismiss();
  });
  window.addEventListener('popstate', () => showProject({ instant: true }));
  window.addEventListener('hashchange', () => showProject({ instant: true }));
  singleColumn.addEventListener('change', () => { if (selected) positionPanel(); });
  showProject({ instant: true });

  if ('IntersectionObserver' in window && !reduced.matches) {
    const reveal = new IntersectionObserver(entries => {
      entries.filter(entry => entry.isIntersecting).forEach(({ target }) => {
        target.classList.add('is-entering');
        reveal.unobserve(target);
      });
    }, { threshold: 0.08 });
    cards.forEach(card => reveal.observe(card));
  }

  // Guide the first desktop wheel gesture from the statement to the work.
  let guided = false;
  let glideUntil = 0;
  window.addEventListener('wheel', event => {
    if (!desktopPointer.matches || reduced.matches || event.ctrlKey || event.metaKey ||
        !event.deltaY || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    if (performance.now() < glideUntil) {
      if (event.deltaY > 0) event.preventDefault();
      else {
        glideUntil = 0;
        window.scrollTo({ top: scrollY, behavior: 'instant' });
      }
      return;
    }
    if (guided || scrollY > 16 || event.deltaY < 0) return;
    event.preventDefault();
    guided = true;
    glideUntil = performance.now() + 680;
    works.scrollIntoView({ behavior: 'smooth' });
  }, { passive: false });
})();

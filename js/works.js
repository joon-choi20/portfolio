(() => {
  const grid = document.querySelector('.studio-grid');
  const works = document.getElementById('works');
  const panel = document.getElementById('project-details');
  const story = panel.querySelector('.story');
  const standalone = panel.querySelector('.standalone-project');
  const close = panel.querySelector('.dismiss');
  const singleColumn = matchMedia('(max-width: 700px)');
  const desktopPointer = matchMedia('(min-width: 701px) and (hover: hover) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let selected;
  let restoreFocus = false;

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

  function showProject({ instant = false } = {}) {
    const next = cards.find(card => galleryFor(card) && location.hash === '#' + card.dataset.id);
    if (selected === next) return;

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
    window.dispatchEvent(new Event('portfolio:layout'));
    close.focus({ preventScroll: true });
    panel.scrollIntoView({ behavior: instant || reduced.matches ? 'instant' : 'smooth' });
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
  let firstX;
  let pointerX;
  let openingX;
  let targetScroll;
  let reelFrame;
  let lastFrame;
  let preparingReel = false;
  let reelReady = false;

  function limitScroll(value) {
    return Math.max(0, Math.min(value, reel.scrollWidth - reel.clientWidth));
  }

  function stopReelMotion() {
    if (reelFrame !== undefined) cancelAnimationFrame(reelFrame);
    reelFrame = undefined;
    lastFrame = undefined;
    targetScroll = undefined;
  }

  function positionReel(now) {
    reelFrame = undefined;
    if (openingX !== undefined) {
      // Pick the starting image before the strip fades in. Later movement is relative.
      const bounds = intro.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (openingX - bounds.left) / bounds.width));
      reel.scrollLeft = progress * (reel.scrollWidth - reel.clientWidth);
      openingX = undefined;
      intro.classList.add('is-previewing');
      return;
    }
    if (targetScroll === undefined) return;

    targetScroll = limitScroll(targetScroll);
    const remaining = targetScroll - reel.scrollLeft;
    const elapsed = Math.min(32, lastFrame === undefined ? 16 : now - lastFrame);
    lastFrame = now;
    const step = Math.max(1, Math.round(elapsed * .7));
    if (Math.abs(remaining) <= step) {
      reel.scrollLeft = targetScroll;
      stopReelMotion();
    } else {
      reel.scrollLeft += Math.sign(remaining) * step;
      scheduleReel();
    }
  }

  function scheduleReel() {
    if (reelReady && (openingX !== undefined || targetScroll !== undefined) && reelFrame === undefined) {
      reelFrame = requestAnimationFrame(positionReel);
    }
  }

  function advanceReel(delta, maxPending) {
    if (!delta) return;
    const pending = (targetScroll ?? reel.scrollLeft) - reel.scrollLeft;
    const next = (Math.sign(pending) === Math.sign(delta) ? pending : 0) + delta;
    const distance = Math.max(-maxPending, Math.min(maxPending, next));
    targetScroll = limitScroll(reel.scrollLeft + distance);
    scheduleReel();
  }

  const siteRoot = new URL('.', document.baseURI);
  const previews = window.REEL_IMAGES || {};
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
    return { card, images, pending: [...images] };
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
    while (remaining) {
      const other = groups.filter(group => group !== previous);
      const available = other.filter(group => group.pending.length);
      // Reserve the next turn for the largest group when it would otherwise have too few gaps.
      const next = available.find(group => group.pending.length > remaining / 2) || pick(available);
      if (next) {
        const [picture] = next.pending.splice(Math.floor(Math.random() * next.pending.length), 1);
        addSlide(next.card, picture);
        remaining -= 1;
        previous = next;
      } else {
        // If a future project outweighs all others, reuse a different project's image as a separator.
        previous = pick(other);
        addSlide(previous.card, pick(previous.images));
      }
    }
  }

  async function prepareReel() {
    if (preparingReel || !desktopPointer.matches || reduced.matches) return;
    preparingReel = true;
    const groups = (await Promise.all(cards.map(projectImages))).filter(group => group.images.length);
    if (groups.length < 2) return;
    interleave(groups);
    reelReady = true;
    scheduleReel();
  }

  function resetReel() {
    firstX = undefined;
    pointerX = undefined;
    openingX = undefined;
    stopReelMotion();
    intro.classList.remove('is-previewing');
  }

  if (scrollY <= 24 && (!location.hash || location.hash === '#top')) {
    window.addEventListener('load', prepareReel, { once: true });
  }
  intro.addEventListener('pointermove', event => {
    if (!desktopPointer.matches || reduced.matches || event.pointerType !== 'mouse' || event.buttons || scrollY > 24) return;
    if (!intro.classList.contains('is-previewing')) {
      firstX ??= event.clientX;
      if (openingX === undefined && Math.abs(event.clientX - firstX) < 12) return;
      openingX = event.clientX;
      pointerX = event.clientX;
      if (!preparingReel) prepareReel();
      scheduleReel();
      return;
    }
    advanceReel((event.clientX - (pointerX ?? event.clientX)) * 1.2, 240);
    pointerX = event.clientX;
  }, { passive: true });
  reel.addEventListener('wheel', event => {
    if (event.ctrlKey || event.metaKey || !event.cancelable) return;
    const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
    if (!horizontal && !event.shiftKey) return;
    const delta = horizontal ? event.deltaX : event.deltaY;
    if (!delta) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? reel.clientWidth : 1;
    advanceReel(delta * unit, 420);
  }, { passive: false });
  reel.addEventListener('pointerdown', event => {
    if (event.button === 0) stopReelMotion();
  });
  intro.addEventListener('pointerleave', resetReel);
  window.addEventListener('scroll', () => { if (scrollY > 24 && firstX !== undefined) resetReel(); }, { passive: true });
  window.addEventListener('resize', scheduleReel);
  window.addEventListener('blur', resetReel);
  window.addEventListener('pagehide', resetReel);
  desktopPointer.addEventListener('change', resetReel);
  reduced.addEventListener('change', resetReel);
  document.addEventListener('keydown', event => { if (event.key === 'Escape' || event.key === 'Tab') resetReel(); });
  reel.addEventListener('transitionend', event => {
    if (event.propertyName === 'opacity') {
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

  close.addEventListener('click', dismiss);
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
    if (event.defaultPrevented || !desktopPointer.matches || reduced.matches || event.ctrlKey ||
        event.metaKey || event.shiftKey || !event.deltaY || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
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

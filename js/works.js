(() => {
  const grid = document.querySelector('.studio-grid');
  const works = document.getElementById('works');
  const cards = [...grid.querySelectorAll('.studio-card')];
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
  const projectsByPath = new Map((window.PROJECTS || []).filter(project => project.link)
    .map(project => [pathFor(project.link), project]));

  function positionPanel() {
    const index = cards.indexOf(selected);
    const rowEnd = singleColumn.matches ? index : Math.min(Math.floor(index / 2) * 2 + 1, cards.length - 1);
    cards[rowEnd].after(panel);
  }

  function showProject({ instant = false } = {}) {
    const next = cards.find(card => location.hash === '#' + card.dataset.id);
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
    const template = document.getElementById('gallery-' + selected.dataset.id);
    story.replaceChildren(template.content.cloneNode(true));
    window.dispatchEvent(new Event('portfolio:layout'));
    close.focus({ preventScroll: true });
    panel.scrollIntoView({ behavior: instant || reduced.matches ? 'instant' : 'smooth' });
  }

  cards.forEach(card => {
    const project = projectsByPath.get(pathFor(card.href));
    if (project) {
      card.querySelector('h2').textContent = project.title;
      card.querySelector('.studio-caption span').textContent = project.year;
      const image = card.querySelector('img');
      if (project.cover && project.cover !== image.getAttribute('src')) image.src = project.cover;
    }
    if (!document.getElementById('gallery-' + card.dataset.id)) return;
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

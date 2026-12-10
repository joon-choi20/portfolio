(() => {
  const items = Array.isArray(window.SIDE_ITEMS) ? window.SIDE_ITEMS : [];
  const projects = Array.isArray(window.SIDE_PROJECTS) ? window.SIDE_PROJECTS : [];
  const grid = document.getElementById('sides-grid');
  const projectSection = document.getElementById('side-projects');
  const filters = document.getElementById('side-filters');
  const categories = [...new Set(items.map(item => item.category).filter(Boolean))];
  const projectsFilter = Symbol('Sides');
  if (projects.length) categories.push(projectsFilter);

  function studyTile(item, index) {
    const tile = document.createElement('figure');
    tile.className = 'side-item';

    const plate = document.createElement('div');
    plate.className = 'side-image';
    const image = new Image();
    image.alt = item.alt || item.caption || '';
    image.loading = index < 3 ? 'eager' : 'lazy';
    image.decoding = 'async';
    image.src = item.image;
    plate.append(image);
    tile.append(plate);
    if (item.caption) {
      const caption = document.createElement('figcaption');
      caption.className = 'side-caption';
      caption.textContent = item.caption;
      tile.append(caption);
    }
    return tile;
  }

  for (const project of projects) {
    const article = document.createElement('article');
    article.className = 'side-project';

    const title = document.createElement('h3');
    title.textContent = project.title;
    article.append(title);
    if (project.description) {
      const description = document.createElement('p');
      description.textContent = project.description;
      article.append(description);
    }
    if (project.images.length) {
      const gallery = document.createElement('div');
      gallery.className = 'archive-grid';
      gallery.append(...project.images.map(studyTile));
      article.append(gallery);
    }
    projectSection.append(article);
  }

  function render(category) {
    const onlyProjects = category === projectsFilter;
    projectSection.hidden = !projects.length || (category !== null && !onlyProjects);
    grid.hidden = onlyProjects || (!items.length && !projectSection.hidden);
    if (!grid.hidden) {
      const shown = category ? items.filter(item => item.category === category) : items;
      grid.replaceChildren(...shown.map(studyTile));
      if (!shown.length) {
        const empty = document.createElement('p');
        empty.textContent = 'No studies yet.';
        grid.append(empty);
      }
    } else {
      grid.replaceChildren();
    }
    window.dispatchEvent(new Event('portfolio:layout'));
  }

  if (categories.length > 1 || projects.length) {
    let activeButton;
    for (const category of [null, ...categories]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = category === projectsFilter ? 'Sides' : category || 'All';
      const controlled = category === projectsFilter ? projectSection.id : grid.id;
      button.setAttribute('aria-controls', category === null && projects.length ? `${controlled} ${projectSection.id}` : controlled);
      button.setAttribute('aria-pressed', String(category === null));
      if (category === null) activeButton = button;
      button.addEventListener('click', () => {
        if (activeButton === button) return;
        activeButton.setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-pressed', 'true');
        activeButton = button;
        render(category);
      });
      filters.append(button);
    }
    filters.hidden = false;
  }

  render(null);
})();

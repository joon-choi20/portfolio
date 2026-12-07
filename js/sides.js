(() => {
  const items = Array.isArray(window.SIDE_ITEMS) ? window.SIDE_ITEMS : [];
  const grid = document.getElementById('sides-grid');
  const filters = document.getElementById('side-filters');
  const categories = [...new Set(items.map(item => item.category).filter(Boolean))];

  function studyTile(item, index) {
    const tile = document.createElement('figure');
    tile.className = 'side-item';

    const plate = document.createElement('div');
    plate.className = 'side-image';
    const image = new Image();
    image.alt = item.alt || item.caption;
    image.loading = index < 3 ? 'eager' : 'lazy';
    image.decoding = 'async';
    image.src = item.image;
    plate.append(image);

    const caption = document.createElement('figcaption');
    caption.className = 'side-caption';
    caption.textContent = item.caption;
    tile.append(plate, caption);
    return tile;
  }

  function render(category) {
    const shown = category ? items.filter(item => item.category === category) : items;
    grid.replaceChildren(...shown.map(studyTile));
    if (!shown.length) {
      const empty = document.createElement('p');
      empty.textContent = 'No studies yet.';
      grid.append(empty);
    }
    window.dispatchEvent(new Event('portfolio:layout'));
  }

  if (categories.length > 1) {
    let activeButton;
    for (const category of [null, ...categories]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = category || 'All';
      button.setAttribute('aria-controls', grid.id);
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

/* Add a row for each image. Paths are relative to the portfolio root.
   New category names, such as "Side projects", automatically appear as filters. */
window.SIDE_ITEMS = [
  {
    category: 'Sketches',
    caption: 'UR — Furniture form studies',
    image: 'projects/ur2/assets/Instagram post - 10.jpg',
    alt: 'UR sketch sheet with variations of seating forms'
  },
  {
    category: 'Prototypes',
    caption: 'Bloom — Nested modules',
    image: 'projects/bloom/assets/project (2).jpg',
    alt: 'Nested cylindrical modules for the Bloom cat tower'
  },
  {
    category: 'Prototypes',
    caption: 'Bloom — Handling the modules',
    image: 'projects/bloom/assets/project (3).jpg',
    alt: 'Hands handling nested Bloom modules'
  }
];

/* Each project has its own gallery. Add image paths and alt text in display order. */
window.SIDE_PROJECTS = [
  {
    title: 'Diablo',
    description: 'A render study for a Diablo e-cigarette line concept.',
    images: [
      { image: 'assets/sides/diablo/06.webp', alt: 'Five Diablo finishes with the caps raised' },
      { image: 'assets/sides/diablo/07.webp', alt: 'Low-angle view of the copper, pink and lilac finishes' },
      { image: 'assets/sides/diablo/08.webp', alt: 'Silver model with the Diablo wordmark on its side panel' },
      { image: 'assets/sides/diablo/09.webp', alt: 'Silver model with a yellow-to-pink light on its side panel' },
      { image: 'assets/sides/diablo/10.webp', alt: 'Black model with its cap raised and a long cast shadow' },
      { image: 'assets/sides/diablo/11.webp', alt: 'Silver, copper and graphite models at three cap heights' },
      { image: 'assets/sides/diablo/12.webp', alt: 'Low-angle view of the silver, copper and graphite models' },
      { image: 'assets/sides/diablo/13.webp', alt: 'Alternate low-angle framing of the silver, copper and graphite models' }
    ]
  }
];

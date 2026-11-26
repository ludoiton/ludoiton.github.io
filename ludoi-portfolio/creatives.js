const epiphany = document.querySelector('#epiphany');

if ('IntersectionObserver' in window) {
  epiphany.querySelector('img').decode().then(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) epiphany.classList.remove('is-playing');
      if (entry.intersectionRatio >= 0.2) epiphany.classList.add('is-playing');
    }, { threshold: [0, 0.2] });

    epiphany.classList.add('is-ready');
    observer.observe(epiphany);
  }).catch(() => {});
}

const revealArtwork = document.querySelectorAll('.phone-stage, .lunch-break, .portrait-art');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) entry.target.classList.remove('is-revealing');
      if (entry.intersectionRatio >= 0.2) entry.target.classList.add('is-revealing');
    }
  }, { threshold: [0, 0.2] });
  revealArtwork.forEach((artwork) => observer.observe(artwork));
}

const galleryGrid = document.querySelector('.gallery-index-grid');
if (galleryGrid) {
  const slots = Array.from(galleryGrid.children);
  const movableSlots = [1, 5, 6];
  const tiles = movableSlots.map((index) => slots[index]);
  for (let index = tiles.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [tiles[index], tiles[swapIndex]] = [tiles[swapIndex], tiles[index]];
  }
  movableSlots.forEach((slot, index) => { slots[slot] = tiles[index]; });
  galleryGrid.append(...slots);
}

const galleryPreviews = document.querySelectorAll('video.gallery-preview');
if (galleryPreviews.length) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function updateGalleryPreviews() {
    for (const preview of galleryPreviews) {
      if (reducedMotion.matches) preview.pause();
      else preview.play().catch(() => {});
    }
  }
  reducedMotion.addEventListener('change', updateGalleryPreviews);
  updateGalleryPreviews();
}

const artworkDialog = document.querySelector('.gallery-artwork-dialog');
const artworkTitle = artworkDialog.querySelector('h2');
const artworkImage = artworkDialog.querySelector('img');

document.querySelectorAll('.gallery-artwork-button').forEach((button) => {
  button.addEventListener('click', () => {
    const thumbnail = button.querySelector('img');
    artworkTitle.textContent = button.querySelector('.gallery-tile-label').textContent;
    artworkImage.alt = thumbnail.alt;
    artworkImage.src = thumbnail.currentSrc || thumbnail.src;
    artworkDialog.showModal();
  });
});

artworkDialog.addEventListener('click', (event) => {
  if (event.target === artworkDialog) artworkDialog.close();
});

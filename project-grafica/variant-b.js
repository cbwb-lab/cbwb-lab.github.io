const reviewGallery = document.querySelector('.case-gallery');
const reviewLightbox = document.querySelector('#lb');
const reviewFrame = reviewLightbox.querySelector('.lb__frame');
const reviewImage = document.querySelector('#lbImg');
const reviewMosaic = document.querySelector('#lbMosaic');
const reviewThumbs = document.querySelector('#lbThumbs');

function addReviewLabel(element, title, id) {
  const label = document.createElement('span');
  label.className = 'review-label';
  label.setAttribute('aria-hidden', 'true');
  const number = document.createElement('strong');
  number.className = 'review-label__id';
  number.textContent = id;
  label.append(number, ' · ' + title);
  element.append(label);
}

const reviewCards = new Map();
const reviewMosaics = new Map();
for (const pin of reviewGallery.querySelectorAll('.case-pin')) {
  const { title, frame, full, thumb, sign, tiles } = pin.dataset;
  if (tiles) {
    const frames = JSON.parse(tiles);
    reviewMosaics.set(full, frames);
    pin.querySelectorAll('.layout-tile').forEach((tile, index) => {
      const item = frames[index];
      addReviewLabel(tile, item.title, item.frame);
      tile.title = item.frame + ' · ' + item.title;
    });
  } else {
    reviewCards.set(full, { title, frame, sign });
    reviewCards.set(thumb, { title, frame, sign });
    addReviewLabel(pin, title, frame);
    pin.title = frame + ' · ' + title;
    pin.setAttribute('aria-label', 'Открыть в лайтбоксе. ' + title + ', ' + frame);
  }
}

function applyReviewSign(element, sign) {
  if (sign) element.dataset.sign = sign;
  else delete element.dataset.sign;
}

function refreshReviewImage() {
  reviewFrame.querySelector(':scope > .review-label')?.remove();
  const card = reviewCards.get(reviewImage.getAttribute('src'));
  applyReviewSign(reviewImage, card?.sign);
  if (card) addReviewLabel(reviewFrame, card.title, card.frame);
}

function refreshReviewMosaic() {
  reviewMosaic.classList.remove('is-mosaic-zoomed');
  reviewMosaic.scrollTo(0, 0);
  const items = [...reviewMosaic.querySelectorAll('.mosaic-tile')];
  const frames = reviewMosaics.get(items[0]?.querySelector('img')?.getAttribute('src'));
  if (!frames) return;
  items.forEach((element, index) => {
    const tile = frames[index];
    addReviewLabel(element, tile.title, tile.frame);
    element.title = tile.frame + ' · ' + tile.title;
  });
}

function refreshReviewThumbs() {
  for (const thumb of reviewThumbs.querySelectorAll('button')) {
    const card = reviewCards.get(thumb.querySelector('img')?.getAttribute('src'));
    applyReviewSign(thumb, card?.sign);
  }
}

new MutationObserver(refreshReviewImage).observe(reviewImage, { attributes: true, attributeFilter: ['src'] });
new MutationObserver(refreshReviewMosaic).observe(reviewMosaic, { childList: true });
new MutationObserver(refreshReviewThumbs).observe(reviewThumbs, { childList: true });

function zoomReviewMosaic() {
  const zoomed = reviewMosaic.classList.toggle('is-mosaic-zoomed');
  const x = zoomed ? (reviewMosaic.scrollWidth - reviewMosaic.clientWidth) / 2 : 0;
  const y = zoomed ? (reviewMosaic.scrollHeight - reviewMosaic.clientHeight) / 2 : 0;
  reviewMosaic.scrollTo(x, y);
}

reviewMosaic.addEventListener('dblclick', event => {
  event.stopPropagation();
  zoomReviewMosaic();
});

document.addEventListener('keydown', event => {
  if (!reviewLightbox.classList.contains('is-open') || !reviewLightbox.classList.contains('is-mosaic')) return;
  if (!['+', '=', '-'].includes(event.key)) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  const zoomed = reviewMosaic.classList.contains('is-mosaic-zoomed');
  if (zoomed === (event.key === '-')) zoomReviewMosaic();
}, true);

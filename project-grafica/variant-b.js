const reviewGallery = document.querySelector('.case-gallery');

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

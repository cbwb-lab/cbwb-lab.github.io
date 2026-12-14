const audit = document.querySelector('#selection-list');

function addFrame(card, frame, placement) {
  const entry = document.createElement('li');
  const open = document.createElement('button');
  open.type = 'button';
  open.textContent = frame.title;
  open.addEventListener('click', () => {
    const variants = card.closest('.case-variants');
    if (variants) variants.open = true;
    card.click();
  });

  const link = document.createElement('a');
  link.href = frame.source;
  link.textContent = 'Figma';
  link.setAttribute('aria-label', 'Исходный фрейм в Figma. ' + frame.title);

  entry.dataset.frame = frame.frame;
  entry.append(open, ' · ' + placement + ' · ' + frame.context + ' · ' + frame.frame +
    (frame.important ? ' · ★' : '') + ' · ', link);
  audit.append(entry);
}

for (const card of document.querySelectorAll('.case-gallery .case-pin')) {
  if (card.dataset.mosaic === '1') {
    for (const tile of JSON.parse(card.dataset.tiles)) {
      addFrame(card, tile, 'Мозаика · ' + card.dataset.title);
    }
    continue;
  }

  const placement = card.closest('.case-variants') ? 'Дополнительные кадры' : 'Основная раскладка';
  addFrame(card, card.dataset, placement);
}

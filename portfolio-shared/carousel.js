(function () {
  const lb = document.getElementById('lb');
  const stage = document.getElementById('lbCarousel');
  const thumbs = document.getElementById('lbThumbs');
  const underlay = document.getElementById('lbUnderlay');
  const closeButton = document.getElementById('lbClose');
  const delivery = new Map([...document.querySelectorAll('img[data-source]')].map(img => [img.dataset.source, img]));
  const lookup = src => delivery.get(src.split('?')[0]);
  const items = [...new Set(document.querySelectorAll('section.project .pin[data-full], [data-lightbox-gallery] .pin[data-full]'))].map(pin => {
    const source = pin.dataset.full;
    const image = lookup(source) || pin.querySelector('img');
    const group = pin.closest('[data-lightbox-section]') || pin.closest('section.project');
    const title = pin.dataset.title || group?.querySelector('h2')?.textContent || 'Виша';
    const tiles = pin.dataset.mosaic === '1' ? JSON.parse(pin.dataset.tiles || '[]') : [];
    const columns = Number(pin.dataset.mosaicColumns || pin.querySelector('.pin-mosaic')?.style.getPropertyValue('--mosaic-cols')) || 2;
    return {pin, source, image, title, tiles, columns, layout:pin.dataset.mosaicLayout,
      frame:pin.dataset.frame, sign:pin.dataset.sign, tileRatio:Number(pin.dataset.mosaicRatio)||1, thumb:pin.dataset.thumb || image.src, ratio:(Number(image?.getAttribute('width')) / Number(image?.getAttribute('height'))) || 1,
      trimmed:pin.dataset.trimEdge === '1', continuous:group?.id === 'year_results' && pin.dataset.screen === '1'};
  });
  const count = items.length;
  if (!count) return;
  const mod = value => ((value % count) + count) % count;
  let current = count;
  let driver = null;
  let opener = null;
  let zoomed = null;
  let closeTimer;
  let settleTimer;
  let raf;
  let suppressClick = false;

  function mosaicRows(item) {
    if (item.layout === 'partner') return [item.tiles.slice(0, 2), item.tiles.slice(2)];
    const rows = [];
    for (let i = 0; i < item.tiles.length; i += item.columns) rows.push(item.tiles.slice(i, i + item.columns));
    return rows;
  }
  function mosaic(item) {
    const grid = document.createElement('div');
    grid.className = 'lb__slide-mosaic mosaic-grid';
    const rows = mosaicRows(item);
    const ratio = item.layout === 'partner' ? 16 / 9 : item.layout === 'paper' ? 2304 / 1856 : item.tileRatio;
    const tileRatio = tile => Number(tile.ratio) || ratio;
    const weights = rows.map(row => 1 / row.reduce((total,tile) => total + tileRatio(tile),0));
    grid.style.setProperty('--mosaic-aspect', String(1 / weights.reduce((sum, weight) => sum + weight, 0)));
    rows.forEach((row, i) => {
      const container = document.createElement('div');
      container.className = 'mosaic-row';
      container.style.setProperty('--row-weight', String(weights[i] * 100));
      for (const tile of row) {
        const cell = document.createElement('span');
        cell.className = 'mosaic-tile';
        cell.style.setProperty('--tile-ratio', String(tileRatio(tile)));
        const photo = document.createElement('img');
        photo.loading = 'lazy';
        photo.alt = tile.alt || tile.title || '';
        photo.src = lookup(tile.src)?.dataset.view || tile.src;
        cell.append(photo);
        if (typeof addReviewLabel === 'function' && tile.frame) addReviewLabel(cell, tile.title || tile.alt || '', tile.frame);
        container.append(cell);
      }
      grid.append(container);
    });
    return grid;
  }
  function makeSlide(item, absolute) {
    const slide = document.createElement('div');
    slide.className = 'lb__slide';
    slide.dataset.index = absolute;
    slide.dataset.item = mod(absolute);
    slide.setAttribute('aria-label', `${item.title}, кадр ${mod(absolute) + 1} из ${count}`);
    slide.classList.toggle('is-trimmed-screen', item.trimmed);
    slide.classList.toggle('is-continuous-screen', item.continuous);
    if (item.tiles.length) {
      const content = mosaic(item);
      slide.style.setProperty('--slide-ratio', content.style.getPropertyValue('--mosaic-aspect'));
      slide.append(content);
    } else {
      slide.style.setProperty('--slide-ratio', String(Math.max(1, item.ratio)));
      const photo = document.createElement('img');
      photo.className = 'lb__slide-image';
      if (item.sign) { photo.dataset.sign = item.sign; photo.style.setProperty('--actual-ratio', String(item.ratio)); }
      photo.alt = item.title;
      photo.loading = 'lazy';
      photo.decoding = 'async';
      photo.src = item.image?.dataset.view || item.source;
      slide.append(photo);
      if (typeof addReviewLabel === 'function' && item.frame) addReviewLabel(slide, item.title, item.frame);
    }
    slide.addEventListener('click', () => {
      if (suppressClick || absolute === current) return;
      navigate(absolute);
    });
    return slide;
  }
  function makeThumb(item, absolute) {
    const button = document.createElement('button');
    button.className = 'lb__thumb';
    button.type = 'button';
    button.dataset.index = absolute;
    button.dataset.item = mod(absolute);
    if (item.sign) button.dataset.sign = item.sign;
    button.tabIndex = -1;
    button.setAttribute('aria-label', `${item.title}, кадр ${mod(absolute) + 1} из ${count}`);
    const photo = new Image();
    photo.loading = 'lazy';
    photo.src = item.thumb;
    photo.alt = '';
    button.append(photo);
    button.addEventListener('click', () => { if (!suppressClick) navigate(absolute); });
    return button;
  }
  function build() {
    const slides = document.createDocumentFragment();
    const buttons = document.createDocumentFragment();
    for (let i = 0; i < count * 3; i++) {
      slides.append(makeSlide(items[mod(i)], i));
      buttons.append(makeThumb(items[mod(i)], i));
    }
    stage.append(slides);
    thumbs.append(buttons);
    for (const item of items.slice(0, 12)) {
      const pin = document.createElement('div');
      pin.className = 'lb__underlay-pin';
      const photo = new Image();
      photo.src = item.thumb;
      photo.alt = '';
      pin.append(photo);
      underlay.append(pin);
    }
  }
  function centerPosition(strip, absolute) {
    const cell = strip.children[absolute];
    return cell.offsetLeft + cell.offsetWidth / 2 - strip.clientWidth / 2;
  }
  function center(strip, absolute, behavior = 'instant') {
    if (!strip.children[absolute]) return;
    strip.scrollTo({left:centerPosition(strip, absolute), behavior});
  }
  function nearest(strip) {
    const middle = strip.scrollLeft + strip.clientWidth / 2;
    let low = 0, high = strip.children.length - 1;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      const a = strip.children[mid];
      const b = strip.children[mid + 1];
      const boundary = (a.offsetLeft + a.offsetWidth / 2 + b.offsetLeft + b.offsetWidth / 2) / 2;
      if (middle > boundary) low = mid + 1;
      else high = mid;
    }
    return low;
  }
  function setZoom(enabled) {
    if (zoomed) {
      zoomed.classList.remove('is-zoomed');
      const content = zoomed.firstElementChild;
      content.style.width = '';
      content.style.height = '';
      zoomed.scrollTo(0, 0);
      zoomed = null;
    }
    if (!enabled) return;
    zoomed = stage.children[current];
    const content = zoomed.firstElementChild;
    const box = content.getBoundingClientRect();
    const image = content.matches('img');
    const ratio = image ? content.naturalWidth / content.naturalHeight : box.width / box.height;
    if (!(ratio > 0)) { zoomed = null; return; }
    const width = Math.min(box.width, box.height * ratio);
    zoomed.classList.add('is-zoomed');
    content.style.width = width * 2 + 'px';
    content.style.height = width * 2 / ratio + 'px';
    zoomed.scrollTo((zoomed.scrollWidth - zoomed.clientWidth) / 2, (zoomed.scrollHeight - zoomed.clientHeight) / 2);
  }
  function active(absolute) {
    if (absolute !== current) setZoom(false);
    current = absolute;
    for (const strip of [stage, thumbs]) {
      const old = strip.querySelector('.is-active');
      if (old) { old.classList.remove('is-active'); old.removeAttribute('aria-current'); if (old.matches('button')) old.tabIndex = -1; }
      const cell = strip.children[current];
      cell.classList.add('is-active');
      cell.setAttribute('aria-current', 'true');
      if (cell.matches('button')) cell.tabIndex = 0;
    }
  }
  function sync(strip) {
    if (driver !== strip || lb.hidden) return;
    const absolute = nearest(strip);
    if (absolute !== current) active(absolute);
    const other = strip === stage ? thumbs : stage;
    const origin = centerPosition(strip, absolute);
    const delta = strip.scrollLeft - origin;
    const neighbor = Math.max(0, Math.min(strip.children.length - 1, absolute + (delta < 0 ? -1 : 1)));
    const distance = centerPosition(strip, neighbor) - origin;
    const progress = distance ? Math.max(0, Math.min(1, delta / distance)) : 0;
    other.classList.add('is-syncing');
    other.scrollLeft = centerPosition(other, absolute) + progress * (centerPosition(other, neighbor) - centerPosition(other, absolute));
  }
  function settle(strip) {
    if (driver !== strip || lb.hidden) return;
    sync(strip);
    const absolute = nearest(strip);
    const centered = count + mod(absolute);
    // Rebase the repeated strip only at a cycle boundary, preserving the exact
    // fractional position between images so release never snaps to a frame.
    for (const element of [stage, thumbs]) {
      element.classList.remove('is-dragging', 'is-syncing');
      if (centered !== absolute) {
        const offset = element.scrollLeft - centerPosition(element, absolute);
        element.scrollLeft = centerPosition(element, centered) + offset;
      }
    }
    active(centered);
    driver = null;
  }
  function queueSettle(strip) {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => settle(strip), 150);
  }
  function navigate(absolute) {
    setZoom(false);
    clearTimeout(settleTimer);
    driver = stage;
    // Use the nearest cyclic copy so next/previous still move continuously at the wrap.
    const index = mod(absolute);
    const candidates = [index, count + index, count * 2 + index];
    const target = candidates.reduce((best, value) => Math.abs(value-current) < Math.abs(best-current) ? value : best);
    thumbs.classList.add('is-syncing');
    center(stage, target, matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');
    queueSettle(stage);
  }
  function attachStrip(strip) {
    strip.addEventListener('scroll', () => {
      if (driver !== strip || lb.hidden) return;
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; sync(strip); });
      queueSettle(strip);
    }, {passive:true});
    strip.addEventListener('wheel', event => {
      if (zoomed && strip === stage && zoomed.contains(event.target)) return;
      event.preventDefault();
      driver = strip;
      strip.classList.remove('is-syncing');
      strip.classList.add('is-dragging');
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      strip.scrollLeft += delta * (event.deltaMode === 1 ? 16 : 1);
      sync(strip);
      queueSettle(strip);
    }, {passive:false});
    let pointer = null;
    strip.addEventListener('pointerdown', event => {
      if (zoomed && strip === stage && zoomed.contains(event.target)) return;
      driver = strip;
      strip.classList.remove('is-syncing');
      clearTimeout(settleTimer);
      if (event.pointerType === 'touch') return;
      pointer = {id:event.pointerId, x:event.clientX, position:strip.scrollLeft, dragging:false};
    });
    strip.addEventListener('pointermove', event => {
      if (!pointer || event.pointerId !== pointer.id) return;
      const distance = event.clientX - pointer.x;
      if (!pointer.dragging && Math.abs(distance) < 6) return;
      if (!pointer.dragging) { pointer.dragging = true; strip.setPointerCapture(event.pointerId); strip.classList.add('is-dragging'); }
      suppressClick = true;
      strip.scrollLeft = pointer.position - distance;
      sync(strip);
    });
    function end(event) {
      if (!pointer || event.pointerId !== pointer.id) return;
      if (pointer.dragging) {
        settle(strip);
        setTimeout(() => { suppressClick = false; }, 0);
      }
      pointer = null;
    }
    strip.addEventListener('pointerup', end);
    strip.addEventListener('pointercancel', end);
  }
  function open(pin) {
    const index = items.findIndex(item => item.pin === pin);
    if (index < 0) return;
    clearTimeout(closeTimer);
    opener = pin;
    lb.hidden = false;
    lb.inert = false;
    lb.classList.add('is-open');
    document.body.classList.add('lb-open');
    if (!stage.childElementCount) build();
    setZoom(false);
    driver = null;
    for (const strip of [stage, thumbs]) strip.classList.remove('is-dragging', 'is-syncing');
    active(count + index);
    center(stage, current);
    center(thumbs, current);
    closeButton.focus({preventScroll:true});
  }
  function close() {
    clearTimeout(settleTimer);
    driver = null;
    setZoom(false);
    lb.classList.remove('is-open');
    lb.inert = true;
    document.body.classList.remove('lb-open');
    opener?.focus({preventScroll:true});
    closeTimer = setTimeout(() => { lb.hidden = true; }, 320);
  }
  attachStrip(stage);
  attachStrip(thumbs);
  document.addEventListener('click', event => {
    const pin = event.target.closest('.pin[data-full]');
    if (pin) { event.preventDefault(); open(pin); }
  });
  document.addEventListener('lightbox:open', event => { const pin = event.target.closest('.pin[data-full]'); if (pin) open(pin); });
  closeButton.addEventListener('click', close);
  stage.addEventListener('dblclick', event => {
    if (event.target.closest('.lb__slide') === stage.children[current]) setZoom(!zoomed);
  });
  document.addEventListener('keydown', event => {
    if (lb.hidden || !lb.classList.contains('is-open') || document.getElementById('auditPreview')?.open) return;
    if (event.key === 'Escape') close();
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault(); navigate(current + (event.key === 'ArrowRight' ? 1 : -1));
    } else if (['+', '=', '-'].includes(event.key)) { event.preventDefault(); setZoom(event.key !== '-'); }
    else if (event.key === 'Tab') {
      const focused = document.activeElement;
      const thumb = thumbs.children[current];
      if (event.shiftKey && focused === closeButton) { event.preventDefault(); thumb.focus(); }
      else if (!event.shiftKey && focused === thumb) { event.preventDefault(); closeButton.focus(); }
    }
  });
  window.addEventListener('resize', () => {
    if (lb.hidden) return;
    setZoom(false);
    center(stage, current);
    center(thumbs, current);
  });
})();

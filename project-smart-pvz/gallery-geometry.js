// Run in a browser's read-only DOM evaluation after image layout, at desktop and mobile widths.
function reviewGalleryGeometry() {
  const tolerance = 2;
  const errors = [];
  const rect = element => element.getBoundingClientRect();
  const gap = (element, property) => +getComputedStyle(element)[property].replace('px', '') || 0;
  const visible = element => element && rect(element).width > 0 && rect(element).height > 0;
  function compare(actual, expected, label) {
    if (Math.abs(actual - expected) > tolerance) errors.push({label, actual, expected, delta: actual - expected});
  }
  const mosaics = [...document.querySelectorAll('.study-mosaic, .lb__slide.is-active .lb__slide-mosaic')].filter(visible);
  for (const mosaic of mosaics) {
    const title = mosaic.dataset.title || 'Мозаика в лайтбоксе';
    const outer = rect(mosaic);
    const rows = [...mosaic.children].filter(element => element.matches('.merch-mosaic-row, .mosaic-row') && visible(element));
    if (!rows.length) continue;
    compare(rect(rows[0]).top, outer.top, `${title}: верх`);
    compare(rect(rows.at(-1)).bottom, outer.bottom, `${title}: низ`);
    const rowGap = gap(mosaic, 'rowGap');
    rows.forEach((row, i) => {
      const bounds = rect(row);
      compare(bounds.left, outer.left, `${title}: ряд ${i + 1}, левая граница`);
      compare(bounds.right, outer.right, `${title}: ряд ${i + 1}, правая граница`);
      if (i) compare(bounds.top - rect(rows[i - 1]).bottom, rowGap, `${title}: промежуток между рядами ${i} и ${i + 1}`);
      const tiles = [...row.children].filter(visible);
      if (!tiles.length) return;
      compare(rect(tiles[0]).left, bounds.left, `${title}: начало плиток ряда ${i + 1}`);
      compare(rect(tiles.at(-1)).right, bounds.right, `${title}: конец плиток ряда ${i + 1}`);
      const tileGap = gap(row, 'columnGap');
      tiles.forEach((tile, j) => {
        const box = rect(tile);
        compare(box.top, bounds.top, `${title}: верх плитки ${i + 1}.${j + 1}`);
        compare(box.bottom, bounds.bottom, `${title}: низ плитки ${i + 1}.${j + 1}`);
        if (j) compare(box.left - rect(tiles[j - 1]).right, tileGap, `${title}: промежуток между плитками ${i + 1}.${j + 1}`);
      });
    });
    const siblingRow = mosaic.closest('.smart-row');
    if (siblingRow) {
      for (const card of siblingRow.children) {
        if (card === mosaic || !visible(card) || Math.abs(rect(card).top - outer.top) > tolerance) continue;
        compare(rect(card).bottom, outer.bottom, `${title}: общий нижний край с соседним кадром`);
      }
    }
  }
  return {viewport: window.innerWidth, checkedMosaics: mosaics.length, errors};
}

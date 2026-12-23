/* Justify heterogeneous cards to the exact same lower edge. */
const gap = 8;
const tileGap = 4;
function layoutRow(row) {
  const width = row.clientWidth;
  if (!width) return;
  const cards = [...row.children];
  let batches = [cards];
  if (window.innerWidth <= 699 && cards.length > 1) {
    if (cards.some(card => card.dataset.mosaic)) {
      batches = cards.map(card => [card]);
    } else {
      batches = [];
      let start = 0;
      if (cards.length % 2) { batches.push(cards.slice(0,1)); start = 1; }
      for (; start < cards.length; start += 2) batches.push(cards.slice(start,start+2));
    }
  }
  for (const batch of batches) {
    const total = width - (batch.length - 1) * gap - 0.1;
    const a = batch.map(card => +card.dataset.a);
    const b = batch.map(card => +card.dataset.b);
    const height = (total + b.reduce((sum,value,i) => sum + value/a[i],0)) /
      a.reduce((sum,value) => sum + 1/value,0);
    batch.forEach((card,i) => {
      const w = (height-b[i])/a[i];
      card.style.width = w + 'px';
      card.style.height = height + 'px';
      if (card.dataset.mosaic) {
        const tiles = JSON.parse(card.dataset.tiles);
        const cols = +card.dataset.mosaicColumns;
        [...card.children].forEach((line,j) => {
          const ratios = tiles.slice(j*cols,(j+1)*cols).map(tile => tile.ratio);
          line.style.height = (w-(ratios.length-1)*tileGap)/ratios.reduce((sum,r) => sum+r,0) + 'px';
        });
      }
    });
  }
}
const rows = [...document.querySelectorAll('.smart-row')];
const observer = new ResizeObserver(entries => entries.forEach(entry => layoutRow(entry.target)));
rows.forEach(row => { layoutRow(row); observer.observe(row); });
window.addEventListener('resize', () => rows.forEach(layoutRow));

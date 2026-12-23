async function copyFrame(card, label) {
  const text = `${card.dataset.frame} · ${card.dataset.title}`;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.append(field);
    field.select();
    const copied = document.execCommand('copy');
    field.remove();
    if (!copied) return;
  }
  const original = label.dataset.originalText || label.textContent;
  label.dataset.originalText = original;
  label.textContent = 'Скопировано';
  label.classList.add('is-copied');
  clearTimeout(label.copyTimer);
  label.copyTimer = setTimeout(() => {
    label.textContent = original;
    label.classList.remove('is-copied');
  }, 1100);
}

document.addEventListener('click', event => {
  const label = event.target.closest('.pin__tag');
  const card = label?.closest('[data-frame]');
  if (!card) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  copyFrame(card, label);
}, true);

const auditEntries = document.querySelector('#selection-list');
for (const card of document.querySelectorAll('.gallery [data-frame]')) {
  const entry = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = `${card.dataset.frame} · ${card.dataset.title}`;
  button.addEventListener('click', () => card.closest('.pin').dispatchEvent(new CustomEvent('lightbox:open', {bubbles:true,detail:button})));
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'copy-frame';
  copy.textContent = 'Скопировать';
  copy.addEventListener('click', () => copyFrame(card, copy));
  const link = document.createElement('a');
  link.className = 'selection__source';
  link.href = card.dataset.source;
  link.textContent = card.dataset.sourceKind === 'telegram' ? 'Telegram ↗' : card.dataset.sourceKind === 'local' ? 'Оригинал ↗' : 'Figma ↗';
  entry.append(button, copy, link);
  auditEntries.append(entry);
}

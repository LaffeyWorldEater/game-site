// ========== ПОИСК ПО КАТАЛОГУ ==========
document.addEventListener('DOMContentLoaded', () => {
  const input  = document.getElementById('searchInput');
  const grid   = document.getElementById('gamesGrid');
  const empty  = document.getElementById('emptyState');
  const count  = document.getElementById('resultsCount');

  // Если на странице нет поиска — выходим (чтобы файл можно было подключать на любых страницах)
  if (!input || !grid) return;

  const cards = Array.from(grid.querySelectorAll('.card'));

  // Запоминаем оригинальные заголовки, чтобы корректно сбрасывать подсветку
  const originalTitles = cards.map(c => c.querySelector('.card-title').textContent);

  // Подсветка совпадения в заголовке
  function highlight(text, query) {
    if (!query) return text;
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return text;
    return (
      text.slice(0, idx) +
      '<mark>' + text.slice(idx, idx + query.length) + '</mark>' +
      text.slice(idx + query.length)
    );
  }

  function update() {
    const q = input.value.trim().toLowerCase();
    let visible = 0;

    cards.forEach((card, i) => {
      const title = card.dataset.title.toLowerCase();
      const genre = card.dataset.genre.toLowerCase();
      const match = title.includes(q) || genre.includes(q);

      card.style.display = match ? '' : 'none';
      if (match) visible++;

      // Подсветка заголовка
      card.querySelector('.card-title').innerHTML = highlight(originalTitles[i], q);
    });

    // Пустое состояние и счётчик
    empty.classList.toggle('visible', visible === 0);
    count.textContent = visible === 0
      ? ''
      : `Найдено игр: ${visible} из ${cards.length}`;
  }

  // Мгновенная реакция на каждый ввод
  input.addEventListener('input', update);
  update();
});

// ========== ПОИСК ПО КАТАЛОГУ ==========
document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('searchInput');
  const grid  = document.getElementById('gamesGrid');
  const empty = document.getElementById('emptyState');
  const count = document.getElementById('resultsCount');

  if (!input || !grid) return;

  const cards = Array.from(grid.querySelectorAll('.card'));
  const originalTitles = cards.map(c => c.querySelector('.card-title').textContent);

  function highlight(text, query) {
    if (!query) return text;
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return text;
    return text.slice(0, idx)
      + '<mark>' + text.slice(idx, idx + query.length) + '</mark>'
      + text.slice(idx + query.length);
  }

  function update() {
    const q = input.value.trim().toLowerCase();
    let visible = 0;

    cards.forEach((card, i) => {
      const title = card.dataset.title.toLowerCase();
      const genre = card.dataset.genre.toLowerCase();
      const match = title.includes(q) || genre.includes(q);

      card.style.display = match ? '' : 'none';
      if (match) visible++;
      card.querySelector('.card-title').innerHTML = highlight(originalTitles[i], q);
    });

    empty.classList.toggle('visible', visible === 0);
    count.textContent = visible === 0 ? '' : `Найдено игр: ${visible} из ${cards.length}`;
  }

  input.addEventListener('input', update);
  update();
});

// ========== ФОРМА ПОКУПКИ ==========
document.addEventListener('DOMContentLoaded', () => {
  const form      = document.getElementById('buyForm');
  const select    = document.getElementById('gameSelect');
  const qty       = document.getElementById('qtyInput');
  const totalEl   = document.getElementById('totalPrice');
  const messageEl = document.getElementById('formMessage');

  if (!form || !select || !qty) return;

  const formatPrice = n => n.toLocaleString('ru-RU') + ' ₽';

  function recalc() {
    const price = Number(select.value) || 0;
    const cnt   = Math.max(1, Number(qty.value) || 1);
    totalEl.textContent = formatPrice(price * cnt);
    messageEl.classList.remove('success');
    messageEl.textContent = '';
  }

  select.addEventListener('change', recalc);
  qty.addEventListener('input', recalc);

  form.addEventListener('submit', e => {
    e.preventDefault();
    const price = Number(select.value);
    const cnt   = Number(qty.value);
    if (!price || !cnt) return;

    const gameTxt = select.options[select.selectedIndex].text.split(' — ')[0];
    messageEl.textContent =
      `✅ Куплено: ${gameTxt} × ${cnt}. Итого ${formatPrice(price * cnt)}.`;
    messageEl.classList.add('success');
  });

  recalc();
});

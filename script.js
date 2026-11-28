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

// ========== ФОРМА ПОКУПКИ ==========
document.addEventListener('DOMContentLoaded', () => {
  const form      = document.getElementById('buyForm');
  const select    = document.getElementById('gameSelect');
  const qty       = document.getElementById('qtyInput');
  const totalEl   = document.getElementById('totalPrice');
  const messageEl = document.getElementById('formMessage');

  if (!form || !select || !qty) return;

  const MIN = 1;
  const MAX = 99;
  const formatPrice = n => n.toLocaleString('ru-RU') + ' ₽';

  // Оставляем только цифры и убираем ведущие нули
  function sanitize(value) {
    let digits = value.replace(/\D/g, '');     // "1a.5" -> "15", "0.5" -> "05"
    digits = digits.replace(/^0+/, '');        // "05" -> "5", "000" -> ""
    return digits;
  }

  // Приводим к допустимому диапазону (для blur/submit)
  function clamp(value) {
    const n = parseInt(value, 10);
    if (isNaN(n)) return MIN;
    return Math.min(MAX, Math.max(MIN, n));
  }

  function recalc() {
    const price = Number(select.value) || 0;
    const cnt   = clamp(qty.value);
    totalEl.textContent = formatPrice(price * cnt);
    messageEl.classList.remove('success');
    messageEl.textContent = '';
  }

  // Фильтр на каждый ввод — десятичные и 0 не пройдут
  qty.addEventListener('input', () => {
    const clean = sanitize(qty.value);
    if (qty.value !== clean) qty.value = clean;
    recalc();
  });

  // Если поле осталось пустым/нулевым — восстанавливаем 1
  qty.addEventListener('blur', () => {
    qty.value = clamp(qty.value);
    recalc();
  });

  select.addEventListener('change', recalc);

  form.addEventListener('submit', e => {
    e.preventDefault();

    qty.value = clamp(qty.value);           // окончательная валидация
    const price = Number(select.value);
    const cnt   = Number(qty.value);
    if (!price) return;

    const gameTxt = select.options[select.selectedIndex].text.split(' — ')[0];
    messageEl.textContent =
      `✅ Куплено: ${gameTxt} × ${cnt}. Итого ${formatPrice(price * cnt)}.`;
    messageEl.classList.add('success');
  });

  recalc();
});

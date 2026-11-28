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

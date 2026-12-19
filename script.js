// ==========================================
// ЕДИНЫЙ ИСТОЧНИК ПРАВДЫ
// Меняешь здесь — каталог и форма синхронизируются сами
// ==========================================
const GAMES = [
  { id: 'star-odyssey', title: 'Star Odyssey', genre: 'Космическая RPG', price: 1990, cover: '🚀' },
  { id: 'dark-realm',   title: 'Dark Realm',   genre: 'Фэнтези-экшен',   price: 2490, cover: '🗡️' },
  { id: 'turbo-rush',   title: 'Turbo Rush',   genre: 'Гонки',           price: 1290, cover: '🏎️' },
];

const fmt = n => Number(n).toLocaleString('ru-RU') + ' ₽';

// ==========================================
// КАТАЛОГ — рендер карточек из GAMES
// ==========================================
function renderCatalog() {
  const grid = document.getElementById('gamesGrid');
  if (!grid) return;

  grid.innerHTML = GAMES.map(g => `
    <article class="card" data-title="${g.title}" data-genre="${g.genre}" data-id="${g.id}">
      <div class="card-cover">${g.cover}</div>
      <div class="card-body">
        <h3 class="card-title">${g.title}</h3>
        <span class="card-genre">${g.genre}</span>
        <div class="card-footer">
          <span class="price">${fmt(g.price)}</span>
          <button class="btn btn-primary" data-buy="${g.id}">Купить</button>
        </div>
      </div>
    </article>
  `).join('');
}

// ==========================================
// ПОИСК ПО КАТАЛОГУ
// ==========================================
function initSearch() {
  const input = document.getElementById('searchInput');
  const grid  = document.getElementById('gamesGrid');
  const empty = document.getElementById('emptyState');
  const count = document.getElementById('resultsCount');
  if (!input || !grid) return;

  const cards = Array.from(grid.querySelectorAll('.card'));
  const originals = cards.map(c => c.querySelector('.card-title').textContent);

  function highlight(text, q) {
    if (!q) return text;
    const i = text.toLowerCase().indexOf(q.toLowerCase());
    if (i === -1) return text;
    return text.slice(0, i) +
           '<mark>' + text.slice(i, i + q.length) + '</mark>' +
           text.slice(i + q.length);
  }

  function update() {
    const q = input.value.trim().toLowerCase();
    let visible = 0;

    cards.forEach((card, i) => {
      const title = (card.dataset.title || '').toLowerCase();
      const genre = (card.dataset.genre || '').toLowerCase();
      const match = !q || title.includes(q) || genre.includes(q);

      card.style.display = match ? '' : 'none';
      if (match) visible++;
      card.querySelector('.card-title').innerHTML = highlight(originals[i], q);
    });

    empty.classList.toggle('visible', visible === 0);
    count.textContent = visible === 0
      ? ''
      : `Найдено игр: ${visible} из ${cards.length}`;
  }

  input.addEventListener('input', update);
  update();
}

// ==========================================
// КНОПКА «КУПИТЬ» В КАТАЛОГЕ → В ФОРМУ С ПРЕДВЫБОРОМ
// ==========================================
function initBuyButtons() {
  const grid = document.getElementById('gamesGrid');
  if (!grid) return;

  grid.addEventListener('click', e => {
    const btn = e.target.closest('[data-buy]');
    if (btn) {
      location.href = `form.html?game=${encodeURIComponent(btn.dataset.buy)}`;
    }
  });
}

// ==========================================
// ФОРМА ПОКУПКИ — select заполняется из того же GAMES
// ==========================================
function initForm() {
  const form      = document.getElementById('buyForm');
  const select    = document.getElementById('gameSelect');
  const qty       = document.getElementById('qtyInput');
  const totalEl   = document.getElementById('totalPrice');
  const messageEl = document.getElementById('formMessage');
  if (!form || !select || !qty) return;

  // Заполняем <select> из GAMES (а не из HTML!)
  select.innerHTML =
    '<option value="" disabled selected>— Выберите игру —</option>' +
    GAMES.map(g =>
      `<option value="${g.price}" data-id="${g.id}">${g.title} — ${fmt(g.price)}</option>`
    ).join('');

  // Предвыбор, если пришли с каталога (?game=id)
  const params = new URLSearchParams(location.search);
  const gameId = params.get('game');
  if (gameId) {
    const game = GAMES.find(g => g.id === gameId);
    if (game) select.value = game.price;
  }

  const MIN = 1, MAX = 99;

  function sanitize(v) {
    return v.replace(/\D/g, '').replace(/^0+/, '');
  }
  function clamp(v) {
    const n = parseInt(v, 10);
    return isNaN(n) ? MIN : Math.min(MAX, Math.max(MIN, n));
  }
  function recalc() {
    const price = Number(select.value) || 0;
    const cnt   = clamp(qty.value);
    totalEl.textContent = fmt(price * cnt);
    messageEl.textContent = '';
    messageEl.classList.remove('success');
  }

  qty.addEventListener('input', () => {
    const clean = sanitize(qty.value);
    if (qty.value !== clean) qty.value = clean;
    recalc();
  });

  qty.addEventListener('blur', () => {
    qty.value = clamp(qty.value);
    recalc();
  });

  select.addEventListener('change', recalc);

  form.addEventListener('submit', e => {
    e.preventDefault();
    qty.value = clamp(qty.value);

    const price = Number(select.value);
    const cnt   = Number(qty.value);
    if (!price) return; // placeholder

    const gameTxt = select.options[select.selectedIndex].text.split(' — ')[0];
    messageEl.textContent =
      `✅ Куплено: ${gameTxt} × ${cnt}. Итого ${fmt(price * cnt)}.`;
    messageEl.classList.add('success');
  });

  recalc();
}

// ==========================================
// СТАРТ — порядок важен: сначала рендер, потом поиск
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  renderCatalog();
  initSearch();
  initBuyButtons();
  initForm();
});

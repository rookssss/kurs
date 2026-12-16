'use strict';
/* ---------- Безопасный localStorage ---------- */
const store = {
  get(k, fb) {
    try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? fb : v; }
    catch { return fb; }
  },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  raw(k) { try { return localStorage.getItem(k); } catch { return null; } },
  setRaw(k, v) { try { localStorage.setItem(k, v); } catch {} }
};

/* ---------- Экранирование ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

/* ============================================================
   ТОВАР
   ============================================================ */
function initProduct() {
  if (!$('#productLayout')) return;

  const id = new URLSearchParams(location.search).get('id');
  const p = PRODUCTS.find(x => x.id === id) || PRODUCTS[0];

  if (!id || id !== p.id) history.replaceState(null, '', `?id=${p.id}`);
  document.title = p.name + ' — YAKUTZA';

  $('#productCategory').textContent = p.categoryLabel || '';
  $('#productTitle').textContent = p.name;
  $('#productPrice').textContent = fmt(p.price);
  $('#productDescription').textContent = p.description || '';

  const gm = $('#galleryMain');
  const gt = $('#galleryThumbs');
  let currentImages = [];

  function setGallery(images) {
    currentImages = images && images.length ? images : ['[Фото товара]'];
    gm.innerHTML = currentImages[0].startsWith('[')
      ? esc(currentImages[0])
      : `<img src="${esc(currentImages[0])}" alt="${esc(p.name)}" loading="lazy">`;
    gt.innerHTML = currentImages.map((src, i) =>
      `<div class="gallery-thumb ${i === 0 ? 'active' : ''}" data-i="${i}">
         ${src.startsWith('[') ? esc(src) : `<img src="${esc(src)}" alt="${esc(p.name)} — ${i + 1}" loading="lazy">`}
       </div>`
    ).join('');
  }

  function showImg(i) {
    const src = currentImages[i] || currentImages[0];
    gm.innerHTML = src.startsWith('[')
      ? esc(src)
      : `<img src="${esc(src)}" alt="${esc(p.name)}" loading="lazy">`;
    $$('.gallery-thumb', gt).forEach((t, k) => t.classList.toggle('active', k === i));
  }

  gt.addEventListener('click', e => {
    const t = e.target.closest('.gallery-thumb');
    if (t) showImg(+t.dataset.i);
  });

  let selectedColor = null;
  const colorsWrap = $('#productColors');
  const colorsList = $('#colorsList');
  const colorLabel = $('#selectedColorLabel');

  if (p.colors && p.colors.length && colorsWrap && colorsList) {
    colorsWrap.style.display = 'block';
    selectedColor = p.colors[0].label;
    if (colorLabel) colorLabel.textContent = selectedColor;

    colorsList.innerHTML = p.colors.map((c, i) => `
      <button class="color-swatch ${i === 0 ? 'selected' : ''}"
              data-color="${esc(c.label)}" data-i="${i}" type="button"
              title="${esc(c.label)}" aria-label="${esc(c.label)}"
              style="--sw:${esc(c.swatch || '#ddd')}"></button>
    `).join('');

    colorsList.addEventListener('click', e => {
      const b = e.target.closest('.color-swatch');
      if (!b) return;
      $$('.color-swatch', colorsList).forEach(x => x.classList.remove('selected'));
      b.classList.add('selected');
      selectedColor = b.dataset.color;
      if (colorLabel) colorLabel.textContent = selectedColor;
      setGallery(p.colors[+b.dataset.i].images);
    });

    setGallery(p.colors[0].images);
  } else {
    if (colorsWrap) colorsWrap.style.display = 'none';
    setGallery(p.images || ['[Фото товара]']);
  }

  let selectedSize = null;
  const sl = $('#sizesList');
  sl.innerHTML = p.sizes.map(s =>
    `<button class="size-btn" data-s="${esc(s)}" type="button">${esc(s)}</button>`
  ).join('');

  sl.addEventListener('click', e => {
    const b = e.target.closest('.size-btn');
    if (!b) return;
    $$('.size-btn', sl).forEach(x => x.classList.remove('selected'));
    b.classList.add('selected');
    selectedSize = b.dataset.s;
  });

  $('#productAddBtn')?.addEventListener('click', () => {
    if (p.sizes.length > 1 && !selectedSize) return showToast('Выберите размер');
    addToCart(p.name, p.price, selectedSize || p.sizes[0], selectedColor || '');
    openDrawer($('#cartDrawer'), $('#overlay'));
  });
}
/* ---------- Товары ---------- */
const PRODUCTS = [
  {
    id: 'p1',
    name: 'Худи Yakutza',
    price: 7500,
    category: 'clothing',
    categoryLabel: 'Одежда',
    isNew: true,
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Плотное худи с капюшоном и карманом-кенгуру. Логотип yakutza® на груди. Мягкий футер, свободная посадка.',
    colors: [
      { label: 'Чёрный',  swatch: '#111111', images: ['images/hoodie-black.jpg'] },
      { label: 'Голубой', swatch: '#BFE3F5', images: ['images/hoodie-blue.jpg'] },
      { label: 'Серый',   swatch: '#C9C9C9', images: ['images/hoodie-grey.jpg'] },
      { label: 'Жёлтый',  swatch: '#F7E7A6', images: ['images/hoodie-yellow.jpg'] }
    ]
  },
  {
    id: 'p2',
    name: 'Лонгслив PLACE OF COLD',
    price: 6200,
    category: 'clothing',
    categoryLabel: 'Одежда',
    isNew: true,
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Плотный хлопок, свободный крой. На груди — логотип yakutza®, на спине — графика «PLACE OF COLD» с северным оленем.',
    colors: [
      { label: 'Белый',   swatch: '#FFFFFF', images: ['images/longsleeve-white-front.jpg', 'images/longsleeve-white-back.jpg'] },
      { label: 'Голубой', swatch: '#BFE3F5', images: ['images/longsleeve-blue-front.jpg',  'images/longsleeve-blue-back.jpg'] },
      { label: 'Чёрный',  swatch: '#111111', images: ['images/longsleeve-black-front.jpg', 'images/longsleeve-black-back.jpg'] },
      { label: 'Розовый', swatch: '#F6C6D8', images: ['images/longsleeve-pink-front.jpg',  'images/longsleeve-pink-back.jpg'] }
    ]
  },
  {
    id: 'p3',
    name: 'Лонгслив Washed',
    price: 6600,
    category: 'clothing',
    categoryLabel: 'Одежда',
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Варёный хлопок, эффект поношенности. Лаконичный логотип yakutza® на груди.',
    colors: [
      { label: 'Серый', swatch: '#6E6E6E', images: ['images/longsleeve-grey-front.jpg', 'images/longsleeve-grey-back.jpg'] },
      { label: 'Красный', swatch: '#ca4b4b', images: ['images/longsleeve-red-front.jpg', 'images/longsleeve-red-back.jpg'] }
    ]
  },
  {
    id: 'p4',
    name: 'Худи Place of cold',
    price: 6700,
    category: 'clothing',
    categoryLabel: 'Одежда',
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Плотный хлопок, свободный крой. Лаконичный логотип yakutza® на груди.',
    colors: [
      { label: 'Бордовый', swatch: '#5A1A2B', images: ['images/hoodie-burgundy-front.jpg', 'images/hoodie-burgundy-back.jpg'] }
    ]
  },
   {
    id: 'p5',
    name: 'Худи на молнии PLACE OF COLD',
    price: 8900,
    category: 'clothing',
    categoryLabel: 'Одежда',
    isNew: true,
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Худи на молнии с капюшоном. Логотип yakutza® на капюшоне, на спине — парная графика «PLACE OF COLD» с оленями и звездой. Плотный футер, свободная посадка.',
    colors: [
      {
        label: 'Чёрный',
        swatch: '#111111',
        images: [
          'images/ziphoodie-black-front.jpg',
          'images/ziphoodie-black-back.jpg',
          'images/ziphoodie-black-set.jpg'
        ]
      }
    ]
  },
  {
    id: 'p6',
    name: 'Лонгслив THE POLAR STAR',
    price: 6400,
    category: 'clothing',
    categoryLabel: 'Одежда',
    isNew: true,
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Плотный хлопок, свободный крой. На груди — логотип yakutza® и звезда, на спине — крупный принт «THE POLAR STAR» с описанием. Полярная звезда — символ ориентации и традиций саха.',
    colors: [
      {
        label: 'Чёрный',
        swatch: '#111111',
        images: [
          'images/polar-black-front.jpg',
          'images/polar-black-back.jpg',
          'images/polar-black-detail.jpg'
        ]
      },
      {
        label: 'Белый',
        swatch: '#FFFFFF',
        images: [
          'images/polar-white-front.jpg',
          'images/polar-white-back.jpg'
        ]
      }
    ]
  },
  {
    id: 'p6',
    name: 'Свитшот Yakutza Style',
    price: 7900,
    category: 'clothing',
    categoryLabel: 'Одежда',
    isNew: true,
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Свитшот на молнии с высоким воротом-стойкой. На груди — надпись курсивом «Yakutza Style». Свободный крой, мягкий футер.',
    colors: [
      {
        label: 'Чёрный',
        swatch: '#111111',
        images: [
          'images/halfzip-black-front.jpg',
          'images/halfzip-black-back.jpg',
          'images/halfzip-black-set.jpg'
        ]
      }
    ]
  },
  {
    id: 'p7',
    name: 'Футболка PLACE OF COLD',
    price: 4200,
    category: 'clothing',
    categoryLabel: 'Одежда',
    isNew: true,
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Плотный хлопок, свободный крой. На груди — логотип yakutza® со слоганом и звездой, на спине — крупный принт «PLACE OF COLD» с северным орнаментом.',
    colors: [
      {
        label: 'Белый',
        swatch: '#FFFFFF',
        images: [
          'images/tshirt-white-front.jpg',
          'images/tshirt-white-back.jpg'
        ]
      },
      {
        label: 'Чёрный',
        swatch: '#111111',
        images: [
          'images/tshirt-black-front.jpg',
          'images/tshirt-black-back.jpg'
        ]
      }
    ]
  },
  {
    id: 'p8',
    name: 'Худи Washed PLACE OF COLD',
    price: 8500,
    category: 'clothing',
    categoryLabel: 'Одежда',
    isNew: true,
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Варёное худи с эффектом поношенности. Логотип yakutza® на капюшоне, на спине — парная графика «PLACE OF COLD» с оленями. Плотный футер, свободный крой.',
    colors: [
      {
        label: 'Графитовый',
        swatch: '#5B4A52',
        images: [
          'images/hoodie-washed-front.jpg',
          'images/hoodie-washed-back.jpg'
        ]
      }
    ]
  },
  {
    id: 'p9',
    name: 'Худи на молнии Stars',
    price: 8900,
    category: 'clothing',
    categoryLabel: 'Одежда',
    isNew: true,
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Чёрное худи на молнии. Логотип yakutza® на капюшоне, на спине — круг из 12 звёзд (северное небо) и логотип. Плотный футер.',
    colors: [
      {
        label: 'Чёрный',
        swatch: '#111111',
        images: [
          'images/ziphoodie-stars-front.jpg',
          'images/ziphoodie-stars-back.jpg'
        ]
      }
    ]
  }
];

/* ---------- Утилиты ---------- */
const fmt = v => v.toLocaleString('ru-RU') + ' ₽';
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Состояние ---------- */
let cart = store.get('yakutza_cart', []);
let user = store.get('yakutza_user', null);
let pendingCheckout = false;

/* ============================================================
   ШАБЛОНЫ
   ============================================================ */
const HEADER_HTML = `
<header>
  <div class="header-inner">
    <a href="index.html" class="logo" aria-label="Yakutza — на главную">
  <img src="images/logo-black.jpg" alt="Yakutza" class="logo-light">
  <img src="images/logo-white.jpg" alt="Yakutza" class="logo-dark">
</a>
    <button class="burger" id="burgerBtn" aria-label="Меню" aria-expanded="false">☰</button>
    <nav class="main-nav" id="mainNav">
      <div>
        <a href="catalog.html" class="nav-link">Каталог ▾</a>
        <div class="dropdown">
  <a href="catalog.html?cat=clothing">Одежда</a>
  <a href="catalog.html?cat=new">Новинки</a>
</div>
      </div>
      <div><a href="index.html#about" class="nav-link">О бренде</a></div>
      <div><a href="catalog.html?cat=accessories" class="nav-link">Аксессуары</a></div>
    </nav>
    <div class="header-actions">
      <button class="theme-toggle" id="themeToggle" aria-label="Переключить тему">
        <span class="icon-moon">☾</span><span class="icon-sun">☀</span>
      </button>
      <button class="icon-btn" id="authBtn" type="button"><span class="label">Войти</span></button>
      <button class="icon-btn" id="cartBtn" type="button">
        <span class="label">Корзина</span>
        <span class="cart-count" id="cartCount">0</span>
      </button>
    </div>
  </div>
</header>`;

const FOOTER_HTML = `
<footer class="site-footer">
  <div class="footer-top">
    <div class="footer-col footer-brand">
      <a href="index.html" class="footer-logo" aria-label="Yakutza">
  <img src="images/logo-white.jpg" alt="Yakutza">
</a>
      <p class="footer-tagline">Якут за стиль. Современная одежда с северным характером и орнаментами предков.</p>
      <div class="footer-socials">
        <a href="https://instagram.com/yakutza" target="_blank" rel="noopener">Instagram</a>
        <a href="#">Telegram</a>
        <a href="#">VK</a>
      </div>
    </div>
    <div class="footer-col">
      <h4>Каталог</h4>
      <ul>
        <li><a href="catalog.html?cat=clothing">Одежда</a></li>
        <li><a href="catalog.html?cat=outerwear">Верхняя одежда</a></li>
        <li><a href="catalog.html?cat=accessories">Аксессуары</a></li>
        <li><a href="catalog.html?cat=jewelry">Украшения</a></li>
        <li><a href="catalog.html?cat=new">Новинки</a></li>
      </ul>
    </div>
    <div class="footer-col">
      <h4>Помощь</h4>
      <ul>
        <li><a href="#">Доставка и оплата</a></li>
        <li><a href="#">Возврат и обмен</a></li>
        <li><a href="#">Таблица размеров</a></li>
        <li><a href="#">Уход за изделиями</a></li>
        <li><a href="#">FAQ</a></li>
      </ul>
    </div>
    <div class="footer-col">
      <h4>Контакты</h4>
      <ul class="footer-contacts">
        <li><span class="contact-label">Адрес</span><span>г. Якутск, Республика Саха</span></li>
        <li><span class="contact-label">Email</span><a href="mailto:hello@yakutza.ru">hello@yakutza.ru</a></li>
        <li><span class="contact-label">Телефон</span><a href="tel:+74112000000">+7 (4112) 00-00-00</a></li>
        <li><span class="contact-label">Режим</span><span>Пн–Пт, 10:00–19:00</span></li>
      </ul>
    </div>
    <div class="footer-col footer-newsletter">
      <h4>Подписка</h4>
      <p>Узнавайте о новинках первыми.</p>
      <form class="newsletter-form" id="newsletterForm">
        <input type="email" placeholder="Ваш email" required aria-label="Email">
        <button type="submit" aria-label="Подписаться">→</button>
      </form>
      <p class="newsletter-msg" id="newsletterMsg"></p>
    </div>
  </div>
  <div class="footer-bottom">
    <p>© 2025 Yakutza. Все права защищены.</p>
    <div class="footer-legal">
      <a href="#">Политика конфиденциальности</a>
      <a href="#">Публичная оферта</a>
      <a href="#">Соглашение</a>
    </div>
  </div>
</footer>`;

const OVERLAYS_HTML = `
<div class="overlay" id="overlay"></div>

<aside class="cart-drawer" id="cartDrawer" role="dialog" aria-modal="true" aria-label="Корзина">
  <div class="cart-header">
    <h2>Корзина</h2>
    <button class="close-btn" id="closeCart" aria-label="Закрыть">✕</button>
  </div>
  <div class="cart-body" id="cartBody"></div>
  <div class="cart-footer">
    <div class="cart-total"><span>Итого</span><strong id="cartTotal">0 ₽</strong></div>
    <button class="checkout-btn" id="checkoutBtn" type="button">Оформить заказ</button>
  </div>
</aside>

<div class="auth-modal" id="authModal" role="dialog" aria-modal="true" aria-label="Авторизация">
  <button class="close-btn" id="closeAuth" aria-label="Закрыть">✕</button>
  <h2>YAKUTZA</h2>
  <p class="auth-sub">Войдите или создайте аккаунт</p>
  <div class="auth-tabs">
    <div class="auth-tab active" data-tab="login">Вход</div>
    <div class="auth-tab" data-tab="register">Регистрация</div>
  </div>
  <form id="loginForm">
    <div class="form-field"><label>Email</label><input type="email" required placeholder="you@example.com"></div>
    <div class="form-field"><label>Пароль</label><input type="password" required placeholder="••••••••"></div>
    <button type="submit" class="auth-submit">Войти</button>
    <p class="auth-msg" id="loginMsg"></p>
  </form>
  <form id="registerForm" style="display:none">
    <div class="form-field"><label>Имя</label><input type="text" required placeholder="Ваше имя"></div>
    <div class="form-field"><label>Email</label><input type="email" required placeholder="you@example.com"></div>
    <div class="form-field"><label>Пароль</label><input type="password" required minlength="6" placeholder="Минимум 6 символов"></div>
    <button type="submit" class="auth-submit">Создать аккаунт</button>
    <p class="auth-msg" id="registerMsg"></p>
  </form>
</div>

<div class="toast" id="toast" role="status" aria-live="polite"></div>`;

/* ============================================================
   ИНИЦИАЛИЗАЦИЯ
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {

  /* 1. Инъекция общих блоков */
  const headerSlot = document.getElementById('site-header');
  if (headerSlot) headerSlot.insertAdjacentHTML('afterbegin', HEADER_HTML);

  const footerSlot = document.getElementById('site-footer');
  if (footerSlot) footerSlot.insertAdjacentHTML('afterbegin', FOOTER_HTML);

  const overlaysSlot = document.getElementById('site-overlays');
  if (overlaysSlot) overlaysSlot.insertAdjacentHTML('afterbegin', OVERLAYS_HTML);

  /* 2. Кэш DOM */
  const el = {
    overlay: $('#overlay'),
    cartDrawer: $('#cartDrawer'),
    cartBody: $('#cartBody'),
    cartTotal: $('#cartTotal'),
    cartCount: $('#cartCount'),
    authModal: $('#authModal')
  };

  /* 3. Модули */
  initTheme();
  initBurger();
  initStickyHeader();
  initPanels(el);
  initAuth(el);
  initCart(el);
  initNewsletter();
  updateAuthButton();

  /* 4. Главная */
  const homeGrid = $('#homeGrid');
  if (homeGrid) {
    homeGrid.innerHTML = PRODUCTS
      .filter(p => p.category === 'clothing' || p.category === 'outerwear')
      .slice(0, 4)
      .map(cardHTML).join('');
  }
    /* Instagram-сетка: случайные 6 фото из товаров */
  const instaGrid = $('#instaGrid');
  if (instaGrid) {
    // Собираем все доступные фото из всех цветов всех товаров
    const allPhotos = [];
    PRODUCTS.forEach(p => {
      if (p.colors && p.colors.length) {
        p.colors.forEach(c => {
          if (c.images && c.images.length) {
            // Берем только front-фото, чтобы не было дублей спереди/сзади
            allPhotos.push(c.images[0]);
          }
        });
      } else if (p.images && p.images.length) {
        allPhotos.push(p.images[0]);
      }
    });

    // Перемешиваем (Fisher–Yates) и берем 6 уникальных
    for (let i = allPhotos.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allPhotos[i], allPhotos[j]] = [allPhotos[j], allPhotos[i]];
    }
    const picked = allPhotos.slice(0, 6);

    // Если фото меньше 6 — добиваем повторно (хотя у вас их > 10)
    while (picked.length < 6 && allPhotos.length) {
      picked.push(allPhotos[picked.length % allPhotos.length]);
    }

    instaGrid.innerHTML = picked.map(src => `
      <a href="https://instagram.com/yakutza" target="_blank" rel="noopener" class="insta-item">
        <img src="${esc(src)}" alt="Yakutza в Instagram" loading="lazy">
      </a>
    `).join('');
  }
      const homeBest = $('#homeBest');
  if (homeBest) {
    const best = PRODUCTS.slice(0, 3);
    homeBest.innerHTML = best.map(p => {
      const html = cardHTML(p);
      return html.replace('class="card"', 'class="card bestseller"');
    }).join('');
  }

  /* CTA-форма */
  $('#ctaForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const msg = $('#ctaMsg');
    if (msg) {
      msg.textContent = 'Готово! Промокод отправим на email ✓';
      setTimeout(() => msg.textContent = '', 4000);
    }
    e.target.reset();
  });
  /* 5. Страничные модули */
  initSlider();
  initCatalog();
  initProduct();
  initAccount(el);

  /* 6. Делегирование "+ В корзину" */
  document.addEventListener('click', e => {
    const b = e.target.closest('button[data-add]');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    const p = PRODUCTS.find(x => x.id === b.dataset.add);
    if (p) {
      addToCart(p.name, p.price, p.sizes[0]);
      openDrawer(el.cartDrawer, el.overlay);
    }
  });

  /* 7. Рендер корзины */
  renderCart(el);
});

/* ============================================================
   ТЕМА
   ============================================================ */
function applyTheme(theme) {
  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#0E0E0E' : '#FFFFFF');
  store.setRaw('yakutza_theme', theme);
}

function initTheme() {
  const toggle = document.getElementById('themeToggle');

  toggle?.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    applyTheme(isDark ? 'light' : 'dark');
  });

  window.addEventListener('storage', (e) => {
    if (e.key === 'yakutza_theme') {
      applyTheme(e.newValue === 'dark' ? 'dark' : 'light');
    }
  });

  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener?.('change', (e) => {
    const saved = store.raw('yakutza_theme');
    if (saved !== 'dark' && saved !== 'light') {
      applyTheme(e.matches ? 'dark' : 'light');
    }
  });
}

/* ============================================================
   STICKY HEADER
   ============================================================ */
function initStickyHeader() {
  const header = document.querySelector('header');
  if (!header) return;

  let ticking = false;

  function update() {
    header.classList.toggle('scrolled', window.scrollY > 8);
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });

  update();
}

/* ============================================================
   БУРГЕР
   ============================================================ */
function initBurger() {
  const btn = $('#burgerBtn');
  const nav = $('#mainNav');
  btn?.addEventListener('click', () => {
    const open = nav.classList.toggle('mobile-open');
    btn.setAttribute('aria-expanded', open);
  });
  $$('nav.main-nav > div').forEach(item => {
    const link = item.querySelector('.nav-link');
    link?.addEventListener('click', e => {
      if (window.innerWidth <= 768 && item.querySelector('.dropdown')) {
        e.preventDefault();
        item.classList.toggle('mobile-open');
      }
    });
  });
  $$('nav.main-nav a:not(.nav-link)').forEach(l => l.addEventListener('click', () => {
    if (window.innerWidth <= 768) {
      nav?.classList.remove('mobile-open');
      btn?.setAttribute('aria-expanded', 'false');
    }
  }));
}

/* ============================================================
   ПАНЕЛИ
   ============================================================ */
let lastFocus = null;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function lockScroll(on) {
  document.body.style.overflow = on ? 'hidden' : '';
}
function openDrawer(drawer, overlay) {
  if (!drawer) return;
  lastFocus = document.activeElement;
  drawer.classList.add('open');
  overlay?.classList.add('show');
  lockScroll(true);
}
function closeAll(el) {
  el.cartDrawer?.classList.remove('open');
  el.authModal?.classList.remove('open');
  el.overlay?.classList.remove('show');
  lockScroll(false);
  if (lastFocus && document.body.contains(lastFocus)) lastFocus.focus();
  lastFocus = null;
}
function initPanels(el) {
  $('#cartBtn')?.addEventListener('click', () => openDrawer(el.cartDrawer, el.overlay));
  $('#closeCart')?.addEventListener('click', () => closeAll(el));
  $('#closeAuth')?.addEventListener('click', () => closeAll(el));
  el.overlay?.addEventListener('click', () => closeAll(el));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeAll(el);
  });
}

/* ============================================================
   TOAST
   ============================================================ */
let toastTimer;
function showToast(text) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = text;
  t.classList.remove('show');
  void t.offsetWidth;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

/* ============================================================
   КОРЗИНА
   ============================================================ */
function saveCart() {
  store.set('yakutza_cart', cart);
}
function renderCart(el) {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  if (el.cartCount) el.cartCount.textContent = count;

  const body = el.cartBody;
  if (!body) return;

  if (!cart.length) {
    body.innerHTML = '<p class="cart-empty">Корзина пуста</p>';
    if (el.cartTotal) el.cartTotal.textContent = '0 ₽';
    saveCart();
    return;
  }

  body.innerHTML = cart.map((it, i) => `
    <div class="cart-item">
      <div class="cart-item-img">Фото</div>
      <div class="cart-item-info">
        <h4>${esc(it.name)}${it.size ? ' · ' + esc(it.size) : ''}</h4>
        <div class="price">${fmt(it.price)}</div>
        <div class="qty-controls">
          <button data-action="dec" data-i="${i}" type="button">−</button>
          <span>${it.qty}</span>
          <button data-action="inc" data-i="${i}" type="button">+</button>
        </div>
        <button class="remove-btn" data-action="remove" data-i="${i}" type="button">Удалить</button>
      </div>
    </div>`).join('');

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  if (el.cartTotal) el.cartTotal.textContent = fmt(total);
  saveCart();
}
function addToCart(name, price, size = null) {
  const key = name + (size ? '|' + size : '');
  const ex = cart.find(i => i.name + (i.size ? '|' + i.size : '') === key);
  if (ex) ex.qty++;
  else cart.push({ name, price, size, qty: 1 });
  renderCart({
    cartCount: $('#cartCount'),
    cartBody: $('#cartBody'),
    cartTotal: $('#cartTotal')
  });
  showToast('Добавлено в корзину');
}
function initCart(el) {
  el.cartBody?.addEventListener('click', e => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const i = +btn.dataset.i;
    if (btn.dataset.action === 'inc') cart[i].qty++;
    if (btn.dataset.action === 'dec') cart[i].qty--;
    if (btn.dataset.action === 'remove') cart.splice(i, 1);
    if (cart[i] && cart[i].qty <= 0) cart.splice(i, 1);
    renderCart(el);
  });

  $('#checkoutBtn')?.addEventListener('click', () => {
    if (!cart.length) return showToast('Корзина пуста');
    if (!user) {
      pendingCheckout = true;
      closeAll(el);
      setTimeout(() => openDrawer(el.authModal, el.overlay), 100);
      return;
    }
    cart = [];
    renderCart(el);
    closeAll(el);
    showToast('Заказ оформлен ✓');
  });
}

/* ============================================================
   АВТОРИЗАЦИЯ
   ============================================================ */
function saveUser() {
  store.set('yakutza_user', user);
}
function updateAuthButton() {
  const label = $('#authBtn .label');
  if (label) label.textContent = user ? 'Профиль' : 'Войти';
}
function initAuth(el) {
  $('#authBtn')?.addEventListener('click', () => {
    if (user) location.href = 'account.html';
    else openDrawer(el.authModal, el.overlay);
  });

  $$('.auth-tab').forEach(tab => tab.addEventListener('click', () => {
    $$('.auth-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const isLogin = tab.dataset.tab === 'login';
    $('#loginForm').style.display = isLogin ? 'block' : 'none';
    $('#registerForm').style.display = isLogin ? 'none' : 'block';
  }));

  const onSuccess = () => {
    saveUser();
    updateAuthButton();
    setTimeout(() => {
      closeAll(el);
      if (location.pathname.includes('account.html')) {
        location.reload();
      } else if (pendingCheckout && cart.length) {
        pendingCheckout = false;
        cart = [];
        renderCart(el);
        showToast('Заказ оформлен ✓');
      }
    }, 700);
  };

  $('#loginForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const email = e.target.querySelector('input').value;
    user = { name: email.split('@')[0], email };
    const msg = $('#loginMsg');
    if (msg) { msg.textContent = 'Вход выполнен ✓'; msg.className = 'auth-msg success'; }
    onSuccess();
  });

  $('#registerForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const [nameIn, emailIn] = e.target.querySelectorAll('input');
    user = { name: nameIn.value, email: emailIn.value };
    const msg = $('#registerMsg');
    if (msg) { msg.textContent = 'Аккаунт создан ✓'; msg.className = 'auth-msg success'; }
    onSuccess();
  });
}

/* ============================================================
   NEWSLETTER
   ============================================================ */
function initNewsletter() {
  $('#newsletterForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const m = $('#newsletterMsg');
    if (m) {
      m.textContent = 'Спасибо! Вы подписаны ✓';
      setTimeout(() => m.textContent = '', 4000);
    }
    e.target.reset();
  });
}

/* ============================================================
   СЛАЙДЕР
   ============================================================ */
function initSlider() {
  const root = $('#heroSlider');
  if (!root) return;
  const track = $('#sliderTrack');
  const slides = $$('.slide', track);
  const dotsWrap = $('#sliderDots');
  let current = 0;
  let timer = null;
  let paused = false;

  slides.forEach((_, i) => {
    const d = document.createElement('button');
    d.className = 'slider-dot' + (i === 0 ? ' active' : '');
    d.setAttribute('aria-label', 'Слайд ' + (i + 1));
    d.addEventListener('click', () => { goTo(i); schedule(); });
    dotsWrap.appendChild(d);
  });
  const dots = $$('.slider-dot', dotsWrap);

  function goTo(i) {
    current = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, k) => d.classList.toggle('active', k === current));
  }
  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function schedule() {
    clearInterval(timer);
    if (paused || reduceMotion) return;
    const pageH = document.body.scrollHeight - window.innerHeight;
    const ratio = pageH > 0 ? Math.min(window.scrollY / pageH, 1) : 0;
    const delay = 6000 - 4000 * ratio;
    timer = setInterval(next, delay);
  }

  $('#sliderNext')?.addEventListener('click', () => { next(); schedule(); });
  $('#sliderPrev')?.addEventListener('click', () => { prev(); schedule(); });
  root.addEventListener('mouseenter', () => { paused = true; clearInterval(timer); });
  root.addEventListener('mouseleave', () => { paused = false; schedule(); });

  let sx = 0;
  root.addEventListener('touchstart', e => {
    sx = e.touches[0].clientX;
    clearInterval(timer);
  }, { passive: true });
  root.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
    schedule();
  });

  document.addEventListener('keydown', e => {
    if (e.target.matches('input, textarea, select')) return;
    if (e.key === 'ArrowLeft') { prev(); schedule(); }
    if (e.key === 'ArrowRight') { next(); schedule(); }
  });

  let scrollTimer;
  window.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(schedule, 300);
  }, { passive: true });

  schedule();
}

/* ============================================================
   КАРТОЧКА ТОВАРА
   ============================================================ */
function cardHTML(p) {
  const first = (p.colors && p.colors[0] && p.colors[0].images) || p.images || [];
  const img = first[0];
  const imgTag = img
    ? `<img src="${esc(img)}" alt="${esc(p.name)}" loading="lazy">`
    : `[Фото: ${esc(p.name)}]`;

  return `
    <div class="card">
      <div class="card-img-wrap">
        <a href="product.html?id=${p.id}" class="card-img">${imgTag}</a>
        <button class="add-btn" data-add="${p.id}" type="button">+ В корзину</button>
      </div>
      <div class="card-info">
        <h3><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
        <p class="price">${fmt(p.price)}</p>
      </div>
    </div>`;
}

/* ============================================================
   КАТАЛОГ
   ============================================================ */
function initCatalog() {
  const grid = $('#catalogGrid');
  if (!grid) return;
  const state = { categories: [], sizes: [], priceMin: null, priceMax: null, sort: 'default' };

  const params = new URLSearchParams(location.search);
  const urlCat = params.get('cat');
  if (urlCat) {
    state.categories = [urlCat];
    $$('#filterCategory input').forEach(cb => cb.checked = false);
    const cb = document.querySelector(`#filterCategory input[value="${urlCat}"]`);
    if (cb) cb.checked = true;
    const titles = { clothing:'Одежда', accessories:'Аксессуары', new:'Новинки', outerwear:'Верхняя одежда', jewelry:'Украшения' };
    const titleEl = $('#catalogTitle');
    if (titleEl && titles[urlCat]) titleEl.textContent = titles[urlCat];
  }

  function apply() {
    let r = PRODUCTS.slice();
    if (state.categories.length) {
      r = r.filter(p => state.categories.some(c => c === 'new' ? p.isNew : p.category === c));
    }
    if (state.sizes.length) r = r.filter(p => p.sizes.some(s => state.sizes.includes(s)));
    if (state.priceMin !== null) r = r.filter(p => p.price >= state.priceMin);
    if (state.priceMax !== null) r = r.filter(p => p.price <= state.priceMax);
    const sorters = {
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      'name-asc': (a, b) => a.name.localeCompare(b.name, 'ru')
    };
    if (sorters[state.sort]) r.sort(sorters[state.sort]);
    return r;
  }

  function render() {
    const items = apply();
    const countEl = $('#resultsCount');
    const emptyEl = $('#catalogEmpty');
    if (countEl) countEl.textContent = items.length + ' товаров';
    if (emptyEl) emptyEl.style.display = items.length ? 'none' : 'block';
    grid.innerHTML = items.map(cardHTML).join('');
  }

  $$('#filterCategory input').forEach(cb => cb.addEventListener('change', () => {
    state.categories = $$('#filterCategory input:checked').map(i => i.value);
    render();
  }));
  $$('#filterSize input').forEach(cb => cb.addEventListener('change', () => {
    state.sizes = $$('#filterSize input:checked').map(i => i.value);
    render();
  }));
  $('#priceMin')?.addEventListener('input', e => {
    state.priceMin = e.target.value ? +e.target.value : null;
    render();
  });
  $('#priceMax')?.addEventListener('input', e => {
    state.priceMax = e.target.value ? +e.target.value : null;
    render();
  });
  $('#sortSelect')?.addEventListener('change', e => {
    state.sort = e.target.value;
    render();
  });
  $('#resetFilters')?.addEventListener('click', () => {
    $$('.filter-group input').forEach(cb => cb.checked = false);
    const min = $('#priceMin'), max = $('#priceMax'), sort = $('#sortSelect');
    if (min) min.value = '';
    if (max) max.value = '';
    if (sort) sort.value = 'default';
    Object.assign(state, { categories: [], sizes: [], priceMin: null, priceMax: null, sort: 'default' });
    render();
  });

  render();
}

/* ============================================================
   ТОВАР
   ============================================================ */
  const gm = $('#galleryMain');
  const gt = $('#galleryThumbs');

  function showImg(i) {
    const src = p.images[i];
    gm.innerHTML = src
      ? `<img src="${esc(src)}" alt="${esc(p.name)} — фото ${i + 1}" loading="lazy">`
      : esc(src || '');
    $$('.gallery-thumb', gt).forEach((t, k) => t.classList.toggle('active', k === i));
  }

  gt.innerHTML = p.images.map((src, i) =>
    `<div class="gallery-thumb ${i === 0 ? 'active' : ''}" data-i="${i}">
       ${src ? `<img src="${esc(src)}" alt="${esc(p.name)} — миниатюра ${i + 1}" loading="lazy">` : 'Вид ' + (i + 1)}
     </div>`
  ).join('');

  gt.addEventListener('click', e => {
    const t = e.target.closest('.gallery-thumb');
    if (t) showImg(+t.dataset.i);
  });

  showImg(0);

/* ============================================================
   КАБИНЕТ
   ============================================================ */
function initAccount(el) {
  const layout = $('#accountLayout');
  if (!layout) return;
  const guest = $('#accountGuest');
  const box = $('#accountUser');

  if (!user) {
    if (guest) guest.style.display = 'block';
    if (box) box.style.display = 'none';
    $('#guestLoginBtn')?.addEventListener('click', () => openDrawer(el.authModal, el.overlay));
    return;
  }
  if (guest) guest.style.display = 'none';
  if (box) box.style.display = 'block';
  $('#userName').textContent = user.name || 'Пользователь';
  $('#userEmail').textContent = user.email || '';
  $('#profileName').value = user.name || '';
  $('#profileEmail').value = user.email || '';

  $('#logoutBtn')?.addEventListener('click', () => {
    user = null;
    store.set('yakutza_user', null);
    location.reload();
  });

  $$('.account-tab').forEach(tab => tab.addEventListener('click', () => {
    $$('.account-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const isProfile = tab.dataset.tab === 'profile';
    const pp = $('#panelProfile'), po = $('#panelOrders');
    if (pp) pp.style.display = isProfile ? 'block' : 'none';
    if (po) po.style.display = isProfile ? 'none' : 'block';
  }));

  $('#profileForm')?.addEventListener('submit', e => {
    e.preventDefault();
    user = { name: $('#profileName').value, email: $('#profileEmail').value };
    store.set('yakutza_user', user);
    $('#userName').textContent = user.name;
    $('#userEmail').textContent = user.email;
    const m = $('#profileMsg');
    if (m) { m.textContent = 'Сохранено ✓'; m.className = 'auth-msg success'; }
    updateAuthButton();
  });
}

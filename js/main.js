/* ATELIER NŪR — Shared App State, Cross-Page Language Sync (file:// & http), Header/Footer, Storage & Toasts */
window.AtelierApp = (function () {
  var PREFIX = 'atelier_nur_vanilla_';

  function load(key, fallback) {
    try {
      var raw = localStorage.getItem(PREFIX + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function save(key, val) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(val));
    } catch (e) {}
  }

  function readWindowNameLang() {
    try {
      if (window.name && window.name.indexOf('atelier_lang=') === 0) {
        var v = window.name.split('=')[1];
        if (v === 'ar' || v === 'en') return v;
      }
    } catch (e) {}
    return null;
  }

  function writeWindowNameLang(lang) {
    try {
      window.name = 'atelier_lang=' + lang;
    } catch (e) {}
  }

  function resolveInitialLang() {
    var params = new URLSearchParams(window.location.search);
    var urlLang = params.get('lang');
    if (urlLang === 'ar' || urlLang === 'en') {
      save('lang', urlLang);
      writeWindowNameLang(urlLang);
      return urlLang;
    }
    var stored = load('lang', null);
    if (stored === 'ar' || stored === 'en') {
      writeWindowNameLang(stored);
      return stored;
    }
    var winLang = readWindowNameLang();
    if (winLang) {
      save('lang', winLang);
      return winLang;
    }
    return 'ar';
  }

  var currentLang = resolveInitialLang();
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';

  function getLang() {
    return currentLang;
  }

  function withLangParam(href, lang) {
    if (!href || href.indexOf('http') === 0 || href.indexOf('#') === 0 || href.indexOf('mailto:') === 0 || href.indexOf('tel:') === 0) {
      return href;
    }
    if (href.indexOf('.html') < 0) return href;
    var parts = href.split('#');
    var baseAndQuery = parts[0].split('?');
    var base = baseAndQuery[0];
    var params = new URLSearchParams(baseAndQuery[1] || '');
    params.set('lang', lang || currentLang);
    return base + '?' + params.toString() + (parts[1] ? '#' + parts[1] : '');
  }

  function setLang(lang) {
    currentLang = lang;
    save('lang', lang);
    writeWindowNameLang(lang);
    var params = new URLSearchParams(window.location.search);
    params.set('lang', lang);
    window.location.search = params.toString();
  }

  function applyTranslations() {
    var t = window.AtelierI18n[currentLang];
    if (!t) return;

    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (t[key] !== undefined) {
        el.textContent = t[key];
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-placeholder');
      if (t[key] !== undefined) {
        el.setAttribute('placeholder', t[key]);
      }
    });

    var titleKey = document.body.getAttribute('data-title-key');
    if (titleKey && t[titleKey]) {
      document.title = t[titleKey];
    }
  }

  function propagateLangToLinks() {
    document.querySelectorAll('a[href]').forEach(function (a) {
      var raw = a.getAttribute('href');
      var updated = withLangParam(raw, currentLang);
      if (updated !== raw) a.setAttribute('href', updated);
    });
  }

  function getProducts() {
    return load('products', window.AtelierData.INITIAL_PRODUCTS);
  }

  function getWoods() {
    return load('woods', window.AtelierData.WOOD_MATERIALS);
  }

  function getColors() {
    return load('colors', window.AtelierData.COLOR_OPTIONS);
  }

  function getCart() {
    return load('cart', []);
  }

  function saveCart(cart) {
    save('cart', cart);
    updateCartBadge();
  }

  function addToCart(item) {
    var cart = getCart();
    var existing = cart.find(function (c) { return c.id === item.id; });
    if (existing) {
      existing.quantity += item.quantity || 1;
    } else {
      item.quantity = item.quantity || 1;
      cart.unshift(item);
    }
    saveCart(cart);
  }

  function getOrders() {
    return load('orders', window.AtelierData.INITIAL_ORDERS);
  }

  function saveOrders(orders) {
    save('orders', orders);
  }

  function getSavedDesigns() {
    return load('savedDesigns', window.AtelierData.INITIAL_SAVED_DESIGNS);
  }

  function saveSavedDesigns(list) {
    save('savedDesigns', list);
  }

  function getSavedRooms() {
    return load('savedRooms', window.AtelierData.INITIAL_SAVED_ROOMS);
  }

  function saveSavedRooms(list) {
    save('savedRooms', list);
  }

  function notify(msg, type) {
    var box = document.getElementById('toast-container');
    if (!box) {
      box = document.createElement('div');
      box.id = 'toast-container';
      document.body.appendChild(box);
    }
    var el = document.createElement('div');
    el.className = 'toast toast-' + (type || 'success');
    el.innerHTML = '<span>' + msg + '</span><button type="button" style="font-weight:700;">×</button>';
    el.querySelector('button').onclick = function () { el.remove(); };
    box.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.remove(); }, 3400);
  }

  function updateCartBadge() {
    var total = getCart().reduce(function (s, i) { return s + (i.quantity || 1); }, 0);
    document.querySelectorAll('.js-cart-count').forEach(function (b) {
      b.textContent = total;
      b.style.display = total > 0 ? 'inline-flex' : 'none';
    });
  }

  function renderHeader() {
    var el = document.getElementById('site-header');
    if (!el) return;
    var lang = currentLang;
    var t = window.AtelierI18n[lang];
    var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

    var links = [
      { href: 'index.html', label: t.navHome },
      { href: 'shop.html', label: t.navShop },
      { href: 'furniture-designer.html', label: t.navDesigner },
      { href: 'room-designer.html', label: t.navRoom },
      { href: 'about.html', label: t.navAbout },
      { href: 'contact.html', label: t.navContact },
      { href: 'admin.html', label: t.navAdmin }
    ];

    var navHtml = links.map(function (l) {
      var active = page === l.href ? ' active' : '';
      return '<a href="' + withLangParam(l.href, lang) + '" class="nav-link' + active + '">' + l.label + '</a>';
    }).join('');

    el.className = 'site-header';
    el.innerHTML =
      '<div class="container nav-inner">' +
        '<a href="' + withLangParam('index.html', lang) + '" class="brand">' +
          '<div class="brand-mark"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2L20 7v10l-8 5-8-5V7l8-5z"/><path d="M12 22V12M20 7l-8 5-8-5"/></svg></div>' +
          '<div><div class="brand-name font-display">' + t.brandName + '</div><div class="brand-tag">' + t.brandTag + '</div></div>' +
        '</a>' +
        '<nav class="nav-links">' + navHtml + '</nav>' +
        '<div class="nav-actions">' +
          '<button type="button" id="lang-toggle-btn" class="lang-btn">' + (lang === 'ar' ? 'English' : 'العربية') + '</button>' +
          '<a href="' + withLangParam('cart.html', lang) + '" class="cart-btn"><span>' + t.navCart + '</span><span class="badge js-cart-count" style="display:none;">0</span></a>' +
          '<button type="button" id="mobile-menu-btn" class="menu-toggle" aria-label="Menu">☰</button>' +
        '</div>' +
      '</div>' +
      '<div id="mobile-drawer" class="mobile-drawer">' + navHtml + '</div>';

    document.getElementById('lang-toggle-btn').onclick = function () {
      setLang(lang === 'ar' ? 'en' : 'ar');
    };
    document.getElementById('mobile-menu-btn').onclick = function () {
      document.getElementById('mobile-drawer').classList.toggle('open');
    };
    updateCartBadge();
  }

  function renderFooter() {
    var el = document.getElementById('site-footer');
    if (!el) return;
    var lang = currentLang;
    var t = window.AtelierI18n[lang];
    el.className = 'site-footer';
    el.innerHTML =
      '<div class="container">' +
        '<div class="footer-grid">' +
          '<div><div class="brand mb-2"><div class="brand-mark"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2L20 7v10l-8 5-8-5V7l8-5z"/></svg></div><div class="brand-name font-display">' + t.brandName + '</div></div><p class="text-muted" style="font-size:13.5px;">' + t.footerDesc + '</p></div>' +
          '<div><div class="footer-title">' + t.footerExplore + '</div><ul class="footer-list"><li><a href="' + withLangParam('index.html', lang) + '">' + t.navHome + '</a></li><li><a href="' + withLangParam('shop.html', lang) + '">' + t.navShop + '</a></li><li><a href="' + withLangParam('about.html', lang) + '">' + t.navAbout + '</a></li><li><a href="' + withLangParam('contact.html', lang) + '">' + t.navContact + '</a></li></ul></div>' +
          '<div><div class="footer-title">' + t.footerTools + '</div><ul class="footer-list"><li><a href="' + withLangParam('furniture-designer.html', lang) + '">' + t.navDesigner + '</a></li><li><a href="' + withLangParam('room-designer.html', lang) + '">' + t.navRoom + '</a></li><li><a href="' + withLangParam('cart.html', lang) + '">' + t.navCart + '</a></li><li><a href="' + withLangParam('admin.html', lang) + '">' + t.navAdmin + '</a></li></ul></div>' +
          '<div><div class="footer-title">' + t.footerContact + '</div><ul class="footer-list"><li>' + t.footerAddress + '</li><li dir="ltr">+966 11 490 8820</li><li>studio@ateliernur.design</li></ul></div>' +
        '</div>' +
        '<div class="footer-bottom"><span>' + t.footerRights + '</span><span>' + t.footerWarranty + '</span></div>' +
      '</div>';
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyTranslations();
    renderHeader();
    renderFooter();
    propagateLangToLinks();
    setTimeout(propagateLangToLinks, 120);
  });

  return {
    load: load,
    save: save,
    getLang: getLang,
    setLang: setLang,
    withLangParam: withLangParam,
    applyTranslations: applyTranslations,
    propagateLangToLinks: propagateLangToLinks,
    getProducts: getProducts,
    saveProducts: function (p) { save('products', p); },
    getWoods: getWoods,
    saveWoods: function (w) { save('woods', w); },
    getColors: getColors,
    saveColors: function (c) { save('colors', c); },
    getCart: getCart,
    saveCart: saveCart,
    addToCart: addToCart,
    getOrders: getOrders,
    saveOrders: saveOrders,
    getSavedDesigns: getSavedDesigns,
    saveSavedDesigns: saveSavedDesigns,
    getSavedRooms: getSavedRooms,
    saveSavedRooms: saveSavedRooms,
    notify: notify,
    updateCartBadge: updateCartBadge
  };
})();

/* ATELIER NŪR — Shop Catalog, Filtering, Home Featured Grid & Product Detail Loader */
(function () {
  function buildProductCard(product, lang, woods) {
    var wood = woods.find(function (w) { return w.id === product.woodId; });
    var meta = window.AtelierData.FURNITURE_TYPE_META[product.category];
    var t = window.AtelierI18n[lang];
    var unit = lang === 'ar' ? ' سم' : ' cm';
    var prodHref = AtelierApp.withLangParam('product.html?id=' + encodeURIComponent(product.id), lang);
    var customHref = AtelierApp.withLangParam('furniture-designer.html?product=' + encodeURIComponent(product.id), lang);
    return (
      '<div class="card product-card">' +
        '<a href="' + prodHref + '" class="product-media">' +
          '<img src="' + product.image + '" alt="' + product.name[lang] + '" loading="lazy" onerror="this.style.opacity=0.25" />' +
          '<span class="product-pill">' + (meta ? meta.name[lang] : product.category) + '</span>' +
        '</a>' +
        '<div class="product-body">' +
          '<div>' +
            '<div class="product-meta"><span>' + (wood ? wood.name[lang] : product.woodId) + '</span><span class="text-oak">★ ' + product.rating + '</span></div>' +
            '<a href="' + prodHref + '"><h3 class="product-title">' + product.name[lang] + '</h3></a>' +
            '<p class="product-sub">' + product.subtitle[lang] + '</p>' +
            '<div class="text-muted mt-1" style="font-size:12px;">' + product.dimensions.width + ' × ' + product.dimensions.height + ' × ' + product.dimensions.depth + unit + '</div>' +
          '</div>' +
          '<div class="product-footer">' +
            '<div class="product-price-row">' +
              '<span class="price">' + window.AtelierPricing.format(product.basePrice) + '</span>' +
              '<span class="status-chip">' + product.leadTimeWeeks + (lang === 'ar' ? ' أسابيع' : ' wks') + '</span>' +
            '</div>' +
            '<div class="product-actions">' +
              '<a href="' + customHref + '" class="btn btn-secondary btn-sm">' + t.customizeBtn + '</a>' +
              '<button type="button" class="btn btn-primary btn-sm js-add-cart" data-id="' + product.id + '">' + t.addToCartBtn + '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function bindAddButtons(container, products, woods, lang) {
    var unit = lang === 'ar' ? ' سم' : ' cm';
    container.querySelectorAll('.js-add-cart').forEach(function (btn) {
      btn.onclick = function () {
        var pid = btn.getAttribute('data-id');
        var p = products.find(function (x) { return x.id === pid; });
        if (!p) return;
        var wood = woods.find(function (w) { return w.id === p.woodId; });
        AtelierApp.addToCart({
          id: 'prod-' + p.id,
          kind: 'product',
          title: p.name[lang],
          subtitle: p.subtitle[lang],
          unitPrice: p.basePrice,
          quantity: 1,
          dimensionsText: p.dimensions.width + ' × ' + p.dimensions.height + ' × ' + p.dimensions.depth + unit,
          materialText: wood ? wood.name[lang] : p.woodId
        });
        AtelierApp.notify(lang === 'ar' ? 'تمت إضافة القطعة إلى السلة' : 'Added to cart');
      };
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var lang = AtelierApp.getLang();
    var unit = lang === 'ar' ? ' سم' : ' cm';
    var products = AtelierApp.getProducts();
    var woods = AtelierApp.getWoods();

    // Home Page Featured Grid
    var featuredEl = document.getElementById('featured-products-grid');
    if (featuredEl) {
      var list = products.filter(function (p) { return p.featured; }).slice(0, 6);
      featuredEl.innerHTML = list.map(function (p) { return buildProductCard(p, lang, woods); }).join('');
      bindAddButtons(featuredEl, products, woods, lang);
    }

    // Home Page Woods Grid
    var woodsHome = document.getElementById('home-woods-grid');
    if (woodsHome) {
      woodsHome.innerHTML = woods.slice(0, 4).map(function (w) {
        return (
          '<div class="card card-pad">' +
            '<div class="wood-swatch-bar" style="background:linear-gradient(135deg,' + w.baseHex + ',' + w.grainHex + ');"></div>' +
            '<h3 style="font-size:21px;">' + w.name[lang] + '</h3>' +
            '<div class="text-muted mt-1" style="font-size:12px;">' + w.origin[lang] + '</div>' +
            '<p class="text-muted mt-2" style="font-size:13px;">' + w.description[lang] + '</p>' +
          '</div>'
        );
      }).join('');
    }

    // Home Page Testimonials
    var testEl = document.getElementById('home-testimonials-grid');
    if (testEl) {
      testEl.innerHTML = window.AtelierData.TESTIMONIALS.map(function (r) {
        return (
          '<div class="card card-pad" style="display:flex;flex-direction:column;justify-content:space-between;gap:16px;">' +
            '<div><div class="text-oak mb-2">★★★★★</div><p style="font-size:14.5px;">“' + r.quote[lang] + '”</p></div>' +
            '<div style="border-top:1px solid var(--beige-100);padding-top:12px;"><strong>' + r.name[lang] + '</strong><div class="text-muted" style="font-size:12px;">' + r.role[lang] + '</div></div>' +
          '</div>'
        );
      }).join('');
    }

    // Shop Page
    var shopGrid = document.getElementById('shop-products-grid');
    if (shopGrid) {
      var searchInput = document.getElementById('shop-search');
      var woodSelect = document.getElementById('shop-wood');
      var priceRange = document.getElementById('shop-price');
      var priceLabel = document.getElementById('shop-price-label');
      var catGroup = document.getElementById('shop-categories');
      var activeCat = 'all';

      woods.forEach(function (w) {
        var opt = document.createElement('option');
        opt.value = w.id;
        opt.textContent = w.name[lang];
        woodSelect.appendChild(opt);
      });

      var cats = ['all'].concat(Object.keys(window.AtelierData.FURNITURE_TYPE_META));
      catGroup.innerHTML = cats.map(function (c) {
        var label = c === 'all' ? (lang === 'ar' ? 'الكل' : 'All') : window.AtelierData.FURNITURE_TYPE_META[c].name[lang];
        return '<button type="button" class="pill-btn' + (c === 'all' ? ' active' : '') + '" data-cat="' + c + '">' + label + '</button>';
      }).join('');

      function renderShop() {
        var q = (searchInput.value || '').trim().toLowerCase();
        var wId = woodSelect.value;
        var maxP = Number(priceRange.value);
        priceLabel.textContent = window.AtelierPricing.format(maxP);

        var filtered = products.filter(function (p) {
          if (activeCat !== 'all' && p.category !== activeCat) return false;
          if (wId !== 'all' && p.woodId !== wId) return false;
          if (p.basePrice > maxP) return false;
          if (q && (p.name.ar + ' ' + p.name.en + ' ' + p.subtitle.ar + ' ' + p.subtitle.en).toLowerCase().indexOf(q) < 0) return false;
          return true;
        });

        if (filtered.length === 0) {
          shopGrid.innerHTML = '<div class="card empty-state" style="grid-column:1/-1;"><h3>' + (lang === 'ar' ? 'لا توجد منتجات مطابقة' : 'No matching pieces found') + '</h3><a href="' + AtelierApp.withLangParam('furniture-designer.html', lang) + '" class="btn btn-primary">' + (lang === 'ar' ? 'صمّم أثاثك الآن' : 'Design Your Furniture') + '</a></div>';
        } else {
          shopGrid.innerHTML = filtered.map(function (p) { return buildProductCard(p, lang, woods); }).join('');
          bindAddButtons(shopGrid, products, woods, lang);
        }
      }

      catGroup.querySelectorAll('.pill-btn').forEach(function (btn) {
        btn.onclick = function () {
          catGroup.querySelectorAll('.pill-btn').forEach(function (b) { b.classList.remove('active'); });
          btn.classList.add('active');
          activeCat = btn.getAttribute('data-cat');
          renderShop();
        };
      });

      searchInput.oninput = renderShop;
      woodSelect.onchange = renderShop;
      priceRange.oninput = renderShop;
      renderShop();
    }

    // Product Detail Page
    var detailBox = document.getElementById('product-detail-root');
    if (detailBox) {
      var params = new URLSearchParams(window.location.search);
      var pid = params.get('id');
      var prod = products.find(function (p) { return p.id === pid; }) || products[0];
      var wood = woods.find(function (w) { return w.id === prod.woodId; });
      var meta = window.AtelierData.FURNITURE_TYPE_META[prod.category];
      var t = window.AtelierI18n[lang];

      detailBox.innerHTML =
        '<div class="grid-2" style="align-items:start;gap:40px;">' +
          '<div class="showcase-media" style="border-radius:var(--radius-xl);box-shadow:var(--shadow-soft);"><img src="' + prod.image + '" alt="' + prod.name[lang] + '" /></div>' +
          '<div style="display:flex;flex-direction:column;gap:18px;">' +
            '<span class="status-chip" style="align-self:flex-start;">' + meta.name[lang] + '</span>' +
            '<h1 style="font-size:40px;">' + prod.name[lang] + '</h1>' +
            '<p class="text-muted">' + prod.subtitle[lang] + '</p>' +
            '<div class="price-big">' + window.AtelierPricing.format(prod.basePrice) + '</div>' +
            '<p style="font-size:14.5px;color:var(--taupe);">' + prod.description[lang] + '</p>' +
            '<div class="card card-pad" style="display:flex;flex-direction:column;gap:10px;font-size:14px;">' +
              '<div style="display:flex;justify-content:space-between;"><span class="text-muted">' + (lang === 'ar' ? 'الأبعاد' : 'Dimensions') + '</span><strong>' + prod.dimensions.width + ' × ' + prod.dimensions.height + ' × ' + prod.dimensions.depth + unit + '</strong></div>' +
              '<div style="display:flex;justify-content:space-between;"><span class="text-muted">' + (lang === 'ar' ? 'الخشب' : 'Wood') + '</span><strong>' + (wood ? wood.name[lang] : prod.woodId) + '</strong></div>' +
              '<div style="display:flex;justify-content:space-between;"><span class="text-muted">' + (lang === 'ar' ? 'مدة التصنيع' : 'Lead Time') + '</span><strong>' + prod.leadTimeWeeks + (lang === 'ar' ? ' أسابيع' : ' weeks') + '</strong></div>' +
            '</div>' +
            '<div class="grid-2" style="gap:12px;">' +
              '<a href="' + AtelierApp.withLangParam('furniture-designer.html?product=' + encodeURIComponent(prod.id), lang) + '" class="btn btn-sage btn-lg">' + t.customizeBtn + '</a>' +
              '<button type="button" id="detail-add-cart" class="btn btn-primary btn-lg">' + t.addToCartBtn + '</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      document.getElementById('detail-add-cart').onclick = function () {
        AtelierApp.addToCart({
          id: 'prod-' + prod.id,
          kind: 'product',
          title: prod.name[lang],
          subtitle: prod.subtitle[lang],
          unitPrice: prod.basePrice,
          quantity: 1,
          dimensionsText: prod.dimensions.width + ' × ' + prod.dimensions.height + ' × ' + prod.dimensions.depth + unit,
          materialText: wood ? wood.name[lang] : prod.woodId
        });
        AtelierApp.notify(lang === 'ar' ? 'تمت إضافة القطعة إلى السلة' : 'Added to cart');
      };
    }
  });
})();

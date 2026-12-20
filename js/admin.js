/* ATELIER NŪR — Admin Dashboard (Fully Bilingual AR/EN + Order Delete Button) */
document.addEventListener('DOMContentLoaded', function () {
  var body = document.getElementById('admin-tab-body');
  if (!body) return;

  var lang = AtelierApp.getLang();
  var t = window.AtelierI18n[lang];
  var activeTab = 'overview';

  function render() {
    var products = AtelierApp.getProducts();
    var woods = AtelierApp.getWoods();
    var orders = AtelierApp.getOrders();
    var designs = AtelierApp.getSavedDesigns();
    var rooms = AtelierApp.getSavedRooms();

    document.querySelectorAll('[data-atab]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-atab') === activeTab);
    });

    if (activeTab === 'overview') {
      var rev = orders.reduce(function (s, o) { return s + (o.totalAmount || 0); }, 0);
      body.innerHTML =
        '<div class="grid-4 mb-4">' +
          '<div class="card card-pad"><div class="text-muted" style="font-size:12px;">' + (lang === 'ar' ? 'إجمالي قيمة الطلبات' : 'Pipeline Value') + '</div><div class="stat-value mt-1">' + window.AtelierPricing.format(rev) + '</div></div>' +
          '<div class="card card-pad"><div class="text-muted" style="font-size:12px;">' + (lang === 'ar' ? 'الطلبات والتسعير' : 'Orders & Quotes') + '</div><div class="stat-value mt-1">' + orders.length + '</div></div>' +
          '<div class="card card-pad"><div class="text-muted" style="font-size:12px;">' + (lang === 'ar' ? 'المنتجات النشطة' : 'Catalog Products') + '</div><div class="stat-value mt-1">' + products.length + '</div></div>' +
          '<div class="card card-pad"><div class="text-muted" style="font-size:12px;">' + (lang === 'ar' ? 'التصاميم والغرف المحفوظة' : 'Saved 3D Designs') + '</div><div class="stat-value mt-1">' + (designs.length + rooms.length) + '</div></div>' +
        '</div>' +
        '<div class="card card-pad"><h3 class="mb-2">' + (lang === 'ar' ? 'أحدث الطلبات' : 'Recent Orders') + '</h3><div class="table-wrap"><table class="data-table"><thead><tr><th>' + (lang === 'ar' ? 'المرجع' : 'ID') + '</th><th>' + (lang === 'ar' ? 'العميل' : 'Customer') + '</th><th>' + (lang === 'ar' ? 'المدينة' : 'City') + '</th><th>' + (lang === 'ar' ? 'الإجمالي' : 'Total') + '</th><th>' + (lang === 'ar' ? 'الحالة' : 'Status') + '</th></tr></thead><tbody>' +
          orders.map(function (o) { return '<tr><td class="text-oak"><strong>' + o.id + '</strong></td><td>' + o.customerName + '</td><td>' + o.city + '</td><td><strong>' + window.AtelierPricing.format(o.totalAmount) + '</strong></td><td><span class="status-chip">' + (t.statuses[o.status] || o.status) + '</span></td></tr>'; }).join('') +
        '</tbody></table></div></div>';
    } else if (activeTab === 'products') {
      body.innerHTML =
        '<div class="grid-2" style="grid-template-columns:1fr 1.6fr;align-items:start;">' +
          '<form id="adm-add-prod" class="card card-pad" style="display:flex;flex-direction:column;gap:12px;">' +
            '<h3>' + (lang === 'ar' ? 'إضافة منتج جديد' : 'Add Product') + '</h3>' +
            '<input class="input" id="ap-ar" placeholder="' + (lang === 'ar' ? 'الاسم بالعربية' : 'Arabic Name') + '" required />' +
            '<input class="input" id="ap-en" placeholder="' + (lang === 'ar' ? 'الاسم بالإنجليزية' : 'English Name') + '" required />' +
            '<select class="select" id="ap-cat">' + Object.keys(window.AtelierData.FURNITURE_TYPE_META).map(function (k) { return '<option value="' + k + '">' + window.AtelierData.FURNITURE_TYPE_META[k].name[lang] + '</option>'; }).join('') + '</select>' +
            '<input class="input" type="number" id="ap-price" value="950" min="100" required />' +
            '<button type="submit" class="btn btn-primary">' + (lang === 'ar' ? '+ إضافة إلى المتجر' : '+ Save Product') + '</button>' +
          '</form>' +
          '<div class="card card-pad"><div class="table-wrap"><table class="data-table"><thead><tr><th>' + (lang === 'ar' ? 'المنتج' : 'Product') + '</th><th>' + (lang === 'ar' ? 'السعر' : 'Price') + '</th><th></th></tr></thead><tbody>' +
            products.map(function (p) {
              var catName = window.AtelierData.FURNITURE_TYPE_META[p.category] ? window.AtelierData.FURNITURE_TYPE_META[p.category].name[lang] : p.category;
              return '<tr><td><strong>' + p.name[lang] + '</strong><div class="text-muted" style="font-size:11px;">' + catName + '</div></td><td>' + window.AtelierPricing.format(p.basePrice) + '</td><td><button type="button" class="btn btn-danger btn-sm" data-dp="' + p.id + '">×</button></td></tr>';
            }).join('') +
          '</tbody></table></div></div>' +
        '</div>';

      document.getElementById('adm-add-prod').onsubmit = function (e) {
        e.preventDefault();
        var cat = document.getElementById('ap-cat').value;
        var m = window.AtelierData.FURNITURE_TYPE_META[cat];
        products.unshift({
          id: 'prod-' + Date.now(),
          name: { ar: document.getElementById('ap-ar').value, en: document.getElementById('ap-en').value },
          subtitle: { ar: 'إصدار جديد من لوحة التحكم', en: 'New Atelier Edition' },
          description: { ar: 'قطعة فاخرة مصممة حسب الطلب.', en: 'Bespoke piece crafted to order.' },
          category: cat, woodId: 'natural-oak', colorId: 'natural-wood',
          basePrice: Number(document.getElementById('ap-price').value) || 950,
          dimensions: m.defaultDimensions, image: 'assets/images/hero-living.jpg',
          featured: false, leadTimeWeeks: 3, rating: 5.0, defaultDoors: m.defaultDoors, defaultDrawers: m.defaultDrawers, defaultShelves: m.defaultShelves
        });
        AtelierApp.saveProducts(products);
        AtelierApp.notify(lang === 'ar' ? 'تمت إضافة المنتج' : 'Product added');
        render();
      };
      body.querySelectorAll('[data-dp]').forEach(function (b) {
        b.onclick = function () {
          AtelierApp.saveProducts(products.filter(function (x) { return x.id !== b.getAttribute('data-dp'); }));
          render();
        };
      });
    } else if (activeTab === 'woods') {
      body.innerHTML = '<div class="card card-pad">' + woods.map(function (w) {
        return '<div class="catalog-item mb-2"><div style="display:flex;align-items:center;gap:12px;"><span class="wood-chip" style="background:' + w.baseHex + ';"></span><div><strong>' + w.name[lang] + '</strong><div class="text-muted" style="font-size:12px;">' + w.origin[lang] + '</div></div></div><div>× <input type="number" step="0.05" min="0.5" max="3" class="dim-num" data-wm="' + w.id + '" value="' + w.priceMultiplier + '" /></div></div>';
      }).join('') + '</div>';
      body.querySelectorAll('[data-wm]').forEach(function (inp) {
        inp.onchange = function () {
          var id = inp.getAttribute('data-wm');
          woods.forEach(function (w) { if (w.id === id) w.priceMultiplier = Number(inp.value) || 1; });
          AtelierApp.saveWoods(woods);
          AtelierApp.notify(lang === 'ar' ? 'تم تحديث معامل السعر' : 'Price multiplier updated');
        };
      });
    } else if (activeTab === 'orders') {
      if (orders.length === 0) {
        body.innerHTML = '<div class="card empty-state"><h3>' + (lang === 'ar' ? 'لا توجد طلبات حالياً' : 'No orders yet') + '</h3></div>';
        return;
      }
      body.innerHTML = orders.map(function (o) {
        return '<div class="card card-pad mb-3"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">' +
          '<div><strong class="text-oak">' + o.id + '</strong> · ' + o.customerName + ' · ' + o.city + ' (<span dir="ltr">' + o.phone + '</span>)<div class="text-muted mt-1" style="font-size:12px;">' + (o.notes || '') + '</div></div>' +
          '<div style="display:flex;align-items:center;gap:10px;"><strong>' + window.AtelierPricing.format(o.totalAmount) + '</strong>' +
            '<select class="select" style="width:165px;" data-ost="' + o.id + '">' +
              ['new', 'reviewing', 'in-production', 'quality-check', 'delivered'].map(function (s) { return '<option value="' + s + '"' + (o.status === s ? ' selected' : '') + '>' + (t.statuses[s] || s) + '</option>'; }).join('') +
            '</select>' +
            '<button type="button" class="btn btn-danger btn-sm" data-del-ord="' + o.id + '">' + (lang === 'ar' ? 'حذف' : 'Delete') + '</button>' +
          '</div></div></div>';
      }).join('');
      body.querySelectorAll('[data-ost]').forEach(function (sel) {
        sel.onchange = function () {
          orders.forEach(function (o) { if (o.id === sel.getAttribute('data-ost')) o.status = sel.value; });
          AtelierApp.saveOrders(orders);
          AtelierApp.notify(lang === 'ar' ? 'تم تحديث حالة الطلب' : 'Status updated');
        };
      });
      body.querySelectorAll('[data-del-ord]').forEach(function (btn) {
        btn.onclick = function () {
          var id = btn.getAttribute('data-del-ord');
          AtelierApp.saveOrders(orders.filter(function (o) { return o.id !== id; }));
          AtelierApp.notify(lang === 'ar' ? 'تم حذف الطلب' : 'Order deleted');
          render();
        };
      });
    } else if (activeTab === 'designs') {
      body.innerHTML =
        '<div class="grid-2">' +
          '<div class="card card-pad"><h3 class="mb-2">' + (lang === 'ar' ? 'تصاميم الأثاث المحفوظة' : 'Saved Furniture') + ' (' + designs.length + ')</h3>' +
            designs.map(function (d) { return '<div class="catalog-item mb-2"><div><strong>' + d.config.name + '</strong><div class="text-muted" style="font-size:11px;">' + d.config.dimensions.width + '×' + d.config.dimensions.height + '×' + d.config.dimensions.depth + ' cm</div></div><a href="' + AtelierApp.withLangParam('furniture-designer.html?design=' + d.id, lang) + '" class="btn btn-secondary btn-sm">' + (lang === 'ar' ? 'فتح 3D' : 'Open 3D') + '</a></div>'; }).join('') +
          '</div>' +
          '<div class="card card-pad"><h3 class="mb-2">' + (lang === 'ar' ? 'الغرف المحفوظة' : 'Saved Rooms') + ' (' + rooms.length + ')</h3>' +
            rooms.map(function (r) { return '<div class="catalog-item mb-2"><div><strong>' + r.name + '</strong><div class="text-muted" style="font-size:11px;">' + r.widthCm + '×' + r.lengthCm + ' cm · ' + r.items.length + ' ' + (lang === 'ar' ? 'قطع' : 'items') + '</div></div><a href="' + AtelierApp.withLangParam('room-designer.html', lang) + '" class="btn btn-sage btn-sm">' + (lang === 'ar' ? 'فتح الغرفة' : 'Open') + '</a></div>'; }).join('') +
          '</div>' +
        '</div>';
    }
  }

  document.querySelectorAll('[data-atab]').forEach(function (b) {
    b.onclick = function () { activeTab = b.getAttribute('data-atab'); render(); };
  });

  render();
});

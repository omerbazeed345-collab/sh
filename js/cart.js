/* ATELIER NŪR — Cart & Formal Quote Submission (Fully Bilingual AR/EN) */
document.addEventListener('DOMContentLoaded', function () {
  var listEl = document.getElementById('cart-items-list');
  var form = document.getElementById('quote-form');
  if (!listEl || !form) return;

  var lang = AtelierApp.getLang();
  var t = window.AtelierI18n[lang];

  function renderCart() {
    var cart = AtelierApp.getCart();
    var totalEl = document.getElementById('cart-total-val');
    var total = cart.reduce(function (s, i) { return s + i.unitPrice * (i.quantity || 1); }, 0);
    totalEl.textContent = window.AtelierPricing.format(total);

    if (cart.length === 0) {
      listEl.innerHTML = '<div class="card empty-state"><h3>' + (lang === 'ar' ? 'سلة التصميم فارغة حالياً' : 'Your design cart is empty') + '</h3><a href="' + AtelierApp.withLangParam('furniture-designer.html', lang) + '" class="btn btn-primary">' + (lang === 'ar' ? 'صمّم قطعتك الآن' : 'Design in 3D') + '</a></div>';
      return;
    }

    listEl.innerHTML = cart.map(function (it, idx) {
      var kindLabel = (t.kinds && t.kinds[it.kind]) ? t.kinds[it.kind] : (it.kind || '');
      return (
        '<div class="card card-pad" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px;margin-bottom:14px;">' +
          '<div>' +
            '<span class="status-chip mb-2">' + kindLabel + '</span>' +
            '<h3 style="font-size:21px;">' + it.title + '</h3>' +
            '<div class="text-muted" style="font-size:12.5px;">' + it.subtitle + '</div>' +
            '<div class="text-muted mt-1" style="font-size:12px;">' + it.dimensionsText + ' · ' + it.materialText + '</div>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:12px;">' +
            '<div class="counter-row" style="margin:0;">' +
              '<button type="button" class="counter-btn" data-qty="' + idx + ':-1">-</button>' +
              '<strong>' + (it.quantity || 1) + '</strong>' +
              '<button type="button" class="counter-btn" data-qty="' + idx + ':1">+</button>' +
            '</div>' +
            '<strong style="min-width:72px;text-align:end;">' + window.AtelierPricing.format(it.unitPrice * (it.quantity || 1)) + '</strong>' +
            '<button type="button" class="btn btn-danger btn-sm" data-del="' + idx + '">×</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    listEl.querySelectorAll('[data-qty]').forEach(function (b) {
      b.onclick = function () {
        var parts = b.getAttribute('data-qty').split(':');
        var i = Number(parts[0]), d = Number(parts[1]);
        cart[i].quantity = Math.max(0, (cart[i].quantity || 1) + d);
        if (cart[i].quantity === 0) cart.splice(i, 1);
        AtelierApp.saveCart(cart);
        renderCart();
      };
    });
    listEl.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () {
        cart.splice(Number(b.getAttribute('data-del')), 1);
        AtelierApp.saveCart(cart);
        renderCart();
      };
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var cart = AtelierApp.getCart();
    if (cart.length === 0) {
      AtelierApp.notify(lang === 'ar' ? 'السلة فارغة — أضف قطعة أولاً' : 'Cart is empty', 'error');
      return;
    }
    var name = document.getElementById('q-name').value.trim();
    var phone = document.getElementById('q-phone').value.trim();
    var city = document.getElementById('q-city').value.trim();
    var notes = document.getElementById('q-notes').value.trim();
    var type = document.getElementById('q-type').value;
    var total = cart.reduce(function (s, i) { return s + i.unitPrice * (i.quantity || 1); }, 0);

    var order = {
      id: (type === 'quote' ? 'QTE' : 'ORD') + '-2026-' + Math.floor(1100 + Math.random() * 8800),
      createdAt: new Date().toISOString().slice(0, 10),
      customerName: name,
      phone: phone,
      city: city,
      notes: notes,
      type: type,
      status: 'new',
      totalAmount: total,
      items: cart
    };

    var orders = AtelierApp.getOrders();
    orders.unshift(order);
    AtelierApp.saveOrders(orders);
    AtelierApp.saveCart([]);
    form.reset();
    renderCart();
    AtelierApp.notify((lang === 'ar' ? 'تم استلام طلبك بنجاح! رقم المرجع: ' : 'Request submitted! Ref: ') + order.id);
  });

  renderCart();
});

/* ATELIER NŪR — Interactive 3D Furniture Configurator (Vanilla JS + Three.js) */
document.addEventListener('DOMContentLoaded', function () {
  var mount = document.getElementById('furniture-3d-canvas');
  if (!mount) return;

  var lang = AtelierApp.getLang();
  var unit = lang === 'ar' ? ' سم' : ' cm';
  var data = window.AtelierData;
  var woods = AtelierApp.getWoods();
  var colors = AtelierApp.getColors();

  function defaultConfig(type) {
    var m = data.FURNITURE_TYPE_META[type || 'wardrobe'];
    return {
      name: m.name[lang],
      type: type || 'wardrobe',
      woodId: 'natural-oak',
      colorId: 'natural-wood',
      customHex: '#D8C7B2',
      dimensions: { width: m.defaultDimensions.width, height: m.defaultDimensions.height, depth: m.defaultDimensions.depth },
      doors: m.defaultDoors,
      drawers: m.defaultDrawers,
      shelves: m.defaultShelves,
      handleStyle: 'recessed-brass',
      legStyle: type === 'tv-unit' ? 'floating' : 'tapered-wood',
      finishLevel: 'matte',
      interiorLayout: 'standard',
      addons: []
    };
  }

  var params = new URLSearchParams(window.location.search);
  var presetProdId = params.get('product');
  var loadDesignId = params.get('design');
  var config = defaultConfig('wardrobe');

  if (loadDesignId) {
    var foundD = AtelierApp.getSavedDesigns().find(function (d) { return d.id === loadDesignId; });
    if (foundD) config = JSON.parse(JSON.stringify(foundD.config));
  } else if (presetProdId) {
    var p = AtelierApp.getProducts().find(function (x) { return x.id === presetProdId; });
    if (p) {
      config = defaultConfig(p.category);
      config.name = p.name[lang];
      config.woodId = p.woodId;
      config.colorId = p.colorId;
      config.dimensions = { width: p.dimensions.width, height: p.dimensions.height, depth: p.dimensions.depth };
      config.doors = p.defaultDoors;
      config.drawers = p.defaultDrawers;
      config.shelves = p.defaultShelves;
    }
  }

  var activeStep = 1;
  var autoRotate = false;

  // ==================== THREE.JS SCENE ====================
  var scene = new THREE.Scene();
  scene.background = new THREE.Color('#F5F0E8');

  var camera = new THREE.PerspectiveCamera(40, mount.clientWidth / Math.max(1, mount.clientHeight), 0.1, 50);
  camera.position.set(2.8, 2.0, 3.2);

  var renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(mount.clientWidth, mount.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  mount.appendChild(renderer.domElement);

  var controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 1.1;
  controls.maxDistance = 8.5;
  controls.maxPolarAngle = Math.PI / 2 - 0.02;

  scene.add(new THREE.HemisphereLight('#FFFDF9', '#DFD3C3', 1.15));
  var keyLight = new THREE.DirectionalLight('#FFF6EA', 1.4);
  keyLight.position.set(4.5, 6.5, 4.5);
  keyLight.castShadow = true;
  scene.add(keyLight);
  var fillLight = new THREE.DirectionalLight('#EFE8DA', 0.55);
  fillLight.position.set(-4, 3, -3);
  scene.add(fillLight);

  var floor = new THREE.Mesh(new THREE.CircleGeometry(7, 48), new THREE.MeshStandardMaterial({ color: '#EFE8DC', roughness: 0.95 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  var grid = new THREE.GridHelper(6, 24, '#D6C7B2', '#E8DFD1');
  grid.position.y = 0.002;
  scene.add(grid);

  var meshGroup = null;

  function rebuild3D() {
    if (meshGroup) scene.remove(meshGroup);
    meshGroup = window.Atelier3D.buildFurnitureMesh(config, woods);
    scene.add(meshGroup);
    controls.target.set(0, Math.max(0.35, config.dimensions.height / 200), 0);
    controls.update();

    document.getElementById('cfg-dim-pill').textContent =
      config.dimensions.width + ' × ' + config.dimensions.height + ' × ' + config.dimensions.depth + unit;

    var priceInfo = window.AtelierPricing.calculate(config, woods);
    document.getElementById('cfg-price-total').textContent = window.AtelierPricing.format(priceInfo.total);
    document.getElementById('cfg-price-detail').textContent =
      (lang === 'ar'
        ? 'أساسي ' + window.AtelierPricing.format(priceInfo.baseCost) + ' · معامل الخشب ×' + priceInfo.woodMultiplier + ' · إضافات ' + window.AtelierPricing.format(priceInfo.optionsCost + priceInfo.finishCost + priceInfo.addonsCost)
        : 'Base ' + window.AtelierPricing.format(priceInfo.baseCost) + ' · Wood ×' + priceInfo.woodMultiplier + ' · Options ' + window.AtelierPricing.format(priceInfo.optionsCost + priceInfo.finishCost + priceInfo.addonsCost));
  }

  function animate() {
    requestAnimationFrame(animate);
    controls.autoRotate = autoRotate;
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', function () {
    camera.aspect = mount.clientWidth / Math.max(1, mount.clientHeight);
    camera.updateProjectionMatrix();
    renderer.setSize(mount.clientWidth, mount.clientHeight);
  });

  // Camera Presets
  document.querySelectorAll('[data-cam]').forEach(function (btn) {
    btn.onclick = function () {
      var mode = btn.getAttribute('data-cam');
      if (mode === 'rotate') {
        autoRotate = !autoRotate;
        btn.classList.toggle('active', autoRotate);
        return;
      }
      document.querySelectorAll('[data-cam]:not([data-cam="rotate"])').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var d = Math.max(2.3, Math.max(config.dimensions.width, config.dimensions.height, config.dimensions.depth) / 100 * 1.75);
      var my = config.dimensions.height / 200;
      if (mode === 'iso') camera.position.set(d * 0.8, my + d * 0.5, d * 0.9);
      if (mode === 'front') camera.position.set(0, my + 0.15, d * 1.15);
      if (mode === 'side') camera.position.set(d * 1.15, my + 0.15, 0);
      if (mode === 'top') camera.position.set(0, d * 1.5, 0.01);
      controls.target.set(0, my, 0);
      controls.update();
    };
  });

  // ==================== CONTROLS UI ====================
  var nameInput = document.getElementById('cfg-name');
  var stepTabsEl = document.getElementById('cfg-step-tabs');
  var stepBodyEl = document.getElementById('cfg-step-body');
  nameInput.value = config.name;
  nameInput.oninput = function () { config.name = nameInput.value; };

  function renderSteps() {
    var labels = lang === 'ar'
      ? ['1. النوع', '2. الخشب', '3. اللون', '4. المقاسات', '5. التفاصيل']
      : ['1. Type', '2. Wood', '3. Color', '4. Size', '5. Details'];
    stepTabsEl.innerHTML = labels.map(function (lbl, idx) {
      var n = idx + 1;
      return '<button type="button" class="pill-btn' + (activeStep === n ? ' active' : '') + '" data-step="' + n + '">' + lbl + '</button>';
    }).join('');
    stepTabsEl.querySelectorAll('button').forEach(function (b) {
      b.onclick = function () { activeStep = Number(b.getAttribute('data-step')); renderSteps(); };
    });

    var meta = data.FURNITURE_TYPE_META[config.type];

    if (activeStep === 1) {
      stepBodyEl.innerHTML = '<div class="option-grid-3">' + Object.keys(data.FURNITURE_TYPE_META).map(function (k) {
        var m = data.FURNITURE_TYPE_META[k];
        return '<button type="button" class="option-card' + (config.type === k ? ' selected' : '') + '" data-type="' + k + '"><strong>' + m.name[lang] + '</strong><div class="text-muted" style="font-size:11px;">' + window.AtelierPricing.format(m.basePrice) + '</div></button>';
      }).join('') + '</div>';
      stepBodyEl.querySelectorAll('[data-type]').forEach(function (b) {
        b.onclick = function () {
          config = defaultConfig(b.getAttribute('data-type'));
          nameInput.value = config.name;
          renderSteps();
          rebuild3D();
        };
      });
    } else if (activeStep === 2) {
      stepBodyEl.innerHTML = woods.map(function (w) {
        return '<button type="button" class="wood-option' + (config.woodId === w.id ? ' selected' : '') + '" data-wood="' + w.id + '">' +
          '<span class="wood-chip" style="background:linear-gradient(135deg,' + w.baseHex + ',' + w.grainHex + ');"></span>' +
          '<div style="flex:1;"><div style="display:flex;justify-content:space-between;"><strong>' + w.name[lang] + '</strong><span class="text-oak" style="font-size:12px;">×' + w.priceMultiplier + '</span></div><div class="text-muted" style="font-size:12px;">' + w.description[lang] + '</div></div>' +
        '</button>';
      }).join('');
      stepBodyEl.querySelectorAll('[data-wood]').forEach(function (b) {
        b.onclick = function () { config.woodId = b.getAttribute('data-wood'); renderSteps(); rebuild3D(); };
      });
    } else if (activeStep === 3) {
      var curWood = woods.find(function (w) { return w.id === config.woodId; }) || woods[0];
      stepBodyEl.innerHTML =
        '<div class="label">' + (lang === 'ar' ? 'اختر اللون' : 'Select Color') + '</div>' +
        '<div class="option-grid-3 mb-3">' + colors.map(function (c) {
          var bg = c.id === 'natural-wood' ? curWood.baseHex : c.id === 'custom' ? config.customHex : c.hex;
          return '<button type="button" class="option-card' + (config.colorId === c.id ? ' selected' : '') + '" data-col="' + c.id + '" style="text-align:center;"><span style="display:inline-block;width:28px;height:28px;border-radius:50%;border:1px solid #d6c7b2;background:' + bg + ';"></span><div style="font-size:11px;margin-top:4px;">' + c.name[lang] + '</div></button>';
        }).join('') + '</div>' +
        (config.colorId === 'custom' ? '<div class="dim-box" style="display:flex;justify-content:space-between;align-items:center;"><span>' + (lang === 'ar' ? 'لون مخصص' : 'Custom Color') + '</span><input type="color" id="cfg-custom-hex" value="' + config.customHex + '" /></div>' : '') +
        '<div class="label mt-2">' + (lang === 'ar' ? 'مستوى التشطيب' : 'Finish Level') + '</div>' +
        '<div class="option-grid-2">' + data.FINISH_LEVELS.map(function (f) {
          return '<button type="button" class="option-card' + (config.finishLevel === f.id ? ' selected' : '') + '" data-fin="' + f.id + '"><strong style="font-size:12px;">' + f.name[lang] + '</strong><div class="text-muted" style="font-size:11px;">' + (f.price === 0 ? (lang === 'ar' ? 'مشمول' : 'Included') : '+$' + f.price) + '</div></button>';
        }).join('') + '</div>';

      stepBodyEl.querySelectorAll('[data-col]').forEach(function (b) {
        b.onclick = function () { config.colorId = b.getAttribute('data-col'); renderSteps(); rebuild3D(); };
      });
      stepBodyEl.querySelectorAll('[data-fin]').forEach(function (b) {
        b.onclick = function () { config.finishLevel = b.getAttribute('data-fin'); renderSteps(); rebuild3D(); };
      });
      var hexEl = document.getElementById('cfg-custom-hex');
      if (hexEl) hexEl.oninput = function () { config.customHex = hexEl.value; rebuild3D(); };
    } else if (activeStep === 4) {
      var axes = [
        { key: 'width', label: lang === 'ar' ? 'العرض (سم)' : 'Width (cm)' },
        { key: 'height', label: lang === 'ar' ? 'الارتفاع (سم)' : 'Height (cm)' },
        { key: 'depth', label: lang === 'ar' ? 'العمق (سم)' : 'Depth (cm)' }
      ];
      stepBodyEl.innerHTML = axes.map(function (ax) {
        var min = meta.minDimensions[ax.key], max = meta.maxDimensions[ax.key], val = config.dimensions[ax.key];
        return '<div class="dim-box">' +
          '<div class="dim-head"><strong>' + ax.label + '</strong><input type="number" class="dim-num" min="' + min + '" max="' + max + '" value="' + val + '" data-dim-num="' + ax.key + '" /></div>' +
          '<input type="range" min="' + min + '" max="' + max + '" value="' + val + '" data-dim-rng="' + ax.key + '" />' +
          '<div style="display:flex;justify-content:space-between;font-size:11px;color:var(--taupe);"><span>' + min + unit + '</span><span>' + max + unit + '</span></div>' +
        '</div>';
      }).join('');

      axes.forEach(function (ax) {
        var num = stepBodyEl.querySelector('[data-dim-num="' + ax.key + '"]');
        var rng = stepBodyEl.querySelector('[data-dim-rng="' + ax.key + '"]');
        function sync(v) {
          var safe = Math.max(meta.minDimensions[ax.key], Math.min(meta.maxDimensions[ax.key], Number(v) || meta.minDimensions[ax.key]));
          config.dimensions[ax.key] = safe;
          num.value = safe;
          rng.value = safe;
          rebuild3D();
        }
        num.onchange = function () { sync(num.value); };
        rng.oninput = function () { sync(rng.value); };
      });
    } else {
      var addons = data.ADDON_OPTIONS.filter(function (a) { return a.applicableTypes.indexOf(config.type) >= 0; });
      stepBodyEl.innerHTML =
        '<div class="option-grid-3 mb-3">' +
          (meta.hasDoors ? '<div class="counter-box"><div class="text-muted" style="font-size:11px;">' + (lang === 'ar' ? 'الأبواب' : 'Doors') + '</div><div class="counter-row"><button type="button" class="counter-btn" data-cnt="doors:-1">-</button><strong>' + config.doors + '</strong><button type="button" class="counter-btn" data-cnt="doors:1">+</button></div></div>' : '') +
          (meta.hasDrawers ? '<div class="counter-box"><div class="text-muted" style="font-size:11px;">' + (lang === 'ar' ? 'الأدراج' : 'Drawers') + '</div><div class="counter-row"><button type="button" class="counter-btn" data-cnt="drawers:-1">-</button><strong>' + config.drawers + '</strong><button type="button" class="counter-btn" data-cnt="drawers:1">+</button></div></div>' : '') +
          (meta.hasShelves ? '<div class="counter-box"><div class="text-muted" style="font-size:11px;">' + (lang === 'ar' ? 'الأرفف' : 'Shelves') + '</div><div class="counter-row"><button type="button" class="counter-btn" data-cnt="shelves:-1">-</button><strong>' + config.shelves + '</strong><button type="button" class="counter-btn" data-cnt="shelves:1">+</button></div></div>' : '') +
        '</div>' +
        '<div class="option-grid-2 mb-3">' +
          '<div><label class="label">' + (lang === 'ar' ? 'المقابض' : 'Handles') + '</label><select class="select" id="cfg-handle">' + data.HANDLE_STYLES.map(function (h) { return '<option value="' + h.id + '"' + (config.handleStyle === h.id ? ' selected' : '') + '>' + h.name[lang] + '</option>'; }).join('') + '</select></div>' +
          '<div><label class="label">' + (lang === 'ar' ? 'الأرجل' : 'Legs') + '</label><select class="select" id="cfg-leg">' + data.LEG_STYLES.map(function (l) { return '<option value="' + l.id + '"' + (config.legStyle === l.id ? ' selected' : '') + '>' + l.name[lang] + '</option>'; }).join('') + '</select></div>' +
        '</div>' +
        '<div class="label">' + (lang === 'ar' ? 'إضافات اختيارية' : 'Add-ons') + '</div>' +
        addons.map(function (a) {
          var checked = config.addons.indexOf(a.id) >= 0;
          return '<button type="button" class="addon-row' + (checked ? ' checked' : '') + '" data-addon="' + a.id + '">' +
            '<span>' + (checked ? '☑' : '☐') + '</span>' +
            '<div style="flex:1;"><div style="display:flex;justify-content:space-between;font-size:12.5px;"><strong>' + a.name[lang] + '</strong><span class="text-oak">+$' + a.price + '</span></div><div class="text-muted" style="font-size:11px;">' + a.description[lang] + '</div></div>' +
          '</button>';
        }).join('');

      stepBodyEl.querySelectorAll('[data-cnt]').forEach(function (b) {
        b.onclick = function () {
          var parts = b.getAttribute('data-cnt').split(':');
          var key = parts[0], delta = Number(parts[1]);
          config[key] = Math.max(0, Math.min(8, (config[key] || 0) + delta));
          renderSteps();
          rebuild3D();
        };
      });
      document.getElementById('cfg-handle').onchange = function (e) { config.handleStyle = e.target.value; rebuild3D(); };
      document.getElementById('cfg-leg').onchange = function (e) { config.legStyle = e.target.value; rebuild3D(); };
      stepBodyEl.querySelectorAll('[data-addon]').forEach(function (b) {
        b.onclick = function () {
          var id = b.getAttribute('data-addon');
          var idx = config.addons.indexOf(id);
          if (idx >= 0) config.addons.splice(idx, 1); else config.addons.push(id);
          renderSteps();
          rebuild3D();
        };
      });
    }
  }

  document.getElementById('cfg-reset-btn').onclick = function () {
    config = defaultConfig(config.type);
    nameInput.value = config.name;
    renderSteps();
    rebuild3D();
    AtelierApp.notify(lang === 'ar' ? 'تمت إعادة ضبط التصميم' : 'Design reset');
  };

  document.getElementById('cfg-save-btn').onclick = function () {
    var list = AtelierApp.getSavedDesigns();
    var p = window.AtelierPricing.calculate(config, woods);
    list.unshift({
      id: 'des-' + Date.now(),
      createdAt: new Date().toISOString().slice(0, 10),
      estimatedPrice: p.total,
      config: JSON.parse(JSON.stringify(config))
    });
    AtelierApp.saveSavedDesigns(list);
    AtelierApp.notify(lang === 'ar' ? 'تم حفظ التصميم بنجاح في لوحة التحكم ومصمم الغرف' : 'Design saved successfully');
  };

  function addToQuote() {
    var p = window.AtelierPricing.calculate(config, woods);
    var wood = woods.find(function (w) { return w.id === config.woodId; });
    var fin = data.FINISH_LEVELS.find(function (f) { return f.id === config.finishLevel; });
    AtelierApp.addToCart({
      id: 'custom-' + Date.now(),
      kind: 'custom',
      title: config.name || data.FURNITURE_TYPE_META[config.type].name[lang],
      subtitle: (wood ? wood.name[lang] : config.woodId) + ' · ' + (fin ? fin.name[lang] : config.finishLevel),
      unitPrice: p.total,
      quantity: 1,
      dimensionsText: config.dimensions.width + ' × ' + config.dimensions.height + ' × ' + config.dimensions.depth + unit,
      materialText: wood ? wood.name[lang] : config.woodId
    });
    AtelierApp.notify(lang === 'ar' ? 'تمت إضافة التصميم لطلب التسعير' : 'Custom design added to Quote');
    setTimeout(function () { window.location.href = AtelierApp.withLangParam('cart.html', lang); }, 400);
  }

  document.getElementById('cfg-quote-btn').onclick = addToQuote;
  document.getElementById('cfg-quote-btn-2').onclick = addToQuote;

  renderSteps();
  rebuild3D();
});

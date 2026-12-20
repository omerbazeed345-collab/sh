/* ATELIER NŪR — Interactive 3D & 2D Room Designer (Fully Bilingual AR/EN) */
document.addEventListener('DOMContentLoaded', function () {
  var view3DBox = document.getElementById('room-3d-wrap');
  var view2DBox = document.getElementById('room-2d-wrap');
  if (!view3DBox || !view2DBox) return;

  var lang = AtelierApp.getLang();
  var t = window.AtelierI18n[lang];
  var woods = AtelierApp.getWoods();
  var products = AtelierApp.getProducts();
  var savedRooms = AtelierApp.getSavedRooms();
  var room = JSON.parse(JSON.stringify(savedRooms[0] || window.AtelierData.INITIAL_SAVED_ROOMS[0]));
  if (lang === 'en' && room.name === 'غرفة المعيشة الهادئة') {
    room.name = 'Serene Living Room';
  }
  var selectedId = room.items[0] ? room.items[0].instanceId : null;
  var viewMode = '2d';
  var camMode = 'corner';
  var sidebarTab = 'catalog';

  function getBounds(item) {
    var rad = (item.rotationDeg * Math.PI) / 180;
    var c = Math.abs(Math.cos(rad)), s = Math.abs(Math.sin(rad));
    var ew = item.widthCm * c + item.depthCm * s;
    var ed = item.widthCm * s + item.depthCm * c;
    return { minX: item.xCm - ew / 2, maxX: item.xCm + ew / 2, minZ: item.zCm - ed / 2, maxZ: item.zCm + ed / 2 };
  }

  function detectCollisions() {
    var bad = {};
    var hw = room.widthCm / 2, hl = room.lengthCm / 2;
    var boxes = room.items.map(function (it) { return { id: it.instanceId, b: getBounds(it) }; });
    for (var i = 0; i < boxes.length; i++) {
      var a = boxes[i];
      if (a.b.minX < -hw - 2 || a.b.maxX > hw + 2 || a.b.minZ < -hl - 2 || a.b.maxZ > hl + 2) bad[a.id] = true;
      for (var j = i + 1; j < boxes.length; j++) {
        var b = boxes[j];
        if (a.b.minX < b.b.maxX - 2 && a.b.maxX > b.b.minX + 2 && a.b.minZ < b.b.maxZ - 2 && a.b.maxZ > b.b.minZ + 2) {
          bad[a.id] = true; bad[b.id] = true;
        }
      }
    }
    return bad;
  }

  var scene = new THREE.Scene();
  scene.background = new THREE.Color('#F5F0E8');
  var camera = new THREE.PerspectiveCamera(48, Math.max(1, view3DBox.clientWidth) / Math.max(1, view3DBox.clientHeight), 0.1, 60);
  camera.position.set(5.2, 4.4, 5.4);

  var renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(view3DBox.clientWidth || 700, view3DBox.clientHeight || 520);
  renderer.shadowMap.enabled = true;
  view3DBox.appendChild(renderer.domElement);

  var controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI / 2 - 0.02;

  scene.add(new THREE.HemisphereLight('#FFFDF9', '#E6DAC9', 1.25));
  var sun = new THREE.DirectionalLight('#FFF5E6', 1.35);
  sun.position.set(5, 8, 5);
  sun.castShadow = true;
  scene.add(sun);

  var roomGroup = null;
  function rebuild3DRoom(bad) {
    if (roomGroup) scene.remove(roomGroup);
    roomGroup = new THREE.Group();
    var W = room.widthCm / 100, L = room.lengthCm / 100, H = room.ceilingHeightCm / 100, wt = 0.12;

    var floor = new THREE.Mesh(
      new THREE.BoxGeometry(W, 0.06, L),
      new THREE.MeshStandardMaterial({ map: window.Atelier3D.createFloorTexture(room.floorType, room.floorColor), roughness: 0.85 })
    );
    floor.position.set(0, -0.03, 0);
    floor.receiveShadow = true;
    roomGroup.add(floor);

    var wallMat = new THREE.MeshStandardMaterial({ color: room.wallColor, roughness: 0.9 });
    var lowH = camMode === 'inside' ? H : 0.32;
    function addWall(w, h, d, x, y, z) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      m.position.set(x, y, z);
      m.receiveShadow = true;
      roomGroup.add(m);
    }
    addWall(W + wt * 2, H, wt, 0, H / 2, -L / 2 - wt / 2);
    addWall(wt, H, L, -W / 2 - wt / 2, H / 2, 0);
    addWall(wt, lowH, L, W / 2 + wt / 2, lowH / 2, 0);
    addWall(W + wt * 2, lowH, wt, 0, lowH / 2, L / 2 + wt / 2);

    var doorMat = new THREE.MeshStandardMaterial({ color: '#B08D63', roughness: 0.65 });
    var glassMat = new THREE.MeshStandardMaterial({ color: '#E6F0EC', transparent: true, opacity: 0.55 });
    room.openings.forEach(function (op) {
      var g = new THREE.Group();
      var ow = op.widthCm / 100, oh = op.heightCm / 100, sill = op.sillHeightCm / 100, off = op.offsetCm / 100;
      var p = new THREE.Mesh(new THREE.BoxGeometry(ow, oh, 0.05), op.kind === 'door' ? doorMat : glassMat);
      p.position.y = sill + oh / 2;
      g.add(p);
      if (op.wall === 'north') g.position.set(-W / 2 + off + ow / 2, 0, -L / 2 + 0.02);
      else if (op.wall === 'south') g.position.set(-W / 2 + off + ow / 2, 0, L / 2 - 0.02);
      else if (op.wall === 'west') { g.rotation.y = Math.PI / 2; g.position.set(-W / 2 + 0.02, 0, -L / 2 + off + ow / 2); }
      else { g.rotation.y = -Math.PI / 2; g.position.set(W / 2 - 0.02, 0, -L / 2 + off + ow / 2); }
      roomGroup.add(g);
    });

    room.items.forEach(function (item) {
      var mesh = window.Atelier3D.buildFurnitureMesh({
        type: item.type,
        woodId: item.woodId,
        colorId: 'custom',
        customHex: item.colorHex,
        dimensions: { width: item.widthCm, height: item.heightCm, depth: item.depthCm },
        doors: item.doors || 2,
        drawers: item.drawers || 2,
        shelves: item.shelves || 4,
        handleStyle: 'recessed-brass',
        legStyle: 'tapered-wood',
        finishLevel: 'matte',
        addons: []
      }, woods);
      mesh.position.set(item.xCm / 100, 0, item.zCm / 100);
      mesh.rotation.y = (item.rotationDeg * Math.PI) / 180;
      roomGroup.add(mesh);

      if (bad[item.instanceId] || item.instanceId === selectedId) {
        var pad = new THREE.Mesh(
          new THREE.PlaneGeometry(item.widthCm / 100 + 0.1, item.depthCm / 100 + 0.1),
          new THREE.MeshBasicMaterial({ color: bad[item.instanceId] ? '#C26D4F' : '#647A5E', transparent: true, opacity: 0.3, side: THREE.DoubleSide })
        );
        pad.rotation.x = -Math.PI / 2;
        pad.rotation.z = -(item.rotationDeg * Math.PI) / 180;
        pad.position.set(item.xCm / 100, 0.015, item.zCm / 100);
        roomGroup.add(pad);
      }
    });
    scene.add(roomGroup);
  }

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  var dragId = null;
  function render2D(bad) {
    var pad = 65, vw = room.widthCm + pad * 2, vh = room.lengthCm + pad * 2;
    var hw = room.widthCm / 2, hl = room.lengthCm / 2;

    var openingsSvg = room.openings.map(function (op) {
      var x1 = pad, y1 = pad, x2 = pad, y2 = pad;
      if (op.wall === 'north') { x1 = pad + op.offsetCm; x2 = x1 + op.widthCm; y1 = y2 = pad; }
      else if (op.wall === 'south') { x1 = pad + op.offsetCm; x2 = x1 + op.widthCm; y1 = y2 = pad + room.lengthCm; }
      else if (op.wall === 'west') { y1 = pad + op.offsetCm; y2 = y1 + op.widthCm; x1 = x2 = pad; }
      else { y1 = pad + op.offsetCm; y2 = y1 + op.widthCm; x1 = x2 = pad + room.widthCm; }
      return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#FAF7F2" stroke-width="9"/>' +
             '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (op.kind === 'door' ? '#8C6B45' : '#647A5E') + '" stroke-width="5"' + (op.kind === 'window' ? ' stroke-dasharray="10 6"' : '') + '/>';
    }).join('');

    var distSvg = '';
    var sel = room.items.find(function (i) { return i.instanceId === selectedId; });
    if (sel) {
      var sb = getBounds(sel);
      distSvg =
        '<g stroke="#647A5E" stroke-width="2" stroke-dasharray="6 4" font-size="14" font-weight="600" fill="#4F6349">' +
          '<line x1="' + pad + '" y1="' + (pad + hl + sel.zCm) + '" x2="' + (pad + hw + sb.minX) + '" y2="' + (pad + hl + sel.zCm) + '"/>' +
          '<text x="' + (pad + (hw + sb.minX) / 2) + '" y="' + (pad + hl + sel.zCm - 8) + '" text-anchor="middle" stroke="none">' + Math.max(0, Math.round(hw + sb.minX)) + 'cm</text>' +
          '<line x1="' + (pad + hw + sel.xCm) + '" y1="' + pad + '" x2="' + (pad + hw + sel.xCm) + '" y2="' + (pad + hl + sb.minZ) + '"/>' +
          '<text x="' + (pad + hw + sel.xCm + 28) + '" y="' + (pad + (hl + sb.minZ) / 2) + '" text-anchor="middle" stroke="none">' + Math.max(0, Math.round(hl + sb.minZ)) + 'cm</text>' +
        '</g>';
    }

    var itemsSvg = room.items.map(function (it) {
      var cx = pad + hw + it.xCm, cy = pad + hl + it.zCm;
      var isSel = it.instanceId === selectedId, isBad = !!bad[it.instanceId];
      return '<g class="js-room-item" data-id="' + it.instanceId + '" transform="translate(' + cx + ',' + cy + ') rotate(' + it.rotationDeg + ')" style="cursor:move;">' +
        '<rect x="' + (-it.widthCm / 2) + '" y="' + (-it.depthCm / 2) + '" width="' + it.widthCm + '" height="' + it.depthCm + '" rx="8" fill="' + (isBad ? '#FBF1EC' : it.colorHex) + '" fill-opacity="0.9" stroke="' + (isBad ? '#C26D4F' : isSel ? '#4F6349' : '#726559') + '" stroke-width="' + (isSel || isBad ? 5 : 2.5) + '"/>' +
        '<text x="0" y="-4" text-anchor="middle" fill="#3D3127" font-size="14" font-weight="700" pointer-events="none">' + it.label + '</text>' +
        '<text x="0" y="14" text-anchor="middle" fill="#726559" font-size="11" pointer-events="none">' + it.widthCm + '×' + it.depthCm + '</text>' +
      '</g>';
    }).join('');

    view2DBox.innerHTML =
      '<div class="room-svg-wrap"><svg id="room-svg" viewBox="0 0 ' + vw + ' ' + vh + '">' +
        '<rect x="' + pad + '" y="' + pad + '" width="' + room.widthCm + '" height="' + room.lengthCm + '" fill="' + room.floorColor + '" fill-opacity="0.32" stroke="#8C6B45" stroke-width="6" rx="4"/>' +
        '<text x="' + (pad + hw) + '" y="' + (pad - 18) + '" text-anchor="middle" fill="#726559" font-size="18" font-weight="600">' + room.widthCm + ' cm</text>' +
        '<text x="' + (pad - 24) + '" y="' + (pad + hl) + '" text-anchor="middle" fill="#726559" font-size="18" font-weight="600" transform="rotate(-90 ' + (pad - 24) + ' ' + (pad + hl) + ')">' + room.lengthCm + ' cm</text>' +
        openingsSvg + distSvg + itemsSvg +
      '</svg></div>';

    var svg = document.getElementById('room-svg');
    svg.querySelectorAll('.js-room-item').forEach(function (g) {
      g.onpointerdown = function (e) {
        e.stopPropagation();
        selectedId = g.getAttribute('data-id');
        dragId = selectedId;
        renderSelectedBar();
      };
    });
    svg.onpointermove = function (e) {
      if (!dragId) return;
      var rect = svg.getBoundingClientRect();
      var sx = (e.clientX - rect.left) * (vw / rect.width);
      var sy = (e.clientY - rect.top) * (vh / rect.height);
      var item = room.items.find(function (i) { return i.instanceId === dragId; });
      if (!item) return;
      item.xCm = Math.max(-hw + 15, Math.min(hw - 15, Math.round((sx - pad - hw) / 5) * 5));
      item.zCm = Math.max(-hl + 15, Math.min(hl - 15, Math.round((sy - pad - hl) / 5) * 5));
      syncAll();
    };
    svg.onpointerup = function () { dragId = null; };
    svg.onpointerleave = function () { dragId = null; };
  }

  function renderSelectedBar() {
    var box = document.getElementById('room-selected-bar');
    var item = room.items.find(function (i) { return i.instanceId === selectedId; });
    if (!item) { box.innerHTML = ''; box.style.display = 'none'; return; }
    box.style.display = 'block';
    box.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;">' +
        '<div><span class="label" style="margin:0;">' + (lang === 'ar' ? 'القطعة المحددة' : 'Selected Piece') + '</span><h3>' + item.label + '</h3></div>' +
        '<div style="display:flex;gap:8px;">' +
          '<button type="button" id="rm-rot90" class="btn btn-secondary btn-sm">↻ 90°</button>' +
          '<button type="button" id="rm-del" class="btn btn-danger btn-sm">' + (lang === 'ar' ? 'حذف' : 'Delete') + '</button>' +
        '</div>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:10px;">' +
        '<div><label class="label">' + (lang === 'ar' ? 'أفقي X' : 'X (cm)') + '</label><input type="number" step="5" class="input" id="rm-x" value="' + item.xCm + '"/></div>' +
        '<div><label class="label">' + (lang === 'ar' ? 'عمودي Z' : 'Z (cm)') + '</label><input type="number" step="5" class="input" id="rm-z" value="' + item.zCm + '"/></div>' +
        '<div><label class="label">' + (lang === 'ar' ? 'العرض' : 'Width') + '</label><input type="number" min="40" class="input" id="rm-w" value="' + item.widthCm + '"/></div>' +
        '<div><label class="label">' + (lang === 'ar' ? 'العمق' : 'Depth') + '</label><input type="number" min="30" class="input" id="rm-d" value="' + item.depthCm + '"/></div>' +
        '<div><label class="label">' + (lang === 'ar' ? 'الدوران °' : 'Angle °') + '</label><input type="number" step="15" class="input" id="rm-a" value="' + item.rotationDeg + '"/></div>' +
      '</div>';

    document.getElementById('rm-rot90').onclick = function () { item.rotationDeg = (item.rotationDeg + 90) % 360; syncAll(); };
    document.getElementById('rm-del').onclick = function () { room.items = room.items.filter(function (i) { return i.instanceId !== selectedId; }); selectedId = null; syncAll(); };
    document.getElementById('rm-x').onchange = function (e) { item.xCm = Number(e.target.value); syncAll(); };
    document.getElementById('rm-z').onchange = function (e) { item.zCm = Number(e.target.value); syncAll(); };
    document.getElementById('rm-w').onchange = function (e) { item.widthCm = Math.max(40, Number(e.target.value)); syncAll(); };
    document.getElementById('rm-d').onchange = function (e) { item.depthCm = Math.max(30, Number(e.target.value)); syncAll(); };
    document.getElementById('rm-a').onchange = function (e) { item.rotationDeg = Number(e.target.value); syncAll(); };
  }

  function renderSidebar() {
    var body = document.getElementById('room-sidebar-body');
    document.querySelectorAll('[data-rtab]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-rtab') === sidebarTab);
    });

    if (sidebarTab === 'catalog') {
      var savedDesigns = AtelierApp.getSavedDesigns();
      body.innerHTML =
        '<div class="label">' + (lang === 'ar' ? 'إضافة من كتالوج المتجر وتصاميمك' : 'Add from Store Catalog & Saved Designs') + '</div>' +
        '<div class="catalog-scroll">' +
        products.map(function (p) {
          return '<div class="catalog-item"><div><strong style="font-size:12.5px;">' + p.name[lang] + '</strong><div class="text-muted" style="font-size:11px;">' + p.dimensions.width + '×' + p.dimensions.depth + ' cm · ' + window.AtelierPricing.format(p.basePrice) + '</div></div><button type="button" class="add-circle-btn" data-add-prod="' + p.id + '">+</button></div>';
        }).join('') +
        savedDesigns.map(function (d) {
          return '<div class="catalog-item" style="background:var(--sage-50);border-color:var(--sage-200);"><div><strong style="font-size:12.5px;">' + d.config.name + '</strong><div class="text-muted" style="font-size:11px;">' + d.config.dimensions.width + '×' + d.config.dimensions.depth + ' cm</div></div><button type="button" class="add-circle-btn" style="background:var(--sage-600);" data-add-des="' + d.id + '">+</button></div>';
        }).join('') +
        '</div>';

      body.querySelectorAll('[data-add-prod]').forEach(function (b) {
        b.onclick = function () {
          var p = products.find(function (x) { return x.id === b.getAttribute('data-add-prod'); });
          var info = window.Atelier3D.resolveHex({ woodId: p.woodId, colorId: p.colorId }, woods);
          var ni = { instanceId: 'ri-' + Date.now(), label: p.name[lang], type: p.category, woodId: p.woodId, colorHex: info.baseHex, widthCm: p.dimensions.width, heightCm: p.dimensions.height, depthCm: p.dimensions.depth, xCm: 0, zCm: 0, rotationDeg: 0, price: p.basePrice };
          room.items.push(ni); selectedId = ni.instanceId; syncAll();
        };
      });
      body.querySelectorAll('[data-add-des]').forEach(function (b) {
        b.onclick = function () {
          var d = savedDesigns.find(function (x) { return x.id === b.getAttribute('data-add-des'); });
          var info = window.Atelier3D.resolveHex(d.config, woods);
          var ni = { instanceId: 'ri-' + Date.now(), label: d.config.name, type: d.config.type, woodId: d.config.woodId, colorHex: info.baseHex, widthCm: d.config.dimensions.width, heightCm: d.config.dimensions.height, depthCm: d.config.dimensions.depth, xCm: 0, zCm: 0, rotationDeg: 0, price: d.estimatedPrice };
          room.items.push(ni); selectedId = ni.instanceId; syncAll();
        };
      });
    } else if (sidebarTab === 'setup') {
      body.innerHTML =
        '<div style="display:flex;flex-direction:column;gap:12px;">' +
          '<div><label class="label">' + (lang === 'ar' ? 'اسم الغرفة' : 'Room Name') + '</label><input class="input" id="r-name" value="' + room.name + '"/></div>' +
          '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">' +
            '<div><label class="label">' + (lang === 'ar' ? 'العرض' : 'Width') + '</label><input type="number" class="input" id="r-w" value="' + room.widthCm + '"/></div>' +
            '<div><label class="label">' + (lang === 'ar' ? 'الطول' : 'Length') + '</label><input type="number" class="input" id="r-l" value="' + room.lengthCm + '"/></div>' +
            '<div><label class="label">' + (lang === 'ar' ? 'السقف' : 'Height') + '</label><input type="number" class="input" id="r-h" value="' + room.ceilingHeightCm + '"/></div>' +
          '</div>' +
          '<div><label class="label">' + (lang === 'ar' ? 'نوع الأرضية' : 'Floor Type') + '</label><select class="select" id="r-floor">' +
            ['herringbone', 'hardwood', 'travertine', 'microcement', 'woven-rug'].map(function (f) { return '<option value="' + f + '"' + (room.floorType === f ? ' selected' : '') + '>' + (t.floors[f] || f) + '</option>'; }).join('') +
          '</select></div>' +
          '<div><label class="label">' + (lang === 'ar' ? 'لون الجدران' : 'Wall Color') + '</label><div style="display:flex;gap:8px;">' +
            ['#FAF7F2', '#F3ECE1', '#EAE0D2', '#E2DDD5', '#E8EDE6'].map(function (c) { return '<button type="button" class="swatch-dot' + (room.wallColor === c ? ' selected' : '') + '" data-wc="' + c + '" style="background:' + c + ';"></button>'; }).join('') +
          '</div></div>' +
          '<div><label class="label">' + (lang === 'ar' ? 'لون الأرضية' : 'Floor Color') + '</label><div style="display:flex;gap:8px;">' +
            ['#D4BC9A', '#C3A27C', '#9E7D5B', '#E5DDD0', '#D7CFC3'].map(function (c) { return '<button type="button" class="swatch-dot' + (room.floorColor === c ? ' selected' : '') + '" data-fc="' + c + '" style="background:' + c + ';"></button>'; }).join('') +
          '</div></div>' +
        '</div>';

      document.getElementById('r-name').oninput = function (e) { room.name = e.target.value; };
      document.getElementById('r-w').onchange = function (e) { room.widthCm = Math.max(220, Number(e.target.value)); syncAll(); };
      document.getElementById('r-l').onchange = function (e) { room.lengthCm = Math.max(220, Number(e.target.value)); syncAll(); };
      document.getElementById('r-h').onchange = function (e) { room.ceilingHeightCm = Math.max(220, Number(e.target.value)); syncAll(); };
      document.getElementById('r-floor').onchange = function (e) { room.floorType = e.target.value; syncAll(); };
      body.querySelectorAll('[data-wc]').forEach(function (b) { b.onclick = function () { room.wallColor = b.getAttribute('data-wc'); renderSidebar(); syncAll(); }; });
      body.querySelectorAll('[data-fc]').forEach(function (b) { b.onclick = function () { room.floorColor = b.getAttribute('data-fc'); renderSidebar(); syncAll(); }; });
    } else {
      body.innerHTML =
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">' +
          '<button type="button" id="add-door-btn" class="btn btn-secondary btn-sm">+ ' + (lang === 'ar' ? 'باب' : 'Door') + '</button>' +
          '<button type="button" id="add-win-btn" class="btn btn-secondary btn-sm">+ ' + (lang === 'ar' ? 'نافذة' : 'Window') + '</button>' +
        '</div>' +
        room.openings.map(function (op) {
          return '<div class="dim-box"><div style="display:flex;justify-content:space-between;margin-bottom:6px;"><strong>' + (op.kind === 'door' ? (lang === 'ar' ? 'باب' : 'Door') : (lang === 'ar' ? 'نافذة' : 'Window')) + '</strong><button type="button" data-del-op="' + op.id + '" style="color:var(--terra-700);">×</button></div>' +
            '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">' +
              '<select class="select" data-op-wall="' + op.id + '"><option value="north"' + (op.wall === 'north' ? ' selected' : '') + '>' + t.walls.north + '</option><option value="south"' + (op.wall === 'south' ? ' selected' : '') + '>' + t.walls.south + '</option><option value="east"' + (op.wall === 'east' ? ' selected' : '') + '>' + t.walls.east + '</option><option value="west"' + (op.wall === 'west' ? ' selected' : '') + '>' + t.walls.west + '</option></select>' +
              '<input type="number" class="input" data-op-off="' + op.id + '" value="' + op.offsetCm + '"/>' +
              '<input type="number" class="input" data-op-w="' + op.id + '" value="' + op.widthCm + '"/>' +
            '</div></div>';
        }).join('');

      document.getElementById('add-door-btn').onclick = function () { room.openings.push({ id: 'op-' + Date.now(), kind: 'door', wall: 'west', offsetCm: 60, widthCm: 95, heightCm: 220, sillHeightCm: 0 }); renderSidebar(); syncAll(); };
      document.getElementById('add-win-btn').onclick = function () { room.openings.push({ id: 'op-' + Date.now(), kind: 'window', wall: 'north', offsetCm: 80, widthCm: 160, heightCm: 160, sillHeightCm: 75 }); renderSidebar(); syncAll(); };
      body.querySelectorAll('[data-del-op]').forEach(function (b) { b.onclick = function () { room.openings = room.openings.filter(function (o) { return o.id !== b.getAttribute('data-del-op'); }); renderSidebar(); syncAll(); }; });
      body.querySelectorAll('[data-op-wall]').forEach(function (s) { s.onchange = function () { var o = room.openings.find(function (x) { return x.id === s.getAttribute('data-op-wall'); }); if (o) o.wall = s.value; syncAll(); }; });
      body.querySelectorAll('[data-op-off]').forEach(function (inp) { inp.onchange = function () { var o = room.openings.find(function (x) { return x.id === inp.getAttribute('data-op-off'); }); if (o) o.offsetCm = Number(inp.value); syncAll(); }; });
      body.querySelectorAll('[data-op-w]').forEach(function (inp) { inp.onchange = function () { var o = room.openings.find(function (x) { return x.id === inp.getAttribute('data-op-w'); }); if (o) o.widthCm = Number(inp.value); syncAll(); }; });
    }
  }

  function syncAll() {
    var bad = detectCollisions();
    var count = Object.keys(bad).length;
    var total = room.items.reduce(function (s, i) { return s + (i.price || 0); }, 0);
    var banner = document.getElementById('room-collision-banner');
    banner.className = 'collision-banner ' + (count > 0 ? 'collision-warn' : 'collision-ok');
    banner.innerHTML = '<span>' + (count > 0 ? (lang === 'ar' ? '⚠ تنبيه: يوجد تعارض في توزيع الأثاث أو تلامس مع الجدران!' : '⚠ Alert: Furniture overlap or wall collision detected!') : (lang === 'ar' ? '✓ التوزيع متوازن ولا توجد تعارضات.' : '✓ Layout is clear with comfortable clearances.')) + '</span><span>' + room.items.length + (lang === 'ar' ? ' قطع · ' : ' pieces · ') + window.AtelierPricing.format(total) + '</span>';

    document.getElementById('room-dim-pill').textContent = (room.widthCm / 100).toFixed(2) + 'm × ' + (room.lengthCm / 100).toFixed(2) + 'm';
    render2D(bad);
    rebuild3DRoom(bad);
    renderSelectedBar();
  }

  document.querySelectorAll('[data-mode]').forEach(function (b) {
    b.onclick = function () {
      viewMode = b.getAttribute('data-mode');
      document.querySelectorAll('[data-mode]').forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-mode') === viewMode); });
      view2DBox.style.display = viewMode === '2d' ? 'block' : 'none';
      view3DBox.style.display = viewMode === '3d' ? 'block' : 'none';
      if (viewMode === '3d') {
        renderer.setSize(view3DBox.clientWidth || 700, view3DBox.clientHeight || 520);
        camera.aspect = (view3DBox.clientWidth || 700) / Math.max(1, view3DBox.clientHeight || 520);
        camera.updateProjectionMatrix();
      }
      syncAll();
    };
  });

  document.querySelectorAll('[data-rcam]').forEach(function (b) {
    b.onclick = function () {
      camMode = b.getAttribute('data-rcam');
      var sp = Math.max(room.widthCm, room.lengthCm) / 100;
      if (camMode === 'corner') { camera.position.set(sp * 0.95, sp * 0.82, sp * 0.95); controls.target.set(0, 0.7, 0); }
      if (camMode === 'inside') { camera.position.set(room.widthCm / 250, 1.55, room.lengthCm / 250); controls.target.set(-0.4, 1.0, -0.4); }
      if (camMode === 'top') { camera.position.set(0, sp * 1.45, 0.01); controls.target.set(0, 0, 0); }
      controls.update();
      syncAll();
    };
  });

  document.querySelectorAll('[data-rtab]').forEach(function (b) {
    b.onclick = function () { sidebarTab = b.getAttribute('data-rtab'); renderSidebar(); };
  });

  document.getElementById('room-save-btn').onclick = function () {
    var list = AtelierApp.getSavedRooms();
    room.id = room.id || 'room-' + Date.now();
    list = [JSON.parse(JSON.stringify(room))].concat(list.filter(function (r) { return r.id !== room.id; }));
    AtelierApp.saveSavedRooms(list);
    AtelierApp.notify(lang === 'ar' ? 'تم حفظ تصميم الغرفة' : 'Room design saved');
  };

  document.getElementById('room-quote-btn').onclick = function () {
    if (room.items.length === 0) return AtelierApp.notify(lang === 'ar' ? 'أضف قطعة أثاث أولاً' : 'Add a piece first', 'error');
    var total = room.items.reduce(function (s, i) { return s + (i.price || 0); }, 0);
    AtelierApp.addToCart({
      id: 'room-pkg-' + Date.now(),
      kind: 'room',
      title: room.name + ' (' + room.items.length + (lang === 'ar' ? ' قطع' : ' pcs') + ')',
      subtitle: room.items.map(function (i) { return i.label; }).join(', '),
      unitPrice: total,
      quantity: 1,
      dimensionsText: room.widthCm + ' × ' + room.lengthCm + ' cm',
      materialText: t.floors[room.floorType] || room.floorType
    });
    window.location.href = AtelierApp.withLangParam('cart.html', lang);
  };

  renderSidebar();
  syncAll();
});

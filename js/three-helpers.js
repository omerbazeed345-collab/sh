/* ATELIER NŪR — Procedural Three.js Textures & 3D Furniture Builder */
window.Atelier3D = (function () {
  var texCache = {};

  function createWoodTexture(baseHex, grainHex, fluted) {
    var key = 'w_' + baseHex + '_' + grainHex + '_' + (fluted ? '1' : '0');
    if (texCache[key]) return texCache[key];

    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = grainHex;
    for (var i = 0; i < 120; i++) {
      var x = (i / 120) * 512 + Math.sin(i * 1.5) * 3;
      ctx.globalAlpha = 0.08 + (i % 4) * 0.025;
      ctx.lineWidth = 1 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      for (var y = 0; y <= 512; y += 32) {
        ctx.lineTo(x + Math.sin(y * 0.015 + i * 0.5) * 2.5, y);
      }
      ctx.stroke();
    }

    if (fluted) {
      for (var sx = 0; sx < 512; sx += 14) {
        ctx.globalAlpha = 0.25;
        ctx.fillStyle = '#3D3127';
        ctx.fillRect(sx, 0, 3, 512);
        ctx.globalAlpha = 0.14;
        ctx.fillStyle = '#FAF7F2';
        ctx.fillRect(sx + 3, 0, 2, 512);
      }
    }
    ctx.globalAlpha = 1;

    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    if (tex.colorSpace !== undefined && THREE.SRGBColorSpace) {
      tex.colorSpace = THREE.SRGBColorSpace;
    } else {
      tex.encoding = THREE.sRGBEncoding;
    }
    texCache[key] = tex;
    return tex;
  }

  function createFloorTexture(floorType, baseHex) {
    var key = 'f_' + floorType + '_' + baseHex;
    if (texCache[key]) return texCache[key];

    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(61,49,39,0.16)';
    ctx.lineWidth = 2;

    if (floorType === 'hardwood') {
      for (var y = 0; y < 512; y += 64) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
        var off = (y / 64) % 2 === 0 ? 180 : 340;
        ctx.beginPath(); ctx.moveTo(off, y); ctx.lineTo(off, y + 64); ctx.stroke();
      }
    } else if (floorType === 'herringbone') {
      for (var hy = -64; hy < 576; hy += 64) {
        for (var hx = -64; hx < 576; hx += 64) {
          ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 64, hy + 64);
          ctx.moveTo(hx + 64, hy); ctx.lineTo(hx, hy + 64); ctx.stroke();
        }
      }
    } else if (floorType === 'travertine') {
      for (var t = 0; t <= 512; t += 128) {
        ctx.beginPath(); ctx.moveTo(t, 0); ctx.lineTo(t, 512);
        ctx.moveTo(0, t); ctx.lineTo(512, t); ctx.stroke();
      }
    } else if (floorType === 'woven-rug') {
      for (var wy = 0; wy < 512; wy += 8) {
        ctx.fillStyle = wy % 16 === 0 ? 'rgba(61,49,39,0.06)' : 'rgba(255,255,255,0.07)';
        ctx.fillRect(0, wy, 512, 4);
      }
    }

    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    texCache[key] = tex;
    return tex;
  }

  function resolveHex(config, woods) {
    var woodList = woods || window.AtelierData.WOOD_MATERIALS;
    var wood = woodList.find(function (w) { return w.id === config.woodId; }) || woodList[0];
    var colorOpt = window.AtelierData.COLOR_OPTIONS.find(function (c) { return c.id === config.colorId; });
    if (!colorOpt || colorOpt.id === 'natural-wood') {
      return { baseHex: wood.baseHex, grainHex: wood.grainHex, isPainted: false, wood: wood };
    }
    if (colorOpt.id === 'custom') {
      return { baseHex: config.customHex || '#D8C7B2', grainHex: '#A08F7D', isPainted: true, wood: wood };
    }
    return {
      baseHex: colorOpt.hex,
      grainHex: colorOpt.isWoodTint ? wood.grainHex : '#B8ADA0',
      isPainted: !colorOpt.isWoodTint,
      wood: wood
    };
  }

  function addBox(parent, w, h, d, x, y, z, mat) {
    var mesh = new THREE.Mesh(
      new THREE.BoxGeometry(Math.max(0.01, w), Math.max(0.01, h), Math.max(0.01, d)),
      mat
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function buildFurnitureMesh(config, woods) {
    var group = new THREE.Group();
    var W = (config.dimensions.width || 160) / 100;
    var H = (config.dimensions.height || 100) / 100;
    var D = (config.dimensions.depth || 50) / 100;

    var info = resolveHex(config, woods);
    var addons = config.addons || [];
    var fluted = addons.indexOf('fluted-front') >= 0;
    var hasLed = addons.indexOf('warm-led') >= 0;
    var roughness = config.finishLevel === 'gloss' ? 0.25 : config.finishLevel === 'satin' ? 0.52 : config.finishLevel === 'oil-rubbed' ? 0.64 : 0.82;

    var mainMat = new THREE.MeshStandardMaterial({
      map: info.isPainted ? null : createWoodTexture(info.baseHex, info.grainHex, false),
      color: info.isPainted ? new THREE.Color(info.baseHex) : new THREE.Color('#ffffff'),
      roughness: roughness,
      metalness: 0.04
    });

    var frontMat = fluted
      ? new THREE.MeshStandardMaterial({ map: createWoodTexture(info.baseHex, info.grainHex, true), roughness: roughness, metalness: 0.04 })
      : mainMat;

    var frameMat = new THREE.MeshStandardMaterial({
      map: createWoodTexture(info.wood.baseHex, info.wood.grainHex, false),
      roughness: 0.68
    });

    var handleMat = new THREE.MeshStandardMaterial({
      color: config.handleStyle === 'recessed-brass' ? '#C5A059' : config.handleStyle === 'brushed-champagne' ? '#D4C5A9' : info.wood.grainHex,
      roughness: config.handleStyle === 'minimal-oak' ? 0.7 : 0.3,
      metalness: config.handleStyle === 'minimal-oak' ? 0.05 : 0.78
    });

    // ربط لون الإسفنج والقماش مباشرة باختيار اللون في الخطوة 3
    var useSelectedFabricColor = config.colorId && config.colorId !== 'natural-wood';
    var fabricColorHex = useSelectedFabricColor
      ? info.baseHex
      : (addons.indexOf('boucle-upholstery') >= 0 ? '#F4EFE6' : '#EFE8DC');

    var fabricMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(fabricColorHex),
      roughness: 0.92
    });

    var mattressMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#F5F0E8'),
      roughness: 0.92
    });

    var ledMat = new THREE.MeshStandardMaterial({ color: '#FFF1D0', emissive: '#FFCF87', emissiveIntensity: 1.5 });

    function addLegs(bottomY, inset) {
      if (config.legStyle === 'floating' || bottomY <= 0.01) return;
      if (config.legStyle === 'plinth-base') {
        addBox(group, W - 0.04, bottomY, D - 0.06, 0, bottomY / 2, -0.01, frameMat);
        return;
      }
      if (config.legStyle === 'sled-oak') {
        addBox(group, 0.04, bottomY, D - inset * 2, -W / 2 + inset + 0.02, bottomY / 2, 0, frameMat);
        addBox(group, 0.04, bottomY, D - inset * 2, W / 2 - inset - 0.02, bottomY / 2, 0, frameMat);
        return;
      }
      var pts = [[-W / 2 + inset, -D / 2 + inset], [W / 2 - inset, -D / 2 + inset], [-W / 2 + inset, D / 2 - inset], [W / 2 - inset, D / 2 - inset]];
      pts.forEach(function (pt) {
        var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, bottomY, 12), frameMat);
        leg.position.set(pt[0], bottomY / 2, pt[1]);
        leg.castShadow = true;
        group.add(leg);
        if (config.legStyle === 'brass-tipped') {
          var tip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.016, Math.min(0.05, bottomY * 0.3), 12), handleMat);
          tip.position.set(pt[0], Math.min(0.025, bottomY * 0.15), pt[1]);
          group.add(tip);
        }
      });
    }

    function addHandle(x, y, z, vertical) {
      if (config.handleStyle === 'none' || config.handleStyle === 'push-to-open') return;
      addBox(group, vertical ? 0.016 : 0.14, vertical ? 0.14 : 0.016, 0.018, x, y, z, handleMat);
    }

    var type = config.type;
    if (type === 'wardrobe') {
      var baseH = 0.1, bodyH = H - baseH, t = 0.025, innerW = W - t * 2;
      addLegs(baseH, 0.06);
      addBox(group, t, bodyH, D, -W / 2 + t / 2, baseH + bodyH / 2, 0, mainMat);
      addBox(group, t, bodyH, D, W / 2 - t / 2, baseH + bodyH / 2, 0, mainMat);
      addBox(group, W, t, D, 0, H - t / 2, 0, mainMat);
      addBox(group, W, t, D, 0, baseH + t / 2, 0, mainMat);
      addBox(group, innerW, bodyH - t * 2, 0.015, 0, baseH + bodyH / 2, -D / 2 + 0.01, mainMat);
      var dCnt = Math.min(4, Math.max(0, config.drawers || 0));
      var dZone = dCnt > 0 ? Math.min(bodyH * 0.34, dCnt * 0.22) : 0;
      for (var i = 0; i < dCnt; i++) {
        var sdh = (dZone - 0.015) / dCnt;
        var dy = baseH + t + sdh * i + sdh / 2;
        addBox(group, innerW - 0.012, sdh - 0.01, 0.022, 0, dy, D / 2 - 0.01, frontMat);
        addHandle(0, dy, D / 2 + 0.01, false);
      }
      var doors = Math.max(1, Math.min(6, config.doors || 2));
      var doorH = bodyH - t * 2 - dZone;
      var dw = innerW / doors;
      var dcy = baseH + t + dZone + doorH / 2;
      for (var j = 0; j < doors; j++) {
        var dx = -innerW / 2 + dw * j + dw / 2;
        addBox(group, dw - 0.008, doorH - 0.008, 0.022, dx, dcy, D / 2 - 0.01, frontMat);
        addHandle(dx + (j % 2 === 0 ? dw / 2 - 0.045 : -dw / 2 + 0.045), dcy - doorH * 0.08, D / 2 + 0.01, true);
      }
      if (hasLed) addBox(group, innerW, 0.012, 0.015, 0, H - t - 0.01, D / 2 + 0.012, ledMat);
    } else if (type === 'sofa') {
      var plinth = 0.12, sBase = 0.14, cH = 0.16, armW = Math.min(0.2, W * 0.1), armH = H - plinth - sBase - 0.08;
      addLegs(plinth, 0.12);
      addBox(group, W, sBase, D, 0, plinth + sBase / 2, 0, frameMat);
      addBox(group, armW, armH, D - 0.04, -W / 2 + armW / 2, plinth + sBase + armH / 2, 0, fabricMat);
      addBox(group, armW, armH, D - 0.04, W / 2 - armW / 2, plinth + sBase + armH / 2, 0, fabricMat);
      addBox(group, W - armW * 2, H - plinth - sBase, 0.16, 0, plinth + sBase + (H - plinth - sBase) / 2, -D / 2 + 0.1, fabricMat);
      var sCount = W > 2.2 ? 3 : 2, iw = W - armW * 2 - 0.02, sw = iw / sCount;
      for (var s = 0; s < sCount; s++) {
        var sx = -iw / 2 + sw * s + sw / 2;
        addBox(group, sw - 0.02, cH, D - 0.2, sx, plinth + sBase + cH / 2, 0.08, fabricMat);
        addBox(group, sw - 0.025, (H - plinth - sBase) * 0.72, 0.14, sx, plinth + sBase + cH + (H - plinth - sBase) * 0.3, -D / 2 + 0.24, fabricMat);
      }
    } else if (type === 'chair') {
      var seatH = H * 0.54;
      addLegs(seatH - 0.045, 0.05);
      addBox(group, W, 0.045, D, 0, seatH - 0.022, 0, frameMat);
      addBox(group, W - 0.04, 0.06, D - 0.05, 0, seatH + 0.03, 0.01, fabricMat);
      var bh = H - seatH;
      addBox(group, W - 0.04, bh * 0.48, 0.035, 0, H - bh * 0.26, -D / 2 + 0.03, frameMat);
      addBox(group, W - 0.1, bh * 0.42, 0.04, 0, H - bh * 0.28, -D / 2 + 0.055, fabricMat);
      addBox(group, 0.035, 0.03, D * 0.72, -W / 2 + 0.04, seatH + bh * 0.45, -D * 0.08, frameMat);
      addBox(group, 0.035, 0.03, D * 0.72, W / 2 - 0.04, seatH + bh * 0.45, -D * 0.08, frameMat);
    } else if (type === 'bed') {
      addLegs(0.14, 0.14);
      addBox(group, W, 0.18, D, 0, 0.23, 0, frameMat);
      addBox(group, W, H - 0.14, 0.06, 0, 0.14 + (H - 0.14) / 2, -D / 2 + 0.03, frameMat);
      addBox(group, W - 0.14, 0.24, D - 0.16, 0, 0.44, 0.04, mattressMat);
      addBox(group, W - 0.11, 0.06, (D - 0.16) * 0.6, 0, 0.57, (D - 0.16) * 0.18, fabricMat);
      addBox(group, (W - 0.14) * 0.4, 0.12, 0.34, -(W - 0.14) * 0.23, 0.62, -(D - 0.16) / 2 + 0.24, fabricMat);
      addBox(group, (W - 0.14) * 0.4, 0.12, 0.34, (W - 0.14) * 0.23, 0.62, -(D - 0.16) / 2 + 0.24, fabricMat);
      if (hasLed) addBox(group, W - 0.08, 0.015, 0.015, 0, H - 0.04, -D / 2 + 0.065, ledMat);
    } else if (type === 'table') {
      addBox(group, W, 0.045, D, 0, H - 0.022, 0, mainMat);
      addBox(group, W - 0.14, 0.07, D - 0.14, 0, H - 0.08, 0, frameMat);
      addLegs(H - 0.045, 0.09);
    } else if (type === 'desk') {
      addBox(group, W, 0.038, D, 0, H - 0.019, 0, mainMat);
      addLegs(H - 0.038, 0.06);
      var dc = Math.min(4, Math.max(0, config.drawers || 0));
      if (dc > 0) {
        var diw = W - 0.16, dsw = diw / dc;
        addBox(group, diw, 0.12, D - 0.12, 0, H - 0.098, -0.02, mainMat);
        for (var k = 0; k < dc; k++) {
          var dkx = -diw / 2 + dsw * k + dsw / 2;
          addBox(group, dsw - 0.012, 0.11, 0.02, dkx, H - 0.098, D / 2 - 0.07, frontMat);
          addHandle(dkx, H - 0.098, D / 2 - 0.055, false);
        }
      }
    } else if (type === 'bookshelf') {
      var bt = 0.026, bBase = 0.08, bBody = H - bBase, biw = W - bt * 2;
      addLegs(bBase, 0.05);
      addBox(group, bt, bBody, D, -W / 2 + bt / 2, bBase + bBody / 2, 0, mainMat);
      addBox(group, bt, bBody, D, W / 2 - bt / 2, bBase + bBody / 2, 0, mainMat);
      addBox(group, W, bt, D, 0, H - bt / 2, 0, mainMat);
      addBox(group, W, bt, D, 0, bBase + bt / 2, 0, mainMat);
      addBox(group, biw, bBody - bt * 2, 0.012, 0, bBase + bBody / 2, -D / 2 + 0.008, mainMat);
      var sh = Math.max(2, Math.min(8, config.shelves || 5));
      var step = (bBody - bt * 2) / sh;
      for (var si = 1; si < sh; si++) {
        var sy = bBase + bt + step * si;
        addBox(group, biw, bt * 0.85, D - 0.02, 0, sy, 0, mainMat);
        addBox(group, bt * 0.75, step, D - 0.03, (si % 2 === 0 ? 1 : -1) * biw * 0.18, sy - step / 2, 0, mainMat);
      }
      if (hasLed) addBox(group, biw, 0.012, 0.012, 0, H - bt - 0.015, D / 2 - 0.03, ledMat);
    } else {
      var uBase = config.legStyle === 'floating' ? 0.16 : 0.14, uBody = H - uBase;
      addLegs(uBase, 0.07);
      addBox(group, W, uBody, D, 0, uBase + uBody / 2, 0, mainMat);
      var bays = Math.max(2, Math.min(5, (config.doors || 0) + (config.drawers || 0) || 3));
      var ubw = (W - 0.048) / bays;
      for (var bi = 0; bi < bays; bi++) {
        var bix = -(W - 0.048) / 2 + ubw * bi + ubw / 2;
        addBox(group, ubw - 0.01, uBody - 0.048, 0.022, bix, uBase + uBody / 2, D / 2 + 0.002, frontMat);
        addHandle(bix, uBase + uBody / 2, D / 2 + 0.02, type === 'custom');
      }
      if (hasLed) addBox(group, W - 0.1, 0.012, 0.015, 0, uBase - 0.01, D / 2 - 0.05, ledMat);
    }
    return group;
  }

  return {
    createWoodTexture: createWoodTexture,
    createFloorTexture: createFloorTexture,
    resolveHex: resolveHex,
    buildFurnitureMesh: buildFurnitureMesh
  };
})();
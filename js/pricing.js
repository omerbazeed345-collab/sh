/* ATELIER NŪR — Extensible Real-Time Pricing Engine */
window.AtelierPricing = {
  calculate: function (config, woods) {
    var data = window.AtelierData;
    var typeMeta = data.FURNITURE_TYPE_META[config.type] || data.FURNITURE_TYPE_META.custom;
    var woodList = woods || data.WOOD_MATERIALS;
    var wood = woodList.find(function (w) { return w.id === config.woodId; }) || woodList[0];
    var color = data.COLOR_OPTIONS.find(function (c) { return c.id === config.colorId; }) || data.COLOR_OPTIONS[0];
    var finish = data.FINISH_LEVELS.find(function (f) { return f.id === config.finishLevel; }) || data.FINISH_LEVELS[0];
    var handle = data.HANDLE_STYLES.find(function (h) { return h.id === config.handleStyle; }) || data.HANDLE_STYLES[0];
    var leg = data.LEG_STYLES.find(function (l) { return l.id === config.legStyle; }) || data.LEG_STYLES[0];
    var interior = data.INTERIOR_LAYOUTS.find(function (i) { return i.id === config.interiorLayout; }) || data.INTERIOR_LAYOUTS[0];

    var baseCost = typeMeta.basePrice;
    var defVol = (typeMeta.defaultDimensions.width * typeMeta.defaultDimensions.height * typeMeta.defaultDimensions.depth) / 1000000;
    var curVol = (config.dimensions.width * config.dimensions.height * config.dimensions.depth) / 1000000;
    var ratio = Math.max(0.55, curVol / Math.max(0.05, defVol));
    var volumeCost = Math.round(baseCost * (ratio - 1) * 0.65);

    var woodAdjusted = Math.round(Math.max(180, baseCost + volumeCost) * wood.priceMultiplier);
    var doorsCost = typeMeta.hasDoors ? Math.max(0, config.doors || 0) * 55 : 0;
    var drawersCost = typeMeta.hasDrawers ? Math.max(0, config.drawers || 0) * 48 : 0;
    var shelvesCost = typeMeta.hasShelves ? Math.max(0, config.shelves || 0) * 24 : 0;
    var optionsCost = doorsCost + drawersCost + shelvesCost + handle.price + leg.price + interior.price;
    var finishCost = finish.price + color.priceDelta;

    var addonsCost = (config.addons || []).reduce(function (sum, id) {
      var found = data.ADDON_OPTIONS.find(function (a) { return a.id === id; });
      return sum + (found ? found.price : 0);
    }, 0);

    var total = Math.max(150, Math.round(woodAdjusted + optionsCost + finishCost + addonsCost));
    return {
      baseCost: baseCost,
      volumeCost: volumeCost,
      woodMultiplier: wood.priceMultiplier,
      optionsCost: optionsCost,
      finishCost: finishCost,
      addonsCost: addonsCost,
      total: total
    };
  },

  format: function (amount) {
    return '$' + Math.round(amount).toLocaleString('en-US');
  }
};

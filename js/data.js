/* ATELIER NŪR — Catalog, Materials, Seed Orders & Saved Rooms Data */
window.AtelierData = {
  WOOD_MATERIALS: [
    { id: 'natural-oak', name: { ar: 'بلوط طبيعي فاخر', en: 'Natural Oak' }, description: { ar: 'خشب بلوط أوروبي صلب بعروق هادئة ومتانة عالية.', en: 'Solid European white oak with calm linear grain.' }, origin: { ar: 'أوروبا الوسطى', en: 'Central Europe' }, baseHex: '#C9A882', grainHex: '#A6835B', priceMultiplier: 1.25 },
    { id: 'walnut', name: { ar: 'جوز أمريكي دافئ', en: 'Walnut' }, description: { ar: 'درجات بنية دافئة مثالية للقطع المعمارية البارزة.', en: 'Rich warm chocolate tones for statement pieces.' }, origin: { ar: 'أمريكا الشمالية', en: 'North America' }, baseHex: '#7A5940', grainHex: '#593E2B', priceMultiplier: 1.42 },
    { id: 'beech', name: { ar: 'زان أوروبي ناعم', en: 'Beech' }, description: { ar: 'ملمس ناعم ولون رملي فاتح للتصاميم الهادئة.', en: 'Fine uniform grain in pale sandy hues.' }, origin: { ar: 'ألمانيا والنمسا', en: 'Germany & Austria' }, baseHex: '#D8BA97', grainHex: '#BE9B74', priceMultiplier: 1.12 },
    { id: 'pine', name: { ar: 'صنوبر إسكندنافي', en: 'Pine' }, description: { ar: 'خشب خفيف ودافئ بنمط طبيعي وخيار اقتصادي أنيق.', en: 'Light warm Scandinavian timber.' }, origin: { ar: 'شمال أوروبا', en: 'Scandinavia' }, baseHex: '#DFC7A2', grainHex: '#C2A378', priceMultiplier: 0.92 },
    { id: 'mahogany', name: { ar: 'ماهوجني ملكي', en: 'Mahogany' }, description: { ar: 'خشب صلب فاخر بمسحة عنبرية ولمعان طبيعي راقٍ.', en: 'Prestigious hardwood with warm amber luster.' }, origin: { ar: 'غابات مستدامة', en: 'Sustainable Forest' }, baseHex: '#8E5A43', grainHex: '#693E2C', priceMultiplier: 1.5 },
    { id: 'mdf', name: { ar: 'MDF عالي الكثافة', en: 'High-Density MDF' }, description: { ar: 'سطح فائق النعومة مثالي للتشطيبات المطلية.', en: 'Ultra-smooth core for matte painted finishes.' }, origin: { ar: 'تصنيع أوروبي', en: 'European Spec' }, baseHex: '#D5C3AA', grainHex: '#C5B197', priceMultiplier: 0.78 },
    { id: 'plywood', name: { ar: 'بلايوود بتولا معماري', en: 'Architectural Plywood' }, description: { ar: 'طبقات خشبية متقاطعة مقاومة للالتواء.', en: 'Cross-laminated birch layers.' }, origin: { ar: 'فنلندا', en: 'Finland' }, baseHex: '#D6BE9B', grainHex: '#BC9F78', priceMultiplier: 0.88 }
  ],

  COLOR_OPTIONS: [
    { id: 'natural-wood', name: { ar: 'خشب طبيعي', en: 'Natural Wood' }, hex: 'natural', isWoodTint: true, priceDelta: 0 },
    { id: 'light-oak', name: { ar: 'بلوط فاتح', en: 'Light Oak' }, hex: '#D4B996', isWoodTint: true, priceDelta: 35 },
    { id: 'dark-walnut', name: { ar: 'جوز داكن دافئ', en: 'Dark Walnut' }, hex: '#6B4D37', isWoodTint: true, priceDelta: 55 },
    { id: 'white', name: { ar: 'أبيض كريمي', en: 'Warm White' }, hex: '#F6F3EC', isWoodTint: false, priceDelta: 45 },
    { id: 'cream', name: { ar: 'كريمي عاجي', en: 'Cream Ivory' }, hex: '#EFE8DA', isWoodTint: false, priceDelta: 45 },
    { id: 'beige', name: { ar: 'بيج دافئ', en: 'Warm Beige' }, hex: '#DFD2BF', isWoodTint: false, priceDelta: 45 },
    { id: 'grey', name: { ar: 'رمادي رملي', en: 'Stone Grey' }, hex: '#C7C1B8', isWoodTint: false, priceDelta: 50 },
    { id: 'sage', name: { ar: 'ميرمية هادئ', en: 'Soft Sage' }, hex: '#B9C4B4', isWoodTint: false, priceDelta: 65 },
    { id: 'custom', name: { ar: 'لون مخصص', en: 'Custom Color' }, hex: '#D8C7B2', isWoodTint: false, priceDelta: 90 }
  ],

  FURNITURE_TYPE_META: {
    wardrobe: { name: { ar: 'دولاب ملابس', en: 'Wardrobe' }, basePrice: 820, defaultDimensions: { width: 200, height: 220, depth: 60 }, minDimensions: { width: 80, height: 160, depth: 45 }, maxDimensions: { width: 360, height: 280, depth: 80 }, hasDoors: true, hasDrawers: true, hasShelves: true, defaultDoors: 4, defaultDrawers: 2, defaultShelves: 4 },
    chair: { name: { ar: 'كرسي مصمم', en: 'Chair' }, basePrice: 240, defaultDimensions: { width: 58, height: 82, depth: 56 }, minDimensions: { width: 42, height: 70, depth: 42 }, maxDimensions: { width: 95, height: 115, depth: 90 }, hasDoors: false, hasDrawers: false, hasShelves: false, defaultDoors: 0, defaultDrawers: 0, defaultShelves: 0 },
    sofa: { name: { ar: 'كنبة فاخرة', en: 'Sofa' }, basePrice: 1150, defaultDimensions: { width: 230, height: 82, depth: 96 }, minDimensions: { width: 130, height: 68, depth: 75 }, maxDimensions: { width: 360, height: 105, depth: 125 }, hasDoors: false, hasDrawers: false, hasShelves: false, defaultDoors: 0, defaultDrawers: 0, defaultShelves: 0 },
    bed: { name: { ar: 'سرير خشبي', en: 'Bed' }, basePrice: 920, defaultDimensions: { width: 185, height: 108, depth: 215 }, minDimensions: { width: 100, height: 80, depth: 190 }, maxDimensions: { width: 240, height: 150, depth: 235 }, hasDoors: false, hasDrawers: true, hasShelves: false, defaultDoors: 0, defaultDrawers: 2, defaultShelves: 0 },
    table: { name: { ar: 'طاولة', en: 'Table' }, basePrice: 640, defaultDimensions: { width: 200, height: 76, depth: 100 }, minDimensions: { width: 70, height: 35, depth: 50 }, maxDimensions: { width: 340, height: 105, depth: 140 }, hasDoors: false, hasDrawers: false, hasShelves: false, defaultDoors: 0, defaultDrawers: 0, defaultShelves: 0 },
    desk: { name: { ar: 'مكتب عمل', en: 'Desk' }, basePrice: 540, defaultDimensions: { width: 155, height: 76, depth: 72 }, minDimensions: { width: 90, height: 68, depth: 50 }, maxDimensions: { width: 240, height: 90, depth: 100 }, hasDoors: false, hasDrawers: true, hasShelves: false, defaultDoors: 0, defaultDrawers: 3, defaultShelves: 0 },
    bookshelf: { name: { ar: 'مكتبة وأرفف', en: 'Bookshelf' }, basePrice: 690, defaultDimensions: { width: 180, height: 210, depth: 38 }, minDimensions: { width: 70, height: 100, depth: 26 }, maxDimensions: { width: 340, height: 280, depth: 55 }, hasDoors: true, hasDrawers: false, hasShelves: true, defaultDoors: 2, defaultDrawers: 0, defaultShelves: 5 },
    'tv-unit': { name: { ar: 'وحدة تلفاز', en: 'TV Unit' }, basePrice: 580, defaultDimensions: { width: 220, height: 52, depth: 44 }, minDimensions: { width: 120, height: 35, depth: 34 }, maxDimensions: { width: 340, height: 80, depth: 60 }, hasDoors: true, hasDrawers: true, hasShelves: true, defaultDoors: 2, defaultDrawers: 2, defaultShelves: 1 },
    custom: { name: { ar: 'تصميم خاص', en: 'Custom Piece' }, basePrice: 750, defaultDimensions: { width: 160, height: 120, depth: 50 }, minDimensions: { width: 50, height: 40, depth: 30 }, maxDimensions: { width: 360, height: 260, depth: 110 }, hasDoors: true, hasDrawers: true, hasShelves: true, defaultDoors: 2, defaultDrawers: 2, defaultShelves: 2 }
  },

  FINISH_LEVELS: [
    { id: 'matte', name: { ar: 'مطفي طبيعي (Matte)', en: 'Natural Matte' }, price: 0 },
    { id: 'satin', name: { ar: 'ساتان حريري (Satin)', en: 'Silky Satin' }, price: 60 },
    { id: 'oil-rubbed', name: { ar: 'زيت عضوي يدوي', en: 'Hand Oil-Rubbed' }, price: 110 },
    { id: 'gloss', name: { ar: 'لامع معماري', en: 'Architectural Gloss' }, price: 140 }
  ],

  HANDLE_STYLES: [
    { id: 'recessed-brass', name: { ar: 'نحاس مصقول غائر', en: 'Recessed Brushed Brass' }, price: 65 },
    { id: 'minimal-oak', name: { ar: 'خشب بلوط منحوت', en: 'Sculpted Solid Oak' }, price: 45 },
    { id: 'brushed-champagne', name: { ar: 'معدن شامبين مطفي', en: 'Matte Champagne Pull' }, price: 55 },
    { id: 'push-to-open', name: { ar: 'فتح باللمس (بدون مقابض)', en: 'Push-to-Open' }, price: 80 },
    { id: 'none', name: { ar: 'بدون مقابض', en: 'None' }, price: 0 }
  ],

  LEG_STYLES: [
    { id: 'tapered-wood', name: { ar: 'أرجل خشبية مخروطية', en: 'Tapered Timber Legs' }, price: 0 },
    { id: 'plinth-base', name: { ar: 'قاعدة أرضية صلبة', en: 'Architectural Plinth' }, price: 40 },
    { id: 'sled-oak', name: { ar: 'قواعد جانبية ممدودة', en: 'Minimal Sled Base' }, price: 55 },
    { id: 'brass-tipped', name: { ar: 'أرجل بأطراف نحاسية', en: 'Brass-Tipped Legs' }, price: 85 },
    { id: 'floating', name: { ar: 'تثبيت جداري عائم', en: 'Floating Wall-Mount' }, price: 95 }
  ],

  INTERIOR_LAYOUTS: [
    { id: 'standard', name: { ar: 'تقسيم متوازن قياسي', en: 'Balanced Standard' }, price: 0 },
    { id: 'hanging-heavy', name: { ar: 'مساحة تعليق مزدوجة', en: 'Double Hanging Rail' }, price: 75 },
    { id: 'shelves-heavy', name: { ar: 'أرفف تخزين مكثفة', en: 'Extended Shelving Grid' }, price: 90 },
    { id: 'mixed-organizer', name: { ar: 'منظم إكسسوارات ومجوهرات', en: 'Velvet Organizer' }, price: 145 }
  ],

  ADDON_OPTIONS: [
    { id: 'soft-close', name: { ar: 'مفصلات إغلاق هادئ ألمانية', en: 'Soft-Close Hardware' }, description: { ar: 'حركة صامتة لجميع الأبواب والأدراج.', en: 'Silent cushioned closing.' }, price: 85, applicableTypes: ['wardrobe', 'desk', 'tv-unit', 'bookshelf', 'bed', 'custom'] },
    { id: 'warm-led', name: { ar: 'إضاءة LED دافئة مدمجة', en: 'Warm LED Strip' }, description: { ar: 'إضاءة مخفية 2700K مع حساس حركة.', en: 'Recessed 2700K motion-sensor LED.' }, price: 130, applicableTypes: ['wardrobe', 'bookshelf', 'tv-unit', 'bed', 'desk', 'custom'] },
    { id: 'cable-channel', name: { ar: 'مسار مخفي للأسلاك والشحن', en: 'Concealed Cable Channel' }, description: { ar: 'فتحة نحاسية ومنظم أسلاك سفلي.', en: 'Flush brass grommet & tray.' }, price: 70, applicableTypes: ['desk', 'tv-unit', 'table', 'custom'] },
    { id: 'boucle-upholstery', name: { ar: 'تنجيد قماش بوكلية كريمي', en: 'Cream Bouclé Upholstery' }, description: { ar: 'قماش أوروبي مقاوم للبقع.', en: 'Stain-resistant Belgian bouclé.' }, price: 190, applicableTypes: ['sofa', 'chair', 'bed'] },
    { id: 'fluted-front', name: { ar: 'واجهات خشبية مضلعة (Fluted)', en: 'Vertical Fluted Fronts' }, description: { ar: 'حفر هندسي عمودي دقيق.', en: 'Precision vertical slats.' }, price: 165, applicableTypes: ['wardrobe', 'tv-unit', 'custom', 'bookshelf'] },
    { id: 'eco-sealant', name: { ar: 'طبقة حماية ضد الماء والخدش', en: 'Eco Water & Scratch Shield' }, description: { ar: 'طلاء نباتي غير لامع.', en: 'Plant-based invisible matte coat.' }, price: 60, applicableTypes: ['wardrobe', 'chair', 'sofa', 'bed', 'table', 'desk', 'bookshelf', 'tv-unit', 'custom'] }
  ],

  INITIAL_PRODUCTS: [
    { id: 'prod-kyoto-wardrobe', name: { ar: 'دولاب كيوتو المضلّع', en: 'Kyoto Fluted Wardrobe' }, subtitle: { ar: 'بلوط طبيعي بواجهات عمودية ومقابض نحاسية', en: 'Solid Oak with Fluted Doors & Brass Pulls' }, description: { ar: 'دولاب معماري مصمم من خشب البلوط الأوروبي الطبيعي، يتميز بأبواب مضلّعة ومفصلات إغلاق هادئ وتقسيم داخلي قابل للتخصيص بالكامل.', en: 'Architectural wardrobe handcrafted from European white oak with fluted doors and modular interior.' }, category: 'wardrobe', woodId: 'natural-oak', colorId: 'natural-wood', basePrice: 1890, dimensions: { width: 220, height: 230, depth: 62 }, image: 'assets/images/wardrobe.jpg', featured: true, leadTimeWeeks: 4, rating: 4.9, defaultDoors: 4, defaultDrawers: 2, defaultShelves: 4 },
    { id: 'prod-solis-sofa', name: { ar: 'كنبة سوليس بوكلية', en: 'Solis Low-Profile Sofa' }, subtitle: { ar: 'قاعدة بلوط صلب مع قماش بوكلية كريمي', en: 'Solid Light Oak Plinth & Cream Bouclé' }, description: { ar: 'كنبة بثلاثة مقاعد تجمع بين النقاء المعماري والراحة العميقة على قاعدة خشبية ظاهرة من البلوط الطبيعي.', en: 'Three-seater sofa on an exposed solid oak timber plinth with deep bouclé cushions.' }, category: 'sofa', woodId: 'natural-oak', colorId: 'cream', basePrice: 2150, dimensions: { width: 240, height: 80, depth: 98 }, image: 'assets/images/sofa-chair.jpg', featured: true, leadTimeWeeks: 3, rating: 5.0, defaultDoors: 0, defaultDrawers: 0, defaultShelves: 0 },
    { id: 'prod-kanso-bed', name: { ar: 'سرير كانسو المنخفض', en: 'Kanso Platform Bed' }, subtitle: { ar: 'إطار بلوط طبيعي بتصميم ياباني هادئ', en: 'Solid Oak Low Platform Bed' }, description: { ar: 'سرير منخفض يمنح غرفة النوم إحساساً بالاتساع والهدوء مع خيار أدراج تخزين مخفية.', en: 'Grounding low-profile platform bed crafted with mortise joinery.' }, category: 'bed', woodId: 'natural-oak', colorId: 'light-oak', basePrice: 1640, dimensions: { width: 190, height: 105, depth: 215 }, image: 'assets/images/bed.jpg', featured: true, leadTimeWeeks: 3, rating: 4.9, defaultDoors: 0, defaultDrawers: 2, defaultShelves: 0 },
    { id: 'prod-atelier-dining', name: { ar: 'طاولة أتيليه للطعام', en: 'Atelier Sculpted Dining Table' }, subtitle: { ar: 'سطح بلوط فاتح وأرجل جوز منحوتة', en: 'Oak Top & Sculpted Walnut Base' }, description: { ar: 'طاولة طعام تتسع لثمانية أشخاص بحواف مشطوفة ناعمة وتشطيب زيت طبيعي.', en: 'Generous dining table for eight with softly beveled edges.' }, category: 'table', woodId: 'walnut', colorId: 'natural-wood', basePrice: 1520, dimensions: { width: 220, height: 76, depth: 105 }, image: 'assets/images/dining-table.jpg', featured: true, leadTimeWeeks: 3, rating: 4.8, defaultDoors: 0, defaultDrawers: 0, defaultShelves: 0 },
    { id: 'prod-nordic-desk', name: { ar: 'مكتب نورديك ستوديو', en: 'Nordic Studio Desk' }, subtitle: { ar: 'خشب زان أوروبي مع 3 أدراج مخفية', en: 'European Beech with 3 Flush Drawers' }, description: { ar: 'مكتب عمل هادئ مصمم للإنتاجية مع مسار خلفي مخفي للأسلاك.', en: 'Serene workspace with three flush soft-close drawers.' }, category: 'desk', woodId: 'beech', colorId: 'natural-wood', basePrice: 890, dimensions: { width: 155, height: 76, depth: 72 }, image: 'assets/images/desk.jpg', featured: true, leadTimeWeeks: 2, rating: 4.9, defaultDoors: 0, defaultDrawers: 3, defaultShelves: 0 },
    { id: 'prod-linea-bookshelf', name: { ar: 'مكتبة لينيا المعمارية', en: 'Linea Architectural Bookshelf' }, subtitle: { ar: 'أرفف بلوط غير متماثلة بارتفاع كامل', en: 'Asymmetric Natural Oak Shelving' }, description: { ar: 'مكتبة حائطية بتوزيع هندسي مدروس لعرض الكتب والتحف مع إمكانية إضافة LED دافئة.', en: 'Gallery-inspired shelving unit with sculptural asymmetric bays.' }, category: 'bookshelf', woodId: 'natural-oak', colorId: 'natural-wood', basePrice: 1480, dimensions: { width: 200, height: 220, depth: 38 }, image: 'assets/images/bookshelf.jpg', featured: true, leadTimeWeeks: 3, rating: 4.9, defaultDoors: 0, defaultDrawers: 0, defaultShelves: 6 },
    { id: 'prod-vela-tv-unit', name: { ar: 'وحدة تلفاز فيلا العائمة', en: 'Vela Floating Media Console' }, subtitle: { ar: 'إطار بلوط مع شرائح جوز عمودية', en: 'Oak Frame & Fluted Walnut Slats' }, description: { ar: 'وحدة تلفاز عائمة بتصميم انسيابي تسمح بالتهوية وتخفي الأسلاك تماماً.', en: 'Floating media console with slatted walnut front.' }, category: 'tv-unit', woodId: 'walnut', colorId: 'dark-walnut', basePrice: 1120, dimensions: { width: 220, height: 48, depth: 42 }, image: 'assets/images/tv-unit.jpg', featured: false, leadTimeWeeks: 2, rating: 4.8, defaultDoors: 3, defaultDrawers: 0, defaultShelves: 1 },
    { id: 'prod-forma-chair', name: { ar: 'كرسي فورما المنحوت', en: 'Forma Sculpted Armchair' }, subtitle: { ar: 'هيكل بلوط صلب ووسادة بوكلية', en: 'Solid Oak & Ivory Bouclé Cushion' }, description: { ar: 'كرسي استرخاء أنيق بمنحنيات خشبية مشغولة يدوياً.', en: 'Accent armchair with hand-shaped oak armrests.' }, category: 'chair', woodId: 'natural-oak', colorId: 'natural-wood', basePrice: 480, dimensions: { width: 68, height: 80, depth: 72 }, image: 'assets/images/sofa-chair.jpg', featured: false, leadTimeWeeks: 2, rating: 4.9, defaultDoors: 0, defaultDrawers: 0, defaultShelves: 0 },
    { id: 'prod-aura-coffee', name: { ar: 'طاولة قهوة أورا العضوية', en: 'Aura Organic Coffee Table' }, subtitle: { ar: 'خشب بلوط طبيعي بخطوط انسيابية', en: 'Sculptural Oak Centerpiece' }, description: { ar: 'طاولة قهوة مركزية بتصميم عضوي هادئ يضفي دفئاً طبيعياً.', en: 'Low sculptural centerpiece in solid light oak.' }, category: 'table', woodId: 'pine', colorId: 'beige', basePrice: 590, dimensions: { width: 130, height: 38, depth: 80 }, image: 'assets/images/hero-living.jpg', featured: false, leadTimeWeeks: 2, rating: 4.7, defaultDoors: 0, defaultDrawers: 0, defaultShelves: 0 }
  ],

  INITIAL_ORDERS: [],

  INITIAL_SAVED_ROOMS: [
    {
      id: 'room-default-living',
      name: 'غرفة المعيشة الهادئة',
      roomType: 'living',
      widthCm: 520,
      lengthCm: 440,
      ceilingHeightCm: 290,
      wallColor: '#F3ECE1',
      floorType: 'herringbone',
      floorColor: '#D4BC9A',
      openings: [
        { id: 'op-1', kind: 'window', wall: 'east', offsetCm: 100, widthCm: 200, heightCm: 210, sillHeightCm: 45 },
        { id: 'op-2', kind: 'door', wall: 'west', offsetCm: 60, widthCm: 95, heightCm: 220, sillHeightCm: 0 }
      ],
      items: [
        { instanceId: 'ri-1', label: 'Solis Sofa', type: 'sofa', woodId: 'natural-oak', colorHex: '#EFE8DA', widthCm: 230, heightCm: 82, depthCm: 95, xCm: 0, zCm: 120, rotationDeg: 180, price: 2150 },
        { instanceId: 'ri-2', label: 'Aura Coffee Table', type: 'table', woodId: 'natural-oak', colorHex: '#C9A882', widthCm: 125, heightCm: 40, depthCm: 75, xCm: 0, zCm: 10, rotationDeg: 0, price: 590 },
        { instanceId: 'ri-3', label: 'Vela TV Unit', type: 'tv-unit', woodId: 'walnut', colorHex: '#7A5940', widthCm: 210, heightCm: 50, depthCm: 42, xCm: 0, zCm: -185, rotationDeg: 0, doors: 3, price: 1120 },
        { instanceId: 'ri-4', label: 'Forma Chair', type: 'chair', woodId: 'natural-oak', colorHex: '#E8DFD1', widthCm: 70, heightCm: 80, depthCm: 72, xCm: 170, zCm: 15, rotationDeg: -90, price: 480 }
      ]
    }
  ],

  INITIAL_SAVED_DESIGNS: [
    {
      id: 'des-seed-1',
      createdAt: '2026-12-16',
      estimatedPrice: 1985,
      config: {
        name: 'دولاب غرفة النوم الرئيسية',
        type: 'wardrobe',
        woodId: 'natural-oak',
        colorId: 'natural-wood',
        customHex: '#C9A882',
        dimensions: { width: 210, height: 225, depth: 60 },
        doors: 4,
        drawers: 2,
        shelves: 4,
        handleStyle: 'recessed-brass',
        legStyle: 'plinth-base',
        finishLevel: 'matte',
        interiorLayout: 'mixed-organizer',
        addons: ['soft-close', 'warm-led']
      }
    }
  ],

  TESTIMONIALS: [
    { name: { ar: 'د. نورة السديري', en: 'Dr. Noura Al-Sudairi' }, role: { ar: 'مهندسة معمارية — الرياض', en: 'Architect — Riyadh' }, quote: { ar: 'تعديل مقاسات الدولاب بالسنتيمتر ومعاينته ثلاثي الأبعاد قبل التصنيع اختصر علينا أسابيع من المراجعات.', en: 'Adjusting wardrobe dimensions in live 3D before crafting saved weeks of revisions.' } },
    { name: { ar: 'طارق القحطاني', en: 'Tariq Al-Qahtani' }, role: { ar: 'مالك منزل — جدة', en: 'Homeowner — Jeddah' }, quote: { ar: 'مصمم الغرف كشف لي فوراً تعارض الكنبة مع الباب، تجربة عملية وفخمة لأبعد حد.', en: 'The room planner caught a doorway clearance issue before we ordered.' } },
    { name: { ar: 'Elena Vance', en: 'Elena Vance' }, role: { ar: 'مصممة داخلية — دبي', en: 'Interior Stylist — Dubai' }, quote: { ar: 'جودة خشب البلوط والتشطيب المطفي الطبيعي استثنائية، والشفافية في السعر رائعة.', en: 'Gallery-grade European oak craftsmanship with instant pricing transparency.' } }
  ]
};

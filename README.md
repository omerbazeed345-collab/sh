
## هيكل المشروع
```text
Furniture-Store/
├── index.html                  # الصفحة الرئيسية الفاخرة
├── shop.html                   # المتجر مع البحث والفلترة
├── product.html                # صفحة تفاصيل المنتج المستقلة
├── furniture-designer.html     # مصمم الأثاث الذكي 3D
├── room-designer.html          # مصمم الغرف التفاعلي 3D & 2D
├── about.html                  # من نحن
├── contact.html                # تواصل معنا
├── cart.html                   # السلة وطلب عرض السعر
├── admin.html                  # لوحة التحكم الإدارية
├── css/
│   ├── style.css               # الهوية البصرية ونظام التصميم
│   ├── animations.css          # الحركات والانتقالات الناعمة
│   ├── designer.css            # تنسيقات المصمم 3D ومصمم الغرف
│   └── responsive.css          # التجاوب مع الجوال والتابلت والكمبيوتر
├── js/
│   ├── vendor/                 # three.min.js + OrbitControls.js محلياً
│   ├── data.js                 # بيانات المنتجات والأخشاب والألوان والطلبات
│   ├── i18n.js                 # دعم العربية (RTL) والإنجليزية (LTR)
│   ├── pricing.js              # محرك التسعير الفوري الديناميكي
│   ├── three-helpers.js        # توليد الخامات والنماذج ثلاثية الأبعاد
│   ├── main.js                 # الشريط العلوي والتذييل والتخزين والتنبيهات
│   ├── shop.js                 # منطق المتجر وتفاصيل المنتج
│   ├── furniture-designer.js   # منطق مصمم الأثاث 3D
│   ├── room-designer.js        # منطق مصمم الغرف 3D & 2D وكشف التعارض
│   ├── cart.js                 # منطق السلة وإرسال طلبات التسعير
│   ├── admin.js                # منطق لوحة التحكم الإدارية
│   └── contact.js              # نموذج التواصل
└── assets/
    ├── images/                 # 8 صور عالية الجودة للأثاث والغرف
    ├── icons/                  # favicon.svg
    └── models/                 # ملاحظات النماذج ثلاثية الأبعاد
```

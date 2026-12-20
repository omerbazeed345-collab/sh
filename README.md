# ATELIER NŪR — Luxury Minimalist Custom Furniture Store (Pure HTML5 / CSS3 / Vanilla JS)

متجر أثاث فاخر حسب الطلب مبني **حصرياً** باستخدام:
- **HTML5**
- **CSS3**
- **Vanilla JavaScript**
- مكتبة **Three.js** المساعدة (مضمّنة محلياً داخل `js/vendor/`) لتشغيل المعاينة ثلاثية الأبعاد بدون إنترنت وبدون أي أداة بناء (لا Node.js، لا Vite، لا React، لا Tailwind، لا Bootstrap).

## طريقة التشغيل (مباشرة أو عبر خادم محلي)

### الخيار 1: الفتح المباشر (الأسهل)
1. فك الضغط عن مجلد `Furniture-Store`.
2. افتح ملف **`index.html`** مباشرة بالنقر المزدوج في أي متصفح حديث (Chrome / Edge / Firefox).
3. جميع الصفحات والصور ونماذج Three.js ثلاثية الأبعاد تعمل محلياً ومباشرة بدون إنترنت أو بناء!

### الخيار 2: التشغيل عبر خادم محلي (مستحسن لتطوير WebGL أو تحميل ملفات GLB مستقبلاً)
- باستخدام إضافة **Live Server** داخل VS Code (زر Go Live).
- أو عبر Python:
  ```bash
  cd Furniture-Store
  python -m http.server 8000
  ```
  ثم افتح `http://localhost:8000`.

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

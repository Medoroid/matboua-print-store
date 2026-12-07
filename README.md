# مطبوعة | Matboua Print Store

واجهة متجر إلكتروني عربي (RTL) لمنتجات الطباعة والهدايا حسب الطلب.

## يشمل
- Next.js (App Router) + TypeScript + Tailwind CSS
- صفحات: الرئيسية، الأقسام، المنتج، اطبع حسب طلبك، صناديق الهدايا، المعرض، السلة
- سلة محلية (localStorage) + نموذج طلب
- API مبدئي: `/api/products`, `/api/orders`

## التشغيل
```bash
npm install
npm run dev
```

## البناء
```bash
npm run build
npm start
```

## ملاحظات
- صور المنتجات الحالية صور عرض مؤقتة (Unsplash) ويجب استبدالها بصور العميل.
- `/api/orders` يحفظ الطلبات محليًا في `data/orders.json` كنقطة بداية؛ للإنتاج اربطه بقاعدة بيانات/باك إند منفصل.

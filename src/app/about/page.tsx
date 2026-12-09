import type { Metadata } from "next";
import Link from "next/link";
import { getBrand } from "@/lib/api";

export const metadata: Metadata = {
  title: "عن جالاكسي ستور",
  description:
    "جالاكسي ستور استوديو طباعة حسب الطلب: تابلوهات، مجات، تيشيرتات، ميداليات، أجندات وصناديق هدايا بتصميمك.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const brand = await getBrand().catch(() => null);
  const name = brand?.nameAr || "جالاكسي ستور";
  const tagline = brand?.taglineAr || "بنطبع اللي بتتخيله.";

  return (
    <div className="container-page py-10 lg:py-16">
      <nav className="legal-crumb" aria-label="مسار التنقل">
        <Link href="/">الرئيسية</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">عن المتجر</span>
      </nav>

      <article className="max-w-3xl">
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-ink mb-3">{name}</h1>
        <p className="text-lg text-muted leading-relaxed mb-8">{tagline}</p>

        <div className="legal-prose">
          <section aria-labelledby="who-h">
            <h2 id="who-h">مين إحنا</h2>
            <p>
              {name} استوديو طباعة حسب الطلب. بنحوّل التصميم اللي بتختاره أو ترفعه لمنتج مطبوع
              بجودة عالية: تابلوهات، مجات، تيشيرتات، هوديز، ميداليات، أجندات وصناديق هدايا.
            </p>
          </section>

          <section aria-labelledby="how-h">
            <h2 id="how-h">بنشتغل إزاي</h2>
            <p>
              تختار المنتج والمقاس من الكتالوج، تشوف معاينة التصميم داخل مساحة الطباعة، وبعدها
              تأكد الطلب. بنجهّز الطلب ونشحنه لكل المحافظات، وتقدر تتابع حالته من صفحة تتبع الطلب.
            </p>
          </section>

          <section aria-labelledby="quality-h">
            <h2 id="quality-h">الجودة والملفات</h2>
            <p>
              أفضل نتيجة بتيجي من ملف واضح بدقة عالية. لو الملف مش واضح كفاية بنبلّغك قبل التنفيذ
              بدل ما نطبع نتيجة مش مرضية.
            </p>
          </section>

          <section aria-labelledby="more-h">
            <h2 id="more-h">تفاصيل أكتر</h2>
            <p>
              تفاصيل الشحن والاستبدال والاسترجاع والخصوصية موجودة في صفحات السياسات، وأي سؤال
              تقدر توصله لنا من صفحة التواصل.
            </p>
            <ul>
              <li>
                <Link href="/shipping">الشحن والتوصيل</Link>
              </li>
              <li>
                <Link href="/returns">الاستبدال والاسترجاع</Link>
              </li>
              <li>
                <Link href="/faq">الأسئلة الشائعة</Link>
              </li>
              <li>
                <Link href="/contact">تواصل معنا</Link>
              </li>
            </ul>
          </section>
        </div>
      </article>
    </div>
  );
}

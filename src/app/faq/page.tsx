import type { Metadata } from "next";
import Link from "next/link";
import { getBrand } from "@/lib/api";
import { LEGAL_UPDATED } from "@/lib/legal";
import { ContactCard } from "@/components/legal/ContactCard";

export const metadata: Metadata = {
  title: "الأسئلة الشائعة",
  description: "إجابات سريعة عن الطلب والملفات والشحن والدفع في جالكسي ستور.",
  alternates: { canonical: "/faq" },
};

const FAQ = [
  {
    q: "إزاي أطلب منتج مطبوع بتصميمي؟",
    a: "اختار المنتج من المتجر أو من صفحة «صمّم منتجك»، ارفع ملفك أو اكتب فكرتك، أكّد المقاس والكمية، ثم أضف للسلة وأكمل الطلب.",
  },
  {
    q: "إيه أحسن صيغة للملف؟",
    a: "PNG أو JPG أو PDF بأعلى دقة متاحة، مع ترك هامش صغير من كل حافة.",
  },
  {
    q: "بتوصلوا لكل المحافظات؟",
    a: "للمحافظات المتاحة في صفحة الشحن، وتكلفة الشحن بتظهر في السلة.",
  },
  {
    q: "الشحن بكام؟",
    a: "بيتحسب حسب المحافظة، وحد الشحن المجاني ظاهر في السلة.",
  },
  {
    q: "الدفع إزاي؟",
    a: "عند الاستلام نقدًا فقط حاليًا.",
  },
  {
    q: "الطلب بياخد قد إيه؟",
    a: "المدة بتختلف حسب المنتج والمحافظة، وتفاصيل التوصيل في صفحة الشحن.",
  },
  {
    q: "أقدر أعدّل التصميم بعد الطلب؟",
    a: "قبل بدء الطباعة نعم. بعد بدء الطباعة لا.",
  },
  {
    q: "أقدر ألغي الطلب؟",
    a: "قبل بدء الطباعة نعم، وبعدها لا لأن المنتج مخصص. راجع صفحة الاسترجاع.",
  },
  {
    q: "المنتج وصل فيه عيب، أعمل إيه؟",
    a: "أبلغنا بالتواصل مع صور واضحة، وهنراجع الحالة ونحدد الحل المناسب.",
  },
  {
    q: "بتغلفوا كهدية؟",
    a: "نعم، تغليف جاهز للإهداء، وكارت إهداء بالطلب.",
  },
  {
    q: "أتابع طلبي إزاي؟",
    a: "من صفحة تتبّع الطلب برقم الطلب ورقم الموبايل.",
  },
  {
    q: "بتقبلوا دفع إلكتروني؟",
    a: "ليس حاليًا؛ الدفع عند الاستلام فقط.",
  },
];

export default async function FaqPage() {
  const brand = await getBrand().catch(() => null);
  return (
    <div className="container-page py-10 lg:py-16">
      <nav className="legal-crumb" aria-label="مسار التصفح">
        <Link href="/">الرئيسية</Link>
        <span aria-hidden="true">/</span>
        <span>المساعدة</span>
        <span aria-hidden="true">/</span>
        <span aria-current="page">الأسئلة الشائعة</span>
      </nav>

      <div className="max-w-3xl">
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-ink mb-3">
          الأسئلة الشائعة
        </h1>
        <p className="text-sm text-muted mb-8">آخر تحديث: {LEGAL_UPDATED}</p>

        <p className="draft-banner" role="note">
          <strong>سياسة مؤقتة</strong> — ستُحدَّث قبل الإطلاق التجاري.
        </p>

        <div className="legal-faq">
          {FAQ.map((item, index) => (
            <details key={item.q} open={index === 0}>
              <summary>
                <h3>{item.q}</h3>
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>

        <p className="text-sm text-muted mt-8">
          مش لاقي إجابتك؟{" "}
          <Link href="/contact" className="underline font-bold text-ink">
            تواصل معنا
          </Link>
          .
        </p>

        <ContactCard brand={brand} />
      </div>
    </div>
  );
}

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
    a: "اختار المنتج من <Link href=\"/products\" className=\"underline font-bold text-ink\">/products</Link> أو <Link href=\"/custom-print\" className=\"underline font-bold text-ink\">/custom-print</Link>، ارفع ملفك أو اكتب فكرتك، أكّد المقاس والكمية، ثم أضف للسلة.",
  },
  {
    q: "إيه أحسن مقاس/دقة للملف؟",
    a: "PNG أو JPG أو PDF، 150 DPI على الأقل بالمقاس النهائي، مع زيادة 5 مم من كل حافة.",
  },
  {
    q: "بتوصلوا لكل المحافظات؟",
    a: "لـ22 محافظة؛ القائمة والأسعار في <Link href=\"/shipping\" className=\"underline font-bold text-ink\">صفحة الشحن</Link>.",
  },
  {
    q: "الشحن بكام؟",
    a: "يُحسب حسب المحافظة، ومجاني من 1500 ج.م.",
  },
  {
    q: "الدفع إزاي؟",
    a: "عند الاستلام نقدًا فقط حاليًا.",
  },
  {
    q: "الطلب بياخد قد إيه؟",
    a: "2–5 أيام عمل تجهيز + 1–4 أيام توصيل.",
  },
  {
    q: "أقدر أعدّل التصميم بعد الطلب؟",
    a: "قبل بدء الطباعة نعم؛ بعد البدء لا.",
  },
  {
    q: "أقدر ألغي الطلب؟",
    a: "قبل بدء الطباعة نعم، وبعدها لا لأن المنتج مخصص.",
  },
  {
    q: "المنتج وصل فيه عيب، أعمل إيه؟",
    a: "أبلغنا خلال 48 ساعة بصور، ونستبدل أو نعيد التكلفة.",
  },
  {
    q: "بتغلفوا كهدية؟",
    a: "نعم، تغليف جاهز للإهداء، وكارت إهداء بالطلب.",
  },
  {
    q: "أتابع طلبي إزاي؟",
    a: "من <Link href=\"/orders/track\" className=\"underline font-bold text-ink\">/orders/track</Link> برقم الطلب ورقم الموبايل.",
  },
  {
    q: "بتقبلوا دفع إلكتروني؟",
    a: "ليس حاليًا؛ COD فقط.",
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
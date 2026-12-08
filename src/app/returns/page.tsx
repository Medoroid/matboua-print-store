import type { Metadata } from "next";
import { LegalShell } from "@/components/legal/LegalShell";

export const metadata: Metadata = {
  title: "الاسترجاع والاستبدال",
  description: "سياسة إرجاع واستبدال المنتجات في جالكسي ستور — المنتجات المخصصة، العيوب، والتلف.",
  alternates: { canonical: "/returns" },
};

export default function ReturnsPage() {
  return (
    <LegalShell
      title="الاسترجاع والاستبدال"
      draft={false}
      sections={[
        {
          id: "rule",
          title: "القاعدة الأساسية",
          content: (
            <p className="font-semibold text-ink mb-3">
              المنتجات المطبوعة خصيصًا لا تُرجع أو تُستبدل لمجرد تغيير الرأي، لأنها صُنعت لك.
              الاستثناء: عيب صناعة، طباعة خاطئة، أو تلف أثناء الشحن.
            </p>
          ),
        },
        {
          id: "defect",
          title: "عيب أو خطأ",
          content: (
            <p>
              أبلغنا خلال <strong>48 ساعة</strong> من الاستلام مع صور واضحة للمنتج والتغليف.
              نستبدل أو نعيد التكلفة كاملة.
            </p>
          ),
        },
        {
          id: "damaged",
          title: "تلف أثناء الشحن",
          content: (
            <p>
              نفس المدة والصور، ونتحمّل نحن الشحن البديل.
            </p>
          ),
        },
        {
          id: "non-custom",
          title: "منتجات غير مخصصة (إن وُجدت مستقبلًا)",
          content: (
            <p>
              يجوز استرجاعها خلال <strong>14 يومًا</strong> بشرط عدم الاستخدام وسلامة التغليف.
            </p>
          ),
        },
        {
          id: "customer-file",
          title: "الخطأ في ملف العميل",
          content: (
            <p>
              لو الخطأ في الملف المرفوع (دقة، نص، مقاس) فالمسؤولية على العميل، ونقدر نعيد
              الطباعة بسعر التكلفة.
            </p>
          ),
        },
        {
          id: "compensation",
          title: "طريقة التعويض",
          content: (
            <p>
              إعادة طباعة، أو استرداد نقدي عند الاستلام/تحويل بنكي حسب ما نتفق عليه.
            </p>
          ),
        },
        {
          id: "steps",
          title: "خطوات الإبلاغ",
          content: (
            <p>
              راسلنا على{" "}
              <a href="/contact" className="underline font-bold text-ink">
                واتساب/بريد
              </a>
              <span dir="ltr">/</span>
              برقم الطلب + صور + وصف المشكلة، وسنرد خلال يوم عمل.
            </p>
          ),
        },
        {
          id: "processing",
          title: "مدة المعالجة",
          content: (
            <p>
              2–5 أيام عمل بعد الموافقة، حسب إعادة الطباعة.
            </p>
          ),
        },
        {
          id: "exceptions",
          title: "استثناءات",
          content: (
            <p>
              المنتجات المستخدمة، أو التالفة بسبب سوء الاستخدام، أو المخصصة بطلب خاص غير قابل
              للإلغاء.
            </p>
          ),
        },
      ]}
    />
  );
}
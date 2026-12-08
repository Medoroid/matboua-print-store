import type { Metadata } from "next";
import { LegalShell } from "@/components/legal/LegalShell";

export const metadata: Metadata = {
  title: "الاسترجاع والاستبدال",
  description: "مبادئ إرجاع المنتجات المطبوعة حسب الطلب — سياسة مؤقتة ستُحدَّث قبل الإطلاق.",
  alternates: { canonical: "/returns" },
};

export default function ReturnsPage() {
  return (
    <LegalShell
      title="الاسترجاع والاستبدال"
      sections={[
        {
          id: "rule",
          title: "القاعدة الأساسية",
          content: (
            <p>
              المنتجات المطبوعة خصيصًا ما بترجعش أو بتتبدلش لمجرد تغيير الرأي، لأنها اتصنعت لك.
            </p>
          ),
        },
        {
          id: "defect",
          title: "عيب أو خطأ من جانبنا",
          content: (
            <p>
              لو فيه عيب صناعة أو خطأ في الطباعة من جانبنا، أبلغنا بالتواصل مع صور واضحة للمنتج
              والتغليف، وهنراجع الحالة.
            </p>
          ),
        },
        {
          id: "damaged",
          title: "تلف أثناء الشحن",
          content: <p>أبلغنا بنفس الطريقة، وبنتحمّل الحل المناسب للحالة.</p>,
        },
        {
          id: "customer-file",
          title: "الخطأ في ملف العميل",
          content: <p>لو الخطأ في الملف المرفوع، فالمسؤولية على العميل.</p>,
        },
        {
          id: "refund",
          title: "طريقة المعالجة",
          content: <p>إعادة طباعة أو تعويض حسب الحالة، بعد مراجعة الطلب والصور.</p>,
        },
        {
          id: "contact",
          title: "التواصل",
          content: (
            <p>لبدء أي طلب إرجاع أو استفسار، استخدم قنوات التواصل الظاهرة في صفحة التواصل.</p>
          ),
        },
      ]}
    />
  );
}

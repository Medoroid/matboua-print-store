import type { Metadata } from "next";
import { LegalShell } from "@/components/legal/LegalShell";

export const metadata: Metadata = {
  title: "سياسة الخصوصية",
  description: "كيف نجمع بياناتك ونستخدمها ونحفظها في جالكسي ستور.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalShell
      title="سياسة الخصوصية"
      draft={false}
      sections={[
        {
          id: "who",
          title: "مين إحنا",
          content: (
            <>
              <p>
                جالكسي ستور، متجر طباعة وهدايا حسب الطلب في مصر. للتواصل:{" "}
                <a href="/contact" className="underline font-bold text-ink">
                  راسلنا
                </a>
                .
              </p>
            </>
          ),
        },
        {
          id: "data",
          title: "البيانات اللي بنجمعها",
          content: (
            <p>
              الاسم، رقم الموبايل، عنوان التوصيل والمحافظة، تفاصيل الطلب، ملفات التصميم اللي ترفعها،
              وبيانات الاستخدام الأساسية (الصفحات، نوع الجهاز) لتحسين المتجر.
            </p>
          ),
        },
        {
          id: "purpose",
          title: "ليه بنجمعها",
          content: (
            <p>
              تنفيذ الطلب، التوصيل، خدمة العملاء، التتبع، ومنع الاحتيال. لا نبيع بياناتك.
            </p>
          ),
        },
        {
          id: "who-sees",
          title: "مين بيشوفها",
          content: (
            <p>
              فريق المتجر، وشركة الشحن (الاسم/الهاتف/العنوان فقط)، ومزوّدو الخدمة التقنية
              (استضافة/تخزين) بحدود ما يحتاجونه.
            </p>
          ),
        },
        {
          id: "artwork",
          title: "ملفات التصميم",
          content: (
            <p>
              تُستخدم لطباعة طلبك فقط، وتُحفظ لأغراض إعادة الطلب وخدمة ما بعد البيع، ويمكنك طلب
              حذفها.
            </p>
          ),
        },
        {
          id: "retention",
          title: "مدة الحفظ",
          content: (
            <p>
              بيانات الطلبات تُحفظ للمحاسبة وخدمة العملاء، وتُحذف أو تُجهَّل بناءً على طلبك حيث
              لا يوجد التزام نظامي.
            </p>
          ),
        },
        {
          id: "rights",
          title: "حقوقك",
          content: (
            <p>
              الاطلاع، التصحيح، الحذف، وسحب الموافقة. راسلنا على{" "}
              <a href="/contact" className="underline font-bold text-ink">
                صفحة التواصل
              </a>
              {" "}
              وسنرد خلال أيام العمل.
            </p>
          ),
        },
        {
          id: "cookies",
          title: "الكوكيز",
          content: (
            <p>
              نستخدم تخزينًا محليًا لحفظ السلة وتفضيلاتك. يمكنك مسحه من المتصفح (قد تفقد
              السلة).
            </p>
          ),
        },
        {
          id: "updates",
          title: "التحديثات",
          content: (
            <p>
              نحدّث الصفحة عند تغيير الممارسات، ويظهر تاريخ آخر تحديث أعلى الصفحة.
            </p>
          ),
        },
      ]}
    />
  );
}
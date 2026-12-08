import type { Metadata } from "next";
import { LegalShell } from "@/components/legal/LegalShell";

export const metadata: Metadata = {
  title: "سياسة الخصوصية",
  description: "مبادئ الخصوصية المؤقتة في جالكسي ستور — ستُحدَّث قبل الإطلاق التجاري.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalShell
      title="سياسة الخصوصية"
      sections={[
        {
          id: "who",
          title: "مين إحنا",
          content: <p>جالكسي ستور — متجر طباعة وهدايا حسب الطلب في مصر.</p>,
        },
        {
          id: "data",
          title: "البيانات الأساسية",
          content: (
            <p>
              بنحتاج الاسم ورقم الموبايل وعنوان التوصيل وتفاصيل الطلب وملفات التصميم اللي ترفعها
              لتنفيذ الطلب.
            </p>
          ),
        },
        {
          id: "use",
          title: "استخدام البيانات",
          content: (
            <p>
              البيانات بتُستخدم لتنفيذ الطلب والتوصيل وخدمة العملاء. إحنا ما بنبيعش بياناتك لأي طرف.
            </p>
          ),
        },
        {
          id: "share",
          title: "مين بيشوفها",
          content: (
            <p>
              فريق المتجر، وشركة الشحن بحدود بيانات التوصيل، ومزوّدو الخدمة التقنية بقدر ما يحتاجه
              تشغيل المتجر.
            </p>
          ),
        },
        {
          id: "artwork",
          title: "ملفات التصميم",
          content: (
            <p>ملفاتك بتُستخدم لطباعة طلبك وبتُحفظ لخدمة ما بعد البيع وإعادة الطلب.</p>
          ),
        },
        {
          id: "rights",
          title: "حقوقك",
          content: (
            <p>تقدر تطلب الاطلاع على بياناتك أو تصحيحها أو حذفها بالتواصل معنا.</p>
          ),
        },
        {
          id: "updates",
          title: "التحديثات",
          content: (
            <p>الصفحة دي مؤقتة، وهتتحدث بالسياسة النهائية قبل الإطلاق التجاري.</p>
          ),
        },
      ]}
    />
  );
}

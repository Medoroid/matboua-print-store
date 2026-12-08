import type { Metadata } from "next";
import { getBrand, getShipping, formatPrice } from "@/lib/api";
import { LegalShell } from "@/components/legal/LegalShell";

export const metadata: Metadata = {
  title: "الشحن والتوصيل",
  description: "مدة التجهيز والتوصيل، المحافظات، وتكلفة الشحن والدفع عند الاستلام.",
  alternates: { canonical: "/shipping" },
};

export default async function ShippingPage() {
  const [shipping, brand] = await Promise.all([
    getShipping().catch(() => null),
    getBrand().catch(() => null),
  ]);
  const freeFrom = shipping?.freeFrom || brand?.freeShippingFrom || 0;
  const zones = shipping?.governorates || [];
  const currency = brand?.currencyLabel;

  return (
    <LegalShell
      title="الشحن والتوصيل"
      sections={[
        {
          id: "prep",
          title: "مدة التجهيز",
          content: <p>2–5 أيام عمل للطباعة والتغليف، حسب المنتج ووجود معاينة.</p>,
        },
        {
          id: "delivery",
          title: "مدة التوصيل",
          content: (
            <p>
              من 1–3 أيام عمل بعد التجهيز للقاهرة والجيزة، ومن 2–4 أيام لبقية المحافظات. المدة
              النهائية لكل محافظة ظاهرة في الجدول تحت.
            </p>
          ),
        },
        {
          id: "governorates",
          title: "المحافظات وتكلفة الشحن",
          content: (
            <>
              <p>
                المحافظات المتاحة دلوقتي {zones.length ? `${zones.length}` : ""} محافظة، والأسعار
                بتتحسب تلقائيًا في السلة.
                {freeFrom ? ` الشحن مجاني للطلبات من ${formatPrice(freeFrom, currency)}.` : ""}
              </p>
              {zones.length ? (
                <div className="overflow-x-auto mt-4">
                  <table className="legal-table">
                    <thead>
                      <tr>
                        <th>المحافظة</th>
                        <th>الشحن</th>
                        <th>مدة التوصيل</th>
                      </tr>
                    </thead>
                    <tbody>
                      {zones.map((zone) => (
                        <tr key={zone.code}>
                          <td>{zone.nameAr}</td>
                          <td className="tabular">{formatPrice(zone.fee, currency)}</td>
                          <td>{zone.etaAr}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-muted">قائمة المحافظات قيد التحديث.</p>
              )}
            </>
          ),
        },
        {
          id: "cost",
          title: "تكلفة الشحن",
          content: (
            <p>
              بتُحسب حسب المحافظة في السلة،
              {freeFrom
                ? ` ومجاني للطلبات من ${formatPrice(freeFrom, currency)}.`
                : " والشحن المجاني بيتحدد حسب إعدادات المتجر."}
            </p>
          ),
        },
        {
          id: "payment",
          title: "الدفع",
          content: <p>الدفع عند الاستلام نقدًا. ما فيش دفع إلكتروني في الوقت الحالي.</p>,
        },
        {
          id: "packaging",
          title: "التغليف",
          content: <p>تغليف واقٍ، والمنتجات القابلة للإهداء بتتغلف جاهزة.</p>,
        },
        {
          id: "tracking",
          title: "التتبع",
          content: (
            <p>
              بعد التأكيد بيوصلك رقم الطلب، وتقدر تتبعه من صفحة «تتبّع طلبك» برقم الطلب والموبايل.
            </p>
          ),
        },
        {
          id: "failed",
          title: "تعذّر التسليم",
          content: (
            <p>
              بعد محاولتين بدون رد، الطلب بيرجع للورشة وبننسّق موعد جديد خلال 7 أيام.
            </p>
          ),
        },
        {
          id: "address",
          title: "عنوان خاطئ",
          content: (
            <p>
              عدّل العنوان قبل الشحن بالتواصل معنا. بعد خروج الطلب للتوصيل ممكن تُحتسب رسوم إضافية.
            </p>
          ),
        },
      ]}
    />
  );
}

import type { Metadata } from "next";
import { getBrand, getShipping, formatPrice } from "@/lib/api";
import { LegalShell } from "@/components/legal/LegalShell";

export const metadata: Metadata = {
  title: "الشحن والتوصيل",
  description: "مدة التجهيز والتوصيل، المحافظات، والدفع عند الاستلام في جالكسي ستور.",
  alternates: { canonical: "/shipping" },
};

export default async function ShippingPage() {
  const [shipping, brand] = await Promise.all([
    getShipping().catch(() => null),
    getBrand().catch(() => null),
  ]);
  const freeFrom = shipping?.freeFrom || brand?.freeShippingFrom || 0;
  const zones = shipping?.governorates || [];
  const currency = brand?.currencyLabel || "ج.م";

  return (
    <LegalShell
      title="الشحن والتوصيل"
      draft={false}
      sections={[
        {
          id: "prep",
          title: "مدة التجهيز",
          content: (
            <p>
              2–5 أيام عمل للطباعة والتغليف، حسب المنتج ووجود معاينة.
            </p>
          ),
        },
        {
          id: "delivery",
          title: "مدة التوصيل",
          content: (
            <p>
              1–3 أيام عمل بعد التجهيز للقاهرة والجيزة، و2–4 لبقية المحافظات.
            </p>
          ),
        },
        {
          id: "governorates",
          title: "المحافظات وتكلفة الشحن",
          content: (
            <>
              <p>
                الشحن متاح لـ22 محافظة. التكلفة تُحسب حسب المحافظة في السلة، ومجاني للطلبات من{" "}
                {formatPrice(freeFrom, currency)}.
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
                <p className="text-muted">
                  قائمة المحافظات والأسعار ستظهر هنا بعد تفعيل إعدادات الشحن.
                </p>
              )}
            </>
          ),
        },
        {
          id: "payment",
          title: "الدفع",
          content: (
            <p>عند الاستلام نقدًا. لا يوجد دفع إلكتروني في الوقت الحالي.</p>
          ),
        },
        {
          id: "packaging",
          title: "التغليف",
          content: (
            <p>تغليف واقٍ، والمنتجات القابلة للإهداء تُغلَّف جاهزة.</p>
          ),
        },
        {
          id: "tracking",
          title: "التتبع",
          content: (
            <p>
              بعد التأكيد يوصلك رقم الطلب، وتقدر تتبعه من{" "}
              <a href="/orders/track" className="underline font-bold text-ink">
                صفحة التتبع
              </a>
              <span dir="ltr">/</span>
              <span className="tabular">{freeFrom ? formatPrice(freeFrom, currency) : "1500"} ج.م</span>
              برقم الطلب والموبايل.
            </p>
          ),
        },
        {
          id: "failed-delivery",
          title: "تعذّر التسليم",
          content: (
            <p>
              بعد محاولتين بدون رد، يرجع الطلب للورشة ويُنسّق موعد جديد خلال 7 أيام.
            </p>
          ),
        },
        {
          id: "wrong-address",
          title: "عنوان خاطئ",
          content: (
            <p>
              عدّل العنوان قبل الشحن بالتواصل معنا؛ بعد الخروج للتوصيل قد تُحتسب رسوم إضافية.
            </p>
          ),
        },
      ]}
    />
  );
}
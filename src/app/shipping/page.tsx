import type { Metadata } from "next";
import { getBrand, getShipping, formatPrice } from "@/lib/api";
import { LegalShell } from "@/components/legal/LegalShell";

export const metadata: Metadata = {
  title: "الشحن والتوصيل",
  description: "المحافظات وتكلفة الشحن المؤقتة والدفع عند الاستلام في جالكسي ستور.",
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
          title: "التجهيز",
          content: <p>مدة التجهيز بتختلف حسب المنتج ووجود معاينة قبل الطباعة.</p>,
        },
        {
          id: "delivery",
          title: "التوصيل",
          content: <p>مدة التوصيل بتختلف حسب المحافظة، والتفاصيل ظاهرة في جدول المحافظات.</p>,
        },
        {
          id: "governorates",
          title: "المحافظات وتكلفة الشحن",
          content: (
            <>
              <p>
                المحافظات المتاحة وتكلفة الشحن لكل واحدة ظاهرة تحت.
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
          id: "payment",
          title: "الدفع",
          content: <p>الدفع عند الاستلام نقدًا. ما فيش دفع إلكتروني في الوقت الحالي.</p>,
        },
        {
          id: "tracking",
          title: "التتبع",
          content: <p>بعد التأكيد بيوصلك رقم الطلب، وتقدر تتبعه من صفحة تتبّع الطلب.</p>,
        },
        {
          id: "packaging",
          title: "التغليف",
          content: <p>تغليف واقٍ، والمنتجات القابلة للإهداء بتتغلف جاهزة.</p>,
        },
      ]}
    />
  );
}

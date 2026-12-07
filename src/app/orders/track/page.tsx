import { TrackOrderForm } from "@/components/TrackOrderForm";
import { ApiNotice } from "@/components/States";
import { errorMessage, getBrand } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata = { title: "تتبّع الطلب" };

export default async function TrackOrderPage() {
  const result = await getBrand().catch((error) => error);
  if (result instanceof Error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14">
        <ApiNotice message={errorMessage(result)} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-14">
      <p className="section-label mb-4">خدمة العملاء</p>
      <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-ink mb-4">تتبّع طلبك</h1>
      <p className="text-muted mb-10 leading-relaxed">
        اكتب رقم الطلب ورقم الموبايل اللي استخدمته في الحجز، وهنعرض لك الحالة والتفاصيل من الـ API.
      </p>
      <TrackOrderForm brand={result} />
    </div>
  );
}

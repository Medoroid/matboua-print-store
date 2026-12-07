import { OrderDetails } from "@/components/OrderDetails";
import { ApiNotice, EmptyState } from "@/components/States";
import { errorMessage, getBrand, viewOrder } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata = { title: "تفاصيل الطلب" };

export default async function OrderViewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [brandResult, orderResult] = await Promise.allSettled([getBrand(), viewOrder(token)]);
  const brand = brandResult.status === "fulfilled" ? brandResult.value : null;
  const errors = [brandResult, orderResult]
    .filter((result) => result.status === "rejected")
    .map((result) => errorMessage((result as PromiseRejectedResult).reason));

  if (orderResult.status === "rejected") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-28">
        {errors.length ? <ApiNotice message={errors.join(" · ")} /> : null}
        <EmptyState title="تعذّر عرض الطلب" description="الرابط ممكن يكون غلط أو الطلب مش متاح. جرّب تتبّع الطلب بالرقم ورقم الموبايل." href="/orders/track" label="تتبّع الطلب" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-14">
      {errors.length ? <ApiNotice message={errors.join(" · ")} /> : null}
      <OrderDetails order={orderResult.value} brand={brand} />
    </div>
  );
}

import { CartView } from "@/components/CartView";
import { errorMessage, getBrand, getShipping } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata = { title: "سلتك" };

export default async function CartPage() {
  const [brandResult, shippingResult] = await Promise.allSettled([getBrand(), getShipping()]);
  const brand = brandResult.status === "fulfilled" ? brandResult.value : null;
  const shipping = shippingResult.status === "fulfilled" ? shippingResult.value : null;
  const shippingError = shippingResult.status === "rejected" ? errorMessage(shippingResult.reason) : null;

  return (
    <div className="container-page py-14">
      <p className="eyebrow mb-4">إتمام الطلب</p>
      <h1 className="font-display text-4xl sm:text-5xl text-ink mb-10">سلتك</h1>
      <CartView brand={brand} shipping={shipping} shippingError={shippingError} />
    </div>
  );
}

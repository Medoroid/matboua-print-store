import { CartView } from "@/components/CartView";
import { errorMessage, getBrand, getShipping } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata = { title: "سلة التسوق" };

export default async function CartPage() {
  const [brandResult, shippingResult] = await Promise.allSettled([getBrand(), getShipping()]);
  const brand = brandResult.status === "fulfilled" ? brandResult.value : null;
  const shipping = shippingResult.status === "fulfilled" ? shippingResult.value : null;
  const shippingError = shippingResult.status === "rejected" ? errorMessage(shippingResult.reason) : null;

  return <CartView brand={brand} shipping={shipping} shippingError={shippingError} />;
}

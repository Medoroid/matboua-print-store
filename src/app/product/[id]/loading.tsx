import { ProductDetailSkeleton } from "@/components/Skeletons";

export default function ProductLoading() {
  return (
    <div className="container-page py-10 sm:py-14" aria-busy="true">
      <span className="sr-only">بنحمّل تفاصيل المنتج…</span>
      <ProductDetailSkeleton />
    </div>
  );
}

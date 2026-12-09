import { PageHeadingSkeleton, ProductGridSkeleton } from "@/components/Skeletons";

export default function ProductsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14" aria-busy="true">
      <span className="sr-only">بنحمّل المنتجات…</span>
      <PageHeadingSkeleton chips={5} />
      <ProductGridSkeleton count={8} />
    </div>
  );
}

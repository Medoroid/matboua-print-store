import { PageHeadingSkeleton, ProductGridSkeleton } from "@/components/Skeletons";

export default function CategoryLoading() {
  return (
    <div aria-busy="true">
      <span className="sr-only">بنحمّل القسم…</span>
      <div className="bg-paper-2 border-b border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
          <div className="skeleton h-3 w-20 mb-4" aria-hidden="true" />
          <div className="skeleton h-12 w-64 mb-4" aria-hidden="true" />
          <div className="skeleton h-4 w-full max-w-xl" aria-hidden="true" />
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <PageHeadingSkeleton chips={5} />
        <ProductGridSkeleton count={8} />
      </div>
    </div>
  );
}

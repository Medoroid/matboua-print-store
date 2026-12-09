/**
 * Shared loading placeholders. Every `loading.tsx` route file uses one of these
 * so the shell (widths, grid columns, aspect ratios) matches the real page and
 * the swap from skeleton to content does not shift layout.
 */

export function SkeletonBlock({ className = "" }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}

export function ProductCardSkeleton() {
  return (
    <div aria-hidden="true">
      <SkeletonBlock className="aspect-[4/5] w-full rounded-[14px]" />
      <SkeletonBlock className="mt-4 h-3 w-16" />
      <SkeletonBlock className="mt-3 h-4 w-4/5" />
      <SkeletonBlock className="mt-2 h-4 w-1/2" />
      <SkeletonBlock className="mt-3 h-11 w-full rounded-xl" />
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function PageHeadingSkeleton({ chips = 0 }: { chips?: number }) {
  return (
    <div aria-hidden="true">
      <SkeletonBlock className="h-3 w-24 mb-4" />
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
        <div className="w-full max-w-md">
          <SkeletonBlock className="h-10 w-56 mb-3" />
          <SkeletonBlock className="h-4 w-40" />
        </div>
        <SkeletonBlock className="h-12 w-full sm:w-64 rounded-lg" />
      </div>
      {chips > 0 ? (
        <div className="flex flex-wrap gap-3 mb-10 pb-6 border-b border-line">
          {Array.from({ length: chips }, (_, index) => (
            <SkeletonBlock key={index} className="h-11 w-24 rounded-full" />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div aria-hidden="true">
      <SkeletonBlock className="h-3 w-48 mb-8" />
      <div className="grid lg:grid-cols-2 gap-12">
        <div>
          <SkeletonBlock className="aspect-[4/5] w-full rounded-2xl" />
          <div className="flex gap-2 mt-3">
            <SkeletonBlock className="h-11 w-24 rounded-lg" />
            <SkeletonBlock className="h-11 w-24 rounded-lg" />
          </div>
        </div>
        <div>
          <SkeletonBlock className="h-3 w-24 mb-4" />
          <SkeletonBlock className="h-10 w-4/5 mb-4" />
          <SkeletonBlock className="h-4 w-full mb-2" />
          <SkeletonBlock className="h-4 w-3/4 mb-8" />
          <SkeletonBlock className="h-7 w-32 mb-8" />
          <SkeletonBlock className="h-14 w-full rounded-xl mb-3" />
          <SkeletonBlock className="h-14 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function FormSkeleton({ fields = 3 }: { fields?: number }) {
  return (
    <div aria-hidden="true">
      <SkeletonBlock className="h-10 w-64 mb-3" />
      <SkeletonBlock className="h-4 w-full max-w-md mb-10" />
      <div className="space-y-5 max-w-xl">
        {Array.from({ length: fields }, (_, index) => (
          <div key={index}>
            <SkeletonBlock className="h-3 w-24 mb-2" />
            <SkeletonBlock className="h-12 w-full rounded-lg" />
          </div>
        ))}
        <SkeletonBlock className="h-12 w-40 rounded-lg" />
      </div>
    </div>
  );
}

export function AdminPanelSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div aria-hidden="true">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <SkeletonBlock className="h-8 w-44 mb-2" />
          <SkeletonBlock className="h-4 w-64" />
        </div>
        <SkeletonBlock className="h-11 w-36 rounded-lg" />
      </div>
      <div className="space-y-2">
        {Array.from({ length: rows }, (_, index) => (
          <SkeletonBlock key={index} className="admin-skeleton-row w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}

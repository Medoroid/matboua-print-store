import { SkeletonBlock } from "@/components/Skeletons";

export default function CartLoading() {
  return (
    <div className="container-page py-14" aria-busy="true">
      <span className="sr-only">بنحمّل السلة…</span>
      <SkeletonBlock className="h-3 w-24 mb-4" />
      <SkeletonBlock className="h-11 w-40 mb-10" />
      <div className="grid lg:grid-cols-[1.6fr_1fr] gap-10">
        <div className="space-y-4" aria-hidden="true">
          <SkeletonBlock className="h-28 w-full rounded-xl" />
          <SkeletonBlock className="h-28 w-full rounded-xl" />
        </div>
        <div aria-hidden="true">
          <SkeletonBlock className="h-64 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

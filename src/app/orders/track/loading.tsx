import { FormSkeleton } from "@/components/Skeletons";

export default function TrackOrderLoading() {
  return (
    <div className="container-page py-14" aria-busy="true">
      <span className="sr-only">بنحمّل صفحة تتبع الطلب…</span>
      <FormSkeleton fields={2} />
    </div>
  );
}

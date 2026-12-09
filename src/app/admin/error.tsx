"use client";

import { ErrorState } from "@/components/ErrorState";

export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <ErrorState
      error={error}
      retry={retry}
      title="لوحة الإدارة ما اتحمّلتش"
      description="حصل خطأ في تحميل بيانات الإدارة. جرّب تاني، ولو استمر راجع اتصال الخدمة."
      homeLabel="رجوع للمتجر"
    />
  );
}

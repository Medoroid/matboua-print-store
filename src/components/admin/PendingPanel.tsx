import { PageHeader, PendingApiCard } from "./ui";

export function PendingPanel({
  title,
  body,
  endpoints,
}: {
  title: string;
  body: string;
  endpoints: string[];
}) {
  return (
    <div>
      <PageHeader title={title} description="الشاشة جاهزة في الهيكل، وباقي مسارات الـAPI." />
      <PendingApiCard title={title} body={body} endpoints={endpoints} />
    </div>
  );
}

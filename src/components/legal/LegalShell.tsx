import Link from "next/link";
import { getBrand } from "@/lib/api";
import { LEGAL_UPDATED } from "@/lib/legal";
import { ContactCard } from "./ContactCard";
import { LegalToc } from "./LegalToc";

export type LegalSection = { id: string; title: string; content: React.ReactNode };

export async function LegalShell({
  title,
  sections,
  updated = LEGAL_UPDATED,
  draft = true,
}: {
  title: string;
  sections: LegalSection[];
  updated?: string;
  draft?: boolean;
}) {
  const brand = await getBrand().catch(() => null);
  const items = sections.map((section) => ({ id: section.id, title: section.title }));

  return (
    <div className="container-page py-10 lg:py-16">
      <nav className="legal-crumb" aria-label="مسار التصفح">
        <Link href="/">الرئيسية</Link>
        <span aria-hidden="true">/</span>
        <span>المساعدة</span>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{title}</span>
      </nav>

      <div className="legal-layout">
        <article className="min-w-0">
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-ink mb-3">{title}</h1>
          <p className="text-sm text-muted mb-8">آخر تحديث: {updated}</p>

          {draft ? (
            <p className="draft-banner" role="note">
              <strong>سياسة مؤقتة</strong>{" \u2014 "}ستُحدَّث قبل الإطلاق التجاري.
            </p>
          ) : null}

          <details className="legal-mobile-toc lg:hidden">
            <summary>فهرس الصفحة</summary>
            <LegalToc items={items} />
          </details>

          <div className="legal-prose">
            {sections.map((section) => (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-h`}>
                <h2 id={`${section.id}-h`}>{section.title}</h2>
                <div>{section.content}</div>
              </section>
            ))}
          </div>

          <ContactCard brand={brand} />
        </article>

        <aside className="hidden lg:block">
          <LegalToc items={items} className="legal-toc-aside" />
        </aside>
      </div>
    </div>
  );
}

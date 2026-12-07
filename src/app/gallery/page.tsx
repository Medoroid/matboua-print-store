import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PaletteArt } from "@/components/Visuals";
import { ApiNotice, EmptyState } from "@/components/States";
import { errorMessage, getGallery, type GalleryWork } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata = { title: "معرض أعمالنا" };

export default async function GalleryPage() {
  const result = await getGallery().then(
    (works) => ({ works, error: null as string | null }),
    (error: unknown) => ({ works: [] as GalleryWork[], error: errorMessage(error) }),
  );

  if (result.error) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-28">
        <ApiNotice message={result.error} />
        <EmptyState title="المعرض غير متاح حاليًا" description="تعذّر تحميل أعمال المعرض من الـ API." />
      </div>
    );
  }

  const works = result.works;
  return (
    <div>
      <section className="bg-ink text-paper py-20 sm:py-28 grain relative overflow-hidden">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 70% 40%, var(--pink) 0%, transparent 35%)" }} />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 relative">
          <p className="text-gold font-display font-bold text-sm tracking-widest mb-3">معرض الأعمال</p>
          <h1 className="font-display text-5xl sm:text-6xl font-extrabold mb-5">شغل بيتكلم <span className="text-gold">عن نفسه</span></h1>
          <p className="text-paper/75 text-lg max-w-2xl leading-relaxed">
            نماذج من منتجات اطبعناها لعملائنا — من هدايا شخصية لصناديق متكاملة. كل قطعة اتعملت بعناية وعلى مزاج صاحبها.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        {works.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 auto-rows-[280px] sm:auto-rows-[320px]">
            {works.map((work, i) => (
              <figure
                key={work.id}
                className={`group relative overflow-hidden bg-paper-2 ${
                  i === 0 ? "sm:col-span-2 sm:row-span-2" : work.featured ? "md:col-span-1" : ""
                }`}
              >
                <PaletteArt palette={work.palette} categorySlug={work.categorySlug} title={work.titleAr} />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 to-transparent p-5">
                  <span className="text-paper font-display font-bold block">{work.titleAr}</span>
                  <span className="text-paper/65 text-sm block mt-1 leading-relaxed">{work.captionAr}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <EmptyState title="لا توجد أعمال حاليًا" description="المعرض بيفضل فاضي لحد ما تُضاف أعمال جديدة من الإدارة." />
        )}

        <div className="mt-16 bg-paper-2 border border-line p-10 sm:p-14 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-ink mb-4">عايز منتج زي دول؟</h2>
          <p className="text-muted mb-8 max-w-lg mx-auto leading-relaxed">ابعتلنا فكرتك وهنحوّلها لمنتج مطبوع بجودة تفرحك.</p>
          <Link href="/custom-print" className="btn-primary inline-flex">ابدأ طلبك الآن <ArrowLeft size={18} /></Link>
        </div>
      </div>
    </div>
  );
}

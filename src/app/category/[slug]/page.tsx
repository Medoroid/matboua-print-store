import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { getCategory, getProductsByCategory, categories, products } from "@/lib/data";

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = getCategory(slug);
  return { title: cat ? `${cat.name} | مطبوعة` : "مطبوعة" };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = getCategory(slug);
  if (!cat) notFound();
  const items = getProductsByCategory(slug);
  const list = items.length ? items : products.slice(0, 4);

  return (
    <div>
      <section className="relative bg-ink text-paper overflow-hidden min-h-[44vh] flex items-end">
        <Image src={cat.image} alt={cat.name} fill className="object-cover opacity-35" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/20" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 relative w-full">
          <p className="text-gold font-display font-bold text-sm tracking-widest mb-3">القسم</p>
          <h1 className="font-display text-5xl sm:text-6xl font-extrabold mb-4">{cat.name}</h1>
          <p className="text-paper/75 text-lg max-w-xl leading-relaxed">{cat.description}</p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <div className="flex items-center justify-between mb-10 pb-6 border-b border-line flex-wrap gap-4">
          <p className="text-muted"><span className="font-bold text-ink">{list.length}</span> منتج</p>
          <div className="flex gap-3 flex-wrap">
            {categories.map((c) => (
              <Link key={c.slug} href={c.slug === "gift-boxes" ? "/gift-boxes" : `/category/${c.slug}`}
                className={`text-sm font-semibold px-4 py-2 border transition-colors ${c.slug === slug ? "bg-ink text-paper border-ink" : "border-line text-muted hover:border-ink hover:text-ink"}`}>
                {c.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
          {list.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>

        {slug === "print-on-demand" && (
          <div className="mt-16 bg-paper-warm border border-line p-8 sm:p-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-ink mb-2">عندك تصميم جاهز؟</h2>
              <p className="text-muted">ارفع ملفك واختار المنتج، وهنطبعُه لك بأعلى جودة.</p>
            </div>
            <Link href="/custom-print" className="btn-primary shrink-0">ابدأ التخصيص</Link>
          </div>
        )}
      </div>
    </div>
  );
}
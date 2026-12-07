import { CustomPrintForm } from "@/components/CustomPrintForm";
import { ProductVisual } from "@/components/Visuals";
import { ApiNotice } from "@/components/States";
import { errorMessage, getBrand, getProducts } from "@/lib/api";
import { SITE } from "@/lib/brand";

export const dynamic = "force-dynamic";

export const metadata = { title: "اطبع فكرتك" };

export default async function CustomPrintPage() {
  const [brandResult, productResult] = await Promise.allSettled([
    getBrand(),
    getProducts({ fulfillment: "pod", pageSize: 50 }),
  ]);

  const brand = brandResult.status === "fulfilled" ? brandResult.value : null;
  const products = productResult.status === "fulfilled"
    ? productResult.value.products.filter((product) => product.options.printMode !== "none" && product.inStock)
    : [];
  const errors = [brandResult, productResult]
    .filter((result) => result.status === "rejected")
    .map((result) => errorMessage((result as PromiseRejectedResult).reason));

  return (
    <div>
      {errors.length ? <div className="mx-auto max-w-7xl px-4 pt-6"><ApiNotice message={errors.join(" · ")} /></div> : null}
      <section className="relative bg-ink text-paper overflow-hidden min-h-[42vh] flex items-end grain">
        <ProductVisual
          mark={products[0]?.visual?.mark || "shirt"}
          accent={products[0]?.visual?.accent || "violet"}
          label={products[0]?.nameAr}
          brand={brand}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-transparent" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 relative w-full">
          <p className="text-gold font-display font-bold text-sm tracking-widest mb-3">PRINT ON DEMAND</p>
          <h1 className="font-display text-5xl sm:text-6xl font-extrabold mb-4">اطبع فكرتك</h1>
          <p className="text-paper/75 text-lg max-w-xl leading-relaxed">
            اختار منتج من الكتالوج، ارفع تصميمك أو اكتب فكرتك، وهنحسب السعر والشحن في السلة قبل الطباعة.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="grid lg:grid-cols-5 gap-12">
          <div className="lg:col-span-3">
            <CustomPrintForm products={products} />
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="bg-ink text-paper p-8">
              <h3 className="font-display text-2xl font-extrabold mb-6 text-gold">إزاي بنشتغل؟</h3>
              <ol className="space-y-5">
                {[
                  ["اختار المنتج", "كل المنتجات هنا بتتطبّع بعد الطلب."],
                  ["ارفع أو اكتب", "النص والملف بيتحفظوا مع السطر في السلة."],
                  ["أكّد الطلب", "الـ API يحسب السعر والمخزون والشحن قبل التنفيذ."],
                ].map(([title, description], i) => (
                  <li key={title} className="flex gap-4">
                    <span className="font-display font-extrabold text-gold text-xl w-8 shrink-0">0{i + 1}</span>
                    <div>
                      <p className="font-bold mb-1">{title}</p>
                      <p className="text-paper/65 text-sm leading-relaxed">{description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="bg-paper-2 border border-line p-8">
              <h3 className="font-display text-xl font-extrabold text-ink mb-3">قبل ما تبدأ</h3>
              <p className="text-muted text-sm leading-relaxed">
                المقاس واللون والإضافات بتيجي من بيانات كل منتج. لو المنتج بيطلب ملف طباعة، السلة مش هتقبل السطر من غيره.
              </p>
              <p className="text-xs text-muted mt-4">
                هوية المتجر: {brand?.nameAr || brand?.name || SITE.fallbackName} · {brand?.name || SITE.latin}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

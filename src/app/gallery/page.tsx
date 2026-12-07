import Image from "next/image";
import Link from "next/link";

const images = [
  { src: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=1200&auto=format&fit=crop", alt: "تابلوهات فنية مطبوعة", span: "md:col-span-2 md:row-span-2" },
  { src: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?q=80&w=1200&auto=format&fit=crop", alt: "مج مطبوع بتصميم مخصص", span: "" },
  { src: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=1200&auto=format&fit=crop", alt: "تيشيرت بطباعة خاصة", span: "" },
  { src: "https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=1200&auto=format&fit=crop", alt: "أجندة مصممة بعناية", span: "" },
  { src: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=1200&auto=format&fit=crop", alt: "صندوق هدية منسق", span: "" },
  { src: "https://images.unsplash.com/photo-1616628188859-7a11abb6fcc9?q=80&w=1200&auto=format&fit=crop", alt: "منتجات مطبوعة متنوعة", span: "md:col-span-2" },
  { src: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?q=80&w=1200&auto=format&fit=crop", alt: "لوحة كانفس", span: "" },
  { src: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=1200&auto=format&fit=crop", alt: "هودي مطبوع", span: "" },
  { src: "https://images.unsplash.com/photo-1531346878377-a5be20888e57?q=80&w=1200&auto=format&fit=crop", alt: "أجندة وكراسة", span: "" },
];

export const metadata = { title: "معرض أعمالنا | مطبوعة" };

export default function GalleryPage() {
  return (
    <div>
      <section className="bg-ink text-paper py-20 sm:py-28 grain relative overflow-hidden">
        <div className="absolute inset-0 opacity-20" style={{backgroundImage: "radial-gradient(circle at 70% 40%, #d9468a 0%, transparent 35%)"}} />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 relative">
          <p className="text-gold font-display font-bold text-sm tracking-widest mb-3">معرض الأعمال</p>
          <h1 className="font-display text-5xl sm:text-6xl font-extrabold mb-5">شغل بيتكلم <span className="text-gold">عن نفسه</span></h1>
          <p className="text-paper/75 text-lg max-w-2xl leading-relaxed">
            نماذج من منتجات اطبعناها لعملائنا — من هدايا شخصية لصناديق متكاملة. كل قطعة اتعملت بعناية وعلى مزاج صاحبها.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 auto-rows-[280px] sm:auto-rows-[320px]">
          {images.map((img, i) => (
            <figure key={i} className={"group relative overflow-hidden bg-paper-warm " + img.span}>
              <Image src={img.src} alt={img.alt} fill className="object-cover transition-transform duration-700 group-hover:scale-105" sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw" />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-5 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                <span className="text-paper font-display font-bold">{img.alt}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-16 bg-paper-warm border border-line p-10 sm:p-14 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-ink mb-4">عايز منتج زي دول؟</h2>
          <p className="text-muted mb-8 max-w-lg mx-auto leading-relaxed">ابعتلنا فكرتك وهنحوّلها لمنتج مطبوع بجودة تفرحك.</p>
          <Link href="/custom-print" className="btn-primary inline-flex">ابدأ طلبك الآن</Link>
        </div>
      </div>
    </div>
  );
}

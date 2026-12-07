import Link from "next/link";
import Image from "next/image";
import { ArrowUpLeft, Clock, Phone, Sparkles, Truck } from "lucide-react";
import { assetUrl, formatPrice, type Brand, type Category } from "@/lib/api";
import { SITE } from "@/lib/brand";

export function Footer({ brand, categories }: { brand: Brand | null; categories: Category[] }) {
  const name = brand?.nameAr || brand?.name || SITE.fallbackName;
  const latinName = brand?.name || SITE.latin;
  const links = categories.map((category) => ({
    href: `/category/${category.slug}`,
    label: category.nameAr,
  }));

  return (
    <footer className="footer bg-ink text-paper mt-24 grain relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 relative">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div>
            <div className="flex items-center gap-3 mb-5">
              {brand?.logo ? (
                <Image
                  src={assetUrl(brand.logo)}
                  alt={name}
                  width={52}
                  height={52}
                  className="rounded-full border border-gold/40 bg-paper-2"
                />
              ) : (
                <span className="w-[52px] h-[52px] grid place-items-center rounded-full border border-gold/40 bg-paper-2 text-violet">
                  <Sparkles size={22} aria-hidden="true" />
                </span>
              )}
              <div>
                <span className="font-display text-xl font-extrabold block">{name}</span>
                <span className="text-[10px] text-paper/50 tracking-[0.18em]">
                  {latinName}
                </span>
              </div>
            </div>
            <p className="text-paper/70 leading-relaxed text-[15px]">{brand?.taglineAr}</p>
            <div className="flex gap-3 mt-6">
              <Link href="/custom-print" className="btn btn-gold text-sm">
                ابدأ التخصيص <ArrowUpLeft size={16} />
              </Link>
            </div>
          </div>

          <div>
            <h4 className="font-display font-bold text-lg mb-5 text-gold">تسوّق</h4>
            <ul className="space-y-3 text-paper/75">
              {links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-gold transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-lg mb-5 text-gold">مساعدة</h4>
            <ul className="space-y-3 text-paper/75">
              <li><Link href="/orders/track" className="hover:text-gold transition-colors">تتبّع طلبك</Link></li>
              <li><Link href="/gift-boxes" className="hover:text-gold transition-colors">صناديق الهدايا</Link></li>
              <li><Link href="/gallery" className="hover:text-gold transition-colors">معرض الأعمال</Link></li>
              <li><Link href="/products" className="hover:text-gold transition-colors">كل المنتجات</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-lg mb-5 text-gold">خليك على تواصل</h4>
            <ul className="space-y-3 text-paper/75 text-[15px]">
              {brand?.shopPhone ? (
                <li className="flex items-center gap-3" dir="ltr">
                  <Phone size={16} className="text-gold shrink-0" />
                  <a href={`tel:${brand.shopPhone}`} className="hover:text-gold transition-colors">{brand.shopPhone}</a>
                </li>
              ) : null}
              {brand?.hoursAr ? (
                <li className="flex items-start gap-3">
                  <Clock size={16} className="text-gold shrink-0 mt-0.5" />
                  <span>{brand.hoursAr}</span>
                </li>
              ) : null}
              {brand?.freeShippingFrom ? (
                <li className="flex items-start gap-3">
                  <Truck size={16} className="text-gold shrink-0 mt-0.5" />
                  <span>شحن مجاني من {formatPrice(brand.freeShippingFrom, brand.currencyLabel)}</span>
                </li>
              ) : null}
              {brand?.instapay?.ready && brand.instapay.number ? (
                <li className="flex items-start gap-3">
                  <span className="text-gold font-bold">✦</span>
                  <span>إنستاباي: {brand.instapay.number}</span>
                </li>
              ) : null}
            </ul>
            {brand?.pickupNote ? (
              <p className="text-sm text-paper/50 mt-6 leading-relaxed">{brand.pickupNote}</p>
            ) : null}
          </div>
        </div>

        <div className="border-t border-paper/10 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-paper/45">
          <p>© 2026 {name}. كل الحقوق محفوظة.</p>
          <p>صُنع بحب للحِرف الجميلة.</p>
        </div>
      </div>
    </footer>
  );
}

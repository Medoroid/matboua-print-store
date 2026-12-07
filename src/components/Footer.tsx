import Link from "next/link";
import Image from "next/image";
import { Phone, MapPin, ArrowUpLeft } from "lucide-react";

function InstagramIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}
function FacebookIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="bg-ink text-paper mt-24 grain relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 relative">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div>
            <div className="flex items-center gap-3 mb-5">
              <Image src="/logo.jpeg" alt="مطبوعة" width={52} height={52} className="rounded-full border border-gold/40" />
              <div>
                <span className="font-display text-2xl font-extrabold block">مطبوعة</span>
                <span className="text-[11px] text-paper/50 tracking-[0.18em]">PRINT & GIFT STUDIO</span>
              </div>
            </div>
            <p className="text-paper/70 leading-relaxed text-[15px]">
              بنحوّل أفكارك لهدايا ومنتجات مطبوعة بجودة تعيش. من أول الفكرة لحد ما توصل لبابك.
            </p>
            <div className="flex gap-3 mt-6">
              <a href="#" aria-label="Instagram" className="w-10 h-10 border border-paper/20 flex items-center justify-center hover:bg-magenta hover:border-magenta transition-colors"><InstagramIcon /></a>
              <a href="#" aria-label="Facebook" className="w-10 h-10 border border-paper/20 flex items-center justify-center hover:bg-magenta hover:border-magenta transition-colors"><FacebookIcon /></a>
            </div>
          </div>

          <div>
            <h4 className="font-display font-bold text-lg mb-5 text-gold">تسوق</h4>
            <ul className="space-y-3 text-paper/75">
              <li><Link href="/category/gifts-decor" className="hover:text-gold transition-colors">هدايا وديكور</Link></li>
              <li><Link href="/category/print-on-demand" className="hover:text-gold transition-colors">اطبع حسب طلبك</Link></li>
              <li><Link href="/category/planners" className="hover:text-gold transition-colors">الأجندات والمنظمات</Link></li>
              <li><Link href="/gift-boxes" className="hover:text-gold transition-colors">صناديق الهدايا</Link></li>
              <li><Link href="/gallery" className="hover:text-gold transition-colors">معرض أعمالنا</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-lg mb-5 text-gold">مساعدة</h4>
            <ul className="space-y-3 text-paper/75">
              <li><span className="text-paper/50">تتبع طلبك (قريبًا)</span></li>
              <li><span className="text-paper/50">الشحن والتوصيل</span></li>
              <li><span className="text-paper/50">الاستبدال والاسترجاع</span></li>
              <li><span className="text-paper/50">الأسئلة الشائعة</span></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-lg mb-5 text-gold">خليك على تواصل</h4>
            <ul className="space-y-3 text-paper/75 text-[15px]">
              <li className="flex items-center gap-3"><Phone size={16} className="text-gold shrink-0" /><span dir="ltr">+20 100 000 0000</span></li>
              <li className="flex items-center gap-3"><MapPin size={16} className="text-gold shrink-0" /><span>القاهرة، مصر</span></li>
            </ul>
            <div className="mt-6">
              <p className="text-sm text-paper/60 mb-3">اشترك لعروضنا وأفكار الهدايا</p>
              <form className="flex" action="#" method="post">
                <input type="email" name="email" placeholder="بريدك الإلكتروني" className="bg-white/10 border border-paper/20 px-4 py-3 text-sm flex-1 min-w-0 placeholder:text-paper/35 focus:outline-none focus:border-gold text-paper" />
                <button type="submit" className="bg-gold text-ink px-4 font-bold hover:bg-gold-soft transition-colors" aria-label="اشترك">
                  <ArrowUpLeft size={20} />
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="border-t border-paper/10 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-paper/45">
          <p>© 2026 مطبوعة. كل الحقوق محفوظة.</p>
          <p>صُنع بحب للحِرف الجميلة.</p>
        </div>
      </div>
    </footer>
  );
}
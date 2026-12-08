import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-page py-24 sm:py-32">
      <div className="empty-state max-w-xl mx-auto">
        <span className="stamp text-pink-deep border-pink-deep mb-6">
          <Compass size={14} /> 404
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-ink mb-3">
          الصفحة مش موجودة
        </h1>
        <p className="text-muted leading-relaxed mb-8">
          الرابط اللي فتحته اتغيّر أو مش موجود. تقدر ترجع للرئيسية أو تتصفح المنتجات من الأول.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            الرئيسية <ArrowLeft size={17} />
          </Link>
          <Link href="/products" className="btn btn-outline">
            كل المنتجات
          </Link>
          <Link href="/faq" className="btn btn-ghost text-ink">
            الأسئلة الشائعة
          </Link>
          <Link href="/contact" className="btn btn-ghost text-ink">
            تواصل معنا
          </Link>
        </div>
      </div>
    </div>
  );
}

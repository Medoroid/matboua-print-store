import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getBrand } from "@/lib/api";
import { LEGAL_UPDATED, contactChannels } from "@/lib/legal";
import { ContactForm } from "@/components/legal/ContactForm";

export const metadata: Metadata = {
  title: "تواصل معنا",
  description: "قنوات التواصل الرسمية وصفحة المراسلة في جالاكسي ستور.",
  alternates: { canonical: "/contact" },
};

const ICONS = { whatsapp: MessageCircle, email: Mail, phone: Phone } as const;

export default async function ContactPage() {
  const brand = await getBrand().catch(() => null);
  const channels = contactChannels(brand);
  const whatsapp = channels.find((channel) => channel.kind === "whatsapp")?.href || "";
  const email = brand?.supportEmail?.trim() || "";

  return (
    <div className="container-page py-10 lg:py-16">
      <nav className="legal-crumb" aria-label="مسار التصفح">
        <Link href="/">الرئيسية</Link>
        <span aria-hidden="true">/</span>
        <span>المساعدة</span>
        <span aria-hidden="true">/</span>
        <span aria-current="page">تواصل معنا</span>
      </nav>

      <div className="max-w-3xl">
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-ink mb-3">تواصل معنا</h1>
        <p className="text-sm text-muted mb-8">آخر تحديث: {LEGAL_UPDATED}</p>

        <p className="text-muted leading-relaxed mb-6">
          قنوات التواصل الرسمية <strong>قيد التحديث</strong>. لما يتم اعتماد رقم الهاتف أو واتساب
          أو البريد، هتظهر هنا وتتفعل المراسلة المباشرة. لحد ساعتها استخدم النموذج تحت بعد
          تفعيله.
        </p>

        {channels.length ? (
          <div className="grid sm:grid-cols-3 gap-4 mb-8">
            {channels.map((channel) => {
              const Icon = ICONS[channel.kind];
              return (
                <a
                  key={channel.kind}
                  href={channel.href}
                  className="legal-contact-tile"
                  target={channel.kind === "whatsapp" ? "_blank" : undefined}
                  rel={channel.kind === "whatsapp" ? "noreferrer" : undefined}
                >
                  <Icon size={20} className="text-violet" aria-hidden="true" />
                  <span className="font-bold text-ink">
                    {channel.kind === "whatsapp"
                      ? "راسلنا على واتساب"
                      : channel.kind === "email"
                        ? "ابعتلنا بريد"
                        : "اتصل بنا"}
                  </span>
                  <span
                    className="text-xs text-muted break-all"
                    dir={channel.kind === "phone" ? "ltr" : undefined}
                  >
                    {channel.label}
                  </span>
                </a>
              );
            })}
          </div>
        ) : (
          <p className="api-notice" role="status">
            <MessageCircle size={18} className="shrink-0" /> قنوات التواصل قيد التحديث — هتظهر هنا
            فور اعتماد البيانات الرسمية.
          </p>
        )}

        <section className="legal-prose">
          <h2 id="hours">ساعات العمل</h2>
          <p className="flex items-start gap-2">
            <Clock size={17} className="text-violet shrink-0 mt-1" aria-hidden="true" />
            <span>{brand?.hoursAr || "قيد التحديث."}</span>
          </p>

          <h2 id="address">العنوان</h2>
          <p className="flex items-start gap-2">
            <MapPin size={17} className="text-violet shrink-0 mt-1" aria-hidden="true" />
            <span>{brand?.address || "عنوان الورشة قيد التحديث."}</span>
          </p>

          <p className="text-sm text-muted">
            وقت الرد هيتحدد بعد اعتماد قنوات التواصل. مش بنطلب بيانات بطاقة بنكية عبر هذه الصفحة.
          </p>
        </section>

        <section className="mt-8 border border-line bg-paper-2 p-6 sm:p-8">
          <h2 className="font-display text-2xl text-ink">ابعت لنا رسالة</h2>
          <ContactForm whatsappHref={whatsapp} email={email} subject="رسالة من صفحة التواصل" />
        </section>
      </div>
    </div>
  );
}

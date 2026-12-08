import { Mail, MessageCircle, Phone } from "lucide-react";
import type { Brand } from "@/lib/api";
import { contactChannels } from "@/lib/legal";

const ICONS = {
  whatsapp: MessageCircle,
  email: Mail,
  phone: Phone,
} as const;

export function ContactCard({ brand }: { brand: Brand | null }) {
  const channels = contactChannels(brand);
  return (
    <aside className="legal-contact-card" aria-labelledby="legal-help-title">
      <h2 id="legal-help-title" className="font-display text-2xl text-ink">
        محتاج مساعدة؟
      </h2>
      <p className="text-sm text-muted mt-1">
        {channels.length
          ? "فريقنا هيرد عليك في أقرب وقت."
          : "قنوات التواصل الرسمية قيد التحديث — هتظهر هنا بعد اعتمادها."}
      </p>
      {channels.length ? (
        <div className="flex flex-wrap gap-3 mt-4">
          {channels.map((channel) => {
            const Icon = ICONS[channel.kind];
            return (
              <a
                key={channel.kind}
                href={channel.href}
                className="btn btn-outline btn-sm"
                target={channel.kind === "whatsapp" ? "_blank" : undefined}
                rel={channel.kind === "whatsapp" ? "noreferrer" : undefined}
              >
                <Icon size={16} aria-hidden="true" /> {channel.label}
              </a>
            );
          })}
        </div>
      ) : null}
      {brand?.hoursAr ? <p className="text-xs text-muted mt-4">{brand.hoursAr}</p> : null}
    </aside>
  );
}

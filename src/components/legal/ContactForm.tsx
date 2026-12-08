"use client";
import { useState, type FormEvent } from "react";
import { AlertTriangle, Send } from "lucide-react";

type Props = {
  whatsappHref: string;
  email: string;
  subject: string;
};

const SUBJECTS = ["استفسار", "طلب", "شكوى"] as const;

type ContactState = {
  name: string;
  phone: string;
  topic: (typeof SUBJECTS)[number];
  order: string;
  message: string;
};

export function ContactForm({ whatsappHref, email, subject }: Props) {
  const [form, setForm] = useState<ContactState>({ name: "", phone: "", topic: SUBJECTS[0], order: "", message: "" });
  const [error, setError] = useState<string | null>(null);
  const [channel, setChannel] = useState<"whatsapp" | "email" | null>(null);
  const [href, setHref] = useState<string>("");

  const hasChannel = Boolean(whatsappHref || email);

  function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setChannel(null);

    if (!/^01\d{9}$/.test(form.phone.trim())) {
      setError("رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 01.");
      return;
    }
    if (!hasChannel) {
      setError("مقدرناش نبعت رسالتك دلوقتي — قنوات التواصل قيد التحديث.");
      return;
    }

    const lines = [
      `${subject}: ${form.topic}`,
      `الاسم: ${form.name}`,
      `الموبايل: ${form.phone}`,
      form.order.trim() ? `رقم الطلب: ${form.order.trim()}` : "",
      "",
      form.message,
    ].filter(Boolean);
    const text = lines.join("\n");

    if (whatsappHref) {
      const url = `${whatsappHref}?text=${encodeURIComponent(text)}`;
      setChannel("whatsapp");
      setHref(url);
      window.open(url, "_blank", "noopener,noreferrer");
      return;
    }

    const url = `mailto:${email}?subject=${encodeURIComponent(`${subject} — ${form.topic}`)}&body=${encodeURIComponent(text)}`;
    setChannel("email");
    setHref(url);
    window.location.href = url;
  }

  return (
    <form onSubmit={submit} className="mt-6 grid gap-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-muted mb-2" htmlFor="contact-name">
            الاسم
          </label>
          <input
            id="contact-name"
            className="field"
            required
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-muted mb-2" htmlFor="contact-phone">
            الموبايل
          </label>
          <input
            id="contact-phone"
            className="field"
            dir="ltr"
            inputMode="tel"
            required
            placeholder="01xxxxxxxxx"
            value={form.phone}
            onChange={(event) => setForm({ ...form, phone: event.target.value })}
          />
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-muted mb-2" htmlFor="contact-topic">
            الموضوع
          </label>
          <select
            id="contact-topic"
            className="field"
            value={form.topic}
            onChange={(event) =>
              setForm({ ...form, topic: event.target.value as (typeof SUBJECTS)[number] })
            }
          >
            {SUBJECTS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-muted mb-2" htmlFor="contact-order">
            رقم الطلب (اختياري)
          </label>
          <input
            id="contact-order"
            className="field"
            dir="ltr"
            value={form.order}
            onChange={(event) => setForm({ ...form, order: event.target.value })}
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-bold text-muted mb-2" htmlFor="contact-message">
          الرسالة
        </label>
        <textarea
          id="contact-message"
          className="field min-h-[120px] resize-y"
          required
          value={form.message}
          onChange={(event) => setForm({ ...form, message: event.target.value })}
        />
      </div>

      {error ? (
        <p className="text-sm text-pink-deep flex items-start gap-2" role="alert">
          <AlertTriangle size={16} className="shrink-0 mt-0.5" /> {error}
        </p>
      ) : null}

      {channel ? (
        <p className="text-sm text-ok leading-relaxed" role="status">
          جهزنا رسالتك في {channel === "whatsapp" ? "واتساب" : "بريدك"} — كمّلها وأرسلها من هناك.{" "}
          <a href={href} target={channel === "whatsapp" ? "_blank" : undefined} rel="noreferrer" className="underline font-bold">
            افتح تاني
          </a>
        </p>
      ) : null}

      <button type="submit" className="btn btn-violet justify-self-start" disabled={!hasChannel}>
        <Send size={16} /> {hasChannel ? "ابعت" : "المراسلة قيد التفعيل"}
      </button>
      {!hasChannel ? (
        <p className="text-xs text-muted">قنوات التواصل قيد التحديث — النموذج هيشتغل أول ما تتضاف.</p>
      ) : null}
    </form>
  );
}

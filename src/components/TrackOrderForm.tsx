"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { errorMessage, trackOrder, type Brand, type Order } from "@/lib/api";
import { OrderDetails } from "./OrderDetails";
import { ApiNotice } from "./States";

export function TrackOrderForm({ brand }: { brand: Brand | null }) {
  const [number, setNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setOrder(null);
    try {
      setOrder(await trackOrder(number.trim(), phone.trim()));
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <form onSubmit={submit} className="bg-paper-2 border border-line p-6 sm:p-8 grid sm:grid-cols-[1fr_1fr_auto] gap-4 items-end mb-8">
        <div>
          <label htmlFor="track-number" className="block text-xs font-bold text-muted mb-2">رقم الطلب</label>
          <input id="track-number" required className="field" dir="ltr" placeholder="GS-1001" value={number} onChange={(event) => setNumber(event.target.value)} />
        </div>
        <div>
          <label htmlFor="track-phone" className="block text-xs font-bold text-muted mb-2">رقم الموبايل</label>
          <input id="track-phone" required className="field" dir="ltr" pattern="01[0125][0-9]{8}" title="رقم موبايل مصري صحيح" placeholder="01xxxxxxxxx" value={phone} onChange={(event) => setPhone(event.target.value)} />
        </div>
        <button type="submit" disabled={loading} className="btn-primary justify-center disabled:opacity-60">
          <Search size={18} />
          {loading ? "جارٍ البحث..." : "تتبّع"}
        </button>
      </form>

      {error ? (
        <div>
          <ApiNotice message={error} />
          <p className="text-sm text-muted -mt-3 mb-6">
            راجع رقم الطلب والموبايل اللي استخدمته في الطلب، أو{" "}
            <Link href="/contact" className="underline font-bold text-ink">
              تواصل معنا
            </Link>
            .
          </p>
        </div>
      ) : null}
      {order ? <OrderDetails order={order} brand={brand} /> : null}
    </div>
  );
}

import Link from "next/link";
import { CheckCircle2, MapPin, Phone, Truck } from "lucide-react";
import { formatPrice, type Brand, type Order } from "@/lib/api";

const statusLabels: Record<string, string> = {
  new: "جديد",
  confirmed: "مؤكد",
  printing: "قيد الطباعة",
  ready: "جاهز",
  shipped: "تم الشحن",
  delivered: "تم التسليم",
  cancelled: "ملغي",
};

const paymentLabels: Record<string, string> = {
  cod: "الدفع عند الاستلام",
  instapay: "تحويل إنستاباي",
  paid: "مدفوع",
  due_on_delivery: "مستحق عند الاستلام",
  awaiting_transfer: "في انتظار التحويل",
  refunded: "مسترد",
};

export function OrderDetails({ order, brand }: { order: Order; brand: Brand | null }) {
  const label = brand?.currencyLabel || "ج.م";
  return (
    <div className="space-y-6">
      <div className="bg-ink text-paper p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-gold font-display font-bold text-sm tracking-widest mb-2"> رقم الطلب</p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold" dir="ltr">{order.number}</h1>
        </div>
        <div className="text-left">
          <span className="stamp text-gold border-gold text-sm">{statusLabels[order.status] || order.status}</span>
          <p className="text-paper/60 text-sm mt-3">{new Date(order.createdAt).toLocaleDateString("ar-EG")}</p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <div className="border border-line bg-paper-2 p-6">
          <h2 className="font-display font-bold text-lg text-ink mb-4">العميل</h2>
          <p className="text-sm text-muted mb-2 flex items-center gap-2"><CheckCircle2 size={16} className="text-pink-deep" />{order.customer.name}</p>
          <p className="text-sm text-muted flex items-center gap-2" dir="ltr"><Phone size={16} className="text-pink-deep" />{order.customer.phone}</p>
          {order.customer.email ? <p className="text-sm text-muted mt-2" dir="ltr">{order.customer.email}</p> : null}
        </div>
        <div className="border border-line bg-paper-2 p-6">
          <h2 className="font-display font-bold text-lg text-ink mb-4">التوصيل</h2>
          <p className="text-sm text-muted mb-2 flex items-center gap-2"><MapPin size={16} className="text-pink-deep" />{order.address.governorateNameAr || order.address.governorate}</p>
          {order.address.city ? <p className="text-sm text-muted mb-2">{order.address.city}</p> : null}
          {order.address.line ? <p className="text-sm text-muted">{order.address.line}</p> : null}
          {order.address.etaAr ? <p className="text-xs text-muted mt-3 flex items-center gap-2"><Truck size={14} />{order.address.etaAr}</p> : null}
        </div>
      </div>

      <div className="border border-line bg-white">
        <div className="p-6 border-b border-line">
          <h2 className="font-display font-bold text-lg text-ink">المنتجات</h2>
        </div>
        <div className="divide-y divide-line">
          {order.items.map((item) => (
            <div key={item.id} className="p-6 flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-bold text-ink">{item.nameAr}</p>
                <p className="text-sm text-muted mt-1">الكمية: {item.qty} · {item.fulfillment === "pod" ? "طباعة حسب الطلب" : "جاهز"}</p>
                {item.snapshot?.size ? <p className="text-xs text-muted mt-1">{item.snapshot.size.labelAr}</p> : null}
                {item.snapshot?.text ? <p className="text-xs text-muted mt-1">الطباعة: {item.snapshot.text}</p> : null}
              </div>
              <p className="font-bold text-ink">{formatPrice(item.lineTotal, order.currency)}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="border border-line bg-paper-2 p-6 sm:p-8">
        <h2 className="font-display font-bold text-lg text-ink mb-5">ملخص المبلغ</h2>
        <div className="space-y-3 text-[15px]">
          <div className="flex justify-between"><span className="text-muted">المجموع الفرعي</span><span>{formatPrice(order.subtotal, order.currency)}</span></div>
          {order.discount ? <div className="flex justify-between"><span className="text-muted">الخصم</span><span className="text-pink-deep">-{formatPrice(order.discount, order.currency)}</span></div> : null}
          <div className="flex justify-between"><span className="text-muted">الشحن</span><span>{formatPrice(order.shipping, order.currency)}</span></div>
          <div className="flex justify-between font-extrabold text-lg border-t border-line pt-4"><span>الإجمالي</span><span>{formatPrice(order.total, order.currency)}</span></div>
          <p className="text-xs text-muted">طريقة الدفع: {paymentLabels[order.paymentMethod] || order.paymentMethod} · {paymentLabels[order.paymentStatus] || order.paymentStatus}</p>
        </div>
      </div>

      {order.events?.length ? (
        <div className="border border-line bg-white p-6 sm:p-8">
          <h2 className="font-display font-bold text-lg text-ink mb-5">حالة الطلب</h2>
          <div className="space-y-3">
            {order.events.map((event, i) => (
              <div key={`${event.status}-${i}`} className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-pink-deep mt-2 shrink-0" />
                <div>
                  <p className="font-semibold text-ink">{statusLabels[event.status] || event.status}</p>
                  {event.note ? <p className="text-sm text-muted">{event.note}</p> : null}
                  <p className="text-xs text-muted">{new Date(event.createdAt).toLocaleString("ar-EG")}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3 pt-2">
        <Link href="/products" className="btn-outline inline-flex">تابع التسوق</Link>
        <Link href="/orders/track" className="btn-primary inline-flex">تتبّع طلب آخر</Link>
      </div>
      <p className="text-xs text-muted">العملة: {label}</p>
    </div>
  );
}

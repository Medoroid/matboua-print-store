import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const DATA_FILE = path.join(process.cwd(), "data", "orders.json");

async function readOrders() {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const orders = await readOrders();
    const order = {
      id: "ord_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      createdAt: new Date().toISOString(),
      status: "new",
      ...body,
    };
    orders.unshift(order);
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(orders, null, 2), "utf-8");
    return NextResponse.json({ ok: true, orderId: order.id });
  } catch (e) {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }
}

export async function GET() {
  // في الإنتاج: احمِ هذا المسار بمصادقة
  const orders = await readOrders();
  return NextResponse.json({ count: orders.length, orders: orders.slice(0, 50) });
}
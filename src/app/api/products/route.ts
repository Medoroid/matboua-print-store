import { NextResponse } from "next/server";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "https://galaxy-store-api.vercel.app").replace(/\/$/, "");

/** Kept as a thin proxy so no page reads the old static catalog. */
export async function GET(request: Request) {
  const { search } = new URL(request.url);
  try {
    const response = await fetch(`${API_BASE}/api/products${search ? `?${search}` : ""}`, {
      cache: "no-store",
    });
    const payload = await response.json().catch(() => null);
    return NextResponse.json(payload, { status: response.status });
  } catch {
    return NextResponse.json({ error: "products unavailable" }, { status: 502 });
  }
}

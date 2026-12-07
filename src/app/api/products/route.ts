import { NextResponse } from "next/server";
import { products, categories } from "@/lib/data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const id = searchParams.get("id");

  if (id) {
    const p = products.find((x) => x.id === id || x.slug === id);
    if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(p);
  }
  const list = category ? products.filter((p) => p.category === category) : products;
  return NextResponse.json({ products: list, categories });
}
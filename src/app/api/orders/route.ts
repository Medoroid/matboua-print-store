import { NextResponse } from "next/server";

/**
 * This route used to persist orders to a JSON file and expose every order
 * (customer name / phone / address) on GET. Vercel's filesystem is read-only,
 * so writes failed while the UI still showed a fake success, and the public
 * GET leaked personal data. Orders are now created through the real backend
 * (carts → quote → checkout), so this local route is retired on purpose.
 */
function retired() {
  return NextResponse.json(
    { ok: false, error: "This endpoint is retired. Use the store checkout." },
    { status: 410 },
  );
}

export async function GET() {
  return retired();
}

export async function POST() {
  return retired();
}

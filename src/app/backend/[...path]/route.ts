import type { NextRequest } from "next/server";
import { API_BASE } from "@/lib/api";

export const dynamic = "force-dynamic";

const requestHeadersToDrop = new Set([
  "host",
  "connection",
  "content-length",
  "accept-encoding",
  "origin",
  "referer",
  "cookie",
  "sec-fetch-site",
  "sec-fetch-mode",
  "sec-fetch-dest",
]);

const responseHeadersToDrop = new Set([
  "content-encoding",
  "content-length",
  "transfer-encoding",
  "connection",
  "keep-alive",
]);

async function forward(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const target = new URL(`${API_BASE}/${path.join("/")}`);
  target.search = request.nextUrl.search;

  const headers = new Headers();
  request.headers.forEach((value, key) => {
    if (!requestHeadersToDrop.has(key.toLowerCase())) headers.set(key, value);
  });

  const method = request.method.toUpperCase();
  const mayHaveBody = method !== "GET" && method !== "HEAD";

  let response: Response;
  try {
    response = await fetch(target, {
      method,
      headers,
      body: mayHaveBody ? await request.arrayBuffer() : undefined,
      cache: "no-store",
      redirect: "manual",
    });
  } catch {
    return Response.json(
      { error: { code: "INTERNAL", message: "تعذّر الوصول لخدمة المتجر، حاول مرة أخرى." } },
      { status: 502 },
    );
  }

  const outHeaders = new Headers();
  response.headers.forEach((value, key) => {
    if (!responseHeadersToDrop.has(key.toLowerCase())) outHeaders.set(key, value);
  });

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: outHeaders,
  });
}

export const GET = forward;
export const POST = forward;
export const PUT = forward;
export const PATCH = forward;
export const DELETE = forward;
export const OPTIONS = forward;

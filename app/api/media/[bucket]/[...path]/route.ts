import { NextResponse } from "next/server";

import {
  getSupabasePublicObjectUrl,
  STORAGE_MEDIA_BUCKETS,
} from "@/lib/storage/media-url";

type MediaRouteProps = {
  params: Promise<{ bucket: string; path: string[] }>;
};

export async function GET(_request: Request, { params }: MediaRouteProps) {
  const { bucket: rawBucket, path: rawPath } = await params;
  const bucket = decodeURIComponent(rawBucket);
  const objectPath = rawPath.map((segment) => decodeURIComponent(segment)).join("/");

  if (!STORAGE_MEDIA_BUCKETS.has(bucket) || !objectPath || objectPath.includes("..")) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const directUrl = getSupabasePublicObjectUrl(bucket, objectPath);

  if (!directUrl) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Repassa os bytes em vez de redirecionar: a CDN da Vercel guarda a resposta
  // (path com timestamp + uuid nunca muda) e o Supabase só entrega no 1º acesso.
  const upstream = await fetch(directUrl);

  if (!upstream.ok || !upstream.body) {
    // Supabase responde 400 pra objeto inexistente. Sem Cache-Control: falha
    // passageira não fica presa na CDN.
    return new Response(null, { status: upstream.status < 500 ? 404 : 502 });
  }

  return new Response(upstream.body, {
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
}

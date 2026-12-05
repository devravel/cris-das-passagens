import { normalizeBlogImageUrl } from "@/lib/blog/image-url";
import { getStorageMediaProxyPath, resolveStorageImageSrc } from "@/lib/storage/media-url";

/** Foto do Storage sai pelo /api/media (cache da CDN da Vercel), não direto do Supabase. */
export function resolvePublicImageSrc(src: string): string {
  if (src.startsWith("blob:") || src.startsWith("data:")) {
    return src;
  }

  const resolved = resolveStorageImageSrc(normalizeBlogImageUrl(src));
  return getStorageMediaProxyPath(resolved) ?? resolved;
}

export function isOptimizableRemoteImage(src: string): boolean {
  try {
    const hostname = new URL(src).hostname;
    return (
      hostname === "images.unsplash.com" ||
      hostname.endsWith(".supabase.co") ||
      hostname.endsWith(".googleusercontent.com")
    );
  } catch {
    return false;
  }
}

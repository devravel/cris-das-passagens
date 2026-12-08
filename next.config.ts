import type { NextConfig } from "next";

import { BLUE_FRIDAY_CAMPAIGN_ENABLED } from "./config/blue-friday-campaign";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    serverActions: {
      bodySizeLimit: "4mb",
    },
  },
  images: {
    // Otimizador da Vercel desligado: a cota do Hobby (5 mil transformações/mês)
    // estourou em 12/2026 e toda imagem fora do cache passou a voltar 402.
    // Upload já sai em webp 1600px (compress-image.ts); fotos do Storage passam
    // por /api/media com cache de CDN, pra não gastar o egress do Supabase.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "*.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
      // Feed do Instagram via Behold (posts em behold.pictures, perfil em cdn2.)
      {
        protocol: "https",
        hostname: "behold.pictures",
      },
      {
        protocol: "https",
        hostname: "*.behold.pictures",
      },
    ],
    // WebP primeiro — AVIF é mais lento de gerar no otimizador em cold start.
    formats: ["image/webp"],
    // 92 é só pra hero (ilustração com linha fina fica mole em 75).
    qualities: [75, 92],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  async redirects() {
    return [
      {
        source: "/favicon.ico",
        destination: "/icon.png",
        permanent: true,
      },
      // Link da campanha circulou (grupo VIP, Instagram): sem a campanha, cai na home, não no 404.
      // Temporário: a página pode voltar (ou apontar pra Blue Ofertas).
      ...(BLUE_FRIDAY_CAMPAIGN_ENABLED
        ? []
        : [{ source: "/blue-friday", destination: "/", permanent: false }]),
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

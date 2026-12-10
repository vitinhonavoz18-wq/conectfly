import type { NextConfig } from "next";

/**
 * Site 100% estático (pasta `out/`): pode ser publicado na Cloudflare Pages,
 * Vercel, Netlify ou qualquer hospedagem simples, sem servidor.
 * As imagens já são entregues otimizadas (WebP em 600px e 1200px),
 * por isso o otimizador automático do Next fica desligado.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;

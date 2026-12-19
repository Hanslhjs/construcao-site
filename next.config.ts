import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "true";
const repo = process.env.PAGES_REPO || "construcao-site";
const isUserSite = repo.toLowerCase().endsWith(".github.io");
const basePath = isGithubPages && !isUserSite ? `/${repo}` : "";
const isDev = process.env.NODE_ENV !== "production";

// Headers de segurança. O export estático (GitHub Pages) não suporta headers(),
// então eles só são aplicados quando há servidor Node.
const contentSecurityPolicy = [
  "default-src 'self'",
  // Next injeta scripts inline de hidratação; em dev o Turbopack também usa eval.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  // Imagens de notícias podem apontar para URLs externas (https/http).
  "img-src 'self' data: blob: https: http:",
  "font-src 'self' data:",
  // Em dev o HMR usa WebSocket (ws://localhost:3000).
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(!isDev && !isGithubPages
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  // Export estǭtico (necessǭrio para GitHub Pages).
  output: isGithubPages ? "export" : undefined,
  // Sem otimizador de imagens no export estǭtico.
  // WebP em qualidade 90 no hero (sem AVIF, que suavizava os recortes);
  // mantém os deviceSizes padrão (inclui 2048/3840) para telas retina.
  images: {
    unoptimized: isGithubPages,
    formats: ['image/webp'],
    qualities: [75, 90],
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: '**' },
    ],
  },
  basePath,
  assetPrefix: basePath || undefined,
  trailingSlash: true,
  // cacheComponents e partialPrefetching desabilitados para compatibilidade com rotas dinâmicas
  cacheComponents: false,
  partialPrefetching: false,
  devIndicators: false,
  experimental: {
    // Contorna o bug do Next 16.4 (vercel/next.js#100251 / #100267):
    // com o cache persistente do Turbopack, reiniciar o `next dev` com abas
    // abertas faz todas elas recarregarem em loop.
    turbopackFileSystemCacheForDev: false,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  ...(isGithubPages
    ? {}
    : {
        async headers() {
          return [
            {
              source: "/:path*",
              headers: securityHeaders,
            },
          ];
        },
      }),
};

export default nextConfig;
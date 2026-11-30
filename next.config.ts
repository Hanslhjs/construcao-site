import type { NextConfig } from "next";

// GitHub Pages serve o projeto em https://<user>.github.io/<repo>/.
// Quando o repositório é do tipo <user>.github.io, o site fica na raiz
// e o basePath deve ficar vazio.
const isGithubPages = process.env.GITHUB_PAGES === "true";
const repo = process.env.PAGES_REPO || "construcao-site";
const isUserSite = repo.toLowerCase().endsWith(".github.io");
const basePath = isGithubPages && !isUserSite ? `/${repo}` : "";

const nextConfig: NextConfig = {
  // Export estático (necessário para GitHub Pages).
  output: isGithubPages ? "export" : undefined,
  // Sem otimizador de imagens no export estático.
  images: { unoptimized: isGithubPages },
  basePath,
  assetPrefix: basePath || undefined,
  trailingSlash: true,
  // cacheComponents é incompatível com output: "export".
  cacheComponents: isGithubPages ? false : true,
  partialPrefetching: isGithubPages ? false : true,
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

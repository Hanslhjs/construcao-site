// Pós-processamento do export estático para GitHub Pages.
//
// O Next.js aplica o basePath em links, chunks e fontes, mas NÃO aplica em:
//   - imagens de `public/` usadas via <Image> com `unoptimized`
//   - `url(...)` absolutos dentro do CSS
//
// Como o Pages serve o projeto em /<repo>/, este script prefixa esses
// caminhos em todos os arquivos gerados. Uso:
//   PAGES_BASE_PATH=/construcao-site node scripts/prefix-pages-assets.mjs

import { readdirSync, readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { join, extname, relative } from "node:path";

const OUT_DIR = "out";
const PUBLIC_DIR = "public";
const basePath = process.env.PAGES_BASE_PATH || "";

if (!existsSync(OUT_DIR)) {
  console.error(`[prefix-pages] Pasta "${OUT_DIR}" não encontrada. Rode o build antes.`);
  process.exit(1);
}

if (!basePath) {
  console.log("[prefix-pages] PAGES_BASE_PATH vazio — nada a fazer.");
  process.exit(0);
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Lista todos os arquivos de public/ como caminhos absolutos de URL. */
function listPublicAssets() {
  const assets = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) {
        walk(full);
      } else {
        const rel = relative(PUBLIC_DIR, full).split("\\").join("/");
        assets.push("/" + rel);
      }
    }
  };
  walk(PUBLIC_DIR);
  return assets;
}

const assets = listPublicAssets().sort((a, b) => b.length - a.length);

// Um asset só é substituído quando começa um caminho "de verdade":
// não pode estar precedido por caractere de path (\w . / -), o que evita
// casar /logo.svg dentro de /hero/v2/logo.svg e evita duplo prefixo.
const patterns = assets.map((asset) => ({
  re: new RegExp("(?<![\\w./-])" + escapeRe(asset), "g"),
  to: basePath + asset,
}));

const TEXT_EXTS = new Set([".html", ".css", ".js", ".mjs", ".json", ".txt", ".xml", ".svg"]);
let changedFiles = 0;
let totalReplacements = 0;

function processFile(file) {
  if (!TEXT_EXTS.has(extname(file))) return;
  const original = readFileSync(file, "utf8");
  let content = original;
  for (const { re, to } of patterns) {
    content = content.replace(re, to);
  }
  if (content !== original) {
    writeFileSync(file, content);
    changedFiles += 1;
    const diff = content.length - original.length;
    if (diff > 0) totalReplacements += Math.round(diff / basePath.length);
  }
}

const walkOut = (dir) => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walkOut(full);
    else processFile(full);
  }
};

walkOut(OUT_DIR);

// Garante que o Pages não tente processar com Jekyll (ignora _next/).
writeFileSync(join(OUT_DIR, ".nojekyll"), "");

console.log(
  `[prefix-pages] basePath="${basePath}" — ${changedFiles} arquivo(s) atualizados.`
);

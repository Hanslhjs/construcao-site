// Extrai o logo (grupo vetorial) do Hero+Header.svg e gera public/hero/v2/logo.svg
// Uso: node scripts/extract-logo.mjs "C:/Users/HanZ/Pictures/Hero+Header.svg"
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const src = resolve(process.argv[2] ?? "C:/Users/HanZ/Pictures/Hero+Header.svg");
const out = resolve("public/hero/v2/logo.svg");
const svg = readFileSync(src, "utf8");

const marker = 'clip-path="url(#clip0_51_235)"';
const at = svg.indexOf(marker);
if (at < 0) throw new Error("marcador do logo não encontrado");

const start = svg.lastIndexOf("<g", at);
if (start < 0) throw new Error("início do grupo não encontrado");

// acha o </g> correspondente contando aninhamento
let depth = 0;
let i = start;
let end = -1;
while (i < svg.length) {
  const open = svg.indexOf("<g", i);
  const close = svg.indexOf("</g>", i);
  if (close < 0) break;
  if (open >= 0 && open < close) {
    const tagEnd = svg.indexOf(">", open);
    if (svg[tagEnd - 1] !== "/") depth += 1;
    i = tagEnd + 1;
  } else {
    depth -= 1;
    i = close + 4;
    if (depth === 0) {
      end = i;
      break;
    }
  }
}
if (end < 0) throw new Error("fechamento do grupo não encontrado");

let group = svg.slice(start, end);
// clip0 é só o recorte da faixa do header — desnecessário aqui.
group = group.replace(/\s*clip-path="url\(#clip0_51_235\)"/g, "");

// Resolve as definições referenciadas (clipPath/mask/filter) que ficaram fora do grupo.
const defs = [];
const refs = new Set([...group.matchAll(/url\(#([\w-]+)\)/g)].map((m) => m[1]));
for (const id of refs) {
  for (const tag of ["clipPath", "linearGradient", "radialGradient", "filter", "pattern"]) {
    const open = `<${tag} id="${id}"`;
    const at = svg.indexOf(open);
    if (at < 0) continue;
    const closeTag = `</${tag}>`;
    const close = svg.indexOf(closeTag, at);
    defs.push(svg.slice(at, close + closeTag.length));
    break;
  }
}

const vb = "177.5 -0.5 271.2 112.1";
const doc =
  `<svg width="271.2" height="112.1" viewBox="${vb}" fill="none" xmlns="http://www.w3.org/2000/svg">\n` +
  (defs.length ? `<defs>\n${defs.join("\n")}\n</defs>\n` : "") +
  group +
  "\n</svg>\n";

writeFileSync(out, doc, "utf8");
console.log(`logo.svg: ${doc.length} bytes, ${defs.length} defs`);

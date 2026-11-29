// Gera os assets do hero v2 a partir das imagens extraídas do Hero+Header.svg.
// Uso: node scripts/build-hero-assets.mjs
//
// O SVG original usa <pattern> com recortes específicos. Aqui aplicamos os
// mesmos recortes e convertemos para WebP, deixando cada camada pronta para
// ser posicionada via CSS (left/top/width/aspect-ratio + transform).

import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";

const SRC = path.join(os.tmpdir(), "hero-new");
const OUT = path.resolve("public/hero/v2");

await fs.mkdir(OUT, { recursive: true });

async function toWebp(name, { extract, resize } = {}) {
  const input = path.join(SRC, name);
  let img = sharp(input);
  if (extract) img = img.extract(extract);
  if (resize) img = img.resize(resize);
  const outName = name.replace(/\.png$/i, ".webp");
  const outPath = path.join(OUT, outName);
  await img.webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(outPath);
  const meta = await sharp(outPath).metadata();
  const { size } = await fs.stat(outPath);
  console.log(
    `${name.padEnd(12)} -> ${outName.padEnd(12)} ${String(meta.width).padStart(4)}x${String(meta.height).padEnd(4)} ${(size / 1024).toFixed(0)} KB`,
  );
}

// image0 — megafone (sem recorte)
await toWebp("image0.png");
// image1 — fita/partitura ondulada (sem recorte)
await toWebp("image1.png");
// image2 — papel rasgado atrás de "Constrói" (redimensiona para uso como fundo)
await toWebp("image2.png", { resize: { width: 800 } });
// image3 — partitura dobrada (sem recorte)
await toWebp("image3.png");
// image4 — foto sépia; pattern mostra os 485px de cima (493x713 -> 493x485)
await toWebp("image4.png", {
  extract: { left: 0, top: 0, width: 493, height: 485 },
});
// image5 — vinil; pattern mostra os 343px de cima (617x616 -> 617x343)
await toWebp("image5.png", {
  extract: { left: 0, top: 0, width: 617, height: 343 },
});
// image6 — retrato; pattern recorta 804x757 a partir de (888, 323)
await toWebp("image6.png", {
  extract: { left: 888, top: 323, width: 804, height: 757 },
});
// image7 — papel rasgado branco (sem recorte)
await toWebp("image7.png");

console.log("OK ->", OUT);

import { readFileSync } from 'fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

// Regenera public/hero/v2/*.webp a partir dos rasters originais (PNG, sem
// perdas) embutidos em out/__reference.svg, mantendo EXATAMENTE os mesmos
// recortes do scripts/build-hero-assets.mjs, porém com qualidade alta.
// Uso: node scripts/regenerate-hero-hq.mjs

const svg = readFileSync('out/__reference.svg', 'utf-8');
const tags = svg.match(/<image\b[^>]*>/g) || [];

const buffers = [];
for (const tag of tags) {
  const href = (tag.match(/href="([^"]*)"/) || tag.match(/xlink:href="([^"]*)"/) || [])[1];
  if (!href || !href.startsWith('data:image')) continue;
  const m = href.match(/^data:image\/[a-zA-Z0-9.+-]+;base64,(.*)$/s);
  if (!m) continue;
  buffers.push(Buffer.from(m[1], 'base64'));
}
if (buffers.length < 8) throw new Error(`Esperava 8 rasters, achei ${buffers.length}`);

const jobs = [
  { name: 'image0', idx: 0 },
  { name: 'image1', idx: 1 },
  { name: 'image2', idx: 2, resize: { width: 1200 } },
  { name: 'image3', idx: 3 },
  { name: 'image4', idx: 4, extract: { left: 0, top: 0, width: 493, height: 485 } },
  { name: 'image5', idx: 5, extract: { left: 0, top: 0, width: 617, height: 343 } },
  { name: 'image6', idx: 6, extract: { left: 888, top: 323, width: 804, height: 757 } },
  { name: 'image7', idx: 7 },
];

const outDir = path.resolve('public/hero/v2');
await fs.mkdir(outDir, { recursive: true });

let total = 0;
for (const job of jobs) {
  let img = sharp(buffers[job.idx]);
  if (job.extract) img = img.extract(job.extract);
  if (job.resize) img = img.resize(job.resize);
  const out = path.join(outDir, `${job.name}.webp`);
  await img.webp({ quality: 95, alphaQuality: 100, effort: 6 }).toFile(out);
  const meta = await sharp(out).metadata();
  const { size } = await fs.stat(out);
  total += size;
  console.log(`${job.name}`.padEnd(10), `${meta.width}x${meta.height}`.padEnd(10), `${(size / 1024).toFixed(0)} KB`);
}
console.log('Total:', (total / 1024).toFixed(0), 'KB');

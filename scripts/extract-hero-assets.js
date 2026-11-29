const fs = require('fs');
const sharp = require('sharp');
const path = require('path');

const svg = fs.readFileSync('C:/Users/HanZ/Pictures/Hero.svg', 'utf8');
const re = /<image id="(image\d+)_48_68" width="(\d+)" height="(\d+)"[^>]*?base64,([^"]+)"/g;

const outDir = 'public/hero';
fs.mkdirSync(outDir, { recursive: true });

let m, count = 0;
const promises = [];
while ((m = re.exec(svg)) !== null) {
  const [, id, w, h, b64] = m;
  const buf = Buffer.from(b64, 'base64');
  const outPath = path.join(outDir, id + '.webp');
  const p = sharp(buf)
    .trim()
    .resize({ width: Math.min(parseInt(w)*2, 1200), withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(outPath)
    .then(info => console.log(id, info.width + 'x' + info.height, (info.size/1024).toFixed(1) + ' KB'))
    .catch(err => console.error(id, err.message));
  promises.push(p);
  count++;
}

Promise.all(promises).then(() => console.log('Total:', count));
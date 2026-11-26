const fs = require("fs");

const files = [
  "public/logo.svg",
  "public/assinatura-horizontal.svg",
  "public/wordmark.svg",
];

for (const file of files) {
  let svg = fs.readFileSync(file, "utf8");
  svg = svg.replace(/<path(?![^>]*\bfill=)/g, '<path fill="#F7F1E6"');
  fs.writeFileSync(file, svg);
  console.log("ok", file);
}

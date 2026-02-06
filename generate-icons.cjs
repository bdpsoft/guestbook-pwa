const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

// putanja do SVG
const svgPath = path.join(__dirname, "book.svg");
const svg = fs.readFileSync(svgPath, "utf-8");

// folder za ikone
const outDir = path.join(__dirname, "public");
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

// lista ikona koje želimo
const icons = [
  { size: 192, name: "icon-192.png", maskable: false },
  { size: 512, name: "icon-512.png", maskable: false },
  { size: 512, name: "icon-maskable.png", maskable: true }
];

// generisanje
icons.forEach(icon => {
  sharp(Buffer.from(svg))
    .resize(icon.size, icon.size)
    .png()
    .toFile(path.join(outDir, icon.name))
    .then(() => {
      console.log(`✔ Ikona generisana: ${icon.name}`);
    })
    .catch(err => console.error(err));
});

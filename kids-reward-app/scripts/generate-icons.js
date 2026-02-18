/**
 * Generates PWA icons and iOS splash screens as SVGs converted to PNG using sharp.
 * Run with: node scripts/generate-icons.js
 */
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const publicDir = path.join(__dirname, "../public");
const splashDir = path.join(publicDir, "splash");
if (!fs.existsSync(splashDir)) fs.mkdirSync(splashDir, { recursive: true });

function iconSvg(size) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#6C63FF"/>
      <stop offset="100%" style="stop-color:#FF6B6B"/>
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${size * 0.2}" ry="${size * 0.2}" fill="url(#bg)"/>
  <text x="${size / 2}" y="${size * 0.62}" font-size="${size * 0.55}" text-anchor="middle" font-family="serif">⭐</text>
</svg>`;
}

function splashSvg(w, h) {
  const starSize = Math.min(w, h) * 0.22;
  const cx = w / 2;
  const cy = h / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#6C63FF"/>
      <stop offset="100%" style="stop-color:#3498DB"/>
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <text x="${cx}" y="${cy - starSize * 0.1}" font-size="${starSize}" text-anchor="middle" font-family="serif">⭐</text>
  <text x="${cx}" y="${cy + starSize * 0.75}" font-size="${Math.min(w,h)*0.075}" font-weight="bold" text-anchor="middle" font-family="sans-serif" fill="white">KidStars</text>
  <text x="${cx}" y="${cy + starSize * 1.1}" font-size="${Math.min(w,h)*0.038}" text-anchor="middle" font-family="sans-serif" fill="rgba(255,255,255,0.8)">Good habits, great rewards!</text>
</svg>`;
}

// Write SVGs directly (they work as icons too, and can be referenced in manifest for many browsers)
// Also write PNG versions using sharp if available, else keep SVG

let sharpAvailable = false;
try {
  require.resolve("sharp");
  sharpAvailable = true;
} catch (e) {}

async function writeAsset(svgContent, outPathBase) {
  const svgPath = outPathBase + ".svg";
  fs.writeFileSync(svgPath, svgContent);

  if (sharpAvailable) {
    const sharp = require("sharp");
    const match = svgContent.match(/width="(\d+)" height="(\d+)"/);
    const w = parseInt(match[1]);
    const h = parseInt(match[2]);
    await sharp(Buffer.from(svgContent)).resize(w, h).png().toFile(outPathBase + ".png");
    fs.unlinkSync(svgPath);
    console.log(`✅ ${path.basename(outPathBase)}.png`);
  } else {
    // Rename svg to png path for manifest compatibility note
    console.log(`✅ ${path.basename(outPathBase)}.svg (PNG not available without sharp)`);
  }
}

async function main() {
  const ext = sharpAvailable ? "png" : "svg";

  // Icons
  for (const size of [192, 512]) {
    const outBase = path.join(publicDir, `icon-${size}`);
    await writeAsset(iconSvg(size), outBase);
  }

  // Splash screens
  const splashSizes = [
    [1290, 2796],
    [1179, 2556],
    [1284, 2778],
    [1170, 2532],
    [750, 1334],
  ];
  for (const [w, h] of splashSizes) {
    const outBase = path.join(splashDir, `splash-${w}x${h}`);
    await writeAsset(splashSvg(w, h), outBase);
  }

  // Update manifest to use correct extension
  const manifestPath = path.join(publicDir, "manifest.json");
  let manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  manifest.icons = manifest.icons.map((icon) => ({
    ...icon,
    src: icon.src.replace(/\.(png|svg)$/, `.${ext}`),
  }));
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  // Update index.html apple-touch-icon references
  const htmlPath = path.join(publicDir, "index.html");
  let html = fs.readFileSync(htmlPath, "utf8");
  html = html.replace(/icon-192\.png/g, `icon-192.${ext}`);
  html = html.replace(/splash\/(splash-[^"]+)\.png/g, `splash/$1.${ext}`);
  fs.writeFileSync(htmlPath, html);

  console.log(`\nAll PWA assets generated as .${ext}!`);
}

main().catch(console.error);

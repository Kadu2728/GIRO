// Gera os ícones do PWA (PNG) a partir do mark do GIRO.
// Uso: node scripts/gen-icons.mjs
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pub = join(root, "public");

// Glyph "giro" (setas circulares, base lucide RefreshCw), branco sobre gradiente.
const glyph = `
  <g transform="translate(128,128) scale(10.6667)" fill="none" stroke="#fff"
     stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/>
    <path d="M21 3v5h-5"/>
    <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/>
    <path d="M8 16H3v5"/>
  </g>`;

function svg({ size = 512, radius = 112, bleed = false } = {}) {
  // maskable (bleed): fundo cheio e glyph menor (safe zone). normal: cantos arredondados.
  const scale = bleed ? 0.62 : 1;
  const inner = bleed
    ? `<rect width="512" height="512" fill="url(#g)"/>`
    : `<rect x="8" y="8" width="496" height="496" rx="${radius}" fill="url(#g)"/>`;
  const glyphWrap = bleed
    ? `<g transform="translate(256,256) scale(${scale}) translate(-256,-256)">${glyph}</g>`
    : glyph;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#12b886"/>
        <stop offset="100%" stop-color="#0ca678"/>
      </linearGradient>
    </defs>
    ${inner}
    ${glyphWrap}
  </svg>`;
}

const targets = [
  { file: "icon-192.png", size: 192, opts: {} },
  { file: "icon-512.png", size: 512, opts: {} },
  { file: "icon-maskable-512.png", size: 512, opts: { bleed: true } },
  { file: "apple-icon.png", size: 180, opts: {} },
  { file: "favicon-32.png", size: 32, opts: {} },
];

await mkdir(pub, { recursive: true });
for (const t of targets) {
  const buf = Buffer.from(svg({ size: t.size, ...t.opts }));
  await sharp(buf).png().toFile(join(pub, t.file));
  console.log("✓", t.file);
}
// SVG mestre (favicon vetorial em app/icon.svg é criado à parte).
await writeFile(join(pub, "icon.svg"), svg({ size: 512 }));
console.log("✓ icon.svg");

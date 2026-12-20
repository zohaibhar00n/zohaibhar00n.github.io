// Makes public/og-image.png (social sharing preview), public/favicon.svg and
// public/apple-touch-icon.png from the name in src/data/profile.yaml.
// Run again after changing the name or headline: npm run og
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as yaml from 'js-yaml';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const profile = yaml.load(fs.readFileSync(path.join(root, 'src/data/profile.yaml'), 'utf8')).main;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const initials = profile.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();

function contours(seed, w, h, n = 14) {
  const rand = (k) => { const x = Math.sin(k * 9301 + seed * 49297) * 233280; return x - Math.floor(x); };
  let out = '';
  for (let c = 0; c < 3; c++) {
    const cx = 150 + rand(c + 1) * (w - 300), cy = 80 + rand(c + 11) * (h - 160), a = 0.08 + rand(c + 21) * 0.1, p = rand(c + 31) * 6.28;
    for (let k = 1; k <= n; k++) {
      const r = k * (26 + c * 6);
      const pts = [];
      for (let s = 0; s <= 120; s++) {
        const t = (s / 120) * Math.PI * 2;
        const rr = r * (1 + a * Math.sin(3 * t + p + k * 0.15) + 0.05 * Math.sin(7 * t + p * 2));
        pts.push(`${(cx + rr * Math.cos(t)).toFixed(1)},${(cy + rr * 0.72 * Math.sin(t)).toFixed(1)}`);
      }
      out += `<path d="M${pts.join('L')}Z" stroke-opacity="${k % 5 === 0 ? 0.5 : 0.22}"/>`;
    }
  }
  return out;
}

const W = 1200, H = 630;
const subtitle = 'Mining Engineering · UET Lahore';
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><radialGradient id="g" cx="85%" cy="10%" r="120%"><stop offset="0" stop-color="#1d4479"/><stop offset="0.45" stop-color="#0b1d33"/><stop offset="1" stop-color="#071425"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <g fill="none" stroke="#8fb0d8" stroke-width="1.2">${contours(7, W, H)}</g>
  <rect x="80" y="232" width="64" height="4" fill="#e0a067"/>
  <text x="80" y="210" font-family="Inter, DejaVu Sans, sans-serif" font-size="26" letter-spacing="5" fill="#e0a067">PORTFOLIO</text>
  <text x="80" y="330" font-family="Source Serif 4, DejaVu Serif, serif" font-size="84" font-weight="600" fill="#ffffff">${esc(profile.name)}</text>
  <text x="80" y="400" font-family="Inter, DejaVu Sans, sans-serif" font-size="34" fill="#d6e0ee">${esc(subtitle)}</text>
  <text x="80" y="460" font-family="Inter, DejaVu Sans, sans-serif" font-size="26" fill="#9fb2cb">Mineral processing · Critical minerals · Exploration</text>
</svg>`;

const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0b1d33"/><text x="32" y="42" text-anchor="middle" font-family="Georgia, DejaVu Serif, serif" font-size="28" font-weight="700" fill="#e0a067">${esc(initials)}</text></svg>`;

fs.writeFileSync(path.join(root, 'public/favicon.svg'), icon);
await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile(path.join(root, 'public/og-image.png'));
await sharp(Buffer.from(icon), { density: 600 }).resize(180, 180).png().toFile(path.join(root, 'public/apple-touch-icon.png'));
console.log('Wrote public/og-image.png, public/favicon.svg and public/apple-touch-icon.png');

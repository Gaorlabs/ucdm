import fs from 'fs';
import path from 'path';
import { PNG } from 'pngjs';

function createIcon(width, height, isMaskable = false) {
  const png = new PNG({ width, height });
  const cx = width / 2;
  const cy = height / 2;
  const maxRadius = Math.min(width, height) / 2;

  // Safe zone for maskable icons (inner 80% circle)
  const scale = isMaskable ? 0.72 : 0.88;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (width * y + x) << 2;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Deep celestial radial background: #0b0f19 -> #1e1b4b -> #020617
      const bgGrad = Math.min(1, dist / maxRadius);
      let r = Math.round(15 * (1 - bgGrad) + 2 * bgGrad);
      let g = Math.round(23 * (1 - bgGrad) + 6 * bgGrad);
      let b = Math.round(42 * (1 - bgGrad) + 23 * bgGrad);

      // Golden halo glow in center
      const haloDist = Math.sqrt(dx * dx + (dy + height * 0.05) * (dy + height * 0.05));
      const haloRadius = maxRadius * scale * 0.75;
      if (haloDist < haloRadius) {
        const glowFactor = Math.pow(1 - haloDist / haloRadius, 2);
        r = Math.min(255, r + Math.round(245 * glowFactor * 0.7));
        g = Math.min(255, g + Math.round(158 * glowFactor * 0.6));
        b = Math.min(255, b + Math.round(11 * glowFactor * 0.3));
      }

      // Golden ring
      const ringRadius = maxRadius * scale * 0.65;
      const ringThickness = Math.max(1.5, width * 0.012);
      if (Math.abs(haloDist - ringRadius) < ringThickness) {
        r = 251;
        g = 191;
        b = 36;
      }

      // Central radiant core
      const coreDist = Math.sqrt(dx * dx + (dy + height * 0.06) * (dy + height * 0.06));
      const coreRadius = maxRadius * scale * 0.22;
      if (coreDist < coreRadius) {
        const coreFactor = Math.pow(1 - coreDist / coreRadius, 1.5);
        r = Math.min(255, Math.round(254 * coreFactor + r * (1 - coreFactor)));
        g = Math.min(255, Math.round(240 * coreFactor + g * (1 - coreFactor)));
        b = Math.min(255, Math.round(138 * coreFactor + b * (1 - coreFactor)));
      }

      // Stylized book shape at lower center
      const bookY = cy + height * 0.15;
      const bookHalfW = width * scale * 0.32;
      const bookH = height * scale * 0.22;

      if (y >= bookY && y <= bookY + bookH && Math.abs(dx) <= bookHalfW) {
        const bookRelY = (y - bookY) / bookH;
        const pageW = Math.abs(dx) / bookHalfW;
        if (Math.abs(dx) > width * 0.01) { // Spine gap
          const pageCurve = Math.sin(pageW * Math.PI) * (height * 0.02);
          if (y >= bookY + pageCurve && y <= bookY + bookH) {
            // Book page color (warm ivory/gold)
            const brightness = 0.95 - bookRelY * 0.2;
            r = Math.round(248 * brightness);
            g = Math.round(250 * brightness);
            b = Math.round(252 * brightness);
          }
        } else {
          // Spine
          r = 217;
          g = 119;
          b = 6;
        }
      }

      png.data[idx] = r;
      png.data[idx + 1] = g;
      png.data[idx + 2] = b;
      png.data[idx + 3] = 255;
    }
  }

  return png;
}

const icons = [
  { name: 'pwa-192x192.png', size: 192, maskable: false },
  { name: 'pwa-512x512.png', size: 512, maskable: false },
  { name: 'pwa-maskable-512x512.png', size: 512, maskable: true },
  { name: 'apple-touch-icon.png', size: 180, maskable: false },
  { name: 'favicon.png', size: 64, maskable: false }
];

const publicDir = path.resolve('public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

for (const icon of icons) {
  const filePath = path.join(publicDir, icon.name);
  const png = createIcon(icon.size, icon.size, icon.maskable);
  const buffer = PNG.sync.write(png);
  fs.writeFileSync(filePath, buffer);
  console.log(`Generated ${icon.name} (${icon.size}x${icon.size})`);
}

// Copy favicon.png to favicon.ico as standard PNG-in-ICO or fallback
fs.copyFileSync(path.join(publicDir, 'favicon.png'), path.join(publicDir, 'favicon.ico'));
console.log('Icon generation complete!');

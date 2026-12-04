import fs from 'fs';
import path from 'path';
import { PNG } from 'pngjs';

/**
 * Generador de iconos nativos PWA para Un Curso de Milagros
 * Cumple al 100% con los requisitos de Google WebAPK para Android y Chrome:
 * - Opaque 100% background (sin canal alfa transparente en maskable)
 * - Zona segura de W3C Maskable (contenido dentro del 80% central)
 * - Tamaños reglamentarios 192x192 y 512x512 tanto para 'any' como para 'maskable'
 * - Icono Apple Touch (180x180) y Favicon
 */
function createIcon(width, height, isMaskable = false) {
  const png = new PNG({ width, height });
  const cx = width / 2;
  const cy = height / 2;
  const maxRadius = Math.min(width, height) / 2;

  // Maskable: el diseño sagrado vive dentro del 70% central (zona segura estricta)
  // Any: el diseño ocupa el 84% para verse generoso en escritorio y notificaciones
  const scale = isMaskable ? 0.68 : 0.82;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (width * y + x) << 2;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Fondo celestial azul medianoche profundo con viñeta sutil
      // Centro: #0b1329 (r:11, g:19, b:41) -> Exterior: #020617 (r:2, g:6, b:23)
      const bgGrad = Math.min(1, dist / maxRadius);
      let r = Math.round(11 * (1 - bgGrad) + 2 * bgGrad);
      let g = Math.round(19 * (1 - bgGrad) + 6 * bgGrad);
      let b = Math.round(41 * (1 - bgGrad) + 23 * bgGrad);

      // Resplandor dorado celestial en la parte superior-central
      const sunCenterY = cy - height * 0.04;
      const sunDist = Math.sqrt(dx * dx + (y - sunCenterY) * (y - sunCenterY));
      const auraRadius = maxRadius * scale * 0.88;

      if (sunDist < auraRadius) {
        const auraFactor = Math.pow(1 - sunDist / auraRadius, 1.8);
        r = Math.min(255, r + Math.round(250 * auraFactor * 0.75));
        g = Math.min(255, g + Math.round(175 * auraFactor * 0.65));
        b = Math.min(255, b + Math.round(30 * auraFactor * 0.25));
      }

      // Rayos de luz divergentes sutiles (12 rayos celestiales)
      const angle = Math.atan2(y - sunCenterY, dx);
      const rays = Math.cos(angle * 12);
      if (rays > 0.4 && sunDist < auraRadius * 0.95 && sunDist > maxRadius * scale * 0.2) {
        const rayIntensity = (rays - 0.4) / 0.6 * Math.pow(1 - sunDist / (auraRadius * 0.95), 1.5) * 0.35;
        r = Math.min(255, r + Math.round(255 * rayIntensity));
        g = Math.min(255, g + Math.round(210 * rayIntensity));
        b = Math.min(255, b + Math.round(90 * rayIntensity));
      }

      // Anillo dorado sagrado
      const ringRadius = maxRadius * scale * 0.62;
      const ringThickness = Math.max(2, width * 0.015);
      const ringDist = Math.abs(sunDist - ringRadius);
      if (ringDist < ringThickness) {
        const ringAlpha = 1 - ringDist / ringThickness;
        r = Math.min(255, Math.round(251 * ringAlpha + r * (1 - ringAlpha)));
        g = Math.min(255, Math.round(191 * ringAlpha + g * (1 - ringAlpha)));
        b = Math.min(255, Math.round(36 * ringAlpha + b * (1 - ringAlpha)));
      }

      // Estrella central radiante de luz (cruz celestial de 4 puntas)
      const starScale = maxRadius * scale * 0.42;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(y - sunCenterY);
      
      // Rayo vertical
      if (absDx < width * 0.015 && absDy < starScale) {
        const beamF = (1 - absDy / starScale) * (1 - absDx / (width * 0.015));
        r = Math.min(255, r + Math.round(255 * beamF));
        g = Math.min(255, g + Math.round(245 * beamF));
        b = Math.min(255, b + Math.round(180 * beamF));
      }
      // Rayo horizontal
      if (absDy < height * 0.015 && absDx < starScale) {
        const beamF = (1 - absDx / starScale) * (1 - absDy / (height * 0.015));
        r = Math.min(255, r + Math.round(255 * beamF));
        g = Math.min(255, g + Math.round(245 * beamF));
        b = Math.min(255, b + Math.round(180 * beamF));
      }

      // Núcleo brillante de la estrella
      const coreDist = Math.sqrt(dx * dx + (y - sunCenterY) * (y - sunCenterY));
      const coreRadius = maxRadius * scale * 0.16;
      if (coreDist < coreRadius) {
        const coreFactor = Math.pow(1 - coreDist / coreRadius, 1.3);
        r = Math.min(255, Math.round(255 * coreFactor + r * (1 - coreFactor)));
        g = Math.min(255, Math.round(252 * coreFactor + g * (1 - coreFactor)));
        b = Math.min(255, Math.round(230 * coreFactor + b * (1 - coreFactor)));
      }

      // Libro Sagrado abierto en la parte inferior
      const bookTopY = cy + height * 0.10;
      const bookH = height * scale * 0.28;
      const bookHalfW = width * scale * 0.40;

      if (y >= bookTopY && y <= bookTopY + bookH && Math.abs(dx) <= bookHalfW) {
        const pageXRel = Math.abs(dx) / bookHalfW;
        const pageYRel = (y - bookTopY) / bookH;

        // Curvatura de las páginas abiertas (seno suave)
        const spineWidth = width * 0.016;
        if (Math.abs(dx) > spineWidth) {
          const pageCurve = Math.sin(pageXRel * Math.PI) * (height * 0.035);
          const topEdge = bookTopY + pageCurve * 0.7;
          const bottomEdge = bookTopY + bookH + pageCurve * 0.3;

          if (y >= topEdge && y <= bottomEdge) {
            // Gradiente elegante de pergamino dorado
            const shade = 0.95 - pageYRel * 0.25 - (1 - pageXRel) * 0.1;
            r = Math.round(254 * shade);
            g = Math.round(243 * shade);
            b = Math.round(210 * shade);

            // Borde superior e inferior del libro dorado brillante
            if (y <= topEdge + height * 0.012 || y >= bottomEdge - height * 0.012) {
              r = 217;
              g = 119;
              b = 6;
            }
          }
        } else {
          // Lomo central del libro
          r = 180;
          g = 83;
          b = 9;
        }
      }

      // Asegurar 100% opacidad en todos los píxeles (cero transparencia)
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
  { name: 'pwa-maskable-192x192.png', size: 192, maskable: true },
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
  console.log(`Generated ${icon.name} (${icon.size}x${icon.size}, maskable=${icon.maskable})`);
}

// Generar favicon.ico
fs.copyFileSync(path.join(publicDir, 'favicon.png'), path.join(publicDir, 'favicon.ico'));
console.log('✅ Iconos PWA WebAPK generados con éxito!');

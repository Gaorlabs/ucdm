/**
 * Service Worker Principal - Un Curso de Milagros
 * Cumple los estándares de PWA y WebAPK de Google con precaché, soporte offline y fetch handler.
 */

const CACHE_NAME = 'ucdm-core-v2';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.ico',
  '/favicon.png',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-192x192.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  '/libro.json',
  '/sw-push.js'
];

// 1. Instalación y Precaché de activos esenciales
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Precaché de recursos críticos completado');
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.warn('[SW] Aviso al precachear algunos recursos:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

// 2. Activación y limpieza de cachés antiguas
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME && !key.startsWith('workbox-')) {
            console.log('[SW] Eliminando caché antigua:', key);
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// 3. Manejo de Fetch (Requisito fundamental para WebAPK de Chrome y funcionamiento offline)
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Evitar interceptar llamadas que no sean GET o esquemas extraños
  if (event.request.method !== 'GET' || !url.protocol.startsWith('http')) {
    return;
  }

  // Estrategia Stale-While-Revalidate para navegación y libro.json
  if (url.pathname === '/' || url.pathname.endsWith('/libro.json')) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cachedResponse = await cache.match(event.request);
        const fetchPromise = fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            cache.put(event.request, networkResponse.clone());
          }
          return networkResponse;
        }).catch(() => cachedResponse);

        return cachedResponse || fetchPromise;
      })
    );
    return;
  }

  // Cache-First para imágenes, fuentes e iconos
  if (
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.svg') ||
    url.pathname.endsWith('.woff2') ||
    url.pathname.endsWith('.ico') ||
    url.hostname.includes('fonts.gstatic.com')
  ) {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) return cachedResponse;
        return fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return networkResponse;
        });
      })
    );
    return;
  }

  // Network con fallback a caché para el resto
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

// 4. Importar módulo de push y recordatorios
try {
  importScripts('/sw-push.js');
} catch (e) {
  console.log('[SW] sw-push.js cargado localmente');
}

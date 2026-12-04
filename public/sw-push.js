/**
 * Service Worker Extension - Notificaciones Push y Gestión de Recordatorios
 * Preparado para Fase 2 (Integración con backend / Supabase / Web Push API)
 * 
 * Este archivo se importa en el Service Worker principal generado por Workbox
 * mediante `importScripts('/sw-push.js')`.
 */

// ============================================================================
// 1. EVENTO "push": Recepción de notificación push desde el servidor
// ============================================================================
self.addEventListener('push', (event) => {
  // Manejo de payload enviado desde el backend (por ejemplo Supabase Edge Function o Web Push)
  let data = {
    title: 'Un Curso de Milagros',
    body: 'Es momento de tu lección del día. La paz de Dios es tu único objetivo.',
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    data: { url: '/?view=daily' },
  };

  if (event.data) {
    try {
      const payload = event.data.json();
      data = { ...data, ...payload };
    } catch (e) {
      data.body = event.data.text() || data.body;
    }
  }

  const options = {
    body: data.body,
    icon: data.icon || '/pwa-192x192.png',
    badge: data.badge || '/pwa-192x192.png',
    tag: 'daily-lesson-reminder',
    renotify: true,
    vibrate: [100, 50, 100],
    data: data.data || { url: '/' },
    actions: [
      { action: 'read-lesson', title: 'Leer Lección' },
      { action: 'dismiss', title: 'Más tarde' }
    ]
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// ============================================================================
// 2. EVENTO "notificationclick": Interacción del usuario con la notificación
// ============================================================================
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'dismiss') {
    return;
  }

  // Si el usuario presiona "Leer Lección" o pulsa la notificación, abrir o enfocar la app
  const targetUrl = (event.notification.data && event.notification.data.url) || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // Si la app ya está abierta en una pestaña o standalone, enfocarla
      for (const client of windowClients) {
        if ('focus' in client) {
          if (client.url.includes(self.registration.scope)) {
            client.postMessage({ type: 'NAVIGATE_TO', url: targetUrl });
            return client.focus();
          }
        }
      }
      // Si no está abierta, abrir una nueva ventana
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});

console.log('[SW-Push] Módulo de notificaciones push de Un Curso de Milagros inicializado y a la espera.');

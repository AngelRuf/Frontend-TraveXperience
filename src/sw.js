/// <reference lib="webworker" />
/**
 * sw.js — Service Worker propio (vite-plugin-pwa, estrategia injectManifest).
 *  - Precaché del App Shell (JS/CSS/HTML generados por Vite).
 *  - Estrategias de runtime: CacheFirst, NetworkFirst y StaleWhileRevalidate.
 *  - Background Sync: favoritos hechos sin conexión se encolan (IndexedDB de Workbox) y se reenvían.
 *  - Web Push: eventos `push` y `notificationclick`.
 */
import { clientsClaim } from 'workbox-core';
import { precacheAndRoute, cleanupOutdatedCaches, createHandlerBoundToURL } from 'workbox-precaching';
import { registerRoute, NavigationRoute } from 'workbox-routing';
import { CacheFirst, NetworkFirst, StaleWhileRevalidate } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';
import { Queue } from 'workbox-background-sync';

self.skipWaiting();
clientsClaim();

// ---------- App Shell ----------
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();
registerRoute(new NavigationRoute(createHandlerBoundToURL('/index.html'), { denylist: [/^\/api\//] }));

// ---------- Runtime caching ----------
const ok = new CacheableResponsePlugin({ statuses: [0, 200] });
const day = 60 * 60 * 24;
const isGet = (request) => request.method === 'GET';
const isApi = (url) => url.origin !== self.location.origin;

const networkFirst = (cacheName, timeout, maxEntries, maxAgeSeconds) =>
  new NetworkFirst({
    cacheName,
    networkTimeoutSeconds: timeout,
    plugins: [ok, new ExpirationPlugin({ maxEntries, maxAgeSeconds })],
  });

// Teselas del mapa -> CacheFirst
registerRoute(
  ({ url }) => /^((?:[a-c]\.)?tile\.openstreetmap\.org|server\.arcgisonline\.com)$/i.test(url.hostname),
  new CacheFirst({ cacheName: 'map-tiles', plugins: [ok, new ExpirationPlugin({ maxEntries: 600, maxAgeSeconds: 30 * day })] })
);
// Lugares/hoteles -> NetworkFirst
registerRoute(
  ({ url, request }) => isGet(request) && isApi(url) && /\/(local\/(nearby|categories)|hotels\/nearby)/.test(url.pathname),
  networkFirst('places-api', 6, 60, 7 * day)
);
// Clima y alertas -> NetworkFirst con caducidad corta
registerRoute(({ url, request }) => isGet(request) && /\/weather$/.test(url.pathname), networkFirst('weather-current', 5, 30, 60 * 60));
registerRoute(({ url, request }) => isGet(request) && /\/weather\/forecast$/.test(url.pathname), networkFirst('weather-forecast', 6, 30, 60 * 60 * 6));
registerRoute(({ url, request }) => isGet(request) && /\/risks\/nearby$/.test(url.pathname), networkFirst('risk-alerts', 5, 60, 60 * 15));
registerRoute(
  ({ url }) => /^overpass[^/]*\.(de|fr|private\.coffee|kumi\.systems|api\.openstreetmap\.fr)$/i.test(url.hostname),
  networkFirst('osm-pois', 8, 30, 7 * day)
);
// Imágenes -> StaleWhileRevalidate (se ven al instante y se refrescan en segundo plano)
registerRoute(
  ({ request }) => request.destination === 'image',
  new StaleWhileRevalidate({ cacheName: 'images', plugins: [ok, new ExpirationPlugin({ maxEntries: 120, maxAgeSeconds: 30 * day })] })
);
// Fuentes -> StaleWhileRevalidate
registerRoute(
  ({ url }) => /^fonts\.(googleapis|gstatic)\.com$/i.test(url.hostname),
  new StaleWhileRevalidate({ cacheName: 'google-fonts', plugins: [ok, new ExpirationPlugin({ maxEntries: 30, maxAgeSeconds: 365 * day })] })
);
// Leaflet desde unpkg (por si algún cliente antiguo aún lo pide) -> CacheFirst
registerRoute(
  ({ url }) => url.hostname === 'unpkg.com' && url.pathname.startsWith('/leaflet@'),
  new CacheFirst({ cacheName: 'leaflet-assets', plugins: [ok, new ExpirationPlugin({ maxEntries: 20, maxAgeSeconds: 365 * day })] })
);

// ---------- Background Sync (favoritos) ----------
// Solo favoritos: son idempotentes y la UI no necesita el cuerpo de la respuesta.
// Pagos y reseñas NO se encolan a propósito (un reenvío tardío podría duplicar un cobro).
const favoritesQueue = new Queue('favorites-sync', {
  maxRetentionTime: 24 * 60, // minutos
  async onSync({ queue }) {
    let entry;
    let replayed = 0;
    while ((entry = await queue.shiftRequest())) {
      try {
        const res = await fetch(entry.request.clone());
        if (res.status >= 500) throw new Error(`HTTP ${res.status}`);
        replayed += 1; // 2xx o 4xx (p. ej. 401 por token vencido): no se reintenta indefinidamente
      } catch (err) {
        await queue.unshiftRequest(entry);
        throw err; // el navegador reintentará el 'sync'
      }
    }
    if (replayed) {
      const clients = await self.clients.matchAll({ type: 'window' });
      clients.forEach((c) => c.postMessage({ type: 'SYNC_REPLAYED', count: replayed }));
    }
  },
});

const favoritesHandler = async ({ request }) => {
  try {
    return await fetch(request.clone());
  } catch {
    await favoritesQueue.pushRequest({ request });
    return new Response(
      JSON.stringify({ success: true, queued: true, message: 'Sin conexión: se sincronizará al recuperarla.' }),
      { status: 202, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
const isFavorites = ({ url }) => isApi(url) && /\/favorites(\/|$)/.test(url.pathname);
registerRoute(isFavorites, favoritesHandler, 'POST');
registerRoute(isFavorites, favoritesHandler, 'DELETE');

// ---------- Web Push ----------
self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data ? event.data.text() : '' };
  }
  const title = payload.title || 'TraveXperience';
  event.waitUntil(
    self.registration.showNotification(title, {
      body: payload.body || payload.message || '',
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      tag: payload.tag,
      data: { url: payload.url || '/' },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || '/', self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      const open = list.find((c) => c.url.startsWith(self.location.origin));
      if (open) return open.focus().then((c) => c.navigate && c.navigate(target));
      return self.clients.openWindow(target);
    })
  );
});

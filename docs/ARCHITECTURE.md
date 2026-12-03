# Arquitectura — TraveXperience PWA

## Stack
React 19 + Vite 8 · Tailwind 4 · react-router · Leaflet · Stripe Elements · `vite-plugin-pwa` (Workbox, `injectManifest`).

## Capas
| Capa | Carpeta | Responsabilidad |
|---|---|---|
| UI / páginas | `src/pages`, `src/components` | Pantallas y componentes. Todas las páginas salvo Landing y Login se cargan con `React.lazy` (code splitting). |
| Estado | `src/context` | Auth, tema, notificaciones, toasts (Context + hooks). |
| Servicios | `src/services` | Acceso a la API REST (`apiClient.js`: JWT + refresh único ante 401), OSM/Overpass, clima, push. |
| Persistencia local | `src/lib/idb.js`, localStorage | IndexedDB (caché de POIs de OSM); localStorage (viajes, tokens, preferencias). |
| PWA | `src/sw.js`, `vite.config.js` | Service Worker, manifest, instalación. |

## Patrones y justificación
- **App Shell:** el shell (HTML, JS, CSS) se precachea (`precacheAndRoute`) y toda navegación cae en `/index.html` (`NavigationRoute`): la interfaz carga al instante, incluso sin red; solo los datos viajan por la red.
- **Code splitting por ruta:** el bundle inicial bajó de ~1,013 KB a ~324 KB (100 KB gzip); mapa, pagos y administración se descargan al visitarlos.
- **Service/Facade (`src/services/*`):** la UI no conoce endpoints; cambiar `itineraryService` de localStorage a API no toca las páginas.
- **Interceptor / Singleton de refresh (`apiClient`):** un solo refresh compartido ante 401 evita carreras.
- **Outbox con Background Sync:** las mutaciones de favoritos hechas sin red se encolan (IndexedDB de Workbox) y se reenvían.
- **Observer (Context):** los proveedores notifican cambios a los consumidores.

## Estrategias de caché (Service Worker)
| Recurso | Estrategia | Motivo |
|---|---|---|
| App Shell (JS/CSS/HTML) | Precache | Carga instantánea y offline. |
| Teselas del mapa | CacheFirst (30 d, 600) | Casi inmutables. |
| Lugares, clima, riesgos, POIs | NetworkFirst con timeout | Datos frescos, con respaldo offline. |
| Imágenes | StaleWhileRevalidate | Se ven al instante y se refrescan. |
| Google Fonts | StaleWhileRevalidate | Rara vez cambian. |

## Sincronización y notificaciones
- **Background Sync:** `POST/DELETE /favorites` sin red → cola `favorites-sync` → se reenvía al volver la conexión (o al reiniciar el SW en navegadores sin Background Sync). Se excluyen pagos y reseñas a propósito (riesgo de duplicados).
- **Web Push:** `push` + `notificationclick` en el SW; `pushService.js` suscribe con `VITE_VAPID_PUBLIC_KEY` y registra la suscripción en `POST /notifications/push-subscription` (**endpoint a implementar en el backend**).

## Límites conocidos
- Tokens JWT en localStorage (vulnerable a XSS; mitigar con CSP y, a futuro, cookies httpOnly).
- Los viajes viven en localStorage (síncrono) hasta que exista un endpoint `/trips`.
- Push requiere backend con claves VAPID.

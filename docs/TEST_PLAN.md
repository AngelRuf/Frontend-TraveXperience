# Plan de pruebas

## Automatizadas (`npm test`, Vitest + jsdom)
| Archivo | Cubre |
|---|---|
| `geo.test.js` | Haversine y formato de distancia. |
| `idb.test.js` | Capa IndexedDB (guardar, leer, listar por prefijo, borrar). |
| `itinerary.test.js` | Viajes por usuario: crear, activar, días, borrar, aislamiento. |
| `push.test.js` | Conversión de clave VAPID y detección de soporte. |

Resultado: **19 pruebas pasan**. Lint: `npm run lint` (0 errores).

## Manuales (completar con evidencia)
| ID | Caso | Resultado |
|---|---|---|
| M-01 | Instalar la PWA (Chrome/Edge/Android) con el botón "Instalar app". | |
| M-02 | Modo avión: la app abre y muestra el aviso "Sin conexión". | |
| M-03 | Modo avión: ver mapa y lugares ya visitados. | |
| M-04 | Marcar favorito sin red → recuperar red → aparece aviso "Se sincronizó…" y el favorito existe en el servidor. | |
| M-05 | Perfil → "Tomar foto" abre la cámara en móvil. | |
| M-06 | Notificaciones → activar push (requiere VAPID + backend) y recibir una notificación de prueba. | |
| M-07 | Layout en 360 px, 768 px y 1440 px. | |

## Auditoría Lighthouse (sobre la URL desplegada, no en localhost)
1. `npm run build && npm run preview` (prueba local) o abrir la URL HTTPS pública.
2. Chrome DevTools → Lighthouse → modo móvil → marcar Performance, Accessibility, Best Practices, SEO.
3. Guardar el reporte HTML/JSON en `docs/lighthouse/`. Meta de la rúbrica: **>90** en PWA, Performance, Accesibilidad y Best Practices.

Resultados: _pendiente de ejecutar sobre el despliegue._

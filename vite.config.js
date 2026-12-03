import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // Service Worker propio (src/sw.js): estrategias de caché, Background Sync y Web Push.
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.js',
      registerType: 'autoUpdate',
      includeAssets: ['trave.svg', 'favicon.svg', 'apple-touch-icon.png'],
      injectManifest: {
        // Solo el App Shell. Las imágenes grandes de /public no se precargan: se cachean bajo demanda.
        globPatterns: ['**/*.{js,css,html,svg,woff2}'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      },
      manifest: {
        id: '/',
        name: 'TraveXperience',
        short_name: 'TraveXperience',
        description: 'Descubre lugares turísticos, hoteles y arma tu itinerario en la Sierra Norte de Puebla.',
        lang: 'es-MX',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        background_color: '#ffffff',
        theme_color: '#F4B400',
        categories: ['travel', 'navigation', 'lifestyle'],
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          { name: 'Mapa', short_name: 'Mapa', url: '/#mapa', icons: [{ src: 'pwa-192x192.png', sizes: '192x192' }] },
          { name: 'Clima', short_name: 'Clima', url: '/#clima', icons: [{ src: 'pwa-192x192.png', sizes: '192x192' }] },
          { name: 'Mi itinerario', short_name: 'Itinerario', url: '/#itinerario', icons: [{ src: 'pwa-192x192.png', sizes: '192x192' }] },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{js,jsx}'],
  },
})

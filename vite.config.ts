// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  vite: {
    plugins: [VitePWA({
      strategies: 'generateSW',
      registerType: 'autoUpdate',
      injectRegister: null,
      devOptions: { enabled: false },
      filename: 'sw.js',
      outDir: '.output/public', // where the client build is deployed from; the default (dist/) never ships
      manifest: false,
      includeAssets: ['icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'manifest.webmanifest'],
      workbox: {
        globPatterns: ['**/*.{js,css,png,jpg,woff2,html}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        navigateFallback: null,
        skipWaiting: true,
        clientsClaim: true,
        runtimeCaching: [
          { urlPattern: ({request,url}) => request.mode === 'navigate' && !url.pathname.startsWith('/~oauth') && !url.pathname.startsWith('/api/'), handler: 'NetworkFirst', options: {cacheName: 'alif-pages', networkTimeoutSeconds: 4, cacheableResponse: {statuses:[200]}, plugins: [{handlerDidError: async () => caches.match('/offline.html', {ignoreSearch: true})}]} }, // a page never opened shows Alif's offline page, not the browser's error
          { urlPattern: ({url}) => url.origin === self.location.origin && /\/assets\/.*[-.][a-zA-Z0-9_-]{8,}\./.test(url.pathname), handler: 'CacheFirst', options: {cacheName:'alif-assets', expiration:{maxEntries:100,maxAgeSeconds:2592000}} },
          // Narration library: kept once played or prewarmed, so opened lessons work offline.
          { urlPattern: ({url}) => url.origin === self.location.origin && url.pathname.startsWith('/audio/'), handler: 'CacheFirst', options: {cacheName:'alif-audio', rangeRequests:true, cacheableResponse:{statuses:[200]}, expiration:{maxEntries:1500}} },
          { urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\//, handler: 'StaleWhileRevalidate', options: {cacheName:'alif-fonts',cacheableResponse:{statuses:[0,200]}} },
        ],
      },
    })],
  },
  // Pinned: nitro otherwise stamps the build day, which Workers runtimes one day behind refuse.
  nitro: { compatibilityDate: '2026-12-01' } as { preset?: string }, // forwarded to nitro as is; the wrapper's type lists only some keys
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});

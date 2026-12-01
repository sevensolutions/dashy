import tailwindcss from '@tailwindcss/vite';

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/icon', '@nuxt/eslint', '@nuxtjs/color-mode', 'nuxt-security'],
  devtools: { enabled: true },
  app: {
    head: {
      title: 'Dashy',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#4f46e5' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
    },
  },
  css: ['~/assets/css/main.css'],
  colorMode: {
    // Adds `dark` / `light` class to <html>; Tailwind's dark: variant keys off it.
    classSuffix: '',
    preference: 'system',
    fallback: 'light',
    storageKey: 'dashy-color-mode',
  },
  runtimeConfig: {
    // Override with NUXT_DATA_FILE / NUXT_STATUS_INTERVAL
    dataFile: './data/dashboard.json',
    statusInterval: 60,
  },
  routeRules: {
    // Stored icons: an SVG opened directly in a tab must not run scripts on our origin
    '/icons/**': {
      security: {
        headers: {
          contentSecurityPolicy: {
            'default-src': ['\'none\''],
            'style-src': ['\'unsafe-inline\''],
            'sandbox': '',
            'upgrade-insecure-requests': false,
          },
        },
      },
    },
  },
  compatibilityDate: '2025-07-15',
  vite: {
    plugins: [tailwindcss()],
  },
  eslint: {
    config: {
      stylistic: { semi: true },
    },
  },
  icon: {
    // Serve icons from the locally installed @iconify-json collections only (no CDN)
    serverBundle: { collections: ['lucide'] },
    provider: 'server',
    fallbackToApi: false,
  },
  security: {
    // Per-request nonce for Nuxt's inline scripts (import map, config, color-mode)
    nonce: true,
    headers: {
      contentSecurityPolicy: {
        'default-src': ['\'self\''],
        'script-src': ['\'self\'', '\'nonce-{{nonce}}\'', '\'strict-dynamic\''],
        'script-src-attr': ['\'none\''],
        // Vue transitions and @nuxt/icon set inline styles
        'style-src': ['\'self\'', '\'unsafe-inline\''],
        // All app icons are served by Dashy itself; data: is used by @nuxt/icon CSS masks
        'img-src': ['\'self\'', 'data:'],
        'font-src': ['\'self\''],
        'connect-src': ['\'self\''],
        'object-src': ['\'none\''],
        'base-uri': ['\'none\''],
        'frame-ancestors': ['\'none\''],
        'form-action': ['\'self\''],
        // Dashy is often served over plain http on a LAN; upgrading would break it
        'upgrade-insecure-requests': false,
      },
      // HSTS on a LAN http host would lock browsers out of it
      strictTransportSecurity: false,
      // Not needed: everything the page loads is same-origin
      crossOriginEmbedderPolicy: false,
    },
    // A dashboard polls the API regularly; the default limit (150 req / 5 min per IP)
    // is too low when several people share a NAT'd IP
    rateLimiter: false,
    // Vue escapes all output; the pattern-based validator rejects legit text like "<3"
    xssValidator: false,
    // Dashy's API is only used by its own page. The module's default CORS header
    // (Access-Control-Allow-Origin: *) would let any website read the dashboard.
    corsHandler: false,
  },
});

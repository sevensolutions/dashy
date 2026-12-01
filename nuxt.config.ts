import tailwindcss from '@tailwindcss/vite';

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/icon', '@nuxt/eslint', '@nuxtjs/color-mode'],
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
});

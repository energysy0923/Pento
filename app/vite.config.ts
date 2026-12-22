import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icon-180.png'],
      manifest: {
        name: '쑥쑥펜',
        short_name: '쑥쑥펜',
        description: '유아~초2 숫자 놀이 학습',
        lang: 'ko',
        display: 'fullscreen',
        orientation: 'landscape',
        background_color: '#F6F3EA',
        theme_color: '#FFC845',
        start_url: './',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // every screen, font, picture and music file is cached so the app opens with no internet
        globPatterns: ['**/*.{js,css,html,svg,png,woff,woff2,mp3,wav}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
    }),
  ],
});

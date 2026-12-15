import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  base: './',
  plugins: [vue()],
  server: {
    proxy: {
      '/api': {
        target: 'https://server.vippo.ru',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})

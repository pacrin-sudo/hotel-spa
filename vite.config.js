import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  base: './',
  plugins: [vue()],
  server: {
    proxy: {
      '/api': {
        target: 'http://10.74.10.10',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})

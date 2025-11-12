import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    allowedHosts: ['itmo-calls.onrender.com',],
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://158.160.151.223:8888',
        changeOrigin: true,
      },
      '/signaling-api': {
        target: 'http://158.160.151.223:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/signaling-api/, '/api'),
      },
    },
  },
})

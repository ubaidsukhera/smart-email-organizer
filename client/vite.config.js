import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// the browser stays on one address, so session cookies need no CORS setup
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
      '/auth': 'http://localhost:3000',
    },
  },
})

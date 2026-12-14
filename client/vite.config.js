import { createLogger, defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const logger = createLogger()
const logError = logger.error
logger.error = (message, options) => {
  // Vite includes the request URL in proxy errors, and OAuth callbacks carry a code.
  if (message.includes('http proxy error:')) logError('Could not reach the local API.', { timestamp: true })
  else logError(message, options)
}

// the browser stays on one address, so session cookies need no CORS setup
export default defineConfig({
  customLogger: logger,
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    forwardConsole: false,
    proxy: {
      '/api': { target: 'http://127.0.0.1:3000', changeOrigin: false },
      '/auth': {
        target: 'http://127.0.0.1:3000',
        configure(proxy) {
          proxy.on('error', (_err, req, res) => {
            if (!['/auth/google', '/auth/google/callback'].includes(req.url.split('?')[0])) return
            if (req.method !== 'GET' || res.headersSent || res.writableEnded) return
            res.writeHead(303, {
              Location: '/connect?error=server',
              'Cache-Control': 'no-store',
              'Referrer-Policy': 'no-referrer',
            }).end()
          })
        },
      },
    },
  },
})

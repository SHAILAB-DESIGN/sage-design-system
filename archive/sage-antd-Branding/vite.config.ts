import { tokenAuditPlugin } from './scripts/token-audit.ts'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  server: {
    proxy: {
      '/__model_api': {
        target: 'https://discovery-api.intern-ai.org.cn',
        changeOrigin: true,
        secure: true,
        rewrite: path => path.replace(/^\/__model_api/, '/v1'),
        bypass(req, res) {
          const path = req.url?.split('?')[0]
          const allowed = (path === '/__model_api/models' && req.method === 'GET') || (path === '/__model_api/chat/completions' && req.method === 'POST')
          const origin = req.headers.origin
          if (!allowed || (origin && origin !== `http://${req.headers.host}`)) {
            if(res){res.statusCode = 403; res.end('Forbidden')}
            return false
          }
        },
      },
    },
  },
  plugins: [react(), tokenAuditPlugin()],
})


import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.SHORTER_DEV_TARGET || 'http://127.0.0.1:8000'
  const proxy = {
    '/api': { target, changeOrigin: true },
    '/s/': { target, changeOrigin: true },
  }

  return {
    base: './',
    plugins: [vue()],
    server: { proxy },
    preview: { proxy },
    define: { __DEV_SHORT_URL_ORIGIN__: JSON.stringify(target) },
  }
})

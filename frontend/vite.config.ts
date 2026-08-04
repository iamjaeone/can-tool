/// <reference types="vitest" />
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const backendTarget = process.env.BACKEND_URL ?? 'http://localhost:8000'
const srcDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'src')
const src = (p: string) => path.join(srcDir, p)

// demo 모드(--mode demo): 백엔드 API/WebSocket 대신 프론트엔드만으로 동작하는
// mock 구현으로 치환. 포트폴리오용 정적 배포(Vercel)를 위한 빌드 모드.
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: mode === 'demo' ? {
    alias: [
      { find: '../api/canApi', replacement: src('mock/canApi.ts') },
      { find: '../api/cyclicApi', replacement: src('mock/cyclicApi.ts') },
      { find: '../api/transmitApi', replacement: src('mock/transmitApi.ts') },
      { find: '../api/udsApi', replacement: src('mock/udsApi.ts') },
      { find: './hooks/useCANWebSocket', replacement: src('mock/useCANWebSocket.ts') },
      { find: '../hooks/useCANWebSocket', replacement: src('mock/useCANWebSocket.ts') },
    ],
  } : undefined,
  server: {
    host: true,
    proxy: {
      '/api': { target: backendTarget, changeOrigin: true },
      '/ws':  { target: backendTarget, ws: true },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
}))

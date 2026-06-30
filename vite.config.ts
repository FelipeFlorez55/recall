/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Served from the root of recall.felipeflorez.dev → base stays '/'.
export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss()],
  // Transformers.js / ONNX Runtime Web ships big wasm files; keep them out of the
  // pre-bundle so Vite serves them as-is and the browser caches them.
  optimizeDeps: {
    exclude: ['@huggingface/transformers'],
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})

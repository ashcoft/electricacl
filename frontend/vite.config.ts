import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Only the demo build embeds the captured engine state, so a normal build
// never ships the sample data (Vite would otherwise copy frontend/public).
function demoData(dir: string) {
  return {
    name: 'electricacl-demo-data',
    generateBundle(this: { emitFile: (file: unknown) => void }) {
      if (!existsSync(dir)) {
        this.warn(`demo data missing in ${dir}; run tools/demo-snapshot.sh first`)
        return
      }
      for (const name of readdirSync(dir)) {
        if (!name.endsWith('.json')) continue
        this.emitFile({
          type: 'asset',
          fileName: `demo/${name}`,
          source: readFileSync(resolve(dir, name)),
        })
      }
    },
  }
}

const demo = process.env.VITE_DEMO === '1'

export default defineConfig({
  // GitHub Pages serves the app from /<repository>/, the server from the root.
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [
    vue({
      template: {
        compilerOptions: {
          isCustomElement: (tag) => tag.startsWith('cap-'),
        },
      },
    }),
    ...(demo ? [demoData(resolve(import.meta.dirname, '.demo'))] : []),
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8080',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 900,
  },
})

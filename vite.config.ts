import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'

/** GitHub Pages project site: https://vg676-main.github.io/rech-ege/ */
const base = process.env.GITHUB_PAGES === 'true' ? '/rech-ege/' : '/'

export default defineConfig({
  base,
  plugins: [
    react(),
    {
      name: 'spa-github-pages',
      closeBundle() {
        const dist = resolve(import.meta.dirname, 'dist')
        try {
          copyFileSync(resolve(dist, 'index.html'), resolve(dist, '404.html'))
        } catch {
          /* ignore */
        }
      },
    },
  ],
  server: {
    host: true,
    port: 5173,
  },
})

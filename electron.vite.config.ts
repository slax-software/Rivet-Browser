import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'

/**
 * Inject a strict Content-Security-Policy into the built chrome UI only.
 * The dev server needs inline scripts for React Fast Refresh, so the dev
 * build stays policy-free and the packaged build is locked down.
 */
function productionCsp(): Plugin {
  return {
    name: 'rivet-production-csp',
    apply: 'build',
    transformIndexHtml(html) {
      const csp = [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: https: http:",
        "font-src 'self' data:",
        "connect-src 'self' https://api.open-meteo.com",
        "media-src 'self' https: http:",
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'none'"
      ].join('; ')
      return html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`
      )
    }
  }
}

export default defineConfig({
  main: {
    resolve: {
      alias: { '@shared': resolve('shared') }
    },
    build: {
      rollupOptions: { input: { index: resolve('electron/main/index.ts') } }
    }
  },
  preload: {
    resolve: {
      alias: { '@shared': resolve('shared') }
    },
    build: {
      rollupOptions: { input: { index: resolve('electron/preload/index.ts') } }
    }
  },
  renderer: {
    root: '.',
    resolve: {
      alias: {
        '@': resolve('src'),
        '@shared': resolve('shared')
      }
    },
    plugins: [react(), tailwindcss(), productionCsp()],
    build: {
      rollupOptions: { input: { index: resolve('index.html') } }
    }
  }
})

// The Vite plugin that puts the name of the app in the page and on the home screen.

import { APP_NAME } from '../src/names.js'

// Relative addresses, so the app also works in a subfolder of a host.
const MANIFEST = {
  name: APP_NAME,
  short_name: APP_NAME,
  description: 'Easy recipes for the phone in the kitchen.',
  id: './',
  start_url: './',
  scope: './',
  display: 'standalone',
  background_color: '#ffffff',
  theme_color: '#ffffff',
  icons: [
    { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}

export function appNamePlugin() {
  let base

  return {
    name: 'app-name',

    configResolved(config) {
      base = config.base
    },

    transformIndexHtml(html, { server }) {
      const page = html.replaceAll('%APP_NAME%', APP_NAME)
      if (server) {
        return page
      }
      const manifestLink = { rel: 'manifest', href: `${base}manifest.webmanifest` }
      return { html: page, tags: [{ tag: 'link', attrs: manifestLink, injectTo: 'head' }] }
    },

    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'manifest.webmanifest',
        source: JSON.stringify(MANIFEST, null, 2),
      })
    },
  }
}

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { appNamePlugin } from './build/appNamePlugin.js'
import { recipePlugin } from './build/recipePlugin.js'
import { SITE_ADDRESS } from './build/siteAddress.js'

// The dev server stays at "/". `npm run preview` opens the built site, so it needs the same folder as the build.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? new URL(SITE_ADDRESS).pathname : '/',
  // The licenses of the packages in the built code. A name with no dot in front: GitHub Pages leaves out ".vite/".
  build: { license: { fileName: 'assets/licenses.md' } },
  plugins: [appNamePlugin(), recipePlugin(), react(), tailwindcss()],
}))

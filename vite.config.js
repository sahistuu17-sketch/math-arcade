import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  // relative paths: the build works from any folder, e.g. GitHub Pages (https://user.github.io/repo/)
  base: './',
  plugins: [react(), tailwindcss()],
})

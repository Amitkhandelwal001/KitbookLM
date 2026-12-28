import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteStaticCopy } from 'vite-plugin-static-copy'
import path from "path"

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Whiteboard fonts, served from /fonts. Xiaolai (Chinese, 12 MB) is left out
    viteStaticCopy({
      targets: [
        {
          src: 'node_modules/@excalidraw/excalidraw/dist/prod/fonts/!(Xiaolai)',
          dest: 'fonts',
          rename: { stripBase: 6 }, // drop the node_modules/.../fonts part of the path
        },
      ],
    }),
  ],
  // In development the backend runs separately; when live it serves this app itself
  server: {
    proxy: { '/api': 'http://localhost:5001' },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})

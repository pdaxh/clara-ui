import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/adk": {
        target: "http://localhost:6060",
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/adk/, ""),
      },
    },
  },
})

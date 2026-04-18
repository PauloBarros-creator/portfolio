import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // Proxy /api to local Azure Functions runtime during development
    // Run: func start --port 7071 in the /api directory
    proxy: {
      '/api': 'http://localhost:7071',
    },
  },
})

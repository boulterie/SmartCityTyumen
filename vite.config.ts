import { chat } from './chat.mjs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), {
    name: 'city-chat',
    configureServer(server) { server.middlewares.use(chat) },
    configurePreviewServer(server) { server.middlewares.use(chat) }
  }],
  // Указываем базовый путь для корректной работы на GitHub Pages.
  base: '/tyumen-smart-city/'
})

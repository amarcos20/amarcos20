import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// server for rendering videos: no HMR, so editing sources never reloads a page mid-render
export default defineConfig({ plugins: [react(), tailwindcss()], server: { hmr: false, watch: null } })

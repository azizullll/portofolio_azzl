import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // public/ is static (served as-is at build time, copied on build). Watching it
  // with Node's fs.watch on Windows is unreliable and triggers EBUSY crashes
  // (errno -4082). Only watch src/ so HMR works for actual code.
  server: {
    watch: {
      ignored: ['**/public/**'],
    },
  },
})

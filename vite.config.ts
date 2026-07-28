import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// For GitHub Pages set base to '/<your-repo-name>/'.
// For Vercel / Netlify / custom domain, leave it as '/'.
export default defineConfig({
  base: process.env.GITHUB_PAGES ? '/react-portfolio/' : '/',
  plugins: [react()],
})

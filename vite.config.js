import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: {
      // use-sync-external-store ships a CommonJS shim that can pull a second
      // copy of React into Vite's dependency bundle. React 18 exports the
      // hook directly, so point SWR at the real React instance instead.
      'use-sync-external-store/shim': fileURLToPath(
        new URL('./src/lib/useSyncExternalStoreShim.js', import.meta.url),
      ),
    },
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react/jsx-runtime',
      'react/jsx-dev-runtime',
      'swr',
      'lucide-react',
      '@supabase/supabase-js',
    ],
  },
})

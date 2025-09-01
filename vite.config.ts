import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src') // Permettre l'utilisation de @/ comme alias pour le dossier src
    }
  },
  // Configuration pour la construction
  build: {
    outDir: 'dist',
    minify: 'terser',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom', '@reduxjs/toolkit', 'react-redux']
        }
      }
    }
  },
  // Configuration optimisations
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom']
  }
});
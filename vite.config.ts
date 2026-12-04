import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  base: process.env.VITE_BASE_PATH || (mode === 'production' ? '/project-1/' : '/'),
  plugins: [react()],
  publicDir: 'public',
  server: {
    port: 5173,
    host: true,
  },
  preview: {
    port: 4173,
    host: true,
  },
  build: {
    chunkSizeWarningLimit: 750,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          'r3f-drei': ['@react-three/fiber', '@react-three/drei'],
          'gsap-lenis': ['gsap', 'lenis'],
        },
      },
    },
  },
}));


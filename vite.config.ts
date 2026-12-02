import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' pra funcionar no github pages (que fica em /pokedex/)
export default defineConfig({ plugins: [react()], base: './' });

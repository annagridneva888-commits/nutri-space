import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const pagesPath = process.env.PAGES_BASE_PATH;
const prefix = pagesPath?.replace(/^\/+|\/+$/g, '');
const base = pagesPath === undefined ? './' : prefix ? `/${prefix}/` : '/';

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
});

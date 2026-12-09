import { defineConfig } from 'vite';
import plugin from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ command, isPreview }) => ({
    plugins: [plugin()],
    base: command === 'serve' && !isPreview
        ? '/'
        : '/tip-calculator/',
    server: {
        port: 5173,
    }
}))
import { fileURLToPath } from 'node:url';
import inertia from '@inertiajs/vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { defineConfig, lazyPlugins } from 'vite-plus';

export default defineConfig({
    plugins: lazyPlugins(() => [
        process.env.VITEST !== 'true'
            && laravel({
                input: 'resources/js/app.tsx',
                refresh: ['resources/views/**'],
                detectTls: false,
            }),
        inertia(),
        react(),
        tailwindcss(),
    ]),
    resolve: { alias: { '@': fileURLToPath(new URL('./resources/js', import.meta.url)) } },
    server: { host: 'localhost', watch: { ignored: ['**/storage/**', '**/target/**'] } },
    test: { include: ['resources/js/**/*.test.ts'] },
});

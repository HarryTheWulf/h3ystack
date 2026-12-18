import { fileURLToPath } from 'node:url';
import inertia from '@inertiajs/vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { defineConfig, lazyPlugins } from 'vite-plus';

export default defineConfig(_env => {
    const inertiaOptions: NonNullable<Parameters<typeof inertia>[0]> = {};
    // toggle:ssr:start
    inertiaOptions.ssr = _env.command === 'serve' ? false : { host: '127.0.0.1', sourcemap: false };
    // toggle:ssr:end

    return {
        plugins: lazyPlugins(() => [
            process.env.VITEST !== 'true'
                && laravel({
                    input: 'resources/js/app.tsx',
                    // toggle:ssr:start
                    ssr: 'resources/js/ssr.tsx',
                    // toggle:ssr:end
                    refresh: ['resources/views/**'],
                    detectTls: false,
                }),
            inertia(inertiaOptions),
            react(),
            tailwindcss(),
        ]),
        resolve: { alias: { '@': fileURLToPath(new URL('./resources/js', import.meta.url)) } },
        // toggle:ssr:start
        ssr: _env.isSsrBuild ? { noExternal: true } : {},
        build: _env.isSsrBuild
            ? { rolldownOptions: { output: { entryFileNames: 'app.js', codeSplitting: false } } }
            : {},
        // toggle:ssr:end
        server: {
            host: 'localhost',
            watch: { ignored: ['**/storage/**', '**/target/**'] },
            // toggle:ssr:start
            // Laravel Rust uses Vite's SSR endpoint when the hot file exists.
            proxy: { '/__inertia_ssr': { target: 'http://127.0.0.1:13714', rewrite: () => '/render' } },
            // toggle:ssr:end
        },
        test: { include: ['resources/js/**/*.test.ts'] },
    };
});

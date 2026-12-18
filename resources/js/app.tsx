import '../css/app.css';
import { createInertiaApp, router } from '@inertiajs/react';

void createInertiaApp({ serverHead: true });

if (import.meta.env.DEV && !import.meta.env.SSR) {
    document.addEventListener('laravel:restarted', event => {
        event.preventDefault();
        router.reload();
    });
}

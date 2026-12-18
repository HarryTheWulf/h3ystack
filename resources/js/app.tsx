import '../css/app.css';
import { createInertiaApp, router } from '@inertiajs/react';
// toggle:sentry:start
import { init } from '@sentry/react';
// toggle:sentry:end

void createInertiaApp({
    serverHead: true,
    // toggle:sentry:start
    withApp: (app, { ssr, page }) => {
        const sentryDsn: unknown = page.props.sentryDsn;
        if (!ssr && typeof sentryDsn === 'string' && sentryDsn) {
            init({ dsn: sentryDsn });
        }
        return app;
    },
    // toggle:sentry:end
});

if (import.meta.env.DEV && typeof document !== 'undefined') {
    document.addEventListener('laravel:restarted', event => {
        event.preventDefault();
        router.reload();
    });
}

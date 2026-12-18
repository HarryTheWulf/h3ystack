import { randomBytes } from 'node:crypto';
import { defineConfig, devices } from '@playwright/test';

const port = 18000;
const baseURL = `http://localhost:${port}`;
const databasePort = process.env.DB_PORT ?? '55432';

export default defineConfig({
    testDir: './e2e',
    forbidOnly: !!process.env.CI,
    use: { ...devices['Desktop Chrome'], baseURL, trace: 'retain-on-failure' },
    webServer: [
        // toggle:ssr:start
        {
            command: 'pnpm exec vp build --ssr && exec node bootstrap/ssr/app.js',
            url: 'http://127.0.0.1:13714/health',
            timeout: 120_000,
        },
        // toggle:ssr:end
        {
            command: 'pnpm run build && exec cargo run --locked -- serve',
            url: `${baseURL}/health`,
            timeout: 300_000,
            env: {
                APP_ENV: 'e2e',
                APP_DEBUG: 'false',
                APP_NAME: 'h3ystack',
                APP_KEY: `base64:${randomBytes(32).toString('base64')}`,
                APP_URL: baseURL,
                SERVER_HOST: '127.0.0.1',
                SERVER_PORT: String(port),
                DATABASE_URL:
                    process.env.DATABASE_URL ?? `postgres://h3ystack:h3ystack@127.0.0.1:${databasePort}/h3ystack`,
                DB_CONNECTION: 'postgres',
                SESSION_DRIVER: 'database',
                CACHE_STORE: 'database',
                MAIL_MAILER: 'smtp',
                MAIL_HOST: '127.0.0.1',
                MAIL_PORT: process.env.SMTP_PORT ?? '1025',
                MAIL_ENCRYPTION: 'none',
                MAIL_FROM_ADDRESS: 'hello@example.com',
                // toggle:ssr:start
                INERTIA_SSR: 'true',
                // toggle:ssr:end
            },
        },
    ],
});

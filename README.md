# h3ystack

A Laravel Rust starter with PostgreSQL, Inertia, React and Tailwind CSS.

<!-- repository-only:start -->
## Create an app with an agent

Install the `create-h3ystack-app` skill in your coding agent:

```sh
npx skills add HarryTheWulf/h3ystack --skill create-h3ystack-app
```

Then ask your agent, “Make me a h3ystack app”. You can include choices up front, for example, “Make me a h3ystack app named `my-app` in `~/projects/my-app` with Sentry enabled”. The agent asks for the remaining choices, runs the scaffolder and shares its next steps.

Scaffolding requires a published release of `@wulfvalley/create-h3ystack-app` on npm.

You can also run the scaffolder directly:

```sh
npx @wulfvalley/create-h3ystack-app my-app --yes --passkeys=false --sentry=true --install=false
```

Use a bare flag or `=true` to enable an option, and `=false` to disable it. Pass each flag at most once. The toggles are `--passkeys`, `--ssr`, `--s3`, `--sentry` and `--umami`. Omitted toggles prompt unless you pass `--yes`, which defaults Passkeys on and all other toggles off. Setup options `--git` and `--install` default to on.
<!-- repository-only:end -->

## Run locally

Install Rust via rustup, Node.js as specified in `.node-version`, the pnpm version pinned in `package.json`, just and Docker with the Compose plugin. From the repository root:

```sh
just install
cp .env.example .env
cargo run -- key:generate
just dev
```

Use `laravel key:generate` in place of `cargo run -- key:generate` if you have installed the [Laravel CLI for Rust](https://laravel.com/rust/docs/installation#installing-the-laravel-cli). Copy `.env.example` only on first setup; keep `.env` and its application key out of Git.

Open [the app](http://localhost:8000) and [Mailpit](http://localhost:8025). `just dev` starts the local Compose services, applies migrations and runs the app, queue worker and Vite. PostgreSQL uses local port 55432 by default. To start just the Compose services, use `just up`.

With the account integration present, choose **Sign in** and open the link delivered to Mailpit. The link works once within five minutes and creates an account if needed. In **Account**, **Sign out everywhere** invalidates other sessions as well as the current one. Set `APP_URL` to the browser-facing URL so emailed links point to the right host.

## Commands

| Command | Purpose |
| --- | --- |
| `just` or `just --list` | List public recipes (the private default recipe delegates to the list). |
| `just install` | Install pinned JavaScript dependencies and Playwright Chromium. |
| `just up` | Start Compose services and wait until healthy. |
| `just down` | Stop local services, retaining volumes. |
| `just dev` | Start services, migrate the database and run the development processes. |
| `just cleanup` | Stop services and delete build and test artefacts without deleting PostgreSQL data. |
| `just format` | Format Rust and frontend files. |
| `just lint` | Check Rust formatting and Clippy, then Biome and TypeScript, including generated props. |
| `just test` | Run Rust tests and Vitest. |
| `just e2e` | Run the Playwright browser suite with axe checks. |
| `just build` | Build Rust and browser assets. |

The private `env` helper is called by recipes, not directly. It aligns the database URL with a shell-exported `DB_PORT` unless an explicit `DATABASE_URL` is already exported.

After changing Rust page props, run `cargo run -- typegen:generate` and commit the results in `resources/js/generated/`. Typecheck verifies those files before running TypeScript.

## Deploy to Dokploy

These steps use the deployment files and workflows from the Docker and Dokploy integration.

1. Create a Git-sourced Compose service tracking `main` with `compose.deploy.yml`. Route your HTTPS domain to `app` on port 8000 and set `APP_URL` to that public URL.
2. Set a fresh `APP_KEY` and a strong, URL-safe `POSTGRES_PASSWORD`. For a password requiring URL encoding, supply `DATABASE_URL` with the encoded password. The app applies pending migrations on startup under a PostgreSQL advisory lock.
3. Set `H3YSTACK_IMAGE` to `ghcr.io/<owner>/<repo>:main` in lower case and `H3YSTACK_PULL_POLICY` to `always`. Grant Dokploy pull access for a private image. The Compose service pulls the image; it does not build one.
4. Enable Auto Deploy, leave Watch Paths empty and store the service's deploy webhook URL as the GitHub Actions secret `DOKPLOY_WEBHOOK_URL`. Do not register the webhook directly in GitHub. The workflow runs checks and publishes the same image with the commit SHA and `main` tags. It calls Dokploy only if that commit is still the tip of `main`.

Keep Mailpit private. Its deployed UI binds to loopback on `DEPLOY_MAILPIT_PORT` (default 58025), separate from the local development inbox. The deploy Compose file defaults to log mail and points SMTP at Mailpit. With the account integration, magic links use the SMTP transport explicitly. To deliver them to real inboxes, pass your `MAIL_HOST`, `MAIL_PORT`, `MAIL_FROM_ADDRESS` and `MAIL_ENCRYPTION` settings through to the app container. The transport accepts `tls` or `starttls`; pass both `MAIL_USERNAME` and `MAIL_PASSWORD` when authenticating.

<!-- toggle:passkeys:start -->
## Passkeys

Sign in by email first, then add or remove credentials under **Account**. On later visits choose **Sign in with a passkey** or use a browser that offers passkey autofill. Use the host in `APP_URL`: HTTP on localhost, HTTPS elsewhere. Before rotating `APP_KEY`, preserve the previous handle secret in `PASSKEYS_USER_HANDLE_SECRET` (the original application key if no dedicated secret was set).
<!-- toggle:passkeys:end -->

<!-- toggle:ssr:start -->
## Inertia SSR

Set `INERTIA_SSR=true` in an existing `.env` to enable server rendering. `just dev` builds and watches the renderer, and `just build` also builds its bundle. The browser renders the app if the renderer is unavailable.

The local Compose `ssr` profile runs the built renderer and app together; stop `just dev` and build the assets before using that profile. In the deployment stack the Node renderer shares the app's network namespace, so the app can reach it on loopback port 13714 without publishing the port.
<!-- toggle:ssr:end -->

<!-- toggle:s3:start -->
## S3 storage

Use Docker Compose 2.30 or newer. Compose starts MinIO and creates the private bucket. Copy the settings from `.env.example`; match `MINIO_PORT` to the port in `S3_ENDPOINT` for local use. The example route, `POST /examples/storage`, writes, reads and deletes a sample object in the local environment.

Set `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` and `S3_REGION` for your provider. The app uses the AWS S3 endpoint if `S3_ENDPOINT` is unset; the deploy Compose file supplies a MinIO endpoint by default. Enable `S3_PATH_STYLE` only when required. Supply dedicated credentials in Dokploy rather than reusing local defaults.
<!-- toggle:s3:end -->

<!-- toggle:sentry:start -->
## Error tracking

Set `SENTRY_DSN` to the public project DSN from Sentry or a compatible service such as GlitchTip. The app uses it for Rust reporting and shares it with the browser via Inertia. Leave it blank to disable both clients. If you use the deploy Compose file, pass the variable through to the app container.
<!-- toggle:sentry:end -->

<!-- toggle:umami:start -->
## Umami analytics

Set `UMAMI_URL` to your tracking script URL and `UMAMI_WEBSITE_ID` to your website ID. The root view renders the script only when both are set. If you use the deploy Compose file, pass both variables through to the app container.
<!-- toggle:umami:end -->

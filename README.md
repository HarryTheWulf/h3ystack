# h3ystack

A Laravel Rust starter template with PostgreSQL, Inertia, React and Tailwind.

## Run locally

Install Rust, Node.js (see `.node-version`), pnpm, just and Docker Compose, then run:

```sh
just install
cp .env.example .env
cargo run -- key:generate
just dev
```

Open [http://localhost:8000](http://localhost:8000). `just dev` starts PostgreSQL and Mailpit, applies the database migrations, then runs the app, queue worker and Vite. The Mailpit inbox is at [http://localhost:8025](http://localhost:8025); this starter does not send SMTP mail yet.

`laravel key:generate` and `laravel typegen:generate` are equivalent to the corresponding `cargo run --` commands if you have the Laravel Rust CLI. Run `cargo run -- typegen:generate` after changing a page's Rust props. Commit the generated TypeScript in `resources/js/generated`; typecheck verifies it before running TypeScript.

Use `just --list` to find the lint, test, browser test and build commands.

## Deploy

To try the deploy stack locally:

```sh
export APP_KEY="base64:$(openssl rand -base64 32)"
docker build -t h3ystack:local .
docker compose --env-file /dev/null -f compose.deploy.yml up -d
```

The home page is at [http://localhost:8000](http://localhost:8000) and Mailpit is at [http://localhost:8025](http://localhost:8025). Mail defaults to the log driver until SMTP is configured in the app. The app applies pending migrations on startup under a PostgreSQL advisory lock.

In Dokploy, create a Git-sourced Compose service tracking `main` and `compose.deploy.yml`. Route the domain to `app` on port 8000 and set `APP_URL` to its HTTPS URL. Set a fresh `APP_KEY` and a strong `POSTGRES_PASSWORD` (use URL-safe characters, or set `DATABASE_URL` with the encoded password). Keep Mailpit private.

Set `H3YSTACK_IMAGE=ghcr.io/<owner>/<repo>:main` (lower-case) and `H3YSTACK_PULL_POLICY=always`. Give Dokploy pull access if the image is private. Enable Auto Deploy in Dokploy, leave Watch Paths empty and put the service's deploy webhook URL in the GitHub Actions secret `DOKPLOY_WEBHOOK_URL`. Do not register the webhook directly in GitHub: the workflow runs CI, publishes the same image under the commit SHA and `main`, then sends the webhook.

<!-- @toggle-begin s3 -->
Set dedicated `S3_ACCESS_KEY_ID` and `S3_SECRET_ACCESS_KEY` values in Dokploy rather than using the local MinIO defaults. MinIO uses Docker Compose 2.30 or later to create the private bucket on startup.
<!-- @toggle-end s3 -->

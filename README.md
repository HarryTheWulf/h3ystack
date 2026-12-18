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

<!-- toggle:sentry:start -->

## Optional error tracking

Set `SENTRY_DSN` in `.env` to your project's public DSN from Sentry or a compatible service such as self-hosted GlitchTip. The same public DSN configures the Rust server and is included in the browser's Inertia page props. Leave it blank or unset to disable reporting on both sides.

To remove the `sentry` toggle by hand, delete marked files and blocks, and remove `dependencies["@sentry/react"]` from `package.json`, which does not support comments. Regenerate `Cargo.lock` and `pnpm-lock.yaml` to remove the SDKs and any dependencies only they need.

<!-- toggle:sentry:end -->

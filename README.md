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
<!-- toggle:umami:start -->

## Umami analytics

Set `UMAMI_URL` to your Umami tracking script URL and `UMAMI_WEBSITE_ID` to your website ID. If either is unset or empty, the page does not load the tracking script.
<!-- toggle:umami:end -->

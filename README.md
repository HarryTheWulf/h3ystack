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

<!-- toggle:ssr:start -->
## Inertia SSR

`just dev` also builds and runs the separate Node renderer on loopback port 13714. It rebuilds the bundle when frontend files change. The app falls back to rendering in the browser if the renderer is stopped. Set `INERTIA_SSR=true` in an existing `.env` to enable server rendering.

To build and run the renderer without Vite's dev server:

```sh
pnpm exec vp build && pnpm exec vp build --ssr
node bootstrap/ssr/app.js
```

To run the built frontend with both the app and renderer in Compose, stop `just dev`, build both bundles as above without starting Node on the host, then run:

```sh
docker compose -f compose.yml --profile ssr up -d --wait
```

The renderer shares the app container's network namespace and is not exposed on the host. The app is at [http://localhost:8000](http://localhost:8000). Use `docker compose -f compose.yml --profile ssr down` before switching back to `just dev`.

The scaffold's `ssr` toggle is marked with `toggle:ssr:start` and `toggle:ssr:end` around blocks, and `toggle:ssr:file` in whole files. Remove the marked blocks and files to omit the renderer.
<!-- toggle:ssr:end -->

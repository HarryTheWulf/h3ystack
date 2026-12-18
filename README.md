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

Open [http://localhost:8000](http://localhost:8000). `just dev` starts PostgreSQL and Mailpit, applies the database migrations, then runs the app, queue worker and Vite.

Select **Sign in** and enter an email address. Open the magic link from the [Mailpit inbox](http://localhost:8025) within five minutes. The link works once, creates an account if needed and signs you in. The **Account** page lets you sign out of this browser or all browsers.

Set `APP_URL` to the public URL used in emailed links. For a real SMTP server, configure `MAIL_HOST`, `MAIL_PORT`, `MAIL_FROM_ADDRESS` and `MAIL_ENCRYPTION` (`starttls` or `tls`). Set both `MAIL_USERNAME` and `MAIL_PASSWORD` if authentication is required.

`laravel key:generate` and `laravel typegen:generate` are equivalent to the corresponding `cargo run --` commands if you have the Laravel Rust CLI. Run `cargo run -- typegen:generate` after changing a page's Rust props. Commit the generated TypeScript in `resources/js/generated`; typecheck verifies it before running TypeScript.

Use `just --list` to find the lint, test, browser test and build commands.

<!-- toggle:passkeys:start -->
## Passkeys

Sign in with an email link first. Under **Account**, add a passkey and optionally name it so you can tell it apart from others. The same page lists your passkeys and lets you remove them. Next time, use **Sign in with a passkey** or select a saved passkey from the sign-in email field in browsers that support autofill.

Open the app at `APP_URL`. Use `http://localhost` for local development and HTTPS elsewhere. Passkeys are tied to the site's domain. To keep them working through an application key rotation, configure `PASSKEYS_USER_HANDLE_SECRET` with the previous handle secret (the original `APP_KEY` if no dedicated secret was set).

The scaffold's `passkeys` toggle uses `toggle:passkeys:start` and `toggle:passkeys:end` around blocks, and `toggle:passkeys:file` in whole files. The provider's marked registration also owns the database migration. JSON does not permit comments, so `toggle:passkeys:json` in `package.json` lists the dependency keys to delete from their respective objects before deleting the marker itself. After stripping, regenerate the dependency lockfiles and page types from the remaining sources.
<!-- toggle:passkeys:end -->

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

<!-- toggle:umami:start -->
## Umami analytics

Set `UMAMI_URL` to your Umami tracking script URL and `UMAMI_WEBSITE_ID` to your website ID. If either is unset or empty, the page does not load the tracking script.
<!-- toggle:umami:end -->

<!-- toggle:sentry:start -->

## Optional error tracking

Set `SENTRY_DSN` in `.env` to your project's public DSN from Sentry or a compatible service such as self-hosted GlitchTip. The same public DSN configures the Rust server and is included in the browser's Inertia page props. Leave it blank or unset to disable reporting on both sides.

To remove the `sentry` toggle by hand, delete marked files and blocks, and remove `dependencies["@sentry/react"]` from `package.json`, which does not support comments. Regenerate `Cargo.lock` and `pnpm-lock.yaml` to remove the SDKs and any dependencies only they need.

<!-- toggle:sentry:end -->

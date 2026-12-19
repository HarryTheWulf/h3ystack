# h3ystack agent guide

Laravel Rust 0.4.0 and PostgreSQL serve Inertia v3 pages built in React and TypeScript. Tailwind CSS v4 and shadcn/ui on Base UI provide styling and components.

* Routes live in `src/routes/`; app registration is in `src/app.rs`. Keep request handling in `src/http/` and schema changes in `database/migrations/`.
* Pages live in `resources/js/pages/`, the root HTML view in `resources/views/`, and theme tokens in `resources/css/app.css`. Change Rust page props at their source, then regenerate `resources/js/generated/` using the README command.
* Start with [local setup](README.md#run-locally). Use `just format`, `just lint`, `just test` and `just e2e` for formatting and verification. Rust HTTP tests live in `tests/`, Vitest tests beside frontend source, and Playwright tests in `e2e/`.
* Pin dependencies exactly in Cargo and pnpm manifests. Use Biome for frontend lint and formatting, and Vite Plus for building and running Vitest.
* Framework APIs: load the relevant skill from [.agents/skills/](.agents/skills/) and read the docs bundled with the locked crate.
* UI changes: read the [design guide](docs/agents/design.md). Domain naming: read the [glossary](GLOSSARY.md). Architecture changes: check [the decisions](docs/adr/).
* Issues: use the [issue tracker](docs/agents/issue-tracker.md) and its [triage labels](docs/agents/triage-labels.md).
* Deploy changes: read [Deploy to Dokploy](README.md#deploy-to-dokploy). Check `Dockerfile`, `compose.deploy.yml` and the GitHub Actions workflows together; Dokploy pulls the GHCR image rather than building it.

<!-- toggle:passkeys:start -->
* Passkeys: keep the provider, routes, account controls and sign-in options together. See [Passkeys](README.md#passkeys).
<!-- toggle:passkeys:end -->
<!-- toggle:ssr:start -->
* Inertia SSR: keep the browser entry and renderer compatible. See [Inertia SSR](README.md#inertia-ssr).
<!-- toggle:ssr:end -->
<!-- toggle:s3:start -->
* S3 storage: keep disk configuration, Compose services and the local example in sync. See [S3 storage](README.md#s3-storage).
<!-- toggle:s3:end -->
<!-- toggle:sentry:start -->
* Sentry: keep server reporting and the browser's public DSN prop in sync. See [Error tracking](README.md#error-tracking).
<!-- toggle:sentry:end -->
<!-- toggle:umami:start -->
* Umami: keep the script URL and site ID env-driven. See [Umami analytics](README.md#umami-analytics).
<!-- toggle:umami:end -->

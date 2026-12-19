---
name: inertia-frontend
description: Builds Inertia v3, React, TypeScript, and Tailwind frontend pages and forms in a Laravel for Rust application. Use when creating or editing files under resources/js/, resources/css/, resources/views/, or wiring Inertia responses and shared props.
---

# Inertia Frontend (React + TypeScript + Vite Plus)

Consult `<docs>/inertia.md` (via `node .agents/skills/writing-laravel-rust-apps/scripts/docs-path.mjs`) for Laravel Rust's Inertia integration, including deferred props, flash data and testing. Use the [Inertia v3 docs](https://inertiajs.com/docs/v3) for client APIs; use the installed guide for Rust APIs rather than the PHP examples.

## Layout

* `resources/js/app.tsx`: Inertia client entry point.
* `resources/js/pages/`: Page components matching `inertia::render("Posts/Index", ...)` → `resources/js/pages/Posts/Index.tsx`.
* `resources/views/app.html`: Root HTML template.
* `resources/css/app.css`: Tailwind CSS v4 entry point.
* `src/http/middleware/mod.rs`: shared props and root view configuration.

Put reusable components in `resources/js/components/`, layouts in `resources/js/layouts/`, and shared types in `resources/js/types/`. Keep types used by only one page in the page file.

## Backend-to-Frontend Conventions

* Render pages from `web` routes using `inertia::render("Resource/Page", props! { ... })`. Inertia routes must run `HandleInertiaRequests` (registered on the `web` middleware group in `src/app.rs`).
* Pass only the props the page needs; avoid dumping sensitive columns (like password hashes or tokens) into serialised props.
* Use `HandleInertiaRequests::share` for shared props, such as an authenticated user summary or the app name.
* For a one-time message after a form submission, call `inertia::flash` before returning the redirect. Read the message from `usePage().flash` and check its type before rendering it, for example with `typeof toast === 'string'`.
* The starter's `props.status` comes from session flash, such as a notice set with `Redirect::with` before Inertia middleware runs. See `inertia.md#expired-pages` in the installed docs for that pattern.
* Return `redirect!(...)` or `Redirect::to(...)` after `POST`/`PUT`/`PATCH`/`DELETE` handlers so Inertia follows the redirect cleanly. Validation errors automatically redirect back with errors attached to the form.

## React, Inertia v3 & Tailwind v4 Conventions

* Use the generated page types for Rust page props.
* Type a relationship as optional when the page can receive it unloaded. For example, `comments?: Comment[]` distinguishes an omitted relationship from an empty list of loaded comments.
* Always use Inertia's `<Link>` component (not `<a>` tags) for internal links so navigation stays client-side.
* Prefer Inertia's `<Form>` component from `@inertiajs/react` for form submissions (it handles CSRF, validation errors, `processing`, and resets cleanly). Use `useForm` only when you need programmatic control, and never submit raw `<form>` elements without Inertia.
* Always handle the initial `undefined` state with a loading or skeleton state when rendering deferred props.
* Configure Tailwind CSS v4 theme tokens in `resources/css/app.css` with `@import "tailwindcss";` and `@theme` (do not create a `tailwind.config.js`). Avoid deprecated v3 utilities (`bg-opacity-*` → `bg-blue-500/50`, `flex-shrink-*` → `shrink-*`, `flex-grow-*` → `grow-*`), prefer `gap-*` over margins for spacing between siblings, and match existing `dark:` variants if the app supports dark mode.
<!-- toggle:ssr:start -->
* With SSR enabled, keep the initial server and browser renders identical. Pass time, locale and random values in Rust props or initialise browser-only state in `useEffect`.
<!-- toggle:ssr:end -->
* If frontend changes aren't appearing or you hit a Vite manifest error, run `just build` or check that `just dev` is running.
* For Inertia DevTools through a tunnel, check `inertia.md#inspecting-requests-with-devtools` and allow the development hostname in `INERTIA_DEVTOOLS_HOSTS` only in the local environment.

## Verification Commands

```sh
pnpm run typecheck
pnpm run lint
just build
```

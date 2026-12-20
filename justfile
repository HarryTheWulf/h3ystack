[private]
default:
    @just --list

import? 'packages/create-h3ystack-app/combinations.just'

# Install JavaScript dependencies and Chromium for Playwright
[group("Setup")]
install:
    pnpm install --frozen-lockfile
    pnpm exec playwright install chromium

# Start local Postgres and Mailpit
[group("Development")]
up:
    docker compose -f compose.yml up -d --wait

# Stop local services without deleting their data
[group("Development")]
down:
    docker compose -f compose.yml down

# Apply migrations before running the queue worker, app and Vite together
[group("Development")]
dev: up
    #!/bin/sh
    set -eu
    just env cargo run -- migrate:isolated
    set -- "just env pnpm run dev"
    # toggle:ssr:start
    pnpm exec vp build --ssr
    set -- "$@" "node --watch bootstrap/ssr/app.js || true" "pnpm exec vp build --ssr --watch || true"
    # toggle:ssr:end
    exec pnpm exec concurrently --kill-others-on-fail --success command-0 "$@"

# Remove local service containers and build artefacts, retaining Postgres data
[group("Development")]
cleanup: down
    cargo clean
    rm -rf public/build public/hot playwright-report test-results
    # toggle:ssr:start
    rm -rf bootstrap/ssr
    # toggle:ssr:end

# Format Rust, TypeScript and CSS
[group("Checks")]
format:
    cargo fmt
    pnpm run format

# Check Rust, Biome and TypeScript, including the generated page types
[group("Checks")]
lint:
    cargo fmt --check
    cargo clippy --all-targets --locked -- -D warnings
    pnpm run lint
    pnpm run typecheck

# Run the Rust HTTP tests and Vitest
[group("Checks")]
test: up
    just env cargo test --locked
    pnpm exec vp test

# Build the app and run Playwright with axe
[group("Checks")]
e2e *args: up
    pnpm exec playwright test {{ args }}

# Build the application and its browser assets
[group("Build")]
build:
    cargo build --locked
    pnpm run build
    # toggle:ssr:start
    pnpm exec vp build --ssr
    # toggle:ssr:end

# Align DATABASE_URL with an explicit DB_PORT override without sourcing .env
[private]
[positional-arguments]
env *command:
    #!/usr/bin/env bash
    set -euo pipefail
    if [[ -z "${DATABASE_URL:-}" && -n "${DB_PORT:-}" ]]; then
        export DATABASE_URL="postgres://h3ystack:h3ystack@127.0.0.1:${DB_PORT}/h3ystack"
    fi
    exec "$@"

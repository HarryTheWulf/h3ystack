[private]
default:
    @just --list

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
    just env cargo run -- migrate:isolated
    just env pnpm run dev

# Remove local service containers and build artefacts, retaining Postgres data
[group("Development")]
cleanup: down
    cargo clean
    rm -rf public/build public/hot playwright-report test-results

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

# Run a command with .env loaded and DATABASE_URL aligned with DB_PORT when overridden
[private]
[positional-arguments]
env *command:
    #!/usr/bin/env bash
    set -euo pipefail
    explicit_db_url="${DATABASE_URL:-}"
    explicit_db_port="${DB_PORT:-}"
    if [[ -f .env ]]; then
        set -a
        source .env
        set +a
    fi
    if [[ -n "$explicit_db_url" ]]; then
        export DATABASE_URL="$explicit_db_url"
    elif [[ -n "$explicit_db_port" ]]; then
        export DATABASE_URL="postgres://h3ystack:h3ystack@127.0.0.1:${explicit_db_port}/h3ystack"
    else
        export DATABASE_URL="${DATABASE_URL:-postgres://h3ystack:h3ystack@127.0.0.1:55432/h3ystack}"
    fi
    exec "$@"

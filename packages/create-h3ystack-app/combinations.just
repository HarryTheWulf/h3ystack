# Scaffold and check every supported toggle combination, or only the named combination
[group("Checks")]
[positional-arguments]
combinations selection="":
    #!/usr/bin/env bash
    set -euo pipefail

    toggles=(passkeys ssr s3 sentry umami)
    combinations=(all-off all-on "${toggles[@]}")
    if [[ -n "$1" ]]; then
        case "$1" in
            all-off|all-on|passkeys|ssr|s3|sentry|umami) combinations=("$1") ;;
            *) printf 'Unknown combination: %s\nChoose from: %s\n' "$1" "${combinations[*]}" >&2; exit 2 ;;
        esac
    fi

    cli_dir="$(pwd)/packages/create-h3ystack-app"
    pnpm --dir "$cli_dir" install --frozen-lockfile
    pnpm --dir "$cli_dir" run build
    pnpm --dir "$cli_dir" run prepare-template

    work="$(mktemp -d)"
    trap 'rm -rf -- "$work"' EXIT
    export CARGO_TARGET_DIR="${CARGO_TARGET_DIR:-$work/target}"
    export COMPOSE_PROJECT_NAME="h3ystack-combinations-$(basename "$work" | tr '[:upper:]' '[:lower:]' | tr -d '.')"
    cd "$work"

    for combination in "${combinations[@]}"; do
        printf '\n=== Checking %s ===\n' "$combination"
        args=()
        for toggle in "${toggles[@]}"; do
            if [[ "$combination" == all-on || "$combination" == "$toggle" ]]; then
                args+=("--$toggle")
            else
                args+=("--$toggle=false")
            fi
        done

        app="matrix-$combination"
        node "$cli_dir/dist/cli.js" "$app" --yes --install=false --git=false "${args[@]}"
        (
            cd "$app"
            unset DATABASE_URL DB_WRITE_URL DB_READ_HOSTS DB_CONNECTION
            cp .env.example .env
            pnpm install --no-frozen-lockfile
            cargo update --workspace
            just format
            just lint
            just build
            if [[ "${CI:-}" == true ]]; then
                pnpm exec playwright install --with-deps chromium
            else
                pnpm exec playwright install chromium
            fi
            trap 'docker compose -f compose.yml down --volumes' EXIT
            just test
            just e2e
        )
        printf '=== Passed %s ===\n' "$combination"
    done

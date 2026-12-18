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

<!-- @toggle-begin s3 -->
## S3 storage

With Docker Compose 2.30 or newer, `docker compose -f compose.yml up -d --wait` also starts MinIO and creates the private `S3_BUCKET`. The local service uses Silo, a maintained MinIO build, because upstream no longer publishes Community Edition images.

Copy the storage settings from `.env.example` to `.env`. If you change `MINIO_PORT`, match the port in `S3_ENDPOINT`. For another S3 provider, set the bucket, access key, secret and region for that provider. Leave `S3_ENDPOINT` unset for AWS S3 and use `S3_PATH_STYLE=true` only if your provider requires path-style requests. The bundled credentials are for local development only.

With the app running in `APP_ENV=local`, send `POST /examples/storage` to write and read back a sample text file, then delete it. For a local command-line request:

```sh
curl --fail --request POST --header 'Sec-Fetch-Site: same-origin' http://localhost:8000/examples/storage
```

`cargo test --test storage` exercises the same route against the real bucket, without faking storage.

To remove storage by hand, delete each file headed `@toggle-file s3` and each `@toggle-begin s3` / `@toggle-end s3` block, including its markers. Remove the corresponding settings from your local `.env` and run `cargo check` to update `Cargo.lock`.
<!-- @toggle-end s3 -->

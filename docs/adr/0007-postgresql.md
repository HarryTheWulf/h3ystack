# Use PostgreSQL and isolated migrations

Use Eloquent models and schema-builder migrations on plain PostgreSQL, with one application role instead of carrying spatial extensions or read-only roles into all apps. Use `migrate:isolated` with a PostgreSQL advisory lock so concurrent instances can start safely.

# Use passwordless session authentication

Use Laravel Rust session authentication with a user per `users` row. Application-managed magic links are short-lived, single-use and rate-limited; a session version lets a user invalidate all their sessions without enumerating them.

<!-- toggle:passkeys:start -->
Use `laravel-passkey =0.5.0` and the pinned `@laravel/passkeys` browser package for optional sign-in. The framework provider owns the credential migration.
<!-- toggle:passkeys:end -->

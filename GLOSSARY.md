# h3ystack

A starter for creating a Laravel Rust application with a selected set of features.

## Language

**Starter**:
The runnable reference app that serves as the **Scaffolder**'s template.

**Scaffolder**:
The CLI that creates a new application from the **Starter**.

**Toggle**:
A choice made when generating an application about whether to include a feature. It is distinct from an environment setting that configures a feature already present.

**User**:
A person with an account in the application.

**Magic link**:
A short-lived, single-use link sent by email to sign in or create a **User** account.

**Sign out everywhere**:
The account action that ends the **User**'s current session and invalidates their other sessions.

<!-- toggle:passkeys:start -->
**Passkey**:
A site-bound credential a **User** can add after signing in and use instead of a **Magic link** on later visits.
<!-- toggle:passkeys:end -->

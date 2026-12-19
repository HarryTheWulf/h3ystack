<!-- toggle:sentry:start -->
# Use one public DSN for error reporting

Use `sentry` on the Rust server and `@sentry/react` in the browser. Pass the public `SENTRY_DSN` through shared Inertia props so both clients switch off when it is unset and a compatible service such as GlitchTip can be used.
<!-- toggle:sentry:end -->

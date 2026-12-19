<!-- toggle:ssr:start -->
# Run Inertia SSR in a separate process

Use a separate Node service for the Inertia SSR bundle so the Rust app can fall back to browser rendering when it is unavailable. In Compose the renderer shares the app's network namespace instead of publishing an extra port.
<!-- toggle:ssr:end -->

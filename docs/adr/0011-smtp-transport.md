# Keep SMTP behind an app transport

Use `lettre` behind Laravel Rust's mail transport interface until the framework supplies SMTP. Run Mailpit in local and deploy Compose for inspection without delivering to real inboxes; configure real SMTP at the deployment boundary.

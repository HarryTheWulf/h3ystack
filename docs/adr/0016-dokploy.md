# Publish one image and deploy with Dokploy

Run checks on every pull request. On `main`, publish one GHCR image with commit SHA and `main` tags, then call the Dokploy webhook stored as a secret if the commit is still the branch tip. Compose has no `build:` so Dokploy pulls the tested image; versioned releases are outside the first cut.

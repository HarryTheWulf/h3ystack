---
name: create-h3ystack-app
description: "Create or scaffold a new h3ystack app. Use when the user asks for a new h3ystack project, for example, 'Make me a h3ystack app'."
---

# Create a h3ystack app

Ask only for choices the user has not already supplied. Offer these defaults when asking:

| Choice | Default | Yes | No |
| --- | --- | --- | --- |
| Passkeys | On | `--passkeys` | `--passkeys=false` |
| Inertia SSR | Off | `--ssr` | `--ssr=false` |
| S3 / MinIO storage | Off | `--s3` | `--s3=false` |
| Sentry error tracking | Off | `--sentry` | `--sentry=false` |
| Umami analytics | Off | `--umami` | `--umami=false` |
| Run `git init` | Yes | `--git` | `--git=false` |
| Run `pnpm install` | Yes | `--install` | `--install=false` |

Adding `=true` to a flag in the Yes column has the same effect as passing it without a value.

* Ask for the project name and target directory if missing. Default to a directory named after the project under the current working directory. The CLI creates the name as a child of its working directory. If the target's final component differs from the project name, clarify the intended name or path before running. The target must be absent or an empty directory.
* Validate the name before running the CLI, even if the user supplied it. The CLI's Cargo and npm naming rules require 1 to 64 lowercase ASCII letters, digits or hyphens, starting with a letter and ending with a letter or digit. Reject these reserved names and ask for a replacement:
  * `as async await become box break const continue crate do dyn else enum extern false final fn for gen if impl in let loop macro match mod move mut override priv pub ref return safe self static struct super trait true try type typeof union unsafe unsized use virtual where while yield`
  * `build deps examples incremental test aux con nul prn`, and `com` or `lpt` followed by a single digit.
* If dependency installation is enabled, check that `pnpm` is on PATH before running the CLI (for example, with `command -v pnpm`). If it is missing, tell the user and offer to install pnpm or skip installation with `--install=false`. Wait for their choice before scaffolding.
* Create the agreed target's parent directory if it does not exist. Use that parent as the command's working directory. Run `npx --yes @wulfvalley/create-h3ystack-app <name> --yes` followed by exactly one flag per feature from the table and any flags for setup steps the user declined. The first yes option belongs to npx and the second belongs to the scaffolder. Let the CLI handle generation rather than copying the template or stripping markers yourself.
* On success, report the target path and relay the CLI's printed next steps. Make clear that directory changes in those steps are relative to the parent used for scaffolding. On failure, report the CLI error instead of claiming the app was created.

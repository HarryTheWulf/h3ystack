# Use a Node scaffolder

The CLI is specified as TypeScript on Node with an exactly pinned prompt library. `create-h3ystack-app [name]` prompts for missing choices, renames `h3ystack` to the project name, writes the app and prints next steps. Each toggle accepts a single flag with an optional `=true` or `=false` value; `--yes` uses defaults, and `--install=false` and `--git=false` skip those setup steps.

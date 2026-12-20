# create-h3ystack-app

Scaffold a new app from [h3ystack](https://github.com/HarryTheWulf/h3ystack): a Laravel Rust starter with PostgreSQL, Inertia, React and Tailwind CSS. You only need Node 22.12 or later.

```sh
npx @wulfvalley/create-h3ystack-app my-app
```

The CLI asks for any choices you haven't passed as flags, writes the app into `my-app`, runs `git init` and `pnpm install`, then prints the next steps. It refuses to write into a non-empty directory.

## Options

Pass the project name as the first argument, or the CLI asks for it. Names use 1 to 64 lowercase letters, digits or hyphens, start with a letter and can't be a reserved Rust or Cargo name.

| Flag | Default | Effect |
| --- | --- | --- |
| `--passkeys` | on | Passkey sign-in alongside magic links |
| `--ssr` | off | Inertia server-side rendering service |
| `--s3` | off | S3 or MinIO object storage |
| `--sentry` | off | Sentry error tracking |
| `--umami` | off | Umami analytics |
| `--git` | on | Run `git init` |
| `--install` | on | Run `pnpm install` |
| `--yes` | | Skip prompts and use defaults for omitted toggles; needs a project name |

Use a bare flag or `=true` to enable an option, and `=false` to disable it. Pass each flag at most once.

```sh
npx @wulfvalley/create-h3ystack-app my-app --yes --passkeys=false --sentry=true --install=false
```

Features you leave off leave no trace in the generated app. See the [h3ystack README](https://github.com/HarryTheWulf/h3ystack#readme) for running and deploying it.

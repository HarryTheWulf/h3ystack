#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { lstatSync, mkdirSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { cancel, confirm, isCancel, text } from '@clack/prompts';
import { scaffold, type Toggle, type Toggles } from './scaffold.js';

const defaults: Toggles = { passkeys: true, ssr: false, s3: false, sentry: false, umami: false };
const labels: Record<Toggle, string> = {
    passkeys: 'Passkeys',
    ssr: 'Inertia SSR',
    s3: 'S3 storage',
    sentry: 'Sentry error tracking',
    umami: 'Umami analytics',
};
const toggleNames = Object.keys(defaults) as Toggle[];
const flagNames = ['yes', 'install', 'git', ...toggleNames] as const;
type Flag = (typeof flagNames)[number];
const reservedNames = new Set(
    (
        'as async await become box break const continue crate do dyn else enum extern false final fn for gen if '
        + 'impl in let loop macro match mod move mut override priv pub ref return safe self static struct super '
        + 'trait true try type typeof union unsafe unsized use virtual where while yield '
        + 'build deps examples incremental test'
    ).split(' '),
);

function validateName(name = '') {
    if (!/^[a-z][a-z0-9-]{0,63}$/.test(name) || name.endsWith('-')) {
        return 'Use 1 to 64 lowercase ASCII letters, digits or hyphens; start with a letter and end with a letter or digit.';
    }
    if (reservedNames.has(name) || /^(?:aux|con|nul|prn|(?:com|lpt)[0-9])$/.test(name)) {
        return `"${name}" is a reserved package name.`;
    }
}

function parseFlags() {
    const { positionals, tokens } = parseArgs({
        allowPositionals: true,
        strict: false,
        tokens: true,
    });
    const values: Partial<Record<Flag, boolean>> = {};
    for (const token of tokens) {
        if (token.kind !== 'option') {
            continue;
        }
        const { name, rawName, value } = token;
        const flag = flagNames.find(flag => flag === name);
        if (!flag) {
            throw new Error(`Unknown flag "${rawName}".`);
        }
        if (Object.hasOwn(values, flag)) {
            throw new Error(`Duplicate flag "${rawName}".`);
        }
        if (flag === 'yes' && value !== undefined) {
            throw new Error(`Flag "${rawName}" does not take a value.`);
        }
        if (value !== undefined && value !== 'true' && value !== 'false') {
            throw new Error(`Invalid value "${value}" for "${rawName}": expected true or false.`);
        }
        values[flag] = value !== 'false';
    }
    return { values, positionals };
}

async function main() {
    const { values, positionals } = parseFlags();
    const { git = true, install = true, yes } = values;
    if (positionals.length > 1) {
        throw new Error('Expected only one project name.');
    }
    let [name] = positionals;
    if (name === undefined) {
        if (yes) {
            throw new Error('A project name is required with --yes.');
        }
        const answer = await text({ message: 'Project name', validate: validateName });
        if (isCancel(answer)) {
            return cancelled();
        }
        name = answer;
    }
    const invalid = validateName(name);
    if (invalid) {
        throw new Error(`Invalid project name: ${invalid}`);
    }

    const target = resolve(name);
    const existing = lstatSync(target, { throwIfNoEntry: false });
    if (existing && (!existing.isDirectory() || readdirSync(target).length > 0)) {
        throw new Error(`Refusing to overwrite "${target}": the target must be an empty directory or not exist.`);
    }

    const toggles = { ...defaults };
    for (const toggle of toggleNames) {
        const supplied = values[toggle];
        if (supplied !== undefined) {
            toggles[toggle] = supplied;
        } else if (!yes) {
            const answer = await confirm({ message: `Include ${labels[toggle]}?`, initialValue: defaults[toggle] });
            if (isCancel(answer)) {
                return cancelled();
            }
            toggles[toggle] = answer;
        }
    }

    if (existing && readdirSync(target).length > 0) {
        throw new Error(`Refusing to overwrite "${target}": the target must be an empty directory.`);
    }
    const template = fileURLToPath(new URL('../template/', import.meta.url));
    if (!existing) {
        mkdirSync(target);
    }
    scaffold(template, target, name, toggles);

    if (git) {
        execFileSync('git', ['init'], { cwd: target, stdio: 'inherit' });
    }
    if (install) {
        execFileSync('pnpm', ['install'], { cwd: target, stdio: 'inherit', shell: process.platform === 'win32' });
    }
    console.log(
        [
            `Created ${name}. Next steps:`,
            `  cd ${name}`,
            ...(!install ? ['  pnpm install'] : []),
            '  cp .env.example .env',
            '  laravel key:generate  # or cargo run -- key:generate',
            '  just up',
            '  just dev',
        ].join('\n'),
    );
}

function cancelled() {
    cancel('Scaffolding cancelled.');
    process.exitCode = 1;
}

main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
});

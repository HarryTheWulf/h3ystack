import { spawnSync } from 'node:child_process';
import {
    copyFileSync,
    existsSync,
    mkdirSync,
    mkdtempSync,
    readFileSync,
    readdirSync,
    rmSync,
    writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, expect, test } from 'vitest';

const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url));
let cwd: string;

beforeEach(() => {
    cwd = mkdtempSync(join(tmpdir(), 'create-app-'));
});

afterEach(() => {
    rmSync(cwd, { recursive: true, force: true });
});

function run(...args: string[]) {
    return spawnSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8' });
}

const withoutSetup = ['--yes', '--install=false', '--git=false'];
const features = [
    ['passkeys', '// toggle:passkeys:', '', '## Passkeys', undefined],
    ['ssr', '# toggle:ssr:', '', '## Inertia SSR', '0012-optional-rendering.md'],
    ['s3', '<!-- toggle:s3:', ' -->', '## S3 storage', '0013-optional-object-storage.md'],
    ['sentry', '{/* toggle:sentry:', ' */}', '## Error tracking', '0014-optional-error-reporting.md'],
    ['umami', '{# toggle:umami:', ' #}', '## Umami analytics', '0015-optional-analytics.md'],
] as const;
const booleanFlags = [...features.map(([name]) => name), 'git', 'install'];

function stubPnpm() {
    const fakePnpm = join(cwd, 'pnpm');
    writeFileSync(fakePnpm, '#!/bin/sh\nprintf "%s\n" "$*" > .pnpm-args\n', { mode: 0o755 });
    return { ...process.env, PATH: `${cwd}:${process.env.PATH}` };
}

test('scaffolds a renamed app with the default choices and no setup commands', () => {
    const result = run('my-app', ...withoutSetup);
    expect(result.stderr).toBe('');
    expect(result.status).toBe(0);
    const app = join(cwd, 'my-app');
    const read = (path: string) => readFileSync(join(app, path), 'utf8');

    expect(read('Cargo.toml')).toContain('name = "my-app"');
    expect(JSON.parse(read('package.json')).name).toBe('my-app');
    expect(read('.env.example')).toContain('APP_NAME="my-app"');
    expect(read('compose.yml')).toContain('POSTGRES_DB: "my-app"');
    expect(read('README.md')).toContain('MY_APP_IMAGE');
    expect(read('e2e/home.spec.ts')).toContain("toHaveTitle('my-app')");
    expect(read('README.md')).toContain('## Passkeys');
    expect(read('README.md')).not.toContain('## Create an app with an agent');
    expect(read('README.md')).not.toMatch(/## (Inertia SSR|S3 storage|Error tracking|Umami analytics)/);
    expect(read('.env.example')).not.toContain('INERTIA_SSR');

    const paths = readdirSync(app, { recursive: true, encoding: 'utf8', withFileTypes: true });
    for (const entry of paths.filter(entry => entry.isFile())) {
        expect(readFileSync(join(entry.parentPath, entry.name), 'utf8')).not.toMatch(/h3ystack|toggle:/i);
    }
    expect(readdirSync(app)).toContain('.gitignore');
    expect(readdirSync(app)).not.toContain('.git');
    expect(readdirSync(app)).not.toContain('node_modules');
    for (const step of ['cd my-app', 'cp .env.example .env', 'laravel key:generate', 'just up', 'just dev']) {
        expect(result.stdout).toContain(step);
    }
});

test('disables Passkeys with an explicit false value', () => {
    const result = run('my-app', '--passkeys=false', '--yes', '--install=false', '--git=false');
    expect(result.status, result.stderr).toBe(0);
    expect(readFileSync(join(cwd, 'my-app', 'README.md'), 'utf8')).not.toContain('## Passkeys');
});

test.each([
    ['--passkeys', '--passkeys=false'],
    ['--ssr=true', '--ssr=false'],
    ['--yes', '--yes'],
])('rejects duplicate flags %s and %s', (first, second) => {
    const result = run('my-app', first, second, '--git=false', '--install=false');
    expect(result.status).toBe(1);
    expect(result.stderr.trim()).toBe(`Duplicate flag "${first.split('=')[0]}".`);
    expect(readdirSync(cwd)).toEqual([]);
});

test.each(booleanFlags)('rejects the old negated flag for %s', name => {
    const flag = `--no-${name}`;
    const result = run('my-app', ...withoutSetup, flag);
    expect(result.status).toBe(1);
    expect(result.stderr.trim()).toBe(`Unknown flag "${flag}".`);
    expect(readdirSync(cwd)).toEqual([]);
});

test.each(['maybe', '', 'TRUE', '0'])('rejects the invalid boolean value "%s"', value => {
    const result = run('my-app', ...withoutSetup, `--ssr=${value}`);
    expect(result.status).toBe(1);
    expect(result.stderr.trim()).toBe(`Invalid value "${value}" for "--ssr": expected true or false.`);
    expect(readdirSync(cwd)).toEqual([]);
});

test('keeps Postgres credential values as strings for a project named null', () => {
    const result = run('null', ...withoutSetup);
    expect(result.status, result.stderr).toBe(0);
    const compose = readFileSync(join(cwd, 'null', 'compose.yml'), 'utf8');
    for (const key of ['POSTGRES_USER', 'POSTGRES_PASSWORD', 'POSTGRES_DB']) {
        expect(compose).toContain(`${key}: "null"`);
    }
});

test.each(['', 'My-app', 'my app', '1app', 'fn', 'test', 'café', '-app', 'app-', 'my_app', 'a'.repeat(65)])(
    'rejects invalid name "%s" without creating files',
    name => {
        const result = run('--', name);
        expect(result.status).toBe(1);
        expect(result.stderr).toContain('Invalid project name');
        expect(readdirSync(cwd)).toEqual([]);
    },
);

test('--yes rejects a missing name without prompting or writing files', () => {
    const result = run(...withoutSetup);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('A project name is required with --yes.');
    expect(readdirSync(cwd)).toEqual([]);
});

test('accepts every CLI flag documented in the create-h3ystack-app skill', () => {
    const skillPath = new URL('../../../.agents/skills/create-h3ystack-app/SKILL.md', import.meta.url);
    const skill = readFileSync(skillPath, 'utf8');
    const flags = [...new Set(skill.match(/(?<![\w-])--\w[\w-]*(?:=\w+)?/g))];
    expect(flags).toEqual(
        expect.arrayContaining(['--yes', ...booleanFlags.flatMap(name => [`--${name}`, `--${name}=false`])]),
    );

    const env = stubPnpm();
    const enabled = flags.filter(flag => !flag.endsWith('=false'));
    const disabled = flags.filter(flag => flag.endsWith('=false'));
    for (const [name, choices] of [
        ['enabled-app', enabled],
        ['disabled-app', ['--yes', ...disabled]],
    ] as const) {
        const result = spawnSync(process.execPath, [cli, name, ...choices], { cwd, env, encoding: 'utf8' });
        expect(result.status, result.stderr).toBe(0);
        expect(result.stdout).toContain(`Created ${name}. Next steps:`);
    }
});

test('refuses a non-empty target without altering it', () => {
    const app = join(cwd, 'my-app');
    const existing = join(app, '.existing');
    mkdirSync(app);
    writeFileSync(existing, 'leave me alone');

    const result = run('my-app', ...withoutSetup);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Refusing to overwrite');
    expect(readdirSync(app)).toEqual(['.existing']);
    expect(readFileSync(existing, 'utf8')).toBe('leave me alone');
});

test('uses an existing empty directory and only runs the enabled setup commands', () => {
    const app = join(cwd, 'my-app');
    mkdirSync(app);
    const env = stubPnpm();

    const withoutInstall = spawnSync(process.execPath, [cli, 'my-app', '--yes', '--install=false'], { cwd, env });
    expect(withoutInstall.status).toBe(0);
    expect(existsSync(join(app, '.git', 'HEAD'))).toBe(true);
    expect(existsSync(join(app, '.pnpm-args'))).toBe(false);

    const withBoth = spawnSync(process.execPath, [cli, 'other-app', '--yes'], { cwd, env });
    expect(withBoth.status).toBe(0);
    expect(existsSync(join(cwd, 'other-app', '.git', 'HEAD'))).toBe(true);
    expect(readFileSync(join(cwd, 'other-app', '.pnpm-args'), 'utf8')).toBe('install\n');
});

test.each(['', '=true'])('enables both setup steps with the suffix "%s"', suffix => {
    const env = stubPnpm();
    const result = spawnSync(process.execPath, [cli, 'my-app', '--yes', `--git${suffix}`, `--install${suffix}`], {
        cwd,
        env,
        encoding: 'utf8',
    });
    expect(result.status, result.stderr).toBe(0);
    expect(existsSync(join(cwd, 'my-app', '.git', 'HEAD'))).toBe(true);
    expect(readFileSync(join(cwd, 'my-app', '.pnpm-args'), 'utf8')).toBe('install\n');
});

function scenarios() {
    return [
        { label: 'all off', enabled: [] },
        { label: 'all on', enabled: features.map(([name]) => name) },
        { label: 'all explicitly true', enabled: features.map(([name]) => name), onSuffix: '=true' },
        ...features.map(([name]) => ({ label: `only ${name}`, enabled: [name] })),
    ];
}

function fixtureCli() {
    const fixture = join(cwd, 'fixture');
    const dist = join(fixture, 'dist');
    const template = join(fixture, 'template');
    mkdirSync(dist, { recursive: true });
    mkdirSync(template);
    writeFileSync(join(fixture, 'package.json'), '{"type":"module"}');
    const executable = join(dist, 'cli.js');
    copyFileSync(cli, executable);

    const blocks: string[] = [];
    const manifest: Record<string, unknown> = { name: 'h3ystack', scripts: {}, dependencies: { base: '1.0.0' } };
    for (const [feature, prefix, suffix] of features) {
        const start = `${prefix}start${suffix}`;
        const end = `${prefix}end${suffix}`;
        const block = `${start}\n${feature} content\n${end}\n`;
        blocks.push(block);
        writeFileSync(join(template, `${feature}.txt`), `${prefix}file${suffix}\n${feature} file\n`);
        writeFileSync(join(template, `${feature}.md`), block);
        Object.assign(manifest.dependencies as object, { [feature]: '2.0.0' });
        Object.assign(manifest.scripts as object, { [feature]: `run-${feature}` });
        manifest[`toggle:${feature}:json`] = { dependencies: [feature], scripts: [feature] };
    }
    writeFileSync(join(template, 'blocks.txt'), `Keep\n${blocks.join('')}Finish\n`);
    writeFileSync(join(template, 'package.json'), JSON.stringify(manifest));
    writeFileSync(
        join(template, 'main.rs'),
        'extern crate h3ystack;\nuse h3ystack::Thing;\n// h3ystack H3YSTACK H3ystack\n',
    );
    writeFileSync(join(template, 'asset.bin'), Buffer.from([0, 255, 12]));
    return executable;
}

test.each(scenarios())('scaffolds $label with all marker types', ({ enabled, onSuffix = '' }) => {
    const choices = features.map(([name]) => `--${name}${enabled.includes(name) ? onSuffix : '=false'}`);
    const real = run('real-app', ...withoutSetup, ...choices);
    expect(real.stderr).toBe('');
    expect(real.status).toBe(0);

    const fixture = spawnSync(process.execPath, [fixtureCli(), 'my-app', ...withoutSetup, ...choices], {
        cwd,
        encoding: 'utf8',
    });
    expect(fixture.stderr).toBe('');
    expect(fixture.status).toBe(0);

    const readme = readFileSync(join(cwd, 'real-app', 'README.md'), 'utf8');
    const types = readFileSync(join(cwd, 'real-app', 'resources/js/generated/types.ts'), 'utf8');
    expect(types.includes('passkeys: PasskeySummary[]')).toBe(enabled.includes('passkeys'));
    expect(types.includes('export type PasskeySummary')).toBe(enabled.includes('passkeys'));
    const app = join(cwd, 'my-app');
    const manifest = JSON.parse(readFileSync(join(app, 'package.json'), 'utf8'));
    const blocks = readFileSync(join(app, 'blocks.txt'), 'utf8');
    expect(blocks).toBe(`Keep\n${enabled.map(name => `${name} content\n`).join('')}Finish\n`);
    expect(manifest.dependencies.base).toBe('1.0.0');
    expect(readFileSync(join(app, 'main.rs'), 'utf8')).toBe(
        'extern crate my_app;\nuse my_app::Thing;\n// my-app MY_APP MyApp\n',
    );
    expect(readFileSync(join(app, 'asset.bin'))).toEqual(Buffer.from([0, 255, 12]));
    for (const [name, , , heading, adr] of features) {
        const on = enabled.includes(name);
        expect(readme.includes(heading)).toBe(on);
        if (adr) {
            expect(existsSync(join(cwd, 'real-app', 'docs', 'adr', adr))).toBe(on);
        }
        expect(manifest[`toggle:${name}:json`]).toBeUndefined();
        expect(manifest.dependencies[name]).toBe(on ? '2.0.0' : undefined);
        expect(manifest.scripts[name]).toBe(on ? `run-${name}` : undefined);
        const whole = join(app, `${name}.txt`);
        const block = join(app, `${name}.md`);
        if (on) {
            expect(readFileSync(whole, 'utf8')).toBe(`${name} file\n`);
            expect(readFileSync(block, 'utf8')).toBe(`${name} content\n`);
        } else {
            expect(existsSync(whole)).toBe(false);
            expect(existsSync(block)).toBe(false);
        }
    }
});

test('runs from an npm tarball with an empty cache in offline mode', () => {
    const packageRoot = fileURLToPath(new URL('../', import.meta.url));
    const env = { ...process.env, npm_config_cache: join(cwd, 'cache'), npm_config_offline: 'true' };
    const pack = spawnSync('npm', ['pack', '--pack-destination', cwd, '--json'], {
        cwd: packageRoot,
        env,
        encoding: 'utf8',
    });
    expect(pack.status, pack.stderr).toBe(0);
    const [{ filename, files }] = JSON.parse(pack.stdout) as { filename: string; files: { path: string }[] }[];
    const paths = files.map(file => file.path);
    expect(paths.filter(path => !path.startsWith('template/')).sort()).toEqual([
        'LICENCE',
        'README.md',
        'dist/cli.js',
        'package.json',
    ]);
    expect(paths).toContain('template/Cargo.toml');
    expect(paths).toContain('template/.agents/LICENCE.md');
    expect(paths).not.toContain('template/LICENCE');
    expect(paths).not.toContain('template/.agents/skills/create-h3ystack-app/SKILL.md');
    expect(paths).not.toContain('template/.github/workflows/combinations.yml');
    expect(paths).not.toContain('template/.github/workflows/release.yml');
    const result = spawnSync('npx', ['--yes', `file:${join(cwd, filename)}`, 'my-app', ...withoutSetup], {
        cwd,
        env,
        encoding: 'utf8',
    });
    expect(result.status, result.stderr).toBe(0);
    expect(readFileSync(join(cwd, 'my-app', '.gitignore'), 'utf8')).toContain('node_modules/');
    expect(readFileSync(join(cwd, 'my-app', 'Cargo.toml'), 'utf8')).toContain('name = "my-app"');
});

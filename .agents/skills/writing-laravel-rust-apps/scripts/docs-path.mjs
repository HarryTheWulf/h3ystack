import { execFileSync } from 'node:child_process';
import path from 'node:path';

const rustc = execFileSync('rustc', ['-vV'], { encoding: 'utf8' });
const host = rustc.match(/^host:\s*(\S+)/m)?.[1];

if (!host) {
    console.error('could not determine rustc host target');
    process.exit(1);
}

const args = ['metadata', '--locked', '--format-version', '1', '--filter-platform', host];
const execOptions = { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 };

let raw;

try {
    raw = execFileSync('cargo', [...args, '--offline'], {
        ...execOptions,
        stdio: ['ignore', 'pipe', 'ignore'],
    });
} catch {
    try {
        raw = execFileSync('cargo', args, execOptions);
    } catch (error) {
        process.exit(error.status ?? 1);
    }
}

const meta = JSON.parse(raw);
const workspaceMembers = new Set(meta.workspace_members ?? []);
const root = meta.resolve?.nodes.find(entry => entry.id === meta.resolve.root);
const dependencies = new Set(root?.deps.map(entry => entry.pkg));
const pkg = meta.packages.find(
    entry => entry.name === 'laravel-rust' && dependencies.has(entry.id) && !workspaceMembers.has(entry.id),
);

if (!pkg) {
    console.error('laravel-rust package not found in cargo metadata');
    process.exit(1);
}

console.log(path.join(path.dirname(pkg.manifest_path), 'docs'));

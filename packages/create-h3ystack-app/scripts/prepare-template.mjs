import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const template = fileURLToPath(new URL('../template/', import.meta.url));
const paths = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
const repositoryWorkflows = new Set(['.github/workflows/combinations.yml', '.github/workflows/release.yml']);

rmSync(template, { recursive: true, force: true });
for (const path of paths) {
    if (
        repositoryWorkflows.has(path)
        || /(?:^|\/)(?:\.git|node_modules|target|playwright-report|test-results)\//.test(path)
        || /^(?:packages\/|public\/(?:build\/|hot$)|bootstrap\/ssr\/|storage\/)/.test(path)
        || path.endsWith('.tgz')
        || (/(?:^|\/)\.env(?:\.|$)/.test(path) && path !== '.env.example')
    ) {
        continue;
    }
    const destination = join(template, path.replace(/(^|\/)\.gitignore$/, '$1_gitignore'));
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(join(root, path), destination);
}

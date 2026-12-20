import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const template = fileURLToPath(new URL('../template/', import.meta.url));
const licencePath = 'LICENCE';
const paths = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
const repositoryWorkflows = new Set(['.github/workflows/combinations.yml', '.github/workflows/release.yml']);
const scaffoldSkill = '.agents/skills/create-h3ystack-app/';
const passkeyTypes = /^ {2}passkeys: PasskeySummary\[\]\r?$|^export type PasskeySummary = \{\r?\n[\s\S]*?^\}\r?$/gm;

rmSync(template, { recursive: true, force: true });
copyFileSync(join(root, licencePath), fileURLToPath(new URL(`../${licencePath}`, import.meta.url)));
for (const path of paths) {
    if (
        path === licencePath
        || repositoryWorkflows.has(path)
        || path.startsWith(scaffoldSkill)
        || /(?:^|\/)(?:\.git|node_modules|target|playwright-report|test-results)\//.test(path)
        || /^(?:packages\/|public\/(?:build\/|hot$)|bootstrap\/ssr\/|storage\/)/.test(path)
        || path.endsWith('.tgz')
        || (/(?:^|\/)\.env(?:\.|$)/.test(path) && path !== '.env.example')
    ) {
        continue;
    }
    const source = join(root, path);
    const destination = join(template, path.replace(/(^|\/)\.gitignore$/, '$1_gitignore'));
    mkdirSync(dirname(destination), { recursive: true });
    if (path === 'resources/js/generated/types.ts') {
        const types = readFileSync(source, 'utf8');
        writeFileSync(destination, types.replace(passkeyTypes, '// toggle:passkeys:start\n$&\n// toggle:passkeys:end'));
    } else if (path === 'README.md') {
        const readme = readFileSync(source, 'utf8');
        writeFileSync(
            destination,
            readme.replace(
                /<!-- repository-only:start -->\r?\n[\s\S]*?<!-- repository-only:end -->\r?\n(?:\r?\n)?/g,
                '',
            ),
        );
    } else {
        copyFileSync(source, destination);
    }
}

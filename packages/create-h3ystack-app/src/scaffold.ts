import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export type Toggle = 'passkeys' | 'ssr' | 's3' | 'sentry' | 'umami';
export type Toggles = Record<Toggle, boolean>;

const marker = /^\s*(?:\/\/|#|<!--|\{\/\*|\{#)\s*toggle:([a-z0-9]+):(start|end|file)\s*(?:-->|\*\/\}|#\})?\s*$/;
const jsonMarker = /^toggle:([a-z0-9]+):json$/;
const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

function isEnabled(toggles: Toggles, toggle: string) {
    if (!Object.hasOwn(toggles, toggle)) {
        throw new Error(`Unknown template toggle "${toggle}".`);
    }
    return toggles[toggle as Toggle];
}

function stripBlocks(source: string, toggles: Toggles) {
    const lines = source.split(/\r?\n/);
    const eol = source.includes('\r\n') ? '\r\n' : '\n';
    const stack: { name: string; enabled: boolean }[] = [];
    const kept: string[] = [];
    let changed = false;
    for (const [index, line] of lines.entries()) {
        const match = marker.exec(line);
        if (!match) {
            if (stack.every(block => block.enabled) && !/toggle:[a-z0-9]+:(?:start|end|file|json)\b/.test(line)) {
                kept.push(line);
            } else {
                changed = true;
            }
            continue;
        }

        changed = true;
        const [, name, kind] = match;
        const enabled = isEnabled(toggles, name);
        if (kind === 'file') {
            if (index !== 0) {
                throw new Error('A whole-file marker must be on the first line.');
            }
            if (!enabled) {
                return;
            }
        } else if (kind === 'start') {
            stack.push({ name, enabled });
        } else if (stack.pop()?.name !== name) {
            throw new Error(`Unmatched end marker for "${name}".`);
        }
    }
    if (stack.length) {
        throw new Error(`Unclosed block for "${stack.at(-1)?.name}".`);
    }
    if (!changed) {
        return source;
    }
    const result = kept.join(eol).replace(/(?:\r?\n){3,}/g, eol.repeat(2));
    return result.trim() ? result : undefined;
}

function stripJson(source: string, toggles: Toggles) {
    if (!/"toggle:[a-z0-9]+:json"\s*:/.test(source)) {
        return source;
    }
    const document = JSON.parse(source) as Record<string, unknown>;
    for (const [key, value] of Object.entries(document)) {
        const match = jsonMarker.exec(key);
        if (!match) {
            continue;
        }
        if (!isEnabled(toggles, match[1])) {
            for (const [section, keys] of Object.entries(value as Record<string, string[]>)) {
                const entries = document[section];
                if (entries && typeof entries === 'object') {
                    for (const entry of keys) {
                        Reflect.deleteProperty(entries, entry);
                    }
                }
            }
        }
        delete document[key];
    }
    return `${JSON.stringify(document, null, 4)}\n`;
}

function rename(source: string, name: string, rust = false) {
    const snake = name.replaceAll('-', '_');
    const pascal = name
        .split('-')
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join('');
    const pattern = rust ? /(\bextern\s+crate\s+)h3ystack\b|(\bh3ystack)(?=\s*::)|h3ystack/gi : /h3ystack/gi;
    return source.replace(pattern, (match, externCrate, cratePath) => {
        if (rust && (externCrate || cratePath)) {
            return (externCrate ?? '') + snake;
        }
        if (match === 'H3YSTACK') {
            return snake.toUpperCase();
        }
        if (match === 'H3ystack') {
            return pascal;
        }
        return name;
    });
}

function render(path: string, data: Buffer, name: string, toggles: Toggles) {
    if (data.includes(0)) {
        return data;
    }
    let source: string;
    try {
        source = utf8.decode(data);
    } catch {
        return data;
    }
    const stripped = path.endsWith('.json') ? stripJson(source, toggles) : stripBlocks(source, toggles);
    return stripped === undefined ? undefined : rename(stripped, name, path.endsWith('.rs'));
}

export function scaffold(template: string, target: string, name: string, toggles: Toggles) {
    function collect(directory: string, relative = ''): { path: string; data: string | Buffer; mode: number }[] {
        return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
            const source = join(directory, entry.name);
            const path = join(relative, entry.name === '_gitignore' ? '.gitignore' : rename(entry.name, name));
            if (entry.isDirectory()) {
                return collect(source, path);
            }
            if (!entry.isFile()) {
                throw new Error(`Unsupported template entry: ${source}`);
            }
            try {
                const data = render(source, readFileSync(source), name, toggles);
                return data === undefined ? [] : [{ path, data, mode: statSync(source).mode }];
            } catch (error) {
                throw new Error(
                    `Could not read template file "${path}": ${error instanceof Error ? error.message : error}`,
                );
            }
        });
    }

    for (const { path, data, mode } of collect(template)) {
        const destination = join(target, path);
        mkdirSync(dirname(destination), { recursive: true });
        writeFileSync(destination, data, { mode, flag: 'wx' });
    }
}

import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOTS = ['js', 'server'];
const FILES = ['server.js'];

function collect(dir, out) {
    for (const entry of readdirSync(dir)) {
        const full = join(dir, entry);
        if (statSync(full).isDirectory()) collect(full, out);
        else if (entry.endsWith('.js')) out.push(full);
    }
}

const files = [...FILES];
for (const root of ROOTS) collect(root, files);

const failures = [];
for (const file of files) {
    const result = spawnSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    if (result.status !== 0) {
        failures.push(`${file}\n${result.stderr.toString().trim()}`);
    }
}

if (failures.length > 0) {
    console.error(failures.join('\n\n'));
    process.exit(1);
}
console.log(`Syntax OK (${files.length} files)`);

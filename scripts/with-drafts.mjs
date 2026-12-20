// Runs an Astro command with drafts visible. Works on Windows, macOS and Linux.
// Usage: node scripts/with-drafts.mjs dev | build --outDir dist-drafts
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const astroPkg = JSON.parse(fs.readFileSync(path.join(root, 'node_modules', 'astro', 'package.json'), 'utf8'));
const astroBin = path.join(root, 'node_modules', 'astro', typeof astroPkg.bin === 'string' ? astroPkg.bin : astroPkg.bin.astro);
const child = spawn(process.execPath, [astroBin, ...process.argv.slice(2)], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, SHOW_DRAFTS: '1' },
});
child.on('exit', (code) => process.exit(code ?? 1));

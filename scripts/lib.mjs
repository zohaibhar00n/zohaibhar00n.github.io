import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const slugify = (s) =>
  String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 70) || 'entry';

/** Quote a value for YAML (always double-quoted, safe for any text). */
export const q = (v) => JSON.stringify(String(v ?? ''));

/** Parse CSV text (RFC 4180: quotes, commas and line breaks inside quotes). */
export function parseCsv(text) {
  const rows = [];
  let row = [], field = '', inQ = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else inQ = false; }
      else field += c;
    } else if (c === '"') inQ = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim() !== ''));
}

/** Read a LinkedIn CSV into objects. Finds the header row even if notes come first. */
export function readCsv(file, mustHave) {
  if (!fs.existsSync(file)) return [];
  const rows = parseCsv(fs.readFileSync(file, 'utf8'));
  const norm = (s) => s.trim().toLowerCase();
  const h = rows.findIndex((r) => r.map(norm).includes(norm(mustHave)));
  if (h < 0) return [];
  const header = rows[h].map(norm);
  return rows.slice(h + 1).map((r) => Object.fromEntries(header.map((k, i) => [k, (r[i] ?? '').trim()])));
}

export function writeIfAbsent(file, content) {
  if (fs.existsSync(file)) return false;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  return true;
}

/** Add YAML list items to a data file that starts as "[]" or already holds a list. */
export function appendYamlList(file, blocks) {
  if (!blocks.length) return 0;
  let text = fs.readFileSync(file, 'utf8');
  const body = blocks.join('\n');
  if (/^\s*\[\]\s*$/m.test(text)) text = text.replace(/^\s*\[\]\s*$/m, body);
  else text = text.replace(/\s*$/, '\n\n') + body;
  fs.writeFileSync(file, text.endsWith('\n') ? text : text + '\n');
  return blocks.length;
}

/** "Jul 2026", "2026-07", "2026" -> "2026-07-01" */
export function toIsoDate(s) {
  if (!s) return '';
  const months = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  const m = String(s).trim().match(/^([A-Za-z]{3})[a-z]*\s+(\d{4})$/);
  if (m && months[m[1].toLowerCase()]) return `${m[2]}-${String(months[m[1].toLowerCase()]).padStart(2, '0')}-01`;
  const y = String(s).match(/^(\d{4})(?:-(\d{2}))?/);
  if (y) return `${y[1]}-${y[2] || '01'}-01`;
  return '';
}
export const period = (a, b) => (a ? `${a} to ${b || 'present'}` : '');

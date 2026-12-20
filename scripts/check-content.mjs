// Lists every entry by status and stops the build if approved content still has
// placeholders or points to missing files. Runs automatically before each deploy.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';
import { root } from './lib.mjs';

const problems = [];
const rows = [];
const placeholder = /\[(Draft|Needs|School|Years|Degree|Issuer|Date|Authors|Year|Journal)/;
const pub = (p) => path.join(root, 'public', p.replace(/^\//, ''));

function checkFiles(obj, where) {
  const walk = (v) => {
    if (typeof v === 'string' && /^\/(images|documents|cv)\//.test(v) && !fs.existsSync(pub(v))) problems.push(`${where}: file not found in public/: ${v}`);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(obj);
}
function frontmatter(file) {
  const t = fs.readFileSync(file, 'utf8');
  const m = t.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  return m ? { data: yaml.load(m[1]) || {}, body: m[2] } : { data: {}, body: t };
}
function record(kind, id, title, status, text, obj) {
  rows.push({ kind, id, title, status: status || 'draft' });
  if (status === 'approved') {
    if (placeholder.test(text)) problems.push(`${kind} "${id}" is approved but still contains a [Draft ...] placeholder`);
    checkFiles(obj, `${kind} "${id}"`);
  }
}

for (const dir of ['projects', 'experience']) {
  const d = path.join(root, 'src/content', dir);
  for (const f of fs.readdirSync(d).filter((x) => x.endsWith('.md') && !x.startsWith('_'))) {
    const { data, body } = frontmatter(path.join(d, f));
    record(dir, f.replace(/\.md$/, ''), data.title || `${data.role} at ${data.organization}`, data.status, JSON.stringify(data) + body, data);
  }
}
for (const name of ['education', 'publications', 'certifications', 'gallery']) {
  const list = yaml.load(fs.readFileSync(path.join(root, 'src/data', `${name}.yaml`), 'utf8')) || [];
  for (const e of list) record(name, e.id, e.title || e.degree || e.caption, e.status, JSON.stringify(e), e);
}
for (const g of yaml.load(fs.readFileSync(path.join(root, 'src/data/skills.yaml'), 'utf8')) || []) {
  for (const i of g.items) record('skills', g.id, i.name, i.status, JSON.stringify(i), i);
}
const p = yaml.load(fs.readFileSync(path.join(root, 'src/data/profile.yaml'), 'utf8')).main;
for (const key of ['name', 'headline', 'location', 'intro', 'about', 'focusAreas', 'availability', 'links']) {
  record('profile', key, key, p[`${key}Status`], JSON.stringify(p[key]), p[key]);
}
if (p.cvFile && !fs.existsSync(pub(`/cv/${p.cvFile}`))) problems.push(`profile: cvFile "${p.cvFile}" not found in public/cv/`);
if (p.photo?.src && !fs.existsSync(pub(p.photo.src))) problems.push(`profile: photo "${p.photo.src}" not found in public/`);

const count = (s) => rows.filter((r) => r.status === s).length;
console.log(`Content: ${count('approved')} approved (live), ${count('review')} needs review, ${count('draft')} draft (hidden)\n`);
for (const s of ['review', 'draft']) {
  const list = rows.filter((r) => r.status === s);
  if (list.length) console.log(`${s.toUpperCase()}:\n${list.map((r) => `  - ${r.kind}: ${r.title}`).join('\n')}\n`);
}
if (problems.length) {
  console.error(`Problems:\n${problems.map((x) => `  - ${x}`).join('\n')}`);
  process.exit(1);
}
console.log('No problems found.');

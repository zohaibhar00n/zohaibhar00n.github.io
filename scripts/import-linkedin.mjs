// Turns a LinkedIn data export into DRAFT entries for review.
// Nothing imported goes live until you change its status to "approved".
//
// 1. On LinkedIn: Me > Settings & Privacy > Data privacy > Get a copy of your data.
// 2. Download and unzip the archive LinkedIn emails you.
// 3. Run:  npm run import:linkedin -- "path/to/unzipped/folder"
//
// Existing entries are never overwritten. A summary is written to imports/linkedin-report.md
import fs from 'node:fs';
import path from 'node:path';
import { root, slugify, q, readCsv, writeIfAbsent, appendYamlList, toIsoDate, period } from './lib.mjs';

const dir = process.argv[2];
if (!dir || !fs.existsSync(dir)) {
  console.error('Usage: npm run import:linkedin -- "path/to/unzipped/LinkedIn/export/folder"');
  process.exit(1);
}
const f = (name) => path.join(dir, name);
const report = ['# LinkedIn import report', '', `Imported from: ${path.resolve(dir)}`, `Date: ${new Date().toISOString().slice(0, 10)}`, '',
  'Every imported entry has status "draft". Check each one, fix the wording, then set status to "approved".', ''];
const existingIds = (file) => {
  const t = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  return new Set([...t.matchAll(/^- id:\s*(.+)$/gm)].map((m) => m[1].trim()));
};

// Profile: written to a side file to copy from by hand (profile.yaml is never changed automatically).
const prof = readCsv(f('Profile.csv'), 'First Name')[0];
if (prof) {
  const out = path.join(root, 'imports', 'linkedin-profile.yaml');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, [
    '# Copy what you want into src/data/profile.yaml by hand.',
    `name: ${q(`${prof['first name']} ${prof['last name']}`.trim())}`,
    `headline: ${q(prof['headline'])}`,
    `location: ${q(prof['geo location'] || prof['location'])}`,
    `about: ${q(prof['summary'])}`,
    '',
  ].join('\n'));
  report.push('- Profile: written to imports/linkedin-profile.yaml (copy into src/data/profile.yaml by hand).');
}

// Positions -> experience Markdown files
let n = 0;
for (const p of readCsv(f('Positions.csv'), 'Company Name')) {
  if (!p['company name'] && !p['title']) continue;
  const isIntern = /intern|trainee|training/i.test(p['title']);
  const id = slugify(`${p['title']} ${p['company name']}`);
  const ok = writeIfAbsent(path.join(root, 'src/content/experience', `${id}.md`), [
    '---',
    `role: ${q(p['title'])}`,
    `organization: ${q(p['company name'])}`,
    `location: ${q(p['location'])}`,
    `type: ${isIntern ? 'internship' : 'work'}`,
    `period: ${q(period(p['started on'], p['finished on']))}`,
    `sortDate: ${toIsoDate(p['started on']) || '2000-01-01'}`,
    `summary: ${q((p['description'] || '').split(/\n/)[0] || '[Draft: one-line summary]')}`,
    'highlights: []',
    'skills: []',
    'status: draft',
    'note: Imported from LinkedIn. Check dates and wording.',
    '---',
    '',
    p['description'] || '',
    '',
  ].join('\n'));
  if (ok) n++;
}
report.push(`- Positions: ${n} new draft file(s) in src/content/experience/`);

// Education -> src/data/education.yaml
{
  const file = path.join(root, 'src/data/education.yaml');
  const have = existingIds(file);
  const blocks = readCsv(f('Education.csv'), 'School Name')
    .filter((e) => e['school name'])
    .map((e) => ({ e, id: `li-${slugify(`${e['degree name']} ${e['school name']}`)}` }))
    .filter(({ id }) => !have.has(id))
    .map(({ e, id }) => [
      `- id: ${id}`,
      `  degree: ${q(e['degree name'] || '[Degree]')}`,
      `  institution: ${q(e['school name'])}`,
      `  period: ${q(period(e['start date'], e['end date']))}`,
      `  sortDate: ${toIsoDate(e['start date']) || '2000-01-01'}`,
      `  details: [${[e['notes'], e['activities']].filter(Boolean).map(q).join(', ')}]`,
      '  status: draft',
      '  note: Imported from LinkedIn.',
      '',
    ].join('\n'));
  report.push(`- Education: ${appendYamlList(file, blocks)} new draft entr(y/ies) in src/data/education.yaml`);
}

// Certifications + Honors -> src/data/certifications.yaml
{
  const file = path.join(root, 'src/data/certifications.yaml');
  const have = existingIds(file);
  const certs = readCsv(f('Certifications.csv'), 'Name').map((c) => ({
    id: `li-${slugify(c['name'])}`, title: c['name'], issuer: c['authority'], date: c['started on'], url: c['url'], kind: 'Certificate',
  }));
  const honors = readCsv(f('Honors.csv'), 'Title').map((h) => ({
    id: `li-${slugify(h['title'])}`, title: h['title'], issuer: h['description'] || '[Issuer]', date: h['issued on'], url: '', kind: 'Award',
  }));
  const blocks = [...certs, ...honors].filter((c) => c.title && !have.has(c.id)).map((c) => [
    `- id: ${c.id}`,
    `  title: ${q(c.title)}`,
    `  issuer: ${q(c.issuer || '[Issuer]')}`,
    `  date: ${q(c.date || '[Date]')}`,
    `  kind: ${c.kind}`,
    ...(c.url ? [`  url: ${q(c.url)}`] : []),
    '  status: draft',
    '  note: Imported from LinkedIn. Add a scan or a verification link if you have one.',
    '',
  ].join('\n'));
  report.push(`- Certifications and honours: ${appendYamlList(file, blocks)} new draft entr(y/ies) in src/data/certifications.yaml`);
}

// Publications -> src/data/publications.yaml
{
  const file = path.join(root, 'src/data/publications.yaml');
  const have = existingIds(file);
  const blocks = readCsv(f('Publications.csv'), 'Name')
    .filter((p) => p['name'] && !have.has(`li-${slugify(p['name'])}`))
    .map((p) => [
      `- id: li-${slugify(p['name'])}`,
      `  title: ${q(p['name'])}`,
      '  authors: "[Authors in order]"',
      `  venue: ${q(p['publisher'] || '[Journal or conference]')}`,
      `  year: ${q((p['published on'] || '').match(/\d{4}/)?.[0] || '[Year]')}`,
      '  kind: Conference paper',
      ...(p['url'] ? [`  url: ${q(p['url'])}`] : []),
      '  status: draft',
      '  note: Imported from LinkedIn. Check the kind, authors and year.',
      '',
    ].join('\n'));
  report.push(`- Publications: ${appendYamlList(file, blocks)} new draft entr(y/ies) in src/data/publications.yaml`);
}

// Projects -> Markdown files
n = 0;
for (const p of readCsv(f('Projects.csv'), 'Title')) {
  if (!p['title']) continue;
  const ok = writeIfAbsent(path.join(root, 'src/content/projects', `${slugify(p['title'])}.md`), [
    '---',
    `title: ${q(p['title'])}`,
    `summary: ${q((p['description'] || '[Draft: one or two sentences]').split(/\n/)[0])}`,
    'category: Research',
    'tags: []',
    'tools: []',
    `period: ${q(period(p['started on'], p['finished on']))}`,
    `sortDate: ${toIsoDate(p['started on']) || '2000-01-01'}`,
    ...(p['url'] ? ['links:', `  - { label: "Project link", url: ${q(p['url'])} }`] : []),
    'status: draft',
    'note: Imported from LinkedIn. Pick the right category and fill in each section.',
    '---',
    '',
    '## Overview', '', p['description'] || '[Draft]', '',
    '## Problem', '', '[Draft]', '', '## Objectives', '', '[Draft]', '', '## Methodology', '', '[Draft]', '',
    '## My contribution', '', '[Draft]', '', '## Results', '', '[Draft]', '',
  ].join('\n'));
  if (ok) n++;
}
report.push(`- Projects: ${n} new draft file(s) in src/content/projects/`);

// Skills -> listed in the report only (choose which to show, with evidence)
const skills = readCsv(f('Skills.csv'), 'Name').map((s) => s['name']).filter(Boolean);
if (skills.length) report.push('', '## Skills on LinkedIn', '', 'Add the ones you can back with a project or course to src/data/skills.yaml:', '', ...skills.map((s) => `- ${s}`));

const out = path.join(root, 'imports', 'linkedin-report.md');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, report.join('\n') + '\n');
console.log(report.join('\n'));
console.log(`\nReport saved to imports/linkedin-report.md. Preview drafts with: npm run dev:drafts`);

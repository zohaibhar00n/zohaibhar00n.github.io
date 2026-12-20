// Creates a new content file from a template.
//   npm run new -- project "Gold recovery from placer sand"
//   npm run new -- experience "Mining intern at Example Cement"
// For education, certificates, publications, gallery photos and skills, edit the YAML
// files in src/data/ directly (each file has an example at the top).
import path from 'node:path';
import { root, slugify, q, writeIfAbsent } from './lib.mjs';

const [kind, ...words] = process.argv.slice(2);
const title = words.join(' ').trim();
if (!['project', 'experience'].includes(kind) || !title) {
  console.error('Usage: npm run new -- project "Title"   or   npm run new -- experience "Role at Organisation"');
  process.exit(1);
}
const today = new Date().toISOString().slice(0, 10);
let file, body;
if (kind === 'project') {
  file = path.join(root, 'src/content/projects', `${slugify(title)}.md`);
  body = `---
title: ${q(title)}
summary: "One or two sentences a recruiter can read in five seconds."
# One of: Mineral Processing, Critical Minerals, Exploration & Geology, Mine Environment & Safety,
#         Mine Planning & Design, Engineering Software, Research
category: Mineral Processing
tags: []
tools: []
period: "Month Year"
sortDate: ${today}
context: "Course, lab, internship or independent project"
team: ""
featured: false
# cover: { src: /images/projects/your-photo.jpg, alt: "What the photo shows" }
gallery: []
links: []
documents: []
status: draft
note: ""
---

## Overview

## Problem

## Objectives

## Methodology

## My contribution

## Results
`;
} else {
  const [role, org = '[Organisation]'] = title.split(/\s+at\s+/i);
  file = path.join(root, 'src/content/experience', `${slugify(title)}.md`);
  body = `---
role: ${q(role)}
organization: ${q(org)}
location: ""
# One of: internship, work, training, leadership, volunteer
type: internship
period: "Month Year to Month Year"
sortDate: ${today}
summary: "One or two sentences."
highlights: []
skills: []
status: draft
note: ""
---
`;
}
if (writeIfAbsent(file, body)) console.log(`Created ${path.relative(root, file)}. Fill it in, then set status: approved.`);
else { console.error(`${path.relative(root, file)} already exists.`); process.exit(1); }

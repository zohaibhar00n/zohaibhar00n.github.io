import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob, file } from 'astro/loaders';
import fs from 'node:fs';
import * as yaml from 'js-yaml';

/** Like file(), but quiet when the list is still empty. */
function yamlList(path: string) {
  const empty = (() => {
    const d = yaml.load(fs.readFileSync(path, 'utf8'));
    return !Array.isArray(d) || d.length === 0;
  })();
  return empty ? { name: 'empty-yaml', load: async () => {} } : file(path);
}

/**
 * Every entry has a `status`:
 *  - approved: shown on the live site
 *  - review:   evidence exists but the owner has not confirmed the wording yet
 *  - draft:    information is missing; shown only in the drafts preview
 * `note` explains what is missing. It is shown only in the drafts preview.
 */
const status = z.enum(['approved', 'review', 'draft']).default('draft');
const note = z.string().optional();

const link = z.object({ label: z.string(), url: z.string() });
const image = z.object({ src: z.string(), alt: z.string(), caption: z.string().optional() });

const projects = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    category: z.enum([
      'Mineral Processing',
      'Critical Minerals',
      'Exploration & Geology',
      'Mine Environment & Safety',
      'Mine Planning & Design',
      'Engineering Software',
      'Research',
    ]),
    tags: z.array(z.string()).default([]),
    tools: z.array(z.string()).default([]),
    period: z.string(),
    sortDate: z.coerce.date(),
    context: z.string().optional(),
    team: z.string().optional(),
    featured: z.boolean().default(false),
    cover: image.optional(),
    gallery: z.array(image).default([]),
    links: z.array(link).default([]),
    documents: z.array(link).default([]),
    status,
    note,
  }),
});

const experience = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/experience' }),
  schema: z.object({
    role: z.string(),
    organization: z.string(),
    location: z.string().optional(),
    type: z.enum(['internship', 'work', 'training', 'leadership', 'volunteer']),
    period: z.string(),
    sortDate: z.coerce.date(),
    summary: z.string(),
    highlights: z.array(z.string()).default([]),
    skills: z.array(z.string()).default([]),
    status,
    note,
  }),
});

const education = defineCollection({
  loader: file('src/data/education.yaml'),
  schema: z.object({
    degree: z.string(),
    institution: z.string(),
    location: z.string().optional(),
    period: z.string(),
    sortDate: z.coerce.date(),
    details: z.array(z.string()).default([]),
    status,
    note,
  }),
});

const publications = defineCollection({
  loader: yamlList('src/data/publications.yaml'),
  schema: z.object({
    title: z.string(),
    authors: z.string(),
    venue: z.string(),
    year: z.union([z.string(), z.number()]),
    kind: z.enum(['Journal article', 'Conference paper', 'Conference abstract', 'Report', 'Poster', 'Presentation', 'Thesis']),
    stage: z.string().optional(),
    url: z.string().optional(),
    status,
    note,
  }),
});

const certifications = defineCollection({
  loader: yamlList('src/data/certifications.yaml'),
  schema: z.object({
    title: z.string(),
    issuer: z.string(),
    date: z.string(),
    kind: z.enum(['Certificate', 'Award', 'Course', 'Training', 'Membership']).default('Certificate'),
    url: z.string().optional(),
    image: image.optional(),
    status,
    note,
  }),
});

const gallery = defineCollection({
  loader: yamlList('src/data/gallery.yaml'),
  schema: z.object({
    src: z.string(),
    alt: z.string(),
    caption: z.string(),
    place: z.string().optional(),
    date: z.string().optional(),
    status,
    note,
  }),
});

const skills = defineCollection({
  loader: file('src/data/skills.yaml'),
  schema: z.object({
    group: z.string(),
    order: z.number().default(0),
    items: z.array(
      z.object({
        name: z.string(),
        evidence: z.string().optional(),
        status,
        note,
      }),
    ),
  }),
});

const st = z.enum(['approved', 'review', 'draft']).default('draft');
const profile = defineCollection({
  loader: file('src/data/profile.yaml'),
  schema: z.object({
    name: z.string(), nameStatus: st,
    headline: z.string(), headlineStatus: st,
    location: z.string().default(''), locationStatus: st,
    intro: z.string(), introStatus: st, introNote: z.string().optional(),
    about: z.string(), aboutStatus: st, aboutNote: z.string().optional(),
    focusAreas: z.array(z.string()), focusAreasStatus: st, focusAreasNote: z.string().optional(),
    availability: z.string().default(''), availabilityStatus: st,
    links: z.object({
      linkedin: z.string().default(''),
      github: z.string().default(''),
      email: z.string().default(''),
      orcid: z.string().default(''),
      googleScholar: z.string().default(''),
    }),
    linksStatus: st, linksNote: z.string().optional(),
    photo: z.object({ src: z.string().default(''), alt: z.string() }),
    cvFile: z.string().default(''),
    cvUpdated: z.string().default(''),
    goatcounterCode: z.string().default(''),
  }),
});

export const collections = { profile, projects, experience, education, publications, certifications, gallery, skills };

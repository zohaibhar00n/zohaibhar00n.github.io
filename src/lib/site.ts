import { getCollection as astroGetCollection, getEntry, type CollectionEntry, type CollectionKey } from 'astro:content';
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

// Sections such as the gallery start empty. Skip empty YAML lists so Astro does not
// print a warning for each page.
const yamlCollections: Partial<Record<CollectionKey, string>> = {
  publications: 'publications.yaml',
  certifications: 'certifications.yaml',
  gallery: 'gallery.yaml',
};
function isEmptyYaml(name: CollectionKey) {
  const file = yamlCollections[name];
  if (!file) return false;
  const data = yaml.load(fs.readFileSync(path.join(process.cwd(), 'src/data', file), 'utf8'));
  return !Array.isArray(data) || data.length === 0;
}
const getCollection: typeof astroGetCollection = (async (name: CollectionKey, filter?: any) =>
  isEmptyYaml(name) ? [] : astroGetCollection(name, filter)) as any;

export type Status = 'approved' | 'review' | 'draft';

/** Drafts are shown only in the drafts preview (npm run dev:drafts / build:drafts). */
export const SHOW_DRAFTS = process.env.SHOW_DRAFTS === '1';

export const isVisible = (status: Status | undefined) => SHOW_DRAFTS || status === 'approved';

/** Prefix a site path with the base path (needed for GitHub project pages). */
export function url(path = '/') {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  if (/^(https?:|mailto:|tel:|#)/.test(path)) return path;
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}`;
}

export async function getProfile() {
  const entry = await getEntry('profile', 'main');
  if (!entry) throw new Error('src/data/profile.yaml must contain a "main" entry');
  const p = entry.data;
  const show = (s: Status) => isVisible(s);
  return {
    raw: p,
    name: show(p.nameStatus) ? p.name : 'Portfolio',
    headline: show(p.headlineStatus) ? p.headline : '',
    location: show(p.locationStatus) ? p.location : '',
    intro: show(p.introStatus) ? p.intro : '',
    about: show(p.aboutStatus) ? p.about : '',
    focusAreas: show(p.focusAreasStatus) ? p.focusAreas : [],
    availability: show(p.availabilityStatus) ? p.availability : '',
    links: show(p.linksStatus) ? p.links : { linkedin: '', github: '', email: '', orcid: '', googleScholar: '' },
    photo: p.photo,
    cvFile: p.cvFile,
    cvUpdated: p.cvUpdated,
    goatcounterCode: p.goatcounterCode,
  };
}

const byDateDesc = <T extends { data: { sortDate: Date } }>(a: T, b: T) =>
  b.data.sortDate.getTime() - a.data.sortDate.getTime();

export async function getProjects() {
  return (await getCollection('projects', (e) => isVisible(e.data.status))).sort(byDateDesc);
}
export async function getExperience(type?: CollectionEntry<'experience'>['data']['type']) {
  return (await getCollection('experience', (e) => isVisible(e.data.status) && (!type || e.data.type === type))).sort(byDateDesc);
}
export async function getEducation() {
  return (await getCollection('education', (e) => isVisible(e.data.status))).sort(byDateDesc);
}
export async function getPublications() {
  return (await getCollection('publications', (e) => isVisible(e.data.status))).sort(
    (a, b) => Number(b.data.year) - Number(a.data.year),
  );
}
export async function getCertifications() {
  return getCollection('certifications', (e) => isVisible(e.data.status));
}
export async function getGallery() {
  return getCollection('gallery', (e) => isVisible(e.data.status));
}
export async function getSkills() {
  const groups = await getCollection('skills');
  return groups
    .map((g) => ({ ...g.data, items: g.data.items.filter((i) => isVisible(i.status)) }))
    .filter((g) => g.items.length > 0)
    .sort((a, b) => a.order - b.order);
}

export const projectCategories = [
  'Mineral Processing',
  'Critical Minerals',
  'Exploration & Geology',
  'Mine Environment & Safety',
  'Mine Planning & Design',
  'Engineering Software',
  'Research',
] as const;

export function slugify(s: string) {
  return s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

/** Which sections have something to show. Empty sections are left out of the menu and sitemap. */
export async function getSections() {
  const profile = await getProfile();
  const [projects, internships, experience, education, pubs, certs, gallery, skills] = await Promise.all([
    getProjects(),
    getExperience('internship'),
    getExperience(),
    getEducation(),
    getPublications(),
    getCertifications(),
    getGallery(),
    getSkills(),
  ]);
  const nonInternship = experience.filter((e) => e.data.type !== 'internship');
  const all = [
    { href: '/about/', label: 'About', has: Boolean(profile.about || profile.focusAreas.length), main: true },
    { href: '/education/', label: 'Education', has: education.length > 0, main: true },
    { href: '/experience/', label: 'Experience', has: experience.length > 0, main: true },
    { href: '/internships/', label: 'Internships', has: internships.length > 0, main: false },
    { href: '/projects/', label: 'Projects', has: projects.length > 0, main: true },
    { href: '/research/', label: 'Research', has: pubs.length > 0, main: true },
    { href: '/skills/', label: 'Skills', has: skills.length > 0, main: true },
    { href: '/certifications/', label: 'Certifications', has: certs.length > 0, main: false },
    { href: '/gallery/', label: 'Gallery', has: gallery.length > 0, main: false },
    { href: '/cv/', label: 'CV', has: Boolean(profile.cvFile) || education.length + experience.length + projects.length > 0, main: true },
    { href: '/contact/', label: 'Contact', has: Object.values(profile.links).some(Boolean), main: true },
  ];
  return { all, visible: all.filter((s) => s.has), counts: { projects, internships, nonInternship, education, pubs, certs, gallery, skills } };
}

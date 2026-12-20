// @ts-check
import { defineConfig } from 'astro/config';

// SITE_URL and BASE_PATH are set by the deploy workflow.
// For a GitHub user site (repo named <username>.github.io) the base is "/".
// For a project repo (for example "portfolio") the base is "/portfolio/".
const site = process.env.SITE_URL || 'https://zohaibhar00n.github.io';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  build: { format: 'directory' },
  compressHTML: true,
});

import type { APIRoute } from 'astro';
import { getSections, url, SHOW_DRAFTS } from '../lib/site';

export const GET: APIRoute = async ({ site }) => {
  const { visible, counts } = await getSections();
  const paths = ['/', ...visible.map((s) => s.href), ...counts.projects.map((p) => `/projects/${p.id}/`)];
  const body = SHOW_DRAFTS
    ? '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>'
    : `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${new URL(url(p), site).href}</loc></url>`).join('\n')}
</urlset>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};

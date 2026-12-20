import type { APIRoute } from 'astro';
import { url, SHOW_DRAFTS } from '../lib/site';

export const GET: APIRoute = ({ site }) => {
  const body = SHOW_DRAFTS
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${new URL(url('/sitemap.xml'), site).href}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain' } });
};

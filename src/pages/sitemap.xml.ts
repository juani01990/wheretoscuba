import type { APIRoute } from 'astro';
import { ALL_DIVE_TYPES } from '../lib/spots/filters';
import { slugify } from '../lib/spots/slugs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { DiveSiteDetail } from '../types/dive-site';

export const GET: APIRoute = async ({ site }) => {
  const baseUrl = (site?.toString() ?? 'https://wheretoscuba.com/').replace(/\/$/, '');
  const dataDir = path.join(process.cwd(), 'src', 'data', 'spots');
  const files = (await readdir(dataDir)).filter((file) => file.endsWith('.json')).sort();
  const lastmod = '2026-12-28';

  const urls: Array<{ loc: string; changefreq: string; priority: string }> = [
    { loc: `${baseUrl}/`, changefreq: 'weekly', priority: '1.0' },
    { loc: `${baseUrl}/en/`, changefreq: 'weekly', priority: '0.9' },
  ];

  const countrySlugs = new Set<string>();
  for (const file of files) {
    const spot = JSON.parse(await readFile(path.join(dataDir, file), 'utf8')) as DiveSiteDetail;
    countrySlugs.add(slugify(spot.country.es));
    urls.push(
      { loc: `${baseUrl}/sitio/${encodeURIComponent(spot.id)}/`, changefreq: 'monthly', priority: '0.8' },
      { loc: `${baseUrl}/en/sitio/${encodeURIComponent(spot.id)}/`, changefreq: 'monthly', priority: '0.8' },
    );
  }

  for (const slug of [...countrySlugs].sort()) {
    urls.push({ loc: `${baseUrl}/pais/${slug}/`, changefreq: 'monthly', priority: '0.7' });
  }
  for (const diveType of ALL_DIVE_TYPES) {
    urls.push({ loc: `${baseUrl}/tipo/${diveType}/`, changefreq: 'monthly', priority: '0.7' });
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(
      (entry) =>
        `  <url>\n    <loc>${entry.loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`,
    ),
    '</urlset>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};

// Runs after `astro build`: writes dist/sitemap.xml from the built pages and
// fails the build if any page is missing its title, description, canonical or
// JSON-LD, or shares a title or description with another page.
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://screens.toolzonex.com';
const dist = path.join(process.cwd(), 'dist');

const pages = fs.readdirSync(dist).filter((f) => f.endsWith('.html') && f !== '404.html').sort();
const seen = { title: new Map(), description: new Map() };
const problems = [];
const urls = [];

for (const file of pages) {
  const html = fs.readFileSync(path.join(dist, file), 'utf8');
  const route = file === 'index.html' ? '' : `/${file.replace(/\.html$/, '')}`;
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1]?.trim();
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1]?.trim();
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  const hasLd = html.includes('application/ld+json');
  const noindex = /<meta name="robots" content="[^"]*noindex/.test(html);

  if (!title) problems.push(`${file}: no <title>`);
  if (!description) problems.push(`${file}: no meta description`);
  if (canonical !== `${SITE}${route}`) problems.push(`${file}: canonical is ${canonical}, expected ${SITE}${route}`);
  if (!hasLd && !noindex) problems.push(`${file}: no JSON-LD`);
  for (const [key, value] of [['title', title], ['description', description]]) {
    if (!value) continue;
    if (seen[key].has(value)) problems.push(`${file}: same ${key} as ${seen[key].get(value)}`);
    seen[key].set(value, file);
  }
  if (!noindex) urls.push(`${SITE}${route}`);
}

if (problems.length) {
  console.error(`postbuild: ${problems.length} problem(s)\n  ${problems.join('\n  ')}`);
  process.exit(1);
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap);
console.log(`postbuild: ${pages.length} pages checked, sitemap.xml has ${urls.length} URLs`);

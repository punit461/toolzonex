import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Hub pages name tool categories by string (CategoryDashboard sections and the
 * homepage's sourceCategoryLabels). A label with no tools behind it throws at
 * static-generation time, which only shows up in the full `next build` on
 * Cloudflare. This catches it in `npm test`: every label a page asks for must be
 * the navCategory of at least one tool in src/data/tools/.
 */
const root = process.cwd();

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name === 'page.tsx' ? [path.join(dir, e.name)] : [],
  );
}

const toolDir = path.join(root, 'src/data/tools');
const categories = new Set(
  fs.readdirSync(toolDir).flatMap((f) => {
    const m = fs.readFileSync(path.join(toolDir, f), 'utf8').match(/navCategory:\s*"([^"]+)"/);
    return m ? [m[1]] : [];
  }),
);

const requested = walk(path.join(root, 'src/app')).flatMap((file) => {
  const src = fs.readFileSync(file, 'utf8');
  const single = [...src.matchAll(/categoryLabel:\s*'([^']+)'/g)].map((m) => m[1]);
  const lists = [...src.matchAll(/sourceCategoryLabels:\s*\[([^\]]*)\]/g)].flatMap((m) =>
    [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]),
  );
  return [...single, ...lists].map((label) => ({ file: path.relative(root, file), label }));
});

describe('category labels used by hub pages', () => {
  it('finds the tool categories and the labels pages ask for', () => {
    expect(categories.size).toBeGreaterThan(5);
    expect(requested.length).toBeGreaterThan(5);
  });

  it.each(requested)('$file asks for "$label", which has tools', ({ label }) => {
    expect(categories.has(label)).toBe(true);
  });
});

import fs from 'node:fs';
const toolsSource = fs.readFileSync(new URL('../lib/tools.ts', import.meta.url), 'utf8');
const contentSource = fs.readFileSync(new URL('../lib/content.ts', import.meta.url), 'utf8');
const slugs = [...toolsSource.matchAll(/slug:\s*'([^']+)'/g)].map(match => match[1]);
const contentSlugs = new Set([...contentSource.matchAll(/^\s*'([^']+)':\s*\{/gm)].map(match => match[1]));
const duplicates = slugs.filter((slug, index) => slugs.indexOf(slug) !== index);
const missing = slugs.filter(slug => !contentSlugs.has(slug));
const categories = ['data-converters', 'finance-calculators', 'civil-engineering-calculators', 'bank-statement-converter'];
const missingRoutes = categories.filter(route => !fs.existsSync(new URL(`../app/${route}/page.tsx`, import.meta.url)));
if (duplicates.length || missing.length || missingRoutes.length) {
  console.error({ duplicates, missingContent: missing, missingCategoryRoutes: missingRoutes });
  process.exit(1);
}
console.log(`Project content check passed: ${slugs.length} tool slugs have content records; ${categories.length} category routes exist.`);

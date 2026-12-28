import { globSync, readFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';

const FRONT_MATTER = /^---\n([\s\S]*?)\n---/;
const field = (yaml, name) => yaml.match(new RegExp(`^${name}: *['"]?([^'"\\n]+)`, 'm'))?.[1];

/**
 * The paths of the posts first published on another site. The sitemap leaves them out, because each names the
 * original as canonical. It reads the files, because Astro's config loads before its content collections exist.
 */
export function crossPostPaths(postsDir) {
  return globSync(`${postsDir}/**/*.mdx`).flatMap((file) => {
    const yaml = readFileSync(file, 'utf8').match(FRONT_MATTER)?.[1] ?? '';
    return field(yaml, 'canonicalUrl') ? [`/posts/${basename(dirname(file))}/${field(yaml, 'slug')}`] : [];
  });
}

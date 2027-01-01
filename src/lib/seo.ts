/** Pure helpers for what search engines and share previews read, kept apart from `astro:content` for the tests. */

/** The same id as laudebugs.me gives its Person, so search engines read one author across both sites. */
const PERSON = {
  '@type': 'Person',
  '@id': 'https://laudebugs.me/#person',
  name: 'Laurence Ininda',
  url: 'https://laudebugs.me',
  sameAs: [
    'https://github.com/laudebugs',
    'https://linkedin.com/in/laurence-ininda',
    'https://bsky.app/profile/laudebugs.me',
    'https://dev.to/laudebugs',
  ],
};

/** A page's address as Cloudflare serves it: without the trailing slash, which redirects (see wrangler.jsonc). */
export function servedUrl(pathname: string, site: URL): string {
  const path = pathname.replace(/\/+$/, '');
  return new URL(path || '/', site).href;
}

/** JSON for a script element. `<` is escaped so that no text in it can close the element. */
export function jsonLd(data: object): string {
  return JSON.stringify({ '@context': 'https://schema.org', ...data }).replaceAll('<', '\\u003c');
}

export function blogJsonLd(site: URL, description: string): object {
  return {
    '@type': 'Blog',
    '@id': new URL('/#blog', site).href,
    name: 'Laurence Ininda / blog',
    url: servedUrl('/', site),
    description,
    inLanguage: 'en',
    author: PERSON,
  };
}

export interface PostFacts {
  title: string;
  description: string;
  /** The address search engines should index: the original's, for a post first published on another site. */
  url: string;
  publishedOn: string;
  tags: string[];
  image: string;
}

export function postJsonLd(post: PostFacts): object {
  return {
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    url: post.url,
    mainEntityOfPage: post.url,
    datePublished: post.publishedOn,
    image: post.image,
    keywords: post.tags,
    inLanguage: 'en',
    author: PERSON,
  };
}

import { join } from 'node:path';
import { describe, expect, inject, it } from 'vitest';
import { postsIndexSchema } from '../src/lib/index-schema';
import { read } from './helpers/build';

const out = inject('siteDir');
const page = (path: string) => read(join(out, path));
const addresses = read(join(__dirname, '../fixtures/addresses.txt')).trim().split('\n');

const crossPost = '/posts/2026/running-an-agent-in-a-browser';
const original = 'https://buildanagent.fyi/blog/running-an-agent-in-a-browser/';

describe('listing pages', () => {
  it('lists the latest post on the home page and links to the archive', () => {
    const home = page('index.html');
    expect(home).toContain('/posts/2026/problem-definition-as-the-new-frontier');
    expect(home).toContain('All 22 posts');
  });

  it('lists every post once on the archive, grouped by year', () => {
    const archive = page('archive/index.html');
    for (const address of addresses) expect(archive, address).toContain(`href="${address}"`);
    expect(archive).toContain('All 22 posts since 2020');
    expect(archive.match(/id="y20\d\d"/g)).toHaveLength(7);
  });

  it('has a page for the topics and one for each topic, and counts every tag', () => {
    const topics = page('topics/index.html');
    expect(topics).toContain('href="/topics/angular"');
    expect(page('topics/angular/index.html')).toContain('9 posts');
    expect(page('topics/module-federation/index.html')).toContain('1 post,');
  });

  it('has a 404 page that points back to the archive', () => {
    expect(page('404.html')).toContain('href="/archive"');
  });
});

describe('machine-readable files', () => {
  it('writes posts-index.json in the agreed shape: 22 posts, newest first, absolute addresses', () => {
    const index = postsIndexSchema.parse(JSON.parse(page('assets/posts-index.json')));
    expect(index.posts).toHaveLength(22);
    const dates = index.posts.map((post) => post.publishedOn);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(index.posts[0].url).toBe(`https://blog.laudebugs.me${crossPost}`);
    expect(
      index.posts.every(
        (post) => post.image === null || post.image.startsWith('https://blog.laudebugs.me/assets/post-covers/'),
      ),
    ).toBe(true);
  });

  it('writes an RSS feed with every post', () => {
    const rss = page('rss.xml');
    expect(rss.match(/<item>/g)).toHaveLength(22);
    // The RSS package writes addresses with a trailing slash; the site serves both.
    expect(rss).toContain('<link>https://blog.laudebugs.me/posts/2026/the-gap-between-man-and-machine/</link>');
  });

  it('writes a sitemap that includes the posts', () => {
    const sitemap = page('sitemap-0.xml');
    for (const address of addresses.filter((address) => address !== crossPost)) {
      expect(sitemap, address).toContain(`https://blog.laudebugs.me${address}`);
    }
  });

  it('writes llms.txt with a full title for every post, and llms-full.txt with the text', () => {
    const llms = page('llms.txt');
    expect(llms).toContain('[Referencing viewChild queries within defer blocks]');
    for (const address of addresses) expect(llms, address).toContain(`${address}.md`);
    const full = page('llms-full.txt');
    expect(full).toContain('# Referencing `viewChild` queries within `@defer` blocks');
    expect(full).not.toMatch(/:::tip|\[!code|\[!include|from 'vocs/);
  });

  it('writes a Markdown copy of each post and links it from the post page', () => {
    for (const address of addresses) {
      expect(page(`${address.slice(1)}.md`), address).toMatch(/^# /);
      expect(page(`${address.slice(1)}/index.html`), address).toContain(
        `rel="alternate" type="text/markdown" href="${address}.md"`,
      );
    }
  });
});

describe('a post first published on another site', () => {
  const html = () => page(`${crossPost.slice(1)}/index.html`);

  it('names the original as its only canonical address, and credits it', () => {
    expect(html().match(/<link rel="canonical"[^>]*>/g)).toEqual([`<link rel="canonical" href="${original}">`]);
    expect(html()).toContain('Originally published on');
    expect(page(`${crossPost.slice(1)}.md`)).toContain(`_Originally published at ${original}_`);
  });

  it('draws its figures in the page with no colour of their own, so they follow the theme', () => {
    const drawings = html().match(/<figure class="drawing"[\s\S]*?<\/figure>/g) ?? [];
    expect(drawings).toHaveLength(5);
    for (const drawing of drawings) {
      expect(drawing).toMatch(/role="img" aria-label="[^"]+"/);
      expect(drawing).not.toMatch(/<style|#[0-9a-f]{3,6}\b|(?:fill|stroke)="(?!none)/);
    }
  });

  it('is left out of the sitemap', () => {
    expect(page('sitemap-0.xml')).not.toContain(crossPost);
  });

  it('leaves every other post canonical at its own address', () => {
    for (const address of addresses.filter((address) => address !== crossPost)) {
      // No trailing slash: Cloudflare redirects the address that has one.
      expect(page(`${address.slice(1)}/index.html`), address).toContain(
        `<link rel="canonical" href="https://blog.laudebugs.me${address}">`,
      );
    }
  });
});

describe('what search engines and share previews read', () => {
  const attribute = (html: string, name: string) =>
    html.match(new RegExp(`(?:property|name)="${name}" content="([^"]*)"`))?.[1];
  const structuredData = (html: string) =>
    JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1] ?? 'null');

  it('lists only addresses that Cloudflare serves without a redirect', () => {
    const listed = [...page('sitemap-0.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
    expect(listed.length).toBeGreaterThan(addresses.length);
    expect(listed.filter((address) => address.endsWith('/'))).toEqual(['https://blog.laudebugs.me/']);
  });

  it('names the sitemap in robots.txt', () => {
    expect(page('robots.txt')).toContain('Sitemap: https://blog.laudebugs.me/sitemap-index.xml');
  });

  it('gives every post a preview with a title, a description that fits and a picture that exists', () => {
    for (const address of addresses) {
      const html = page(`${address.slice(1)}/index.html`);
      expect(attribute(html, 'og:type'), address).toBe('article');
      expect(attribute(html, 'og:title'), address).toBeTruthy();
      const image = new URL(attribute(html, 'og:image') ?? '');
      expect(page(image.pathname.slice(1)).length, address).toBeGreaterThan(0);
      const description = attribute(html, 'description')?.replaceAll(/&#?\w+;/g, '_') ?? '';
      if (address !== crossPost) expect(description.length, address).toBeLessThanOrEqual(160);
      expect(attribute(html, 'og:description'), address).toBe(attribute(html, 'description'));
    }
  });

  it('links every tag on a post to a topic page that exists', () => {
    for (const address of addresses) {
      for (const [, topic] of page(`${address.slice(1)}/index.html`).matchAll(/href="\/(topics\/[^"]+)"/g)) {
        expect(page(`${topic}/index.html`).length, `${address} links ${topic}`).toBeGreaterThan(0);
      }
    }
  });

  it('describes a post as a BlogPosting by its author', () => {
    const html = page('posts/2026/referencing-viewchild-queries-within-defer-blocks/index.html');
    expect(structuredData(html)).toMatchObject({
      '@type': 'BlogPosting',
      headline: 'Referencing viewChild queries within defer blocks',
      datePublished: '2026-01-28',
      url: 'https://blog.laudebugs.me/posts/2026/referencing-viewchild-queries-within-defer-blocks',
      author: { name: 'Laurence Ininda', url: 'https://laudebugs.me' },
    });
  });

  it("points a cross-post's structured data and preview at the original", () => {
    const html = page(`${crossPost.slice(1)}/index.html`);
    expect(structuredData(html).url).toBe(original);
    expect(attribute(html, 'og:url')).toBe(original);
  });
});

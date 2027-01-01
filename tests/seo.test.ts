import { describe, expect, it } from 'vitest';
import { jsonLd, servedUrl } from '../src/lib/seo';

describe('servedUrl', () => {
  const site = new URL('https://blog.laudebugs.me');

  it.each([
    ['/', 'https://blog.laudebugs.me/'],
    ['/archive/', 'https://blog.laudebugs.me/archive'],
    ['/posts/2026/a-post', 'https://blog.laudebugs.me/posts/2026/a-post'],
  ])('writes %s as %s', (pathname, expected) => {
    expect(servedUrl(pathname, site)).toBe(expected);
  });
});

describe('jsonLd', () => {
  it('cannot close the script element it is written in', () => {
    const written = jsonLd({ headline: '</script><script>alert(1)</script>' });
    expect(written).not.toContain('<');
    expect(JSON.parse(written).headline).toBe('</script><script>alert(1)</script>');
  });
});

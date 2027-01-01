import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { transformerNotationDiff, transformerNotationFocus, transformerNotationHighlight } from '@shikijs/transformers';
import { rendererRich, transformerTwoslash } from '@shikijs/twoslash';
import { defineConfig } from 'astro/config';
import remarkDirective from 'remark-directive';
import { servedUrl } from './src/lib/seo.ts';
import { codeFrame } from './src/plugins/code-frame.mjs';
import { codeTheme } from './src/plugins/code-theme.mjs';
import { crossPostPaths } from './src/plugins/cross-posts.mjs';
import { rehypeTableWrap } from './src/plugins/rehype-table-wrap.mjs';
import { remarkCallouts } from './src/plugins/remark-callouts.mjs';

const crossPosts = new Set(crossPostPaths('src/content/posts'));

// The blog is a static site. `site` is the production origin; previews override it with ASTRO_SITE.
export default defineConfig({
  site: process.env.ASTRO_SITE ?? 'https://blog.laudebugs.me',
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
  // Only the lazily loaded editor and its worker import these. Found when Edit is first pressed, they would make
  // `astro dev` reload the page.
  vite: {
    optimizeDeps: { include: ['typescript', '@laudebugs/codemirror-ts', '@laudebugs/codemirror-ts/codemirror'] },
  },
  integrations: [
    mdx(),
    react(),
    sitemap({
      filter: (page) => !crossPosts.has(new URL(page).pathname.replace(/\/$/, '')),
      // Cloudflare redirects an address with a trailing slash (wrangler.jsonc), so the sitemap lists the one it serves.
      serialize: (item) => ({ ...item, url: servedUrl(new URL(item.url).pathname, new URL(item.url)) }),
    }),
  ],
  markdown: {
    // Astro 7's default processor runs no remark or rehype plugins, so the posts use `unified()`.
    // Shiki is configured here, not in `unified()`.
    processor: unified({ remarkPlugins: [remarkDirective, remarkCallouts], rehypePlugins: [rehypeTableWrap] }),
    // Code blocks: focus and highlight notation, twoslash type popovers for blocks marked `twoslash`,
    // and the frame with its label and Copy button.
    shikiConfig: {
      theme: codeTheme,
      transformers: [
        transformerNotationFocus(),
        transformerNotationHighlight(),
        transformerNotationDiff(),
        transformerTwoslash({ explicitTrigger: true, renderer: rendererRich() }),
        codeFrame(),
      ],
    },
  },
});

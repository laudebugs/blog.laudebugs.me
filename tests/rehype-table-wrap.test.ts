import { markdownConfigDefaults } from '@astrojs/markdown-remark';
import { describe, expect, it } from 'vitest';
import config from '../astro.config.mjs';
import { rehypeTableWrap } from '../src/plugins/rehype-table-wrap.mjs';

const el = (tagName: string, children: unknown[] = []) => ({ type: 'element', tagName, properties: {}, children });

describe('rehypeTableWrap', () => {
  it('wraps a table in a focusable, named, scrolling region', () => {
    const table = el('table');
    const tree = { type: 'root', children: [el('p'), table, el('p')] };
    rehypeTableWrap()(tree);
    const wrapper = tree.children[1] as ReturnType<typeof el>;
    expect(wrapper.tagName).toBe('div');
    expect(wrapper.properties).toMatchObject({ className: ['table-wrap'], tabIndex: 0, role: 'region' });
    expect(wrapper.properties).toHaveProperty('ariaLabel');
    expect(wrapper.children).toEqual([table]);
    expect(tree.children).toHaveLength(3);
  });

  it('wraps every table, including two in a row, exactly once', () => {
    const tree = { type: 'root', children: [el('table'), el('table')] };
    rehypeTableWrap()(tree);
    expect(tree.children.map((child) => (child as ReturnType<typeof el>).tagName)).toEqual(['div', 'div']);
    for (const child of tree.children as ReturnType<typeof el>[]) {
      expect((child.children[0] as ReturnType<typeof el>).tagName).toBe('table');
    }
  });

  it('wraps a table written as HTML in an MDX post, which is a JSX node', () => {
    const table = { type: 'mdxJsxFlowElement', name: 'table', attributes: [], children: [] };
    const tree = { type: 'root', children: [table] };
    rehypeTableWrap()(tree);
    const wrapper = tree.children[0] as unknown as {
      name: string;
      attributes: { name: string; value: string }[];
      children: unknown[];
    };
    expect(wrapper.name).toBe('div');
    expect(wrapper.attributes.map((attribute) => attribute.name)).toEqual(['class', 'tabindex', 'role', 'aria-label']);
    expect(wrapper.attributes[0]?.value).toBe('table-wrap');
    expect(wrapper.children).toEqual([table]);
  });

  it('leaves everything else alone', () => {
    const tree = { type: 'root', children: [el('p', [el('em')]), el('ul')] };
    const before = JSON.stringify(tree);
    rehypeTableWrap()(tree);
    expect(JSON.stringify(tree)).toBe(before);
  });
});

describe("the site's Markdown processor", () => {
  it('wraps a GitHub-style table, so the wiring in astro.config.mjs is covered, not only the plugin', async () => {
    const markdown = config.markdown;
    if (!markdown?.processor) throw new Error('astro.config.mjs has no markdown.processor');
    const renderer = await markdown.processor.createRenderer({
      ...markdownConfigDefaults,
      ...markdown,
      syntaxHighlight: false,
    });
    const { code } = await renderer.render('| a | b |\n|---|---|\n| 1 | 2 |\n', {
      fileURL: new URL('file:///table.md'),
    });
    expect(code).toContain('<div class="table-wrap" tabindex="0" role="region"');
    expect(code).toContain('<table>');
  });
});

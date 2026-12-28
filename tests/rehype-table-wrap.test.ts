import { describe, expect, it } from 'vitest';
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

  it('leaves everything else alone', () => {
    const tree = { type: 'root', children: [el('p', [el('em')]), el('ul')] };
    const before = JSON.stringify(tree);
    rehypeTableWrap()(tree);
    expect(JSON.stringify(tree)).toBe(before);
  });
});

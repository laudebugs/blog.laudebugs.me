import { SKIP, visit } from 'unist-util-visit';

// Wraps each table in a box that scrolls sideways, so a wide table never widens the page. The box can take focus, so a
// keyboard reader can scroll it, and it has a name, because a scrolling region with none is hard to use with a screen
// reader.
//
// A Markdown table is an ordinary element. A table written by hand as HTML in an MDX post is a JSX element instead, so
// both are wrapped, each in the kind of node it is.
const LABEL = 'Table, scrolls sideways';

const htmlWrapper = (table) => ({
  type: 'element',
  tagName: 'div',
  properties: { className: ['table-wrap'], tabIndex: 0, role: 'region', ariaLabel: LABEL },
  children: [table],
});

const attribute = (name, value) => ({ type: 'mdxJsxAttribute', name, value });

const jsxWrapper = (table) => ({
  type: 'mdxJsxFlowElement',
  name: 'div',
  attributes: [
    attribute('class', 'table-wrap'),
    attribute('tabindex', '0'),
    attribute('role', 'region'),
    attribute('aria-label', LABEL),
  ],
  children: [table],
});

export function rehypeTableWrap() {
  return (tree) => {
    visit(tree, (node, index, parent) => {
      if (parent === undefined || index === undefined) return;
      if (node.type === 'element' && node.tagName === 'table') parent.children[index] = htmlWrapper(node);
      else if (node.type === 'mdxJsxFlowElement' && node.name === 'table') parent.children[index] = jsxWrapper(node);
      else return;
      return [SKIP, index + 1];
    });
  };
}

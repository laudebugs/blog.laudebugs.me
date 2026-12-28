import { SKIP, visit } from 'unist-util-visit';

// Wraps each table in a box that scrolls sideways, so a wide table never widens the page. The box can take focus, so a
// keyboard reader can scroll it, and it has a name, because a scrolling region with none is hard to use with a screen
// reader.
export function rehypeTableWrap() {
  return (tree) => {
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName !== 'table' || parent === undefined || index === undefined) return;
      parent.children[index] = {
        type: 'element',
        tagName: 'div',
        properties: { className: ['table-wrap'], tabIndex: 0, role: 'region', ariaLabel: 'Table, scrolls sideways' },
        children: [node],
      };
      return [SKIP, index + 1];
    });
  };
}

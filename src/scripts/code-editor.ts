/**
 * The editor behind a live example's Edit button: line numbers and syntax colours that match the code blocks.
 *
 * It is imported only when Edit is pressed, so a post that is only read does not download CodeMirror.
 */
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { javascript } from '@codemirror/lang-javascript';
import { bracketMatching, HighlightStyle, indentOnInput, syntaxHighlighting } from '@codemirror/language';
import { EditorState } from '@codemirror/state';
import { drawSelection, EditorView, keymap, lineNumbers, tooltips } from '@codemirror/view';
import { tags as t } from '@lezer/highlight';
import { typeSupport } from './editor-types';

/** The same --code-token-* colours as the code blocks, so editing does not change how the code looks. */
const highlight = HighlightStyle.define([
  {
    tag: [t.keyword, t.modifier, t.controlKeyword, t.operatorKeyword, t.definitionKeyword, t.moduleKeyword],
    color: 'var(--code-token-keyword)',
  },
  { tag: [t.string, t.special(t.string), t.regexp], color: 'var(--code-token-string)' },
  {
    tag: [t.function(t.variableName), t.function(t.propertyName), t.definition(t.function(t.variableName))],
    color: 'var(--code-token-function)',
  },
  {
    tag: [t.number, t.bool, t.null, t.atom, t.typeName, t.className, t.standard(t.variableName)],
    color: 'var(--code-token-constant)',
  },
  { tag: [t.comment, t.lineComment, t.blockComment], color: 'var(--code-token-comment)' },
  { tag: [t.punctuation, t.bracket, t.separator, t.operator, t.derefOperator], color: 'var(--code-token-punctuation)' },
]);

const theme = EditorView.theme({
  '&': { color: 'var(--ink)', backgroundColor: 'transparent', fontSize: '0.86rem' },
  // Outside the editor: an inset ring is painted over by the opaque gutter.
  '&.cm-focused': { outline: '3px solid var(--accent)', outlineOffset: '0' },
  '.cm-scroller': { fontFamily: 'var(--font-code)', lineHeight: '1.65', minHeight: '190px', overflow: 'auto' },
  '.cm-content': { padding: '14px 0', caretColor: 'var(--ink)' },
  // The left padding keeps the caret at the start of a line clear of the gutter.
  '.cm-line': { padding: '0 18px 0 2px' },
  '.cm-cursor': { borderLeftColor: 'var(--ink)' },
  // Opaque, because a long line scrolls underneath. The mix is the figure's own tint (example.css) over the article.
  '.cm-gutters': {
    backgroundColor: 'color-mix(in srgb, var(--tone-a) 55%, var(--panel))',
    color: 'var(--dim)',
    border: 'none',
  },
  // The gap before the code belongs to the gutter, so that it stays when a line is scrolled.
  '.cm-lineNumbers .cm-gutterElement': { padding: '0 10px 0 18px', minWidth: '2.4em' },
  '.cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground': {
    backgroundColor: 'var(--mark)',
  },
  '.cm-matchingBracket': { backgroundColor: 'var(--mark)', outline: 'none' },
  // Suggestions, hints and errors, in the page's colours: CodeMirror's own are made for a light page.
  '.cm-tooltip': {
    backgroundColor: 'var(--panel)',
    color: 'var(--ink)',
    border: '1px solid var(--tone-a)',
    fontFamily: 'var(--font-code)',
    fontSize: '0.8rem',
    zIndex: '30',
  },
  '.cm-tooltip.cm-tooltip-autocomplete > ul': { fontFamily: 'var(--font-code)' },
  '.cm-tooltip-autocomplete > ul > li[aria-selected]': { backgroundColor: 'var(--mark)', color: 'var(--ink)' },
  // A long signature has to break somewhere on a narrow screen.
  '.cm-completionInfo': { padding: '6px 10px', overflowWrap: 'anywhere' },
  '.cm-tooltip-section:not(:first-child)': { borderTop: '1px solid var(--tone-a)' },
  '.cm-ts-query': { color: 'var(--dim)', opacity: '1' },
});

export interface CodeEditor {
  value(): string;
  focus(): void;
  /** Resolves when types can be checked; rejects if they cannot be. */
  types: Promise<void>;
}

interface Options {
  label: string;
  onChange(): void;
  /** Called on Escape, which lets a keyboard user leave the editor, since Tab indents inside it. */
  onEscape(): void;
}

export function mountEditor(parent: HTMLElement, doc: string, { label, onChange, onEscape }: Options): CodeEditor {
  const types = typeSupport();
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc,
      extensions: [
        lineNumbers(),
        history(),
        drawSelection(),
        indentOnInput(),
        bracketMatching(),
        javascript({ typescript: true }),
        syntaxHighlighting(highlight),
        theme,
        // On the body, so the frame around an example cannot cut a popup off.
        tooltips({ parent: document.body }),
        types.extension,
        keymap.of([
          {
            key: 'Escape',
            run: () => {
              onEscape();
              return true;
            },
          },
          indentWithTab,
          ...defaultKeymap,
          ...historyKeymap,
        ]),
        EditorView.contentAttributes.of({ 'aria-label': label, spellcheck: 'false' }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) onChange();
        }),
      ],
    }),
  });
  return { value: () => view.state.doc.toString(), focus: () => view.focus(), types: types.ready };
}

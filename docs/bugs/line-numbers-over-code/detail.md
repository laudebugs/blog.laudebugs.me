# Code shows through the line numbers when an edited example is scrolled sideways

Resolution: [resolution.md](resolution.md)

## What we saw

On a narrow screen, after pressing Edit on a live example and scrolling a long line sideways, the code ran underneath the line numbers and both were unreadable.

## How to reproduce

1. Open [the @defer post](https://blog.laudebugs.me/posts/2026/referencing-viewchild-queries-within-defer-blocks/) in a window 390 pixels wide.
2. Press Edit under "Fig. 1".
3. Scroll the code sideways.

## Measurements

Reproduced 2026-12-03 on `main` at `35cf44e` in headless Chrome on macOS: after scrolling 150 pixels, the computed background of `.cm-gutters` was `rgba(0, 0, 0, 0)`.

## Cause

The editor theme in `src/scripts/code-editor.ts` set the gutter's background to `transparent`. CodeMirror keeps the gutter in place while the code scrolls under it, so it has to be opaque.

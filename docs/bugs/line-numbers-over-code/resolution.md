# Resolution: code shows through the line numbers

Detail: [detail.md](detail.md)

## The fix

The gutter takes the colour of the figure around it, mixed from the same tokens so that it follows the theme. Most of the space between numbers and code moved from the line into the gutter, so it stays while scrolling; 2 pixels stay with the line so that the gutter does not cover a caret at the start of it. The focus ring moved outside the editor, because the gutter painted over it.

## How it was checked

Headless Chrome on macOS, 390 pixels wide, scrolled 150 pixels, 2026-12-03.

| Check | Before | After |
|---|---|---|
| Gutter background, light theme | `rgba(0, 0, 0, 0)` | opaque, `color(srgb 0.918 0.89 0.978)` |
| Code visible behind the numbers, light and dark screenshots | yes | no |
| Focus ring whole on the gutter side, caret visible at the start of a line | ring whole, caret visible | the same (the first version of the fix broke both; found in review) |

There is no automated test: the repository has no browser tests, and the fault is only visible in a rendered page.

## Left for later

Phones, Safari and Firefox are unchecked.

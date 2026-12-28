import { describe, expect, it } from 'vitest';
import { activeSection, readingFraction } from '../src/scripts/reading-progress';

describe('activeSection', () => {
  it('is -1 before the first heading reaches the line', () => {
    expect(activeSection([300, 900], 120)).toBe(-1);
  });

  it('is the last heading that has reached the line', () => {
    expect(activeSection([-500, 100, 900], 120)).toBe(1);
    expect(activeSection([-500, -100, 119], 120)).toBe(2);
  });

  it('is -1 with no headings', () => {
    expect(activeSection([], 120)).toBe(-1);
  });
});

describe('readingFraction', () => {
  it('is 0 at the top and 1 when the end of the article reaches the bottom of the window', () => {
    expect(readingFraction(0, 3000, 1000)).toBe(0);
    expect(readingFraction(-1000, 3000, 1000)).toBe(0.5);
    expect(readingFraction(-2000, 3000, 1000)).toBe(1);
  });

  it('stays between 0 and 1 outside the article, and is 0 for an article that fits the window', () => {
    expect(readingFraction(200, 3000, 1000)).toBe(0);
    expect(readingFraction(-9000, 3000, 1000)).toBe(1);
    expect(readingFraction(0, 800, 1000)).toBe(0);
  });
});

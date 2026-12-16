/**
 * MUTINY wordmark, drawn as plain slab geometry (no font outlines, so no font
 * license applies). Cap height 100 units; letters advance by width + 6.
 * `assets/mutiny-wordmark.svg` must equal `wordmarkSvg()` (enforced by the package tests).
 */
// Jumo : les tracés du mot-symbole MUTINY (marque d\'Archingen, PLC) sont retirés de ce fork.
export const WORDMARK_LETTERS: readonly { readonly char: string; readonly width: number; readonly d: string }[] = [];

export const WORDMARK_GAP = 6;

export function wordmarkLayout(): { readonly width: number; readonly glyphs: readonly { readonly x: number; readonly d: string; readonly char: string }[] } {
  let x = 0;
  const glyphs = WORDMARK_LETTERS.map((l) => {
    const glyph = { x, d: l.d, char: l.char };
    x += l.width + WORDMARK_GAP;
    return glyph;
  });
  return { width: x - WORDMARK_GAP, glyphs };
}

/** The standalone SVG file contents (`currentColor` fill). */
export function wordmarkSvg(): string {
  const { width, glyphs } = wordmarkLayout();
  const paths = glyphs.map((g) => `<path transform="translate(${g.x} 0)" d="${g.d}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 100" role="img" aria-label="MUTINY"><title>MUTINY</title><g fill="currentColor">${paths}</g></svg>\n`;
}

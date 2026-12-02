import opentype from "opentype.js";
import { FONT_LATIN, FONT_LATIN_EXT } from "../assets/font.js";

/** Use as `font-family` in templates. The second family covers accented Latin letters. */
export const FONT_FAMILY = "Barlow, BarlowExt";

const load = () =>
  [
    { name: "Barlow", base64: FONT_LATIN },
    { name: "BarlowExt", base64: FONT_LATIN_EXT },
  ].map(({ name, base64 }) => {
    const data = new Uint8Array(Buffer.from(base64, "base64")).buffer;
    return { name, data, weight: 600 as const, style: "normal" as const, metrics: opentype.parse(data) };
  });

let loaded: ReturnType<typeof load> | undefined;
export const fonts = () => (loaded ??= load());

const fontFor = (char: string) => fonts().find((font) => font.metrics.charToGlyphIndex(char) > 0);

/** Characters of `text` the font can't draw, e.g. emoji. */
export const unsupportedChars = (text: string) => [
  ...new Set([...text].filter((char) => char !== " " && !fontFor(char))),
];

/** Width in pixels, used to decide where lines break and how big the text can be. */
export function textWidth(text: string, size: number) {
  const runs: { font: opentype.Font; text: string }[] = [];
  for (const char of text) {
    const font = (fontFor(char) ?? fonts()[0]!).metrics;
    const last = runs.at(-1);
    if (last?.font === font) last.text += char;
    else runs.push({ font, text: char });
  }
  return runs.reduce((width, run) => width + run.font.getAdvanceWidth(run.text, size), 0);
}

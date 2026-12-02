import { LOGO_MARK_DATA_URI } from "../assets/logo.js";
import { textWidth } from "../render/fonts.js";
import type { Markup } from "../render/html.js";
import { canvas, HEIGHT, image, type Logo, normalizeSpaces, textSlots, WIDTH, WORDMARK } from "./shared.js";
import type { Template } from "./types.js";

const MAX_LINE_WIDTH = 940;
const MAX_LINES = 3;
const FONT_SIZES = [64, 60, 56, 52, 48];
/** Space between the highlight box edge and its text, at 64px. */
const BOX_PADDING = 9;

/** What differs between the variants of this design. */
interface Variant {
  /** The title block grows evenly around this height. */
  blockCenter: number;
  logo: Logo;
}

interface Word {
  text: string;
  highlighted: boolean;
}
/** Neighbouring words with the same style. A highlighted segment shares one box. */
type Segment = Word;

/** Marks every word the highlight touches. The highlight must already occur in the title. */
function toWords(title: string, highlight: string): Word[] {
  const from = highlight ? title.indexOf(highlight) : -1;
  const to = from + highlight.length;
  return [...title.matchAll(/\S+/g)].map((match) => ({
    text: match[0],
    highlighted: from >= 0 && match.index < to && match.index + match[0].length > from,
  }));
}

function toSegments(words: Word[]): Segment[] {
  const segments: Segment[] = [];
  for (const word of words) {
    const last = segments.at(-1);
    if (last && last.highlighted === word.highlighted) last.text += ` ${word.text}`;
    else segments.push({ ...word });
  }
  return segments;
}

function lineWidth(words: Word[], size: number) {
  const segments = toSegments(words);
  const space = textWidth(" ", size);
  return segments.reduce(
    (width, s) => width + textWidth(s.text, size) + (s.highlighted ? (2 * BOX_PADDING * size) / 64 : 0),
    space * (segments.length - 1),
  );
}

function wrap(units: Word[][], size: number): Word[][] {
  const lines: Word[][] = [];
  for (const unit of units) {
    const last = lines.at(-1);
    if (last && lineWidth([...last, ...unit], size) <= MAX_LINE_WIDTH) last.push(...unit);
    else lines.push([...unit]);
  }
  return lines;
}

/** The largest font size at which the title fits. */
function layout(words: Word[]) {
  for (const size of FONT_SIZES) {
    // Keep the highlighted words together on one line when they fit on one.
    const marked = words.filter((word) => word.highlighted);
    const keepTogether = marked.length > 0 && lineWidth(marked, size) <= MAX_LINE_WIDTH;
    const units: Word[][] = [];
    for (const word of words) {
      const last = units.at(-1);
      if (keepTogether && word.highlighted && last?.[0]?.highlighted) last.push(word);
      else units.push([word]);
    }
    const lines = wrap(units, size);
    if (lines.length <= MAX_LINES && lines.every((line) => lineWidth(line, size) <= MAX_LINE_WIDTH)) {
      return { size, lines };
    }
  }
  throw new Error(
    `The title doesn't fit in ${MAX_LINES} lines. Shorten it to about 70 characters and avoid very long words.`,
  );
}

function render({ blockCenter, logo }: Variant, { title = "", highlight = "" }: Record<string, string>): Markup {
  const normalize = (text: string) => normalizeSpaces(text).toUpperCase();
  const fullTitle = normalize(title);
  const marked = normalize(highlight);
  if (marked && !fullTitle.includes(marked)) {
    throw new Error(`The highlight "${highlight}" isn't part of the title. Copy a word or phrase from the title.`);
  }

  const { size, lines } = layout(toWords(fullTitle, marked));
  const scale = size / 64;
  const lineHeight = Math.round(77 * scale);
  const top = Math.round(blockCenter - (lines.length * lineHeight) / 2);
  const { texts, slot } = textSlots();

  // Plain and highlighted text share one box model, so their baselines line up.
  const segment = ({ text, highlighted }: Segment) => {
    const style = highlighted
      ? `padding: 0 ${(BOX_PADDING - 1) * scale}px; border: 1px solid rgba(249, 115, 22, 0.45); ` +
        `background-color: rgba(249, 115, 29, 0.14); color: #FB923C`
      : `border: 1px solid transparent; margin: 0 -1px`;
    return (
      `<div style="display: flex; align-items: center; height: ${lineHeight + 1}px; ` +
      `border-radius: 9px; ${style}">${slot(text)}</div>`
    );
  };

  const rows = lines.map(
    (line) =>
      `<div style="display: flex; justify-content: center; align-items: flex-start; ` +
      `height: ${lineHeight}px; column-gap: ${textWidth(" ", size)}px; white-space: nowrap">` +
      `${toSegments(line).map(segment).join("")}</div>`,
  );

  const html = canvas(
    `<div style="display: flex; flex-direction: column; position: absolute; left: 0; top: ${top}px; ` +
      `width: ${WIDTH}px; font-size: ${size}px">${rows.join("")}</div>` +
      image(logo),
  );

  return { html, texts };
}

const INPUTS: Template["inputs"] = [
  {
    type: "text",
    key: "title",
    label: "Title",
    description: "The headline. Shown in uppercase on up to 3 lines; about 70 characters at most.",
    required: true,
    maxLength: 90,
    example: "MCP Express | Ship production-ready MCP servers.",
  },
  {
    type: "text",
    key: "highlight",
    label: "Highlight text",
    description:
      "A word or short phrase copied from the title (case doesn't matter). Whole words are " +
      "highlighted; the first occurrence wins.",
    required: false,
    maxLength: 40,
    example: "production-ready",
  },
];

function headlineTemplate(
  info: Pick<Template, "id" | "name" | "description">,
  variant: Variant,
): Template {
  return { ...info, width: WIDTH, height: HEIGHT, inputs: INPUTS, render: (values) => render(variant, values) };
}

export const headlineHighlight = headlineTemplate(
  {
    id: "headline-highlight",
    name: "Headline with highlight",
    description:
      "Dark 1200×630 social / Open Graph card: a centred uppercase headline, one phrase of it " +
      "highlighted in an orange box, and a small MCP Express logo with wordmark bottom right.",
  },
  { blockCenter: 276, logo: WORDMARK },
);

export const headlineHighlightLogo = headlineTemplate(
  {
    id: "headline-highlight-logo",
    name: "Logo above headline with highlight",
    description:
      "Variant of headline-highlight for brand-led cards: a large MCP Express logo mark centred " +
      "above the headline, and no wordmark.",
  },
  { blockCenter: 464, logo: { src: LOGO_MARK_DATA_URI, left: 522, top: 146, width: 156, height: 168 } },
);

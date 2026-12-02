import { BRUSH_LONG_DATA_URI, BRUSH_SHORT_DATA_URI } from "../assets/brush.js";
import { textWidth } from "../render/fonts.js";
import type { Markup } from "../render/html.js";
import { canvas, HEIGHT, image, normalizeSpaces, textSlots, WIDTH, WORDMARK } from "./shared.js";
import type { Template } from "./types.js";

const MAX_LINE_WIDTH = 940;
const TOP = 204;
const FONT_SIZES = [64, 60, 56, 52, 48, 44, 40];
const SEPARATOR = "vs.";
/** Space either side of "vs.", at 64px. */
const GAP = 15.2;

function fit(width: (size: number) => number, sizes: number[], what: string) {
  const size = sizes.find((s) => width(s) <= MAX_LINE_WIDTH);
  if (!size) throw new Error(`${what} too long to fit on one line. Shorten the text.`);
  return size;
}

function render(values: Record<string, string>): Markup {
  const first = normalizeSpaces(values.first ?? "");
  const second = normalizeSpaces(values.second ?? "");
  const subheading = normalizeSpaces(values.subheading ?? "");

  const comparisonWidth = (size: number) =>
    textWidth(first, size) + textWidth(SEPARATOR, size) + textWidth(second, size) + (2 * GAP * size) / 64;
  const size = fit(comparisonWidth, FONT_SIZES, "The two items are");
  const subSize = subheading
    ? fit((s) => textWidth(subheading, s), FONT_SIZES.filter((s) => s <= size), "The sub heading is")
    : size;

  const scale = size / 64;
  const lineHeight = Math.round(77 * scale);
  const gap = GAP * scale;
  const left = (WIDTH - comparisonWidth(size)) / 2;
  const { texts, slot } = textSlots();

  const text = (value: string, x: number, y: number, fontSize: number, color: string) =>
    `<div style="display: flex; align-items: center; position: absolute; left: ${x}px; top: ${y}px; ` +
    `height: ${lineHeight + 1}px; font-size: ${fontSize}px; color: ${color}; white-space: nowrap">${slot(value)}</div>`;

  const underline = (src: string, x: number, width: number) =>
    image({ src, left: x, top: TOP + 67.5 * scale, width, height: 10.4 * scale });

  const firstWidth = textWidth(first, size);
  const separatorLeft = left + firstWidth + gap;
  const secondLeft = separatorLeft + textWidth(SEPARATOR, size) + gap;

  const html = canvas(
    text(first, left, TOP, size, "#F6F5F0") +
      text(SEPARATOR, separatorLeft, TOP, size, "#F6F5F0") +
      text(second, secondLeft, TOP, size, "#F6F5F0") +
      underline(BRUSH_SHORT_DATA_URI, left, firstWidth) +
      underline(BRUSH_LONG_DATA_URI, secondLeft, textWidth(second, size)) +
      (subheading
        ? text(subheading, (WIDTH - textWidth(subheading, subSize)) / 2, TOP + lineHeight + 1, subSize, "#FFFFFF")
        : "") +
      image(WORDMARK),
  );

  return { html, texts };
}

export const comparison: Template = {
  id: "comparison",
  name: "Comparison (A vs. B)",
  description:
    "Dark 1200×630 card comparing two things: 'A vs. B' with a hand-drawn orange underline " +
    "under each item, a sub heading below, and the MCP Express logo bottom right. Text keeps " +
    "the capitalisation you give.",
  width: WIDTH,
  height: HEIGHT,
  inputs: [
    {
      type: "text",
      key: "first",
      label: "First item",
      description: "Left side of the comparison. 'vs.' is added automatically.",
      required: true,
      maxLength: 20,
      example: "MCP",
    },
    {
      type: "text",
      key: "second",
      label: "Second item",
      description: "Right side of the comparison.",
      required: true,
      maxLength: 20,
      example: "REST API",
    },
    {
      type: "text",
      key: "subheading",
      label: "Sub heading",
      description: "One short line under the comparison.",
      required: false,
      maxLength: 45,
      example: "Honest Take",
    },
  ],
  render,
};

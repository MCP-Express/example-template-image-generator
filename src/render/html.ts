import satori from "satori";
import { html } from "satori-html";
import { fonts } from "./fonts.js";

type Node = { type: string; props: { children?: unknown; [key: string]: unknown } };

/**
 * A template's markup. User text never goes into `html`: write `{{0}}`, `{{1}}`, … as the only
 * content of an element and put the text in `texts`, so it can't be read as markup.
 */
export interface Markup {
  html: string;
  texts: readonly string[];
}

function fill(node: unknown, texts: readonly string[]): unknown {
  if (Array.isArray(node)) return node.map((child) => fill(child, texts));
  if (typeof node === "string") return node.replace(/^\{\{(\d+)\}\}$/, (_, i) => texts[Number(i)] ?? "");
  if (!node || typeof node !== "object") return node;
  const { type, props } = node as Node;
  return { type, props: { ...props, children: fill(props.children, texts) } };
}

/** HTML with inline flexbox CSS to SVG. Text becomes paths. */
export function htmlToSvg({ html: markup, texts }: Markup, width: number, height: number) {
  const tree = fill(html(markup), texts) as Parameters<typeof satori>[0];
  return satori(tree, { width, height, fonts: fonts() });
}

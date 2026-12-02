import { LOGO_DATA_URI } from "../assets/logo.js";
import { FONT_FAMILY } from "../render/fonts.js";

export const WIDTH = 1200;
export const HEIGHT = 630;

export const normalizeSpaces = (text: string) => text.trim().replace(/\s+/g, " ");

/** Collects user text for `Markup.texts` and returns the `{{n}}` slot to put in the HTML. */
export function textSlots() {
  const texts: string[] = [];
  return { texts, slot: (text: string) => `{{${texts.push(text) - 1}}}` };
}

export interface Logo {
  src: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

/** The logo with wordmark, bottom right. */
export const WORDMARK: Logo = { src: LOGO_DATA_URI, left: 919, top: 574, width: 220, height: 40 };

export const image = ({ src, left, top, width, height }: Logo) =>
  `<img src="${src}" width="${width}" height="${height}" style="position: absolute; left: ${left}px; top: ${top}px" />`;

/** The dark background every template shares. `content` is positioned absolutely on it. */
export const canvas = (content: string) =>
  `<div style="display: flex; position: relative; width: ${WIDTH}px; height: ${HEIGHT}px; ` +
  `background-color: #151513; color: #F6F5F0; font-family: ${FONT_FAMILY}; font-weight: 600; ` +
  `line-height: 1.2">${content}</div>`;

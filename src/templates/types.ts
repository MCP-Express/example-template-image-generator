import type { Markup } from "../render/html.js";

/** A free-text box. */
export interface TextInput {
  type: "text";
  key: string;
  label: string;
  description: string;
  required: boolean;
  maxLength: number;
  example: string;
}

/** A choice from a fixed set of icons. */
export interface IconInput {
  type: "icon";
  key: string;
  label: string;
  description: string;
  required: boolean;
  options: readonly string[];
  example: string;
}

export type TemplateInput = TextInput | IconInput;

export interface Template {
  id: string;
  name: string;
  description: string;
  width: number;
  height: number;
  inputs: readonly TemplateInput[];
  /** Returns the image as HTML and CSS. Values are already checked against `inputs`. */
  render(values: Record<string, string>): Markup;
}

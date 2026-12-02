import { unsupportedChars } from "../render/fonts.js";
import { htmlToSvg } from "../render/html.js";
import { comparison } from "./comparison.js";
import { headlineHighlight, headlineHighlightLogo } from "./headline-highlight.js";
import type { Template } from "./types.js";

/** Every available template. Add new ones here. */
export const templates: readonly Template[] = [headlineHighlight, headlineHighlightLogo, comparison];

/** Checks the values against the template's inputs, then renders the SVG. */
export async function renderTemplate(id: string, values: Record<string, string>): Promise<string> {
  const template = templates.find((t) => t.id === id);
  if (!template) {
    throw new Error(`No template "${id}". Available: ${templates.map((t) => t.id).join(", ")}.`);
  }

  const keys = template.inputs.map((input) => input.key);
  const unknown = Object.keys(values).filter((key) => !keys.includes(key));
  if (unknown.length > 0) {
    throw new Error(`"${id}" has no input ${unknown.join(", ")}. Its inputs are: ${keys.join(", ")}.`);
  }

  for (const input of template.inputs) {
    const value = values[input.key]?.trim() ?? "";
    if (!value) {
      if (input.required) throw new Error(`"${id}" needs "${input.key}": ${input.description}`);
      continue;
    }
    if (input.type === "icon") {
      if (!input.options.includes(value)) {
        throw new Error(`"${input.key}" must be one of these icons: ${input.options.join(", ")}.`);
      }
      continue;
    }
    if (value.length > input.maxLength) {
      throw new Error(`"${input.key}" is ${value.length} characters; the limit is ${input.maxLength}.`);
    }
    // Templates may show the text as typed or in uppercase.
    const text = value.replace(/\s+/g, " ");
    const missing = unsupportedChars(text + text.toUpperCase());
    if (missing.length > 0) {
      throw new Error(`"${input.key}" has characters the font can't draw: ${missing.join(" ")}. Remove them.`);
    }
  }

  return htmlToSvg(template.render(values), template.width, template.height);
}

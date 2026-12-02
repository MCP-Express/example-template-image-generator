import { defineTool } from "@mcpexpress/core";
import { z } from "zod";
import { svgToPng } from "../render/png.js";
import { renderTemplate } from "../templates/index.js";

export const createImage = defineTool({
  name: "create_image",
  title: "Create image from template",
  description:
    "Create an image from a template. Get template ids and their inputs from list_templates " +
    "first. Returns a PNG image, or the SVG source when format is 'svg'.",
  input: z.object({
    template: z.string().min(1).describe("Template id from list_templates, e.g. 'headline-highlight'"),
    values: z
      .record(z.string(), z.string())
      .describe(
        "One entry per input box, keyed by input key, e.g. " +
          '{"title": "Ship production-ready MCP servers.", "highlight": "production-ready"}',
      ),
    format: z
      .enum(["png", "svg"])
      .default("png")
      .describe("'png' to show the image; 'svg' only when the user asks for vector source (long text)"),
  }),
  annotations: { readOnlyHint: true, openWorldHint: false },
  execute: async ({ template, values, format }) => {
    const svg = await renderTemplate(template, values);
    if (format === "svg") return svg;
    const png = await svgToPng(svg);
    return { content: [{ type: "image" as const, data: png.toString("base64"), mimeType: "image/png" }] };
  },
});

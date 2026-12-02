import { defineTool } from "@mcpexpress/core";
import { templates } from "../templates/index.js";

export const listTemplates = defineTool({
  name: "list_templates",
  title: "List image templates",
  description:
    "List the available image templates and the input boxes each one takes (text boxes with " +
    "length limits, or icon choices). Call this before create_image.",
  annotations: { readOnlyHint: true, openWorldHint: false },
  execute: () => ({
    templates: templates.map(({ id, name, description, width, height, inputs }) => ({
      id,
      name,
      description,
      width,
      height,
      inputs,
    })),
  }),
});

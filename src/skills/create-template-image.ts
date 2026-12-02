import { defineSkill } from "@mcpexpress/core";

export const createTemplateImage = defineSkill({
  name: "create-template-image",
  description:
    "Create social cards, Open Graph images and headline banners from this server's templates. " +
    "Use when the user asks for an image, banner or share card, e.g. 'make an OG image for our " +
    "launch post'.",
  instructions: `# Create an image from a template

## Steps

1. Call \`list_templates\`. Use only the templates and input keys it returns.
2. Pick the template that suits the request. For "A vs. B" topics use \`comparison\`: \`first\` and
   \`second\` are short names (don't add "vs."), \`subheading\` is a few words giving the angle. Its
   text isn't uppercased, so capitalise it as it should appear (e.g. "REST API", "Honest Take").
   Otherwise use a headline card. The two take the same inputs:
   - \`headline-highlight\` (default): the headline leads, with a small logo bottom right. Use for
     articles, features and updates.
   - \`headline-highlight-logo\`: a large logo above the headline. Use when the brand should lead,
     e.g. announcements, the homepage share card, or when the user asks for the centred logo.
3. Fill the input boxes:
   - Use the user's wording when they give it. If they only give a topic, write the text yourself
     and say what you wrote.
   - Respect each input's \`maxLength\`. Ask before cutting the user's own wording.
   - For an \`icon\` input, choose one of its \`options\`, the closest in meaning.
4. Call \`create_image\` with \`template\` and \`values\`. Leave \`format\` as \`png\` unless the user
   asks for SVG.
5. Show the image and state the values used. Apply requested changes by calling \`create_image\`
   again with all values.

## Writing a good headline (headline cards)

- Short and concrete: 4 to 9 words reads best. It is shown in uppercase.
- Highlight one idea, 1 to 3 words, usually the benefit or what is new
  (e.g. "production-ready"). Don't highlight filler words or the whole title.
- The highlight must be copied from the title, whole words.
- A brand prefix can be separated with " | ", e.g. "Acme | Deploy in seconds".

## When a call fails

Read the error: it says which input to fix. Fix it and retry once; if it still fails, tell the
user. Never describe an image that wasn't created.
`,
});

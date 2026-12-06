import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// One Markdown file per project in src/content/projets/.
// The file name becomes the URL: erosion-hydraulique.md -> /projets/erosion-hydraulique
const projets = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projets" }),
  schema: z.object({
    title: z.string(),
    summary: z.string(), // one sentence, shown on the card
    date: z.coerce.date(),
    context: z.string(), // "Master IMAGINE", "Personnel"…
    team: z.string(), // "Solo", "Équipe de 3"…
    duration: z.string().optional(), // "6 semaines"
    tags: z.array(z.string()).default([]),
    // Path inside public/, e.g. "projets/erosion-hydraulique/cover.webm".
    // .webm / .mp4 are played as a muted loop, anything else is shown as an image.
    cover: z.string().optional(),
    github: z.url().optional(),
    demo: z.url().optional(),
    featured: z.boolean().default(false), // shown on the home page
    order: z.number().default(99), // display order on the home page
    draft: z.boolean().default(false), // true = not published
    ongoing: z.boolean().default(false), // project still in progress: shown as "En cours"
  }),
});

export const collections = { projets };

// The graph collections, declared once: src/content.config.ts builds the
// Astro collections from this object, astro.config.ts hands the same object to
// courseGraph(), and src/site-config.ts derives `graphCollections` from its
// keys, so keys, directories and schemas never drift. Add a collection of your
// own here.
//
// This module is loaded by astro.config.ts, where `astro:content` does not
// exist, so `reference()` is unavailable here: src/content.config.ts adds the
// `teachers` field (a reference to `people`) to sessions and lectures.
import { z } from "astro/zod";
import type { CourseCollectionsSpec } from "astro-course-university";

const week = z.coerce.number().int().min(1).max(12);

const weightedMarking = z
  .object({
    mode: z.literal("weighted"),
    criteria: z
      .array(z.object({ name: z.string().trim().min(1), weight: z.number().positive() }))
      .min(1),
  })
  .superRefine((marking, ctx) => {
    const total = marking.criteria.reduce((sum, criterion) => sum + criterion.weight, 0);
    if (total !== 100) {
      ctx.addIssue({
        code: "custom",
        path: ["criteria"],
        message: `criterion weights sum to ${total}, not 100`,
      });
    }
  });

const holisticMarking = z.object({
  mode: z.literal("holistic"),
  description: z.string().trim().min(40),
});

export const courseCollections = {
  sessions: {
    schema: (node) => node.extend({ week, date: z.coerce.date() }),
  },
  assessments: {
    schema: (node) =>
      node.extend({
        week,
        due: z.coerce.date(),
        weight: z.coerce.number().positive().max(100),
        marking: z.discriminatedUnion("mode", [weightedMarking, holisticMarking]).optional(),
      }),
  },
  lectures: {
    schema: (node) =>
      node.extend({
        week,
        date: z.coerce.date(),
        slides: z
          .string()
          .regex(/^\/decks\/[a-z0-9-]+\/$/)
          .optional(),
      }),
  },
  // Defined by hand in src/content.config.ts (photos need `image()`), but a
  // node type in the graph all the same.
  people: { collection: false },
  // An ordinary page rather than a collection: a graph node in the API only.
  policies: { dir: "pages/policies", collection: false },
} satisfies CourseCollectionsSpec;

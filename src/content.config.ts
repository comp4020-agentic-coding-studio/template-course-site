import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { defineCourseCollections } from "astro-course-university/schemas";
import { courseCollections } from "./course-collections";

const courseNodeLoader = (dir: string) =>
  glob({ pattern: ["**/*.{md,mdx}", "!**/CLAUDE.md"], base: `src/content/${dir}` });

const teachers = z.array(reference("people")).min(1).optional();
const courseNodes = defineCourseCollections(courseCollections);

export const collections = {
  ...courseNodes,
  // Teacher refs need `reference()`, which only exists in this module.
  sessions: defineCollection({
    loader: courseNodes.sessions.loader,
    schema: courseNodes.sessions.schema.extend({ teachers }),
  }),
  lectures: defineCollection({
    loader: courseNodes.lectures.loader,
    schema: courseNodes.lectures.schema.extend({ teachers }),
  }),

  people: defineCollection({
    loader: courseNodeLoader("people"),
    schema: ({ image }) =>
      z
        .object({
          title: z.string().trim().min(1),
          description: z.string().trim().min(40),
          role: z.string().trim().min(1),
          contact: z.string().trim().min(1).optional(),
          affiliation: z.string().trim().min(1).optional(),
          email: z.email().optional(),
          url: z.url().optional(),
          photo: image().optional(),
          photoAlt: z.string().trim().optional(),
          published: z.coerce.boolean().default(true),
        })
        .superRefine((person, ctx) => {
          if (person.photo && !person.photoAlt) {
            ctx.addIssue({
              code: "custom",
              path: ["photoAlt"],
              message: "describe the photo when one is supplied",
            });
          }
        }),
  }),
};

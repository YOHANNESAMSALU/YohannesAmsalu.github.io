// Generated from backend/src/schema.ts by npm run sync:contracts.
import { z } from "zod";

const text = (max = 500) => z.string().trim().max(max);
const webUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((value) => {
    try {
      const url = new URL(value);
      return (
        ["https:", "http:"].includes(url.protocol) &&
        !url.username &&
        !url.password
      );
    } catch {
      return false;
    }
  }, "Enter a complete http or https URL.");
const optionalUrl = z.union([z.literal(""), webUrl]);
const imageUrl = z
  .string()
  .max(2000)
  .refine(
    (v) => !v || /^\/(?!\/)[\w/.-]+$/.test(v) || webUrl.safeParse(v).success,
    "Use an image URL or a /public-file path.",
  );
export const projectSchema = z.object({
  id: z.string().uuid(),
  slug: z
    .string()
    .min(1)
    .max(90)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase words separated by hyphens.",
    ),
  title: text(100).min(1),
  category: text(60).min(1),
  summary: text(400).min(1),
  description: text(4000).min(1),
  challenge: text(2000),
  solution: text(2000),
  technologies: z.array(text(40).min(1)).min(1).max(20),
  features: z.array(text(180).min(1)).max(12),
  liveUrl: optionalUrl,
  githubUrl: optionalUrl,
  image: imageUrl,
  accent: z.enum(["green", "sand", "blue"]),
  featured: z.boolean(),
  published: z.boolean(),
});
export const contentSchema = z
  .object({
    profile: z.object({
      name: text(80).min(1),
      role: text(100).min(1),
      location: text(100).min(1),
      headline: text(160).min(1),
      intro: text(500).min(1),
      about: text(3000).min(1),
      availability: text(100),
      email: z.union([z.literal(""), z.string().email().max(200)]),
      github: webUrl,
      telegram: text(64).regex(
        /^@?[a-zA-Z0-9_]*$/,
        "Enter a Telegram username without a URL.",
      ),
      whatsapp: text(20).refine(
        (v) => !v || /^\+?[1-9]\d{6,14}$/.test(v),
        "Use an international number, e.g. +251…",
      ),
      portrait: imageUrl,
    }),
    skills: z
      .array(
        z.object({
          category: text(60).min(1),
          items: z.array(text(40).min(1)).min(1).max(20),
        }),
      )
      .min(1)
      .max(12),
    services: z
      .array(
        z.object({ title: text(100).min(1), description: text(500).min(1) }),
      )
      .max(8),
    projects: z.array(projectSchema).max(100),
  })
  .superRefine((data, ctx) => {
    for (const key of ["id", "slug"] as const) {
      if (
        new Set(data.projects.map((p) => p[key])).size !== data.projects.length
      )
        ctx.addIssue({
          code: "custom",
          path: ["projects"],
          message: `Project ${key}s must be unique.`,
        });
    }
  });
export const messageSchema = z.object({
  name: text(100).min(2, "Please enter your name."),
  email: z.string().trim().email().max(200),
  service: text(100),
  message: text(5000).min(20, "Please include at least 20 characters."),
  website: text(200).optional(),
});
export type PortfolioContent = z.infer<typeof contentSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Inquiry = {
  id: string;
  name: string;
  email: string;
  service: string;
  message: string;
  status: "new" | "read" | "archived";
  created_at: number;
};

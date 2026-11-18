import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const home = defineCollection({
  loader: glob({ base: './content', pattern: 'home.md' }),
  schema: z.object({
    title: z.string(),
    intro: z.string(),
    contact: z.object({
      email: z.string().email(),
      github: z.string().url(),
      linkedin: z.string().url(),
    }),
  }),
});

const projects = defineCollection({
  loader: glob({ base: './content/projects', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    year: z.number().int(),
    featured: z.boolean(),
    featuredOrder: z.number().int().positive().optional(),
    summary: z.string(),
    image: z.string().startsWith('/').optional(),
    imageAlt: z.string().optional(),
    technologies: z.array(z.string()),
    links: z.object({
      demo: z.string().url().optional(),
      repository: z.string().url().optional(),
      article: z.string().url().optional(),
    }).default({}),
  }),
});

export const collections = { home, projects };

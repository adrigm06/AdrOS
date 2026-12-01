import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projectSchema = z.object({
  id: z.string(),
  title: z.string(),
  subtitle: z.string(),
  zone: z.enum(['android', 'fullstack', 'ai-tools', 'desktop']),
  status: z.enum(['active', 'completed', 'archived']),
  date: z.string(),
  color: z.string(),
  hasImages: z.boolean(),
  featured: z.boolean().default(false),
  icon: z.string().optional(),
  iconBg: z.string().optional(),
  githubUrl: z.string(),
  demoUrl: z.string(),
  linkedinUrl: z.string(),
  stack: z.array(z.string()),
  description: z.object({
    es: z.string(),
    en: z.string(),
  }),
  videos: z.array(z.object({
    title: z.string(),
    url: z.string(),
  })).optional(),
  files: z.array(z.object({
    label: z.string(),
    url: z.string(),
    kind: z.enum(['pdf', 'zip', 'release', 'other']).default('other'),
    size: z.string().optional(),
  })).optional(),
});

export const collections = {
  projects: defineCollection({
    loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
    schema: projectSchema,
  }),
};

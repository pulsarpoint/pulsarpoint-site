import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'
const copy = z.string().trim().min(1)
const services = defineCollection({
  loader: glob({
    pattern: '*.md',
    base: './src/content/services',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    order: z.number().int().positive(),
    title: copy,
    label: copy,
    description: copy,
    report: z.enum(['web', 'mobile', 'cloud']).nullable(),
    finding: copy,
    impact: copy,
    fix: copy,
    question: copy,
    answer: copy,
  }),
})
export const collections = { services }

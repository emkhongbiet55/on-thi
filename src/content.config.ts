import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Bài mẹo: `meo/<môn>/<tên>.md`, môn ∈ toan | ly | anh | chung */
const meo = defineCollection({
  loader: glob({ base: './meo', pattern: '**/*.md' }),
  schema: z.object({
    tieuDe: z.string(),
    chuDe: z.string(),
    tomTat: z.string().optional(),
    tags: z.array(z.string()).default([]),
    ngay: z.coerce.date().optional(),
  }),
});

export const collections = { meo };

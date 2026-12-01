import { z } from 'zod';
import type { H3Event } from 'h3';

const name = z.string().trim().min(1, 'Name is required').max(100);

export const groupInput = z.object({ name });

export const httpUrl = z
  .string()
  .trim()
  .url('Must be a valid URL')
  .refine(u => /^https?:\/\//i.test(u), 'URL must start with http:// or https://');

const icon = z
  .discriminatedUnion('type', [
    z.object({
      type: z.literal('lucide'),
      value: z.string().trim().regex(/^[a-z0-9-]+$/, 'Lucide icon names are lowercase, e.g. "server"'),
    }),
    z.object({ type: z.literal('image'), value: z.string().regex(ICON_ID_RE, 'Invalid icon id') }),
  ])
  .optional()
  .nullable();

export const appInput = z.object({
  groupId: z.string().min(1, 'Group is required'),
  name,
  url: httpUrl,
  description: z.string().trim().max(300).optional().nullable(),
  icon,
  statusCheck: z.boolean().default(true),
  checkMethod: z.enum(['HEAD', 'GET']).default('HEAD'),
});

export const iconFetchInput = z.object({ url: httpUrl });

export const orderInput = z.object({
  groups: z.array(z.string()).optional(),
  apps: z.record(z.string(), z.array(z.string())).optional(),
});

/** Read + validate the body, turning zod errors into a 400 with readable messages. */
export async function validateBody<T extends z.ZodType>(event: H3Event, schema: T): Promise<z.infer<T>> {
  const body = await readBody(event).catch(() => undefined);
  const result = schema.safeParse(body ?? {});
  if (!result.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid input',
      data: { issues: result.error.issues.map(i => ({ path: i.path.join('.'), message: i.message })) },
    });
  }
  return result.data;
}

/** Reject image icons whose file isn't on the server (e.g. a hand-written id). */
export async function assertIconExists(icon: { type: string; value: string } | null | undefined) {
  if (icon?.type === 'image' && !(await iconExists(icon.value)))
    throw createError({ statusCode: 400, statusMessage: 'Icon not found. Upload it again.' });
}

export function notFound(what: string): never {
  throw createError({ statusCode: 404, statusMessage: `${what} not found` });
}

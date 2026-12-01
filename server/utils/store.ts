import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';

let cache: DashboardData | null = null;
let lock: Promise<unknown> = Promise.resolve();

function dataFile() {
  return resolve(process.cwd(), useRuntimeConfig().dataFile);
}

function seed(): DashboardData {
  const groupId = randomUUID();
  return {
    version: 1,
    groups: [{ id: groupId, name: 'Network', order: 0 }],
    apps: [
      {
        id: randomUUID(),
        groupId,
        name: 'Router',
        url: 'http://192.168.1.1',
        description: 'Example – edit or delete me',
        icon: { type: 'lucide', value: 'router' },
        order: 0,
        statusCheck: true,
        checkMethod: 'HEAD',
      },
    ],
  };
}

async function persist(data: DashboardData) {
  const file = dataFile();
  await mkdir(dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  await writeFile(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8');
  await rename(tmp, file);
}

async function load(): Promise<DashboardData> {
  if (cache)
    return cache;
  try {
    const raw = await readFile(dataFile(), 'utf8');
    const parsed = JSON.parse(raw) as Partial<DashboardData>;
    cache = {
      version: 1,
      groups: Array.isArray(parsed.groups) ? parsed.groups : [],
      // Apps saved before checkMethod existed default to HEAD
      apps: (Array.isArray(parsed.apps) ? parsed.apps : []).map(a => ({ ...a, checkMethod: a.checkMethod ?? 'HEAD' })),
    };
  }
  catch (err) {
    if ((err as NodeJS.ErrnoException)?.code !== 'ENOENT')
      throw err;
    cache = seed();
    await persist(cache);
  }
  return cache;
}

/** Serialise all access through a single promise chain. */
function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = lock.then(fn, fn);
  lock = run.catch(() => {});
  return run;
}

export function readData(): Promise<DashboardData> {
  return withLock(load);
}

/**
 * Apply a mutation and persist it atomically. The mutation works on a copy,
 * so a thrown error leaves the stored data untouched.
 */
export function updateData<T>(fn: (data: DashboardData) => T): Promise<T> {
  return withLock(async () => {
    const current = await load();
    const draft = structuredClone(current);
    const result = fn(draft);
    normalizeOrder(draft);
    await persist(draft);
    cache = draft;
    return result;
  });
}

/** Keep `order` contiguous (0..n) for groups and for apps within each group. */
function normalizeOrder(data: DashboardData) {
  data.groups.sort((a, b) => a.order - b.order).forEach((g, i) => (g.order = i));
  const byGroup = new Map<string, App[]>();
  for (const app of data.apps) {
    if (!byGroup.has(app.groupId))
      byGroup.set(app.groupId, []);
    byGroup.get(app.groupId)!.push(app);
  }
  for (const apps of byGroup.values())
    apps.sort((a, b) => a.order - b.order).forEach((a, i) => (a.order = i));

  data.apps.sort((a, b) => a.order - b.order);
}

export const newId = () => randomUUID();

import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import http from 'node:http';
import https from 'node:https';

export const MAX_ICON_BYTES = 1024 * 1024; // 1 MB
const DOWNLOAD_TIMEOUT_MS = 10_000;
const MAX_REDIRECTS = 5;

export const ICON_MIME = {
  png: 'image/png',
  jpg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  avif: 'image/avif',
  ico: 'image/x-icon',
  svg: 'image/svg+xml',
} as const;
export type IconExt = keyof typeof ICON_MIME;

/** Icon ids are content hashes plus extension, e.g. `3f2a…9c.svg`. */
export const ICON_ID_RE = /^[a-f0-9]{32}\.(?:png|jpg|gif|webp|avif|ico|svg)$/;

export function iconsDir() {
  const dataFile = resolve(process.cwd(), useRuntimeConfig().dataFile);
  return join(dirname(dataFile), 'icons');
}

/** Detect the image format from the file's bytes, ignoring any name or Content-Type. */
export function sniffImage(buf: Buffer): IconExt | null {
  const ascii = (start: number, end: number) => buf.subarray(start, end).toString('latin1');
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A])))
    return 'png';
  if (buf.length >= 3 && buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF)
    return 'jpg';
  if (ascii(0, 6) === 'GIF87a' || ascii(0, 6) === 'GIF89a')
    return 'gif';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP')
    return 'webp';
  if (ascii(4, 8) === 'ftyp' && ['avif', 'avis'].includes(ascii(8, 12)))
    return 'avif';
  if (buf.length >= 4 && buf[0] === 0 && buf[1] === 0 && buf[2] === 1 && buf[3] === 0)
    return 'ico';

  // SVG: skip BOM, whitespace, XML prolog, comments and doctype, then expect <svg
  let head = buf.subarray(0, 4096).toString('utf8').replace(/^\uFEFF/, '');
  for (;;) {
    const next = head.trimStart().replace(/^<\?xml[\s\S]*?\?>|^<!--[\s\S]*?-->|^<!DOCTYPE[^>]*>/i, '');
    if (next === head.trimStart())
      break;
    head = next;
  }
  if (/^<svg[\s>]/i.test(head.trimStart()))
    return 'svg';
  return null;
}

/** Validate and store an icon. Returns its id. Identical files share one id. */
export async function storeIcon(buf: Buffer): Promise<string> {
  if (buf.length === 0)
    throw createError({ statusCode: 400, statusMessage: 'The file is empty' });
  if (buf.length > MAX_ICON_BYTES)
    throw createError({ statusCode: 413, statusMessage: 'Icons can be at most 1 MB' });
  const ext = sniffImage(buf);
  if (!ext)
    throw createError({ statusCode: 415, statusMessage: 'Unsupported image. Use PNG, JPEG, GIF, WebP, AVIF, ICO or SVG.' });

  const id = `${createHash('sha256').update(buf).digest('hex').slice(0, 32)}.${ext}`;
  const dir = iconsDir();
  await mkdir(dir, { recursive: true });
  const tmp = join(dir, `${id}.tmp`);
  await writeFile(tmp, buf);
  await rename(tmp, join(dir, id));
  return id;
}

export async function readIcon(id: string): Promise<Buffer | null> {
  if (!ICON_ID_RE.test(id))
    return null;
  try {
    return await readFile(join(iconsDir(), id));
  }
  catch {
    return null;
  }
}

export async function iconExists(id: string) {
  return (await readIcon(id)) !== null;
}

/**
 * Download an image, following up to 5 redirects. Self-signed certificates are
 * accepted (same as the status check) because LAN services commonly use them.
 */
export function downloadImage(url: string, redirectsLeft = MAX_REDIRECTS): Promise<Buffer> {
  return new Promise((resolvePromise, reject) => {
    let target: URL;
    try {
      target = new URL(url);
    }
    catch {
      return reject(createError({ statusCode: 400, statusMessage: 'Invalid URL' }));
    }
    if (target.protocol !== 'http:' && target.protocol !== 'https:')
      return reject(createError({ statusCode: 400, statusMessage: 'URL must start with http:// or https://' }));

    const isHttps = target.protocol === 'https:';
    const req = (isHttps ? https : http).request(target, {
      method: 'GET',
      timeout: DOWNLOAD_TIMEOUT_MS,
      agent: isHttps ? insecureHttpsAgent : undefined,
      headers: { 'user-agent': 'dashy-icon-fetch', 'accept': 'image/*' },
    }, (res) => {
      const code = res.statusCode ?? 0;
      if (code >= 300 && code < 400 && res.headers.location) {
        res.resume();
        if (redirectsLeft <= 0)
          return reject(createError({ statusCode: 400, statusMessage: 'Too many redirects' }));
        return resolvePromise(downloadImage(new URL(res.headers.location, target).href, redirectsLeft - 1));
      }
      if (code < 200 || code >= 300) {
        res.resume();
        return reject(createError({ statusCode: 400, statusMessage: `Download failed: HTTP ${code}` }));
      }
      if (Number(res.headers['content-length']) > MAX_ICON_BYTES) {
        res.destroy();
        return reject(createError({ statusCode: 413, statusMessage: 'Icons can be at most 1 MB' }));
      }

      const chunks: Buffer[] = [];
      let size = 0;
      res.on('data', (chunk: Buffer) => {
        size += chunk.length;
        if (size > MAX_ICON_BYTES) {
          res.destroy();
          reject(createError({ statusCode: 413, statusMessage: 'Icons can be at most 1 MB' }));
          return;
        }
        chunks.push(chunk);
      });
      res.on('end', () => resolvePromise(Buffer.concat(chunks)));
      res.on('error', reject);
    });
    req.on('timeout', () => req.destroy(createError({ statusCode: 400, statusMessage: 'Download timed out' })));
    req.on('error', (err: NodeJS.ErrnoException) =>
      // Our own timeout error is already an H3 error; wrap raw socket errors.
      reject(isError(err) ? err : createError({ statusCode: 400, statusMessage: `Download failed: ${err.code || err.message}` })));
    req.end();
  });
}

export function referencedIcons(data: DashboardData): Set<string> {
  return new Set(data.apps.flatMap(a => (a.icon?.type === 'image' ? [a.icon.value] : [])));
}

/**
 * Delete icon files no app uses. Files younger than `minAgeMs` are kept so an
 * icon uploaded in a still-open form isn't removed before the form is saved.
 */
export async function pruneIcons(referenced: Set<string>, minAgeMs = 60 * 60 * 1000): Promise<number> {
  const dir = iconsDir();
  let files: string[];
  try {
    files = await readdir(dir);
  }
  catch {
    return 0;
  }
  let removed = 0;
  for (const file of files) {
    if (referenced.has(file))
      continue;
    if (!ICON_ID_RE.test(file) && !file.endsWith('.tmp'))
      continue; // not ours; leave it alone
    const path = join(dir, file);
    const { mtimeMs } = await stat(path);
    if (Date.now() - mtimeMs < minAgeMs)
      continue;
    await rm(path, { force: true });
    removed++;
  }
  return removed;
}

import http from 'node:http';
import https from 'node:https';

const statuses = new Map<string, AppStatus>();
const TIMEOUT_MS = 5000;

// Homelab services often use self-signed certificates. This agent is used
// only for status probes, never for anything else.
export const insecureHttpsAgent = new https.Agent({ rejectUnauthorized: false, keepAlive: false });

function probe(url: string, method: 'HEAD' | 'GET'): Promise<number> {
  return new Promise((resolvePromise, reject) => {
    const target = new URL(url);
    const lib = target.protocol === 'https:' ? https : http;
    const req = lib.request(
      target,
      {
        method,
        timeout: TIMEOUT_MS,
        agent: target.protocol === 'https:' ? insecureHttpsAgent : undefined,
        headers: { 'user-agent': 'dashy-status-check' },
      },
      (res) => {
        res.resume(); // discard body; redirects are not followed
        resolvePromise(res.statusCode ?? 0);
      },
    );
    req.on('timeout', () => req.destroy(new Error('Timed out')));
    req.on('error', reject);
    req.end();
  });
}

export async function checkApp(app: App): Promise<void> {
  if (!app.statusCheck) {
    statuses.delete(app.id);
    return;
  }
  const start = Date.now();
  let status: AppStatus;
  try {
    let code = await probe(app.url, app.checkMethod);
    // Some servers don't implement HEAD; retry those with GET
    if (app.checkMethod === 'HEAD' && (code === 405 || code === 501))
      code = await probe(app.url, 'GET');
    status = { up: code > 0 && code < 500, code, ms: Date.now() - start, checkedAt: new Date().toISOString() };
  }
  catch (err) {
    const e = err as NodeJS.ErrnoException;
    status = { up: false, error: e?.code || e?.message || 'Unreachable', checkedAt: new Date().toISOString() };
  }
  statuses.set(app.id, status);
}

export async function checkAll(): Promise<void> {
  const { apps } = await readData();
  const ids = new Set(apps.map(a => a.id));
  for (const id of statuses.keys()) {
    if (!ids.has(id))
      statuses.delete(id);
  }
  await Promise.allSettled(apps.map(checkApp));
}

export function clearStatus(id: string) {
  statuses.delete(id);
}

export function getStatuses(): StatusMap {
  return Object.fromEntries(statuses);
}

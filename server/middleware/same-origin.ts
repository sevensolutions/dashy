/**
 * Block cross-site requests that change data (CSRF). Without this, any website
 * open in the user's browser could submit a plain HTML form to the API and,
 * for example, add a phishing link to the dashboard.
 *
 * Browsers label every request with Sec-Fetch-Site (and Origin as a fallback).
 * Non-browser clients (curl, scripts) send neither and are allowed.
 */
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export default defineEventHandler((event) => {
  if (SAFE_METHODS.has(event.method))
    return;

  const fetchSite = getRequestHeader(event, 'sec-fetch-site');
  if (fetchSite) {
    if (fetchSite === 'same-origin' || fetchSite === 'none')
      return;
    throw createError({ statusCode: 403, statusMessage: 'Cross-site request blocked' });
  }

  const origin = getRequestHeader(event, 'origin');
  if (!origin)
    return;
  const host = getRequestHeader(event, 'x-forwarded-host') ?? getRequestHeader(event, 'host');
  let originHost: string | null = null;
  try {
    originHost = new URL(origin).host;
  }
  catch {
    // "null" or malformed Origin: treat as cross-site
  }
  if (originHost && originHost === host)
    return;
  throw createError({ statusCode: 403, statusMessage: 'Cross-site request blocked' });
});

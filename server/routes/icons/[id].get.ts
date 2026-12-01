/** Serve a stored icon. Ids are content hashes, so responses never change. */
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') ?? '';
  const data = await readIcon(id);
  if (!data)
    throw createError({ statusCode: 404, statusMessage: 'Icon not found' });

  const ext = id.slice(id.lastIndexOf('.') + 1) as IconExt;
  setResponseHeaders(event, {
    'content-type': ICON_MIME[ext],
    'cache-control': 'public, max-age=31536000, immutable',
    'x-content-type-options': 'nosniff',
    // An SVG opened directly in a tab is a document on our origin. This blocks
    // its scripts, external loads and same-origin access; inline styles still work.
    'content-security-policy': 'default-src \'none\'; style-src \'unsafe-inline\'; sandbox',
  });
  return data;
});

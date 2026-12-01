/** Upload an icon as multipart/form-data (field "file"). Returns `{ id }`. */
export default defineEventHandler(async (event) => {
  // Reject oversized bodies before buffering them (multipart adds some overhead).
  if (Number(getRequestHeader(event, 'content-length')) > MAX_ICON_BYTES + 64 * 1024)
    throw createError({ statusCode: 413, statusMessage: 'Icons can be at most 1 MB' });

  const parts = await readMultipartFormData(event);
  const file = parts?.find(p => p.name === 'file' && p.filename !== undefined);
  if (!file)
    throw createError({ statusCode: 400, statusMessage: 'No file uploaded' });

  return { id: await storeIcon(file.data) };
});

/** Download an icon from a URL to the server. Returns `{ id }`. */
export default defineEventHandler(async (event) => {
  const { url } = await validateBody(event, iconFetchInput);
  const data = await downloadImage(url);
  return { id: await storeIcon(data) };
});

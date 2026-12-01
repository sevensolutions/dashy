export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!;
  await updateData((data) => {
    if (!data.apps.some(a => a.id === id))
      notFound('App');
    data.apps = data.apps.filter(a => a.id !== id);
  });
  clearStatus(id);
  return { ok: true };
});

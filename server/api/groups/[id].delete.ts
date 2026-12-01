export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!;
  return updateData((data) => {
    if (!data.groups.some(g => g.id === id))
      notFound('Group');
    data.groups = data.groups.filter(g => g.id !== id);
    data.apps = data.apps.filter(a => a.groupId !== id);
    return { ok: true };
  });
});

export default defineEventHandler(async (event) => {
  const input = await validateBody(event, appInput);
  await assertIconExists(input.icon);
  const app = await updateData((data) => {
    if (!data.groups.some(g => g.id === input.groupId))
      notFound('Group');
    const app: App = {
      id: newId(),
      groupId: input.groupId,
      name: input.name,
      url: input.url,
      description: input.description || undefined,
      icon: input.icon ?? undefined,
      statusCheck: input.statusCheck,
      checkMethod: input.checkMethod,
      order: data.apps.filter(a => a.groupId === input.groupId).length,
    };
    data.apps.push(app);
    return app;
  });
  checkApp(app).catch(() => {});
  return app;
});

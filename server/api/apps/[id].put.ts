export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!;
  const input = await validateBody(event, appInput);
  await assertIconExists(input.icon);
  const app = await updateData((data) => {
    const app = data.apps.find(a => a.id === id) ?? notFound('App');
    if (!data.groups.some(g => g.id === input.groupId))
      notFound('Group');
    if (app.groupId !== input.groupId) {
      // Moving to another group: append at the end of the target group
      app.order = data.apps.filter(a => a.groupId === input.groupId).length;
      app.groupId = input.groupId;
    }
    app.name = input.name;
    app.url = input.url;
    app.description = input.description || undefined;
    app.icon = input.icon ?? undefined;
    app.statusCheck = input.statusCheck;
    app.checkMethod = input.checkMethod;
    return app;
  });
  clearStatus(app.id); // URL or check setting may have changed
  checkApp(app).catch(() => {});
  return app;
});

export default defineEventHandler(async (event) => {
  const input = await validateBody(event, orderInput);
  return updateData((data) => {
    input.groups?.forEach((id, index) => {
      const group = data.groups.find(g => g.id === id);
      if (group)
        group.order = index;
    });
    for (const [groupId, ids] of Object.entries(input.apps ?? {})) {
      ids.forEach((id, index) => {
        const app = data.apps.find(a => a.id === id && a.groupId === groupId);
        if (app)
          app.order = index;
      });
    }
    return data;
  });
});

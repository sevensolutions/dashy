export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!;
  const input = await validateBody(event, groupInput);
  return updateData((data) => {
    const group = data.groups.find(g => g.id === id) ?? notFound('Group');
    group.name = input.name;
    return group;
  });
});

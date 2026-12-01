export default defineEventHandler(async (event) => {
  const input = await validateBody(event, groupInput);
  return updateData((data) => {
    const group: Group = { id: newId(), name: input.name, order: data.groups.length };
    data.groups.push(group);
    return group;
  });
});

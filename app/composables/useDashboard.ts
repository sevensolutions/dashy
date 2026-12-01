export interface AppForm {
  groupId: string;
  name: string;
  url: string;
  description?: string;
  icon?: AppIconRef | null;
  statusCheck: boolean;
  checkMethod: CheckMethod;
}

interface FetchErrorLike {
  message?: string;
  statusMessage?: string;
  data?: {
    statusMessage?: string;
    data?: { issues?: { path: string; message: string }[] };
  };
}

export function errorMessage(err: unknown): string {
  const e = (err ?? {}) as FetchErrorLike;
  const issues = e.data?.data?.issues;
  if (issues?.length)
    return issues.map(i => (i.path ? `${i.path}: ${i.message}` : i.message)).join('\n');
  return e.data?.statusMessage || e.statusMessage || e.message || 'Something went wrong';
}

export function useDashboard() {
  const { data, refresh, status, error } = useFetch<DashboardData>('/api/dashboard', {
    key: 'dashboard',
    default: (): DashboardData => ({ version: 1, groups: [], apps: [] }),
  });

  const groups = computed(() => [...(data.value?.groups ?? [])].sort((a, b) => a.order - b.order));
  const appsByGroup = computed(() => {
    const map: Record<string, App[]> = {};
    for (const g of groups.value)
      map[g.id] = [];
    for (const a of data.value?.apps ?? [])
      (map[a.groupId] ??= []).push(a);
    for (const list of Object.values(map))
      list.sort((a, b) => a.order - b.order);
    return map;
  });

  async function mutate<T>(fn: () => Promise<T>): Promise<T> {
    const result = await fn();
    await refresh();
    // The server probes new/edited apps right away; pick up the result shortly after.
    setTimeout(() => refreshNuxtData('status'), 1500);
    return result;
  }

  const createGroup = (name: string) => mutate(() => $fetch('/api/groups', { method: 'POST', body: { name } }));
  const updateGroup = (id: string, name: string) =>
    mutate(() => $fetch(`/api/groups/${id}`, { method: 'PUT', body: { name } }));
  const deleteGroup = (id: string) => mutate(() => $fetch(`/api/groups/${id}`, { method: 'DELETE' }));

  const createApp = (body: AppForm) => mutate(() => $fetch('/api/apps', { method: 'POST', body }));
  const updateApp = (id: string, body: AppForm) => mutate(() => $fetch(`/api/apps/${id}`, { method: 'PUT', body }));
  const deleteApp = (id: string) => mutate(() => $fetch(`/api/apps/${id}`, { method: 'DELETE' }));

  function swap<T>(list: T[], index: number, delta: number): T[] | null {
    const target = index + delta;
    if (target < 0 || target >= list.length)
      return null;
    const copy = [...list]
    ;[copy[index], copy[target]] = [copy[target]!, copy[index]!];
    return copy;
  }

  function moveGroup(id: string, delta: number) {
    const ids = groups.value.map(g => g.id);
    const next = swap(ids, ids.indexOf(id), delta);
    if (!next)
      return;
    return mutate(() => $fetch('/api/order', { method: 'PUT', body: { groups: next } }));
  }

  function moveApp(app: App, delta: number) {
    const ids = (appsByGroup.value[app.groupId] ?? []).map(a => a.id);
    const next = swap(ids, ids.indexOf(app.id), delta);
    if (!next)
      return;
    return mutate(() => $fetch('/api/order', { method: 'PUT', body: { apps: { [app.groupId]: next } } }));
  }

  return {
    data, status, error, refresh, groups, appsByGroup,
    createGroup, updateGroup, deleteGroup,
    createApp, updateApp, deleteApp,
    moveGroup, moveApp,
  };
}

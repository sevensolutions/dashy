export function useStatus(intervalMs = 30_000) {
  const { data, refresh } = useFetch<StatusMap>('/api/status', { key: 'status', default: () => ({}) });

  let timer: ReturnType<typeof setInterval> | undefined;
  onMounted(() => {
    timer = setInterval(() => refresh(), intervalMs);
  });
  onBeforeUnmount(() => clearInterval(timer));

  return { statuses: data, refresh };
}

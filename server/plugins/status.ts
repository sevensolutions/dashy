export default defineNitroPlugin((nitroApp) => {
  // Skip during prerender/build
  if (import.meta.prerender)
    return;

  const seconds = Math.max(10, Number(useRuntimeConfig().statusInterval) || 60);
  let running = false;
  const tick = async () => {
    if (running)
      return;
    running = true;
    try {
      await checkAll();
    }
    catch (err) {
      console.error('[status] check failed:', err);
    }
    finally {
      running = false;
    }
  };

  tick();
  const timer = setInterval(tick, seconds * 1000);
  nitroApp.hooks.hook('close', () => clearInterval(timer));
});

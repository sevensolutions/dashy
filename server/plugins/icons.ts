/**
 * - Converts icons saved as external URLs (older versions) into downloaded icons.
 * - Deletes icon files no app uses any more, at startup and then hourly.
 */
export default defineNitroPlugin((nitroApp) => {
  if (import.meta.prerender)
    return;

  const prune = async () => {
    const removed = await pruneIcons(referencedIcons(await readData()));
    if (removed)
      console.info(`[icons] removed ${removed} unused icon file(s)`);
  };

  migrateUrlIcons()
    .then(prune)
    .catch(err => console.error('[icons] startup task failed:', err));

  const timer = setInterval(() => prune().catch(err => console.error('[icons] cleanup failed:', err)), 60 * 60 * 1000);
  nitroApp.hooks.hook('close', () => clearInterval(timer));
});

type LegacyIcon = { type: 'url'; value: string };
const isLegacy = (icon: unknown): icon is LegacyIcon => (icon as LegacyIcon | undefined)?.type === 'url';

async function migrateUrlIcons() {
  const legacy = (await readData()).apps.filter(a => isLegacy(a.icon));
  if (!legacy.length)
    return;

  // Download outside the data lock; a failure falls back to "no icon".
  const results = new Map<string, string | null>();
  for (const app of legacy) {
    const url = (app.icon as unknown as LegacyIcon).value;
    try {
      results.set(app.id, await storeIcon(await downloadImage(url)));
    }
    catch (err) {
      console.warn(`[icons] could not download icon for "${app.name}" (${url}):`, (err as Error).message);
      results.set(app.id, null);
    }
  }

  await updateData((data) => {
    for (const app of data.apps) {
      if (!isLegacy(app.icon) || !results.has(app.id))
        continue;
      const id = results.get(app.id);
      app.icon = id ? { type: 'image', value: id } : undefined;
    }
  });
  const ok = [...results.values()].filter(Boolean).length;
  console.info(`[icons] migrated ${ok}/${results.size} URL icon(s) to stored icons`);
}

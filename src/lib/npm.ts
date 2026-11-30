import { projects } from '@/content/projects';

// Monthly npm downloads per project, fetched from the public npm API at build time and
// refreshed once a day (the pages stay static; Next revalidates them in the background).
// If npm can't be reached the number is simply left out, never guessed.
const DAY = 60 * 60 * 24;

async function lastMonth(pkg: string): Promise<number | null> {
  try {
    // One request per package: the bulk endpoint doesn't accept scoped (@org/…) names.
    const res = await fetch(`https://api.npmjs.org/downloads/point/last-month/${pkg}`, { next: { revalidate: DAY } });
    if (!res.ok) return null;
    const json = (await res.json()) as { downloads?: number };
    return typeof json.downloads === 'number' ? json.downloads : null;
  } catch {
    return null;
  }
}

// slug → monthly downloads (summed across `downloadsOf`), or null when unknown. No module
// cache on purpose: every page must make (deduplicated) fetches of its own, or Next can't
// see that the page depends on npm data and won't refresh it daily.
export async function monthlyDownloads(): Promise<Record<string, number | null>> {
  const entries = await Promise.all(
    projects.map(async (p) => {
      if (!p.downloadsOf?.length) return [p.slug, null] as const;
      const counts = await Promise.all(p.downloadsOf.map(lastMonth));
      return [p.slug, counts.some((c) => c === null) ? null : counts.reduce<number>((a, c) => a + (c ?? 0), 0)] as const;
    }),
  );
  return Object.fromEntries(entries);
}

export const formatDownloads = (n: number) => n.toLocaleString('en-US');

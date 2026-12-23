import type { DiveSiteDetail } from '../../types/dive-site';

type SpotModuleLoader = () => Promise<{ default: DiveSiteDetail }>;

const spotModules = import.meta.glob<{ default: DiveSiteDetail }>('../../data/spots/*.json');
const spotCache = new Map<string, DiveSiteDetail>();

export async function loadSpotDetail(id: string): Promise<DiveSiteDetail | null> {
  const cached = spotCache.get(id);
  if (cached) return cached;

  const key = `../../data/spots/${id}.json`;
  const loader: SpotModuleLoader | undefined = spotModules[key];
  if (!loader) return null;

  const mod = await loader();
  spotCache.set(id, mod.default);
  return mod.default;
}

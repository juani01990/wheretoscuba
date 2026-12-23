import type {
  CertificationLevel,
  DiveType,
  SpotsIndexGeoJSON,
} from '../../types/dive-site';
import { DEFAULT_FILTERS, type FilterState, type ViewMode } from '../../types/filters';
import { formatDiveTypeLabel } from './labels';

export const CERT_ORDER: CertificationLevel[] = [
  'open_water',
  'advanced',
  'deep',
  'rescue',
  'technical',
  'cave_full',
];

export const ALL_DIVE_TYPES: DiveType[] = [
  'reef',
  'wall',
  'wreck',
  'drift',
  'cavern_cenote',
  'cave',
  'macro',
  'pelagic',
  'pinnacle',
  'muck',
  'night',
];

const CERT_SET = new Set<string>(CERT_ORDER);
const TYPE_SET = new Set<string>(ALL_DIVE_TYPES);

/** Matches good ('g') or peak ('p') diving season ratings */
function isGoodSeasonChar(ch: string | undefined): boolean {
  return ch === 'g' || ch === 'p';
}

function getMonthIndices(month: number, includeWindow: boolean): number[] {
  const zeroBased = month - 1;
  if (!includeWindow) return [zeroBased];
  return [(zeroBased + 11) % 12, zeroBased, (zeroBased + 1) % 12];
}

export function filterSpots(
  spots: SpotsIndexGeoJSON,
  state: FilterState,
): SpotsIndexGeoJSON {
  const maxCertIdx = state.cert !== null ? CERT_ORDER.indexOf(state.cert) : -1;
  const activeTypes = state.types.length > 0 ? new Set(state.types) : null;
  const monthIndices =
    state.month !== null ? getMonthIndices(state.month, state.monthWindow) : null;

  const features = spots.features.filter((feature) => {
    const props = feature.properties;

    if (state.country && props.country.es !== state.country) return false;
    if (state.query.trim()) {
      const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
      const query = normalize(state.query.trim());
      const searchable = [
        props.name,
        props.country.es,
        props.country.en,
        props.region?.es,
        props.region?.en,
        ...props.types.flatMap((type) => [formatDiveTypeLabel(type, 'es'), formatDiveTypeLabel(type, 'en'), type.replaceAll('_', ' ')]),
      ];
      if (!searchable.some((value) => value && normalize(value).includes(query))) return false;
    }

    if (monthIndices !== null) {
      const matchesMonth = monthIndices.some((idx) =>
        isGoodSeasonChar(props.season[idx]),
      );
      if (!matchesMonth) return false;
    }

    if (maxCertIdx !== -1) {
      const spotCertIdx = CERT_ORDER.indexOf(props.minCert);
      if (spotCertIdx === -1 || spotCertIdx > maxCertIdx) return false;
    }

    if (activeTypes !== null) {
      const matchesType = props.types.some((t) => activeTypes.has(t));
      if (!matchesType) return false;
    }

    return true;
  });

  return {
    type: 'FeatureCollection',
    features,
  };
}

export function hasActiveFilters(state: FilterState): boolean {
  return Boolean(state.query.trim() || state.country) || state.month !== null || state.cert !== null || state.types.length > 0;
}

export function parseSpotIdFromSearch(search: string): string | null {
  const params = new URLSearchParams(search);
  const raw = params.get('spot')?.trim();
  return raw ? raw : null;
}

export function parseFiltersFromSearch(search: string): FilterState {
  const params = new URLSearchParams(search);

  let month: number | null = null;
  const mesRaw = params.get('mes');
  if (mesRaw !== null && /^\d+$/.test(mesRaw)) {
    const parsed = Number.parseInt(mesRaw, 10);
    if (parsed >= 1 && parsed <= 12) month = parsed;
  }

  const monthWindow = month !== null && params.get('ventana') === '1';
  const query = params.get('q')?.trim() ?? '';
  const country = params.get('pais')?.trim() || null;

  let cert: CertificationLevel | null = null;
  const certRaw = params.get('cert');
  if (certRaw && CERT_SET.has(certRaw)) {
    cert = certRaw as CertificationLevel;
  }

  const types: DiveType[] = [];
  const tipoRaw = params.get('tipo');
  if (tipoRaw) {
    const seen = new Set<string>();
    for (const part of tipoRaw.split(',')) {
      const value = part.trim();
      if (value && TYPE_SET.has(value) && !seen.has(value)) {
        seen.add(value);
        types.push(value as DiveType);
      }
    }
  }

  const view: ViewMode = params.get('view') === 'list' ? 'list' : 'globe';

  return {
    ...DEFAULT_FILTERS,
    query,
    country,
    month,
    monthWindow,
    cert,
    types,
    view,
  };
}

export function serializeFiltersToSearch(
  state: FilterState,
  selectedSpotId?: string | null,
): string {
  const params = new URLSearchParams();

  if (state.month !== null) {
    params.set('mes', String(state.month));
    if (state.monthWindow) {
      params.set('ventana', '1');
    }
  }

  if (state.query.trim()) params.set('q', state.query.trim());
  if (state.country) params.set('pais', state.country);

  if (state.cert !== null) {
    params.set('cert', state.cert);
  }

  if (state.types.length > 0) {
    params.set('tipo', state.types.join(','));
  }

  if (state.view === 'list') {
    params.set('view', 'list');
  }

  if (selectedSpotId) {
    params.set('spot', selectedSpotId);
  }

  const query = params.toString();
  return query ? `?${query}` : '';
}

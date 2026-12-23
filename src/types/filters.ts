import type { CertificationLevel, DiveType } from './dive-site';

export type ViewMode = 'globe' | 'list';

export type EditorialPreset = 'best_now' | 'calm' | 'pelagic' | 'wrecks';

export interface FilterState {
  query: string;
  country: string | null;
  month: number | null; // 1..12, null = Todo el año
  monthWindow: boolean; // ±1 month wrap-around window
  cert: CertificationLevel | null; // inclusive downward
  types: DiveType[]; // OR matching
  view: ViewMode;
  preset: EditorialPreset | null;
}

export const DEFAULT_FILTERS: FilterState = {
  query: '',
  country: null,
  month: null,
  monthWindow: false,
  cert: null,
  types: [],
  view: 'globe',
  preset: null,
};

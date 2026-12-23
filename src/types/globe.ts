import type { CameraPreset, Locale, SelectedSpotSummary, SpotsIndexGeoJSON } from './dive-site';

export interface CameraView {
  center: [number, number];
  zoom: number;
  pitch: number;
  bearing: number;
}

export interface SpotHoverEvent {
  spot: SelectedSpotSummary;
  x: number;
  y: number;
}

export interface GlobeEngineCallbacks {
  onSpotHover?: (event: SpotHoverEvent | null) => void;
  onSpotSelect?: (spot: SelectedSpotSummary | null) => void;
}

export interface GlobeEngine {
  setSpots(geojson: SpotsIndexGeoJSON): void;
  setLocale(locale: Locale): void;
  clearSelection(): void;
  flyToSpot(coordinates: [number, number], preset?: CameraPreset): void;
  zoomBy(delta: number): void;
  resetCamera(): void;
  getCamera(): CameraView;
  dispose(): void;
}

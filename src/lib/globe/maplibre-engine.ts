import {
  AttributionControl,
  Map as MapLibreMap,
  type GeoJSONSource,
  type StyleSpecification,
} from 'maplibre-gl';
import type { CameraPreset, Locale, SelectedSpotSummary, SpotsIndexGeoJSON } from '../../types/dive-site';
import type { CameraView, GlobeEngine, GlobeEngineCallbacks } from '../../types/globe';

const SPOTS_SOURCE_ID = 'dive-spots';
const CLUSTERS_HALO_LAYER_ID = 'dive-clusters-halo';
const CLUSTERS_CIRCLE_LAYER_ID = 'dive-clusters-circle';
const CLUSTERS_COUNT_LAYER_ID = 'dive-clusters-count';
const SPOTS_HALO_LAYER_ID = 'dive-spots-halo';
const SPOTS_CORE_LAYER_ID = 'dive-spots-core';
const SPOTS_HIT_LAYER_ID = 'dive-spots-hit';
const SPOTS_ACTIVE_LAYER_ID = 'dive-spots-active';

const EMPTY_COLLECTION: SpotsIndexGeoJSON = {
  type: 'FeatureCollection',
  features: [],
};

const REFERENCE_MIN_DIM = 680;
const REFERENCE_FIT_ZOOM = 1.85;
const MIN_FIT_ZOOM = 0.4;
const MAX_INITIAL_ZOOM = 2.35;

export const DEFAULT_CAMERA: CameraView = {
  center: [-25, 16],
  zoom: REFERENCE_FIT_ZOOM,
  pitch: 0,
  bearing: 0,
};

function computeFitZoom(container: HTMLElement): number {
  const rect = container.getBoundingClientRect();
  const width = rect.width || window.innerWidth;
  const height = rect.height || window.innerHeight;
  const minDim = Math.max(1, Math.min(width, height));

  // Extra vertical breathing room on narrow portrait or very short landscape viewports
  const isCompactPortrait = width < 520 && height > width;
  const isShortLandscape = height < 480;
  const marginFactor = isCompactPortrait ? 0.92 : isShortLandscape ? 0.88 : 0.96;

  const zoom = REFERENCE_FIT_ZOOM + Math.log2((minDim * marginFactor) / REFERENCE_MIN_DIM);
  return Math.max(MIN_FIT_ZOOM, Math.min(MAX_INITIAL_ZOOM, Number(zoom.toFixed(2))));
}

const OCEAN_BASE_STYLE: StyleSpecification = {
  version: 8,
  name: 'WhereToScuba Ocean Base',
  glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
  projection: {
    type: 'globe',
  },
  sources: {
    'esri-ocean-base': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 13,
      attribution: 'Tiles &copy; Esri &mdash; GEBCO, NOAA, Garmin, NGS',
    },
  },
  layers: [
    {
      id: 'ocean-background',
      type: 'background',
      paint: {
        'background-color': '#0b1f2e',
      },
    },
    {
      id: 'ocean-base-tiles',
      type: 'raster',
      source: 'esri-ocean-base',
      paint: {
        'raster-brightness-max': 0.86,
        'raster-contrast': 0.1,
        'raster-saturation': -0.18,
        'raster-fade-duration': 200,
      },
    },
  ],
  sky: {
    'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 0.85, 5, 0.35, 8, 0],
    'sky-color': '#091a27',
    'horizon-color': '#2f5d72',
    'sky-horizon-blend': 0.45,
  },
};

export interface CreateGlobeOptions {
  container: HTMLElement;
  initialCamera?: CameraView;
  locale?: 'es' | 'en';
  callbacks?: GlobeEngineCallbacks;
}

export function createMapLibreGlobeEngine({
  container,
  initialCamera = DEFAULT_CAMERA,
  locale = 'es',
  callbacks,
}: CreateGlobeOptions): GlobeEngine {
  const initialFitZoom = computeFitZoom(container);
  let hasUserInteracted = false;
  let pendingSpots: SpotsIndexGeoJSON | null = null;
  let spotsReady = false;
  let selectedSpotId: string | null = null;
  let hoveredSpotId: string | null = null;
  const spotLookup = new Map<string, SelectedSpotSummary>();

  const map = new MapLibreMap({
    container,
    style: OCEAN_BASE_STYLE,
    center: initialCamera.center,
    zoom: initialFitZoom,
    pitch: initialCamera.pitch,
    bearing: initialCamera.bearing,
    minZoom: Math.min(MIN_FIT_ZOOM, initialFitZoom - 0.15),
    maxZoom: 14,
    attributionControl: false,
    renderWorldCopies: false,
  });

  map.addControl(new AttributionControl({ compact: true }), 'bottom-left');

  const syncActiveFilter = () => {
    if (!spotsReady) return;
    const activeIds = [hoveredSpotId, selectedSpotId].filter(
      (id): id is string => Boolean(id),
    );
    map.setFilter(SPOTS_ACTIVE_LAYER_ID, [
      'all',
      ['!', ['has', 'point_count']],
      ['in', ['get', 'id'], ['literal', activeIds]],
    ]);
  };

  const indexSpots = (geojson: SpotsIndexGeoJSON) => {
    spotLookup.clear();
    for (const feature of geojson.features) {
      spotLookup.set(feature.properties.id, {
        id: feature.properties.id,
        name: feature.properties.name,
        country: feature.properties.country[locale],
        coordinates: feature.geometry.coordinates,
      });
    }
  };

  const ensureSpotLayers = () => {
    if (spotsReady) return;

    map.addSource(SPOTS_SOURCE_ID, {
      type: 'geojson',
      data: (pendingSpots ?? EMPTY_COLLECTION) as unknown as Parameters<
        GeoJSONSource['setData']
      >[0],
      cluster: true,
      clusterMaxZoom: 4,
      clusterRadius: 52,
    });

    // Regional clusters when zoomed out (retro expedition buoy palette)
    map.addLayer({
      id: CLUSTERS_HALO_LAYER_ID,
      type: 'circle',
      source: SPOTS_SOURCE_ID,
      filter: ['has', 'point_count'],
      paint: {
        'circle-color': '#07131d',
        'circle-opacity': 0.45,
        'circle-blur': 0.2,
        'circle-radius': ['step', ['get', 'point_count'], 17, 4, 20, 8, 24],
      },
    });

    map.addLayer({
      id: CLUSTERS_CIRCLE_LAYER_ID,
      type: 'circle',
      source: SPOTS_SOURCE_ID,
      filter: ['has', 'point_count'],
      paint: {
        'circle-color': ['step', ['get', 'point_count'], '#122c40', 4, '#c25124', 8, '#e05a2b'],
        'circle-radius': ['step', ['get', 'point_count'], 14, 4, 17, 8, 20],
        'circle-stroke-width': 2.2,
        'circle-stroke-color': '#f3ecdc',
      },
    });

    map.addLayer({
      id: CLUSTERS_COUNT_LAYER_ID,
      type: 'symbol',
      source: SPOTS_SOURCE_ID,
      filter: ['has', 'point_count'],
      layout: {
        'text-field': ['get', 'point_count_abbreviated'],
        'text-font': ['Open Sans Semibold'],
        'text-size': 12,
      },
      paint: {
        'text-color': '#f3ecdc',
      },
    });

    // Subtle matte ring colored by certification tier matching the legend
    map.addLayer({
      id: SPOTS_HALO_LAYER_ID,
      type: 'circle',
      source: SPOTS_SOURCE_ID,
      filter: ['!', ['has', 'point_count']],
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, 9, 6, 12.5, 12, 15],
        'circle-color': '#07131d',
        'circle-opacity': 0.35,
        'circle-blur': 0.15,
      },
    });

    map.addLayer({
      id: SPOTS_CORE_LAYER_ID,
      type: 'circle',
      source: SPOTS_SOURCE_ID,
      filter: ['!', ['has', 'point_count']],
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, 5.5, 6, 7.5, 12, 9],
        'circle-color': [
          'match',
          ['get', 'minCert'],
          'open_water',
          '#2d8a68',
          ['technical', 'cave_full'],
          '#c9443a',
          '#e3b341',
        ],
        'circle-stroke-width': 2,
        'circle-stroke-color': '#f3ecdc',
      },
    });

    // Highlight ring for hovered or selected spot
    map.addLayer({
      id: SPOTS_ACTIVE_LAYER_ID,
      type: 'circle',
      source: SPOTS_SOURCE_ID,
      filter: ['all', ['!', ['has', 'point_count']], ['in', ['get', 'id'], ['literal', []]]],
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, 11, 6, 14.5, 12, 17],
        'circle-color': 'rgba(243, 236, 220, 0.2)',
        'circle-stroke-width': 2.5,
        'circle-stroke-color': '#e05a2b',
      },
    });

    // Invisible enlarged hit target for comfortable mobile tap & desktop hover
    map.addLayer({
      id: SPOTS_HIT_LAYER_ID,
      type: 'circle',
      source: SPOTS_SOURCE_ID,
      filter: ['!', ['has', 'point_count']],
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, 16, 6, 20, 12, 24],
        'circle-color': '#000000',
        'circle-opacity': 0,
      },
    });

    spotsReady = true;

    const getSpotFromFeatureId = (id: unknown): SelectedSpotSummary | null => {
      if (typeof id !== 'string') return null;
      return spotLookup.get(id) ?? null;
    };

    map.on('mouseenter', CLUSTERS_CIRCLE_LAYER_ID, () => {
      map.getCanvas().style.cursor = 'pointer';
    });

    map.on('mouseleave', CLUSTERS_CIRCLE_LAYER_ID, () => {
      map.getCanvas().style.cursor = '';
    });

    map.on('click', CLUSTERS_CIRCLE_LAYER_ID, async (event) => {
      const feature = event.features?.[0];
      const clusterId = feature?.properties?.cluster_id;
      const geometry = feature?.geometry;
      if (typeof clusterId !== 'number' || geometry?.type !== 'Point') return;

      const source = map.getSource(SPOTS_SOURCE_ID) as GeoJSONSource | undefined;
      if (!source) return;

      try {
        const zoom = await source.getClusterExpansionZoom(clusterId);
        const coords = geometry.coordinates as [number, number];
        if (prefersReducedMotion()) {
          map.jumpTo({ center: coords, zoom });
        } else {
          map.easeTo({ center: coords, zoom, duration: 550 });
        }
      } catch {
        // Ignore stale cluster clicks during rapid filtering/zooming
      }
    });

    map.on('mouseenter', SPOTS_HIT_LAYER_ID, (event) => {
      map.getCanvas().style.cursor = 'pointer';
      const feature = event.features?.[0];
      const spot = getSpotFromFeatureId(feature?.properties?.id);
      if (!spot) return;

      hoveredSpotId = spot.id;
      syncActiveFilter();
      callbacks?.onSpotHover?.({
        spot,
        x: event.point.x,
        y: event.point.y,
      });
    });

    map.on('mousemove', SPOTS_HIT_LAYER_ID, (event) => {
      const feature = event.features?.[0];
      const spot = getSpotFromFeatureId(feature?.properties?.id);
      if (!spot) return;

      if (hoveredSpotId !== spot.id) {
        hoveredSpotId = spot.id;
        syncActiveFilter();
      }
      callbacks?.onSpotHover?.({
        spot,
        x: event.point.x,
        y: event.point.y,
      });
    });

    map.on('mouseleave', SPOTS_HIT_LAYER_ID, () => {
      map.getCanvas().style.cursor = '';
      hoveredSpotId = null;
      syncActiveFilter();
      callbacks?.onSpotHover?.(null);
    });

    map.on('click', (event) => {
      const clusterFeatures = map.queryRenderedFeatures(event.point, {
        layers: [CLUSTERS_CIRCLE_LAYER_ID],
      });
      if (clusterFeatures.length > 0) return;

      const features = map.queryRenderedFeatures(event.point, {
        layers: [SPOTS_HIT_LAYER_ID],
      });
      const spot = getSpotFromFeatureId(features[0]?.properties?.id);
      if (!spot) {
        if (selectedSpotId !== null) {
          selectedSpotId = null;
          syncActiveFilter();
          callbacks?.onSpotSelect?.(null);
        }
        return;
      }

      selectedSpotId = spot.id;
      syncActiveFilter();
      callbacks?.onSpotSelect?.(spot);
    });
  };

  map.on('load', ensureSpotLayers);

  const setSpots = (geojson: SpotsIndexGeoJSON) => {
    pendingSpots = geojson;
    indexSpots(geojson);
    if (!spotsReady) return;
    const source = map.getSource(SPOTS_SOURCE_ID) as GeoJSONSource | undefined;
    source?.setData(geojson as unknown as Parameters<GeoJSONSource['setData']>[0]);
  };

  const setLocale = (nextLocale: Locale) => {
    locale = nextLocale;
    if (pendingSpots) indexSpots(pendingSpots);
  };

  const clearSelection = () => {
    selectedSpotId = null;
    syncActiveFilter();
    callbacks?.onSpotSelect?.(null);
  };

  const markInteracted = () => {
    hasUserInteracted = true;
  };
  map.on('dragstart', markInteracted);
  map.on('wheel', markInteracted);
  map.on('touchstart', markInteracted);

  const syncViewportZoom = () => {
    const fitZoom = computeFitZoom(container);
    map.setMinZoom(Math.min(MIN_FIT_ZOOM, fitZoom - 0.15));
    map.resize();

    if (!hasUserInteracted) {
      map.jumpTo({
        center: initialCamera.center,
        zoom: fitZoom,
        pitch: initialCamera.pitch,
        bearing: initialCamera.bearing,
      });
    }
  };

  let resizeRaf = 0;
  const resizeObserver = new ResizeObserver(() => {
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      syncViewportZoom();
    });
  });
  resizeObserver.observe(container);

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const resetCamera = () => {
    const targetZoom = computeFitZoom(container);

    if (prefersReducedMotion()) {
      map.jumpTo({
        center: initialCamera.center,
        zoom: targetZoom,
        pitch: initialCamera.pitch,
        bearing: initialCamera.bearing,
      });
      return;
    }

    map.flyTo({
      center: initialCamera.center,
      zoom: targetZoom,
      pitch: initialCamera.pitch,
      bearing: initialCamera.bearing,
      duration: 900,
      essential: true,
    });
  };

  const getCamera = (): CameraView => {
    const center = map.getCenter();
    return {
      center: [center.lng, center.lat],
      zoom: map.getZoom(),
      pitch: map.getPitch(),
      bearing: map.getBearing(),
    };
  };

  const zoomBy = (delta: number) => {
    if (!Number.isFinite(delta) || delta === 0) return;
    hasUserInteracted = true;
    map.zoomTo(map.getZoom() + delta, { duration: 0 });
  };

  const dispose = () => {
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeObserver.disconnect();
    map.remove();
  };

  const flyToSpot = (coordinates: [number, number], preset?: CameraPreset) => {
    const MAX_SPOT_FOCUS_ZOOM = 4.2;
    const DEFAULT_SPOT_FOCUS_ZOOM = 3.6;
    const targetZoom = Math.min(preset?.zoom ?? DEFAULT_SPOT_FOCUS_ZOOM, MAX_SPOT_FOCUS_ZOOM);
    const zoom = Math.max(map.getZoom(), targetZoom);
    const pitch = Math.min(preset?.pitch ?? 20, 25);
    const bearing = preset?.headingDeg ?? 0;

    if (prefersReducedMotion()) {
      map.jumpTo({ center: coordinates, zoom, pitch, bearing });
      return;
    }

    map.flyTo({
      center: coordinates,
      zoom,
      pitch,
      bearing,
      duration: 900,
      essential: true,
    });
  };

  return {
    setSpots,
    setLocale,
    clearSelection,
    flyToSpot,
    zoomBy,
    resetCamera,
    getCamera,
    dispose,
  };
}

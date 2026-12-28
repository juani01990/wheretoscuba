export type Locale = 'es' | 'en';

export type CertificationLevel =
  | 'open_water'
  | 'advanced'
  | 'deep'
  | 'rescue'
  | 'technical'
  | 'cave_full';

export type DiveType =
  | 'reef'
  | 'wall'
  | 'wreck'
  | 'drift'
  | 'cavern_cenote'
  | 'cave'
  | 'macro'
  | 'pelagic'
  | 'pinnacle'
  | 'muck'
  | 'night';

export type SeasonRating = 'off' | 'shoulder' | 'good' | 'peak';

export type CurrentStrength = 'none' | 'mild' | 'moderate' | 'strong' | 'extreme';

export interface LocalizedText {
  es: string;
  en: string;
}

export interface DepthRange {
  min: number;
  avg: number;
  max: number;
}

export interface BathymetryPoint {
  distancePct: number; // 0..100
  depthM: number; // 0..depthM.max
}

export interface CameraPreset {
  zoom: number;
  pitch: number;
  headingDeg: number;
}

export interface MonthlyCondition {
  month: number; // 1..12
  rating: SeasonRating;
  waterTempC?: number;
  visibilityM?: number;
}

export type BestForTag =
  | 'beginners'
  | 'photographers'
  | 'wreck_lovers'
  | 'shark_seekers'
  | 'families'
  | 'budget_travelers'
  | 'drift_lovers'
  | 'macro_lovers'
  | 'liveaboard_fans';

export type MediaCategory = 'underwater' | 'wildlife' | 'beach' | 'boat' | 'map';

export interface MediaItem {
  url: string;
  type: MediaCategory;
  caption: LocalizedText;
  alt: LocalizedText;
  credit?: string;
  license?: string;
  width?: number;
  height?: number;
}

export type MarineLifeCategory = 'shark' | 'ray' | 'turtle' | 'macro' | 'reef_fish' | 'mammal';
export type SightingProbability = 'very_high' | 'high' | 'seasonal' | 'rare';

export interface DetailedMarineLife {
  id: string;
  name: LocalizedText;
  category: MarineLifeCategory;
  probability: SightingProbability;
  bestMonths?: number[];
  photoUrl?: string;
}

export interface SiteLogistics {
  nearestAirport?: string;
  transferTime?: LocalizedText;
  typicalDiveDurationMin?: number;
  surfaceIntervalNote?: LocalizedText;
  nonDiverActivities?: LocalizedText;
}

export interface OperatorPlatformRating {
  score: number; // 0..5
  reviewCount?: number;
  url?: string;
}

export interface DiveOperator {
  name: string;
  type: 'dive_center' | 'liveaboard' | 'marketplace';
  url: string;
  description?: LocalizedText;
  location?: LocalizedText;
  languages?: string[];
  phone?: string;
  email?: string;
  ratings?: {
    google?: OperatorPlatformRating;
    tripadvisor?: OperatorPlatformRating;
  };
  padiCenterId?: string;
  verifiedAt?: string;
  isAffiliate?: boolean;
}

export interface SiteBookingInfo {
  operators?: DiveOperator[];
  priceRangeUsd?: {
    min: number;
    max: number;
    unit: 'per_dive' | 'two_tank_trip' | 'per_day' | 'liveaboard_week';
    note?: LocalizedText;
  };
  bookingTip?: LocalizedText;
}

export interface DiveSiteExtensions {
  bestFor?: BestForTag[];
  pros?: { es: string[]; en: string[] };
  cons?: { es: string[]; en: string[] };
  media?: MediaItem[];
  marineLifeDetailed?: DetailedMarineLife[];
  logistics?: SiteLogistics;
  booking?: SiteBookingInfo;
}

export interface SpotIndexProperties {
  id: string;
  name: string;
  country: LocalizedText;
  region?: LocalizedText;
  minCert: CertificationLevel;
  depthMaxM?: number;
  types: DiveType[];
  /** 12 chars (Jan..Dec): 'o' = off, 's' = shoulder, 'g' = good, 'p' = peak */
  season: string;
  summary?: LocalizedText;
  coverImage?: string;
}

export interface SpotFeature {
  type: 'Feature';
  geometry: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  properties: SpotIndexProperties;
}

export interface SpotsIndexGeoJSON {
  type: 'FeatureCollection';
  features: SpotFeature[];
}

export interface SelectedSpotSummary {
  id: string;
  name: string;
  country: string;
  coordinates: [number, number];
}

export interface DiveSiteDetail extends DiveSiteExtensions {
  id: string;
  name: string;
  country: LocalizedText;
  region: LocalizedText;
  coordinates: [number, number]; // [lng, lat]
  minCert: CertificationLevel;
  depthM: DepthRange;
  types: DiveType[];
  monthly: MonthlyCondition[];
  bathymetryProfile?: BathymetryPoint[];
  headingDeg?: number;
  cameraPreset?: CameraPreset;
  current?: CurrentStrength;
  entryTypes?: string[];
  nearestChamberKm?: number;
  /** Optional legacy cache; authoritative 12-char string is projected from `monthly` into spots-index.geojson */
  season?: string;
  summary: LocalizedText;
}

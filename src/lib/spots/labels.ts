import type { CertificationLevel, DiveType, Locale } from '../../types/dive-site';

const CERT_LABELS: Record<CertificationLevel, Record<Locale, string>> = {
  open_water: { es: 'Open Water', en: 'Open Water' },
  advanced: { es: 'Advanced', en: 'Advanced' },
  deep: { es: 'Deep', en: 'Deep' },
  rescue: { es: 'Rescue', en: 'Rescue' },
  technical: { es: 'Técnico', en: 'Technical' },
  cave_full: { es: 'Full Cave', en: 'Full Cave' },
};

const DIVE_TYPE_LABELS: Record<DiveType, Record<Locale, string>> = {
  reef: { es: 'Arrecife', en: 'Reef' },
  wall: { es: 'Pared', en: 'Wall' },
  wreck: { es: 'Pecio', en: 'Wreck' },
  drift: { es: 'Corriente', en: 'Drift' },
  cavern_cenote: { es: 'Caverna / Cenote', en: 'Cavern / Cenote' },
  cave: { es: 'Cueva', en: 'Cave' },
  macro: { es: 'Macro', en: 'Macro' },
  pelagic: { es: 'Pelágicos', en: 'Pelagic' },
  pinnacle: { es: 'Pináculo', en: 'Pinnacle' },
  muck: { es: 'Muck', en: 'Muck' },
  night: { es: 'Nocturna', en: 'Night' },
};

export function formatCertLabel(cert: CertificationLevel, locale: Locale): string {
  return CERT_LABELS[cert][locale];
}

export function formatDiveTypeLabel(type: DiveType, locale: Locale): string {
  return DIVE_TYPE_LABELS[type][locale];
}

export function formatCoordinates([lng, lat]: [number, number]): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
}

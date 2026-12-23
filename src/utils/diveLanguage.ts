import type {
  CertificationLevel,
  CurrentStrength,
  Locale,
  MonthlyCondition,
} from '../types/dive-site';

export type CertTier = 'beginner' | 'intermediate' | 'expert';

const MONTH_NAMES: Record<Locale, string[]> = {
  es: [
    'enero',
    'febrero',
    'marzo',
    'abril',
    'mayo',
    'junio',
    'julio',
    'agosto',
    'septiembre',
    'octubre',
    'noviembre',
    'diciembre',
  ],
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
};

const ENTRY_LABELS: Record<string, Record<Locale, string>> = {
  boat: { es: 'en lancha o embarcación', en: 'by boat' },
  shore: { es: 'desde la costa', en: 'from shore' },
  liveaboard: { es: 'en vida a bordo (liveaboard)', en: 'via liveaboard' },
  walk: { es: 'acceso a pie (caverna/cenote)', en: 'walk-in access (cavern/cenote)' },
};

export function getCertTier(cert: CertificationLevel): CertTier {
  if (cert === 'open_water') return 'beginner';
  if (cert === 'technical' || cert === 'cave_full') return 'expert';
  return 'intermediate';
}

export function getCertTierColor(tier: CertTier): string {
  switch (tier) {
    case 'beginner':
      return '#34d399';
    case 'intermediate':
      return '#fbbf24';
    case 'expert':
      return '#f87171';
  }
}

export function describeCertPlain(cert: CertificationLevel, locale: Locale): string {
  const map: Record<CertificationLevel, Record<Locale, string>> = {
    open_water: {
      es: 'Principiante (Open Water) — apto hasta 18 m.',
      en: 'Beginner (Open Water) — suitable down to 18 m.',
    },
    advanced: {
      es: 'Intermedio (Advanced Open Water) — recomendado hasta 30 m.',
      en: 'Intermediate (Advanced Open Water) — recommended down to 30 m.',
    },
    deep: {
      es: 'Intermedio avanzado (Deep) — inmersiones de 30 a 40 m.',
      en: 'Advanced intermediate (Deep) — dives from 30 to 40 m.',
    },
    rescue: {
      es: 'Intermedio experimentado (Rescue) — condiciones exigentes.',
      en: 'Experienced intermediate (Rescue) — demanding conditions.',
    },
    technical: {
      es: 'Experto / Técnico — requiere formación y equipo técnico.',
      en: 'Expert / Technical — requires technical training and gear.',
    },
    cave_full: {
      es: 'Experto / Cueva completa — entorno bajo techo sin ascenso directo.',
      en: 'Expert / Full Cave — overhead environment with no direct ascent.',
    },
  };
  return map[cert][locale];
}

export function describeWaterTemp(tempC: number | undefined, locale: Locale): string | null {
  if (typeof tempC !== 'number' || !Number.isFinite(tempC)) return null;

  if (tempC >= 27) {
    return locale === 'es'
      ? `Agua cálida (${tempC} °C): generalmente basta con traje de 3 mm o shorty.`
      : `Warm water (${tempC} °C): a 3 mm wetsuit or shorty is usually enough.`;
  }
  if (tempC >= 22) {
    return locale === 'es'
      ? `Agua templada (${tempC} °C): un traje húmedo de 3 a 5 mm suele resultar cómodo.`
      : `Mild water (${tempC} °C): a 3 to 5 mm wetsuit is usually comfortable.`;
  }
  if (tempC >= 16) {
    return locale === 'es'
      ? `Agua fresca (${tempC} °C): conviene traje de 5 a 7 mm (o semiseco).`
      : `Cool water (${tempC} °C): a 5 to 7 mm wetsuit (or semi-dry) is advised.`;
  }
  return locale === 'es'
    ? `Agua fría (${tempC} °C): recomendado traje semiseco o seco con protección térmica.`
    : `Cold water (${tempC} °C): a semi-dry or drysuit with thermal protection is recommended.`;
}

export function describeCurrent(
  current: CurrentStrength | undefined,
  locale: Locale,
): string | null {
  if (!current) return null;

  if (current === 'none' || current === 'mild') {
    return locale === 'es'
      ? 'Corriente suave o nula: cómodo para buceadores con poca experiencia.'
      : 'Mild or no current: comfortable for divers with limited experience.';
  }
  if (current === 'moderate') {
    return locale === 'es'
      ? 'Corriente moderada: conviene sentirse cómodo controlando flotabilidad y siguiendo al guía.'
      : 'Moderate current: comfortable buoyancy control and following your guide are helpful.';
  }
  return locale === 'es'
    ? 'Corriente fuerte: recomendada experiencia previa en inmersiones a la deriva y uso de boya (SMB).'
    : 'Strong current: prior drift-diving experience and carrying an SMB are recommended.';
}

export function describeBestSeason(
  monthly: MonthlyCondition[],
  locale: Locale,
): string {
  const names = MONTH_NAMES[locale];
  const sorted = [...monthly].sort((a, b) => a.month - b.month);
  const goodMonths = sorted
    .filter((m) => m.rating === 'peak' || m.rating === 'good')
    .map((m) => m.month);

  if (goodMonths.length === 0) {
    return locale === 'es'
      ? 'Mejor época: variable según condiciones locales.'
      : 'Best season: varies with local conditions.';
  }

  if (goodMonths.length >= 11) {
    return locale === 'es'
      ? 'Mejor época: prácticamente todo el año.'
      : 'Best season: practically year-round.';
  }

  // Detect longest contiguous circular run of good/peak months
  const goodSet = new Set(goodMonths);
  let bestStart = goodMonths[0];
  let bestLen = 1;

  for (let start = 1; start <= 12; start += 1) {
    if (!goodSet.has(start)) continue;
    const prev = ((start + 10) % 12) + 1;
    if (goodSet.has(prev)) continue;

    let len = 0;
    let curr = start;
    while (goodSet.has(curr) && len < 12) {
      len += 1;
      curr = (curr % 12) + 1;
    }
    if (len > bestLen) {
      bestLen = len;
      bestStart = start;
    }
  }

  const endMonth = ((bestStart - 1 + bestLen - 1) % 12) + 1;
  if (bestLen === 1) {
    return locale === 'es'
      ? `Mejor época: ${names[bestStart - 1]}.`
      : `Best season: ${names[bestStart - 1]}.`;
  }

  return locale === 'es'
    ? `Mejor época: de ${names[bestStart - 1]} a ${names[endMonth - 1]}.`
    : `Best season: ${names[bestStart - 1]} to ${names[endMonth - 1]}.`;
}

export function describeSeasonRating(ch: string | undefined, locale: Locale): string {
  switch (ch) {
    case 'p':
      return locale === 'es' ? 'Temporada pico' : 'Peak season';
    case 'g':
      return locale === 'es' ? 'Buena época' : 'Good season';
    case 's':
      return locale === 'es' ? 'Temporada intermedia' : 'Shoulder season';
    default:
      return locale === 'es' ? 'Temporada baja' : 'Off season';
  }
}

export function describeEntryTypes(
  entryTypes: string[] | undefined,
  locale: Locale,
): string | null {
  if (!entryTypes || entryTypes.length === 0) return null;
  const translated = entryTypes
    .map((key) => ENTRY_LABELS[key]?.[locale] ?? key)
    .join(locale === 'es' ? ' o ' : ' or ');

  return locale === 'es'
    ? `Acceso: se ingresa ${translated}.`
    : `Access: entry is ${translated}.`;
}

export function describeChamberDistance(
  km: number | undefined,
  locale: Locale,
): string | null {
  if (typeof km !== 'number' || !Number.isFinite(km) || km < 0) return null;
  return locale === 'es'
    ? `Cámara hiperbárica a ~${Math.round(km)} km.`
    : `Hyperbaric chamber approx. ${Math.round(km)} km away.`;
}

export function inferTempHintFromDetail(
  monthly: MonthlyCondition[],
  activeMonth: number | null,
): number | undefined {
  if (activeMonth !== null) {
    const match = monthly.find((m) => m.month === activeMonth);
    if (typeof match?.waterTempC === 'number') return match.waterTempC;
  }
  const temps = monthly
    .map((m) => m.waterTempC)
    .filter((t): t is number => typeof t === 'number' && Number.isFinite(t));
  if (temps.length === 0) return undefined;
  return Math.round(temps.reduce((a, b) => a + b, 0) / temps.length);
}

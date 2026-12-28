import type { DiveSiteDetail, Locale } from '../../types/dive-site';

export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function truncateAtWord(text: string, maxLen = 156): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const trimmed = (lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).replace(/[,.;:\-–—]+$/, '');
  return `${trimmed}…`;
}

export interface GearItem {
  label: string;
  detail: string;
}

export function buildGearChecklist(spot: DiveSiteDetail, locale: Locale): GearItem[] {
  const temps = spot.monthly
    .map((m) => m.waterTempC)
    .filter((t): t is number => typeof t === 'number' && Number.isFinite(t));
  const avgTemp = temps.length ? temps.reduce((a, b) => a + b, 0) / temps.length : 26;

  const items: GearItem[] = [];

  if (avgTemp <= 10) {
    items.push({
      label: locale === 'es' ? 'Traje seco' : 'Drysuit',
      detail: locale === 'es' ? `Agua fría (~${Math.round(avgTemp)} °C): rata térmica, capucha y guantes gruesos.` : `Cold water (~${Math.round(avgTemp)} °C): thermal undergarment, hood, and thick gloves.`,
    });
  } else if (avgTemp <= 17) {
    items.push({
      label: locale === 'es' ? 'Traje 7 mm / semiseco' : '7 mm / semi-dry wetsuit',
      detail: locale === 'es' ? `Agua fresca (~${Math.round(avgTemp)} °C): recomendable capucha y escarpines.` : `Cool water (~${Math.round(avgTemp)} °C): hood and boots recommended.`,
    });
  } else if (avgTemp <= 23) {
    items.push({
      label: locale === 'es' ? 'Traje húmedo 5 mm' : '5 mm wetsuit',
      detail: locale === 'es' ? `Agua templada (~${Math.round(avgTemp)} °C): ideal para inmersiones repetidas.` : `Mild water (~${Math.round(avgTemp)} °C): comfortable for repeat dives.`,
    });
  } else {
    items.push({
      label: locale === 'es' ? 'Traje 3 mm o shorty' : '3 mm wetsuit or shorty',
      detail: locale === 'es' ? `Agua cálida (~${Math.round(avgTemp)} °C): protección solar y térmica ligera.` : `Warm water (~${Math.round(avgTemp)} °C): light thermal and coral protection.`,
    });
  }

  if (spot.current === 'strong' || spot.current === 'extreme' || spot.types.includes('drift')) {
    items.push({
      label: locale === 'es' ? 'Boya SMB y reef hook' : 'DSMB & reef hook',
      detail: locale === 'es' ? 'Indispensables para señalización en superficie y corrientes.' : 'Essential for surface signaling and drift-diving safety.',
    });
  } else {
    items.push({
      label: locale === 'es' ? 'Boya de superficie (SMB)' : 'Surface marker buoy (SMB)',
      detail: locale === 'es' ? 'Recomendada para ascensos seguros con tráfico náutico.' : 'Recommended for safe ascents around boat traffic.',
    });
  }

  if (spot.types.includes('wreck') || spot.types.includes('cave') || spot.types.includes('cavern_cenote') || spot.types.includes('night')) {
    items.push({
      label: locale === 'es' ? 'Linterna principal y backup' : 'Primary & backup dive light',
      detail: locale === 'es' ? 'Requerida en cavernas, pecios o inmersiones nocturnas.' : 'Required for caverns, wrecks, or night diving.',
    });
  }

  items.push({
    label: locale === 'es' ? 'Seguro de buceo y computadora' : 'Dive insurance & computer',
    detail: locale === 'es' ? 'Obligatorio o muy aconsejable en destinos remotos.' : 'Mandatory or strongly advised for remote destinations.',
  });

  return items;
}

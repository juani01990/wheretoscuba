import type { DiveSiteDetail, DiveType, MediaItem } from '../../types/dive-site';

type CuratedPhoto = {
  url: string;
  type: MediaItem['type'];
  caption: { es: string; en: string };
  alt: { es: string; en: string };
  credit: string;
};

const PHOTO_POOLS: Record<string, CuratedPhoto[]> = {
  wreck: [
    {
      url: 'https://images.unsplash.com/photo-1700171982658-27b049fa74e7?auto=format&fit=crop&w=1400&q=80',
      type: 'underwater',
      caption: { es: 'Estructura principal del pecio bajo el agua', en: 'Main shipwreck structure underwater' },
      alt: { es: 'Buceador explorando un naufragio submarino', en: 'Diver exploring an underwater shipwreck' },
      credit: 'Leo Talabardon · Unsplash',
    },
    {
      url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1400&q=80',
      type: 'underwater',
      caption: { es: 'Descenso en azul profundo hacia el casco', en: 'Blue-water descent toward the hull' },
      alt: { es: 'Buceador descendiendo en agua azul profunda', en: 'Diver descending into deep blue water' },
      credit: 'Sebastian Pena Lambarri · Unsplash',
    },
    {
      url: 'https://images.unsplash.com/photo-1583212292454-1fe6229603b7?auto=format&fit=crop&w=1400&q=80',
      type: 'wildlife',
      caption: { es: 'Arrecife artificial colonizado por vida marina', en: 'Artificial reef colonized by marine life' },
      alt: { es: 'Banco de peces sobre estructura submarina', en: 'School of fish over reef structure' },
      credit: 'Milos Prelevic · Unsplash',
    },
    {
      url: 'https://images.unsplash.com/photo-1560275619-4662e36fa65c?auto=format&fit=crop&w=1400&q=80',
      type: 'wildlife',
      caption: { es: 'Fauna residente alrededor de la superestructura', en: 'Resident wildlife around the superstructure' },
      alt: { es: 'Fauna marina en agua azul cristalina', en: 'Marine life in clear blue water' },
      credit: 'Gerald Schömbs · Unsplash',
    },
  ],
  cave: [
    {
      url: 'https://images.unsplash.com/photo-1682687982167-d7fb3ed8541d?auto=format&fit=crop&w=1400&q=80',
      type: 'underwater',
      caption: { es: 'Haces de luz natural atravesando la caverna', en: 'Natural sunbeams piercing the cavern' },
      alt: { es: 'Buceador en caverna iluminada por luz natural', en: 'Diver inside a sunlit underwater cavern' },
      credit: 'NEOM · Unsplash',
    },
    {
      url: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1400&q=80',
      type: 'underwater',
      caption: { es: 'Superficie y contraste entre luz y profundidad', en: 'Surface glow contrasting deep blue water' },
      alt: { es: 'Textura del agua azul iluminada desde arriba', en: 'Deep blue ocean water lit from above' },
      credit: 'Matt Hardy · Unsplash',
    },
    {
      url: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?auto=format&fit=crop&w=1400&q=80',
      type: 'underwater',
      caption: { es: 'Claridad extraordinaria en aguas protegidas', en: 'Remarkable clarity in sheltered waters' },
      alt: { es: 'Rayos de luz bajo la superficie del agua', en: 'Sun rays beneath the water surface' },
      credit: 'Silas Baisch · Unsplash',
    },
    {
      url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1400&q=80',
      type: 'underwater',
      caption: { es: 'Flotabilidad precisa entre formaciones sumergidas', en: 'Precise buoyancy among submerged formations' },
      alt: { es: 'Buceador suspendido en agua cristalina', en: 'Diver hovering in crystal-clear water' },
      credit: 'Sebastian Pena Lambarri · Unsplash',
    },
  ],
  pelagic: [
    {
      url: 'https://images.unsplash.com/photo-1682957205610-6101d3452fba?auto=format&fit=crop&w=1400&q=80',
      type: 'wildlife',
      caption: { es: 'Encuentros con rayas y grandes pelágicos', en: 'Encounters with rays and large pelagics' },
      alt: { es: 'Manta raya nadando en mar abierto', en: 'Manta ray swimming in open ocean' },
      credit: 'Levi Arnold · Unsplash',
    },
    {
      url: 'https://images.unsplash.com/photo-1560275619-4662e36fa65c?auto=format&fit=crop&w=1400&q=80',
      type: 'wildlife',
      caption: { es: 'Tiburones y fauna de corriente en azul abierto', en: 'Sharks and drift fauna in open blue' },
      alt: { es: 'Tiburón nadando en agua azul profunda', en: 'Shark swimming in deep blue water' },
      credit: 'Gerald Schömbs · Unsplash',
    },
    {
      url: 'https://images.unsplash.com/photo-1437622368342-7a3d73a34c8f?auto=format&fit=crop&w=1400&q=80',
      type: 'wildlife',
      caption: { es: 'Tortugas marinas cruzando las zonas de limpieza', en: 'Sea turtles passing cleaning stations' },
      alt: { es: 'Tortuga marina nadando bajo el agua', en: 'Sea turtle swimming underwater' },
      credit: 'Wexor Tmg · Unsplash',
    },
    {
      url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1400&q=80',
      type: 'underwater',
      caption: { es: 'Inmersiones a la deriva sobre bordes oceánicos', en: 'Drift dives along oceanic drop-offs' },
      alt: { es: 'Buceador en azul oceánico profundo', en: 'Diver in deep oceanic blue water' },
      credit: 'Sebastian Pena Lambarri · Unsplash',
    },
  ],
  reef: [
    {
      url: 'https://images.unsplash.com/photo-1707343848655-a196bfe88861?auto=format&fit=crop&w=1400&q=80',
      type: 'underwater',
      caption: { es: 'Jardines de coral sano y agua transparente', en: 'Healthy coral gardens and clear visibility' },
      alt: { es: 'Buceador sobre arrecife de coral colorido', en: 'Diver over a colorful coral reef' },
      credit: 'NEOM · Unsplash',
    },
    {
      url: 'https://images.unsplash.com/photo-1546026423-cc4642628d2b?auto=format&fit=crop&w=1400&q=80',
      type: 'wildlife',
      caption: { es: 'Biodiversidad vibrante entre corales duros y blandos', en: 'Vibrant biodiversity across hard and soft corals' },
      alt: { es: 'Formaciones de coral y peces tropicales', en: 'Coral formations and tropical fish' },
      credit: 'Qasim Malick · Unsplash',
    },
    {
      url: 'https://images.unsplash.com/photo-1582967788606-a171c1080cb0?auto=format&fit=crop&w=1400&q=80',
      type: 'wildlife',
      caption: { es: 'Bancos densos de peces de arrecife', en: 'Dense schools of reef fish' },
      alt: { es: 'Banco de peces en un arrecife luminoso', en: 'School of fish over a sunlit reef' },
      credit: 'Hiroko Yoshii · Unsplash',
    },
    {
      url: 'https://images.unsplash.com/photo-1591025207163-942350e47db2?auto=format&fit=crop&w=1400&q=80',
      type: 'wildlife',
      caption: { es: 'Encuentros cercanos con tortugas de arrecife', en: 'Close encounters with reef turtles' },
      alt: { es: 'Tortuga marina sobre arrecife de coral', en: 'Sea turtle gliding over a coral reef' },
      credit: 'David Clode · Unsplash',
    },
  ],
  macro: [
    {
      url: 'https://images.unsplash.com/photo-1535591273668-578e31182c4f?auto=format&fit=crop&w=1400&q=80',
      type: 'wildlife',
      caption: { es: 'Fauna pequeña y colorida ideal para fotografía', en: 'Small colorful critters ideal for photography' },
      alt: { es: 'Pez payaso y anémona en detalle macro', en: 'Clownfish and anemone macro detail' },
      credit: 'David Clode · Unsplash',
    },
    {
      url: 'https://images.unsplash.com/photo-1586500036706-41963de24d8b?auto=format&fit=crop&w=1400&q=80',
      type: 'wildlife',
      caption: { es: 'Especies de arrecife y vida bentónica', en: 'Reef species and benthic life' },
      alt: { es: 'Vida marina colorida en primer plano', en: 'Colorful marine life close-up' },
      credit: 'Unsplash',
    },
    {
      url: 'https://images.unsplash.com/photo-1546026423-cc4642628d2b?auto=format&fit=crop&w=1400&q=80',
      type: 'underwater',
      caption: { es: 'Texturas de coral y refugios para macrofauna', en: 'Coral textures and macro habitats' },
      alt: { es: 'Detalle de arrecife de coral tropical', en: 'Tropical coral reef detail' },
      credit: 'Qasim Malick · Unsplash',
    },
    {
      url: 'https://images.unsplash.com/photo-1591025207163-942350e47db2?auto=format&fit=crop&w=1400&q=80',
      type: 'wildlife',
      caption: { es: 'Inmersión tranquila con excelente luz para cámara', en: 'Relaxed dive with crisp light for photography' },
      alt: { es: 'Tortuga marina en agua cristalina', en: 'Sea turtle in clear water' },
      credit: 'David Clode · Unsplash',
    },
  ],
};

function hashId(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function resolveThemeKey(types: DiveType[]): keyof typeof PHOTO_POOLS {
  if (types.includes('wreck')) return 'wreck';
  if (types.includes('cave') || types.includes('cavern_cenote')) return 'cave';
  if (types.includes('pelagic')) return 'pelagic';
  if (types.includes('macro') || types.includes('muck')) return 'macro';
  return 'reef';
}

/** Deterministic curated gallery of 4 highlight images for any dive site */
export function getSpotGallery(spot: Pick<DiveSiteDetail, 'id' | 'types' | 'media'>): MediaItem[] {
  const pool = PHOTO_POOLS[resolveThemeKey(spot.types)];
  const offset = hashId(spot.id) % pool.length;
  const rotatedPool = [...pool.slice(offset), ...pool.slice(0, offset)];

  const result: MediaItem[] = [];
  const seenUrls = new Set<string>();

  for (const item of spot.media ?? []) {
    if (!seenUrls.has(item.url)) {
      seenUrls.add(item.url);
      result.push(item);
    }
  }

  for (const photo of rotatedPool) {
    if (result.length >= 4) break;
    if (seenUrls.has(photo.url)) continue;
    seenUrls.add(photo.url);
    result.push({
      url: photo.url,
      type: photo.type,
      caption: {
        es: `${photo.caption.es} (referencia).`,
        en: `${photo.caption.en} (reference).`,
      },
      alt: photo.alt,
      credit: photo.credit,
    });
  }

  return result;
}

import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const DEFAULT_SPOTS_DIR = path.join(ROOT_DIR, 'src', 'data', 'spots');
const DEFAULT_INDEX_PATH = path.join(ROOT_DIR, 'src', 'data', 'spots-index.geojson');

const CERT_LEVELS = [
  'open_water',
  'advanced',
  'deep',
  'rescue',
  'technical',
  'cave_full',
];

const DIVE_TYPES = [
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

const SEASON_RATINGS = ['off', 'shoulder', 'good', 'peak'];

const SEASON_CHAR = {
  off: 'o',
  shoulder: 's',
  good: 'g',
  peak: 'p',
};

const localizedTextSchema = z.object({
  es: z.string().trim().min(1, 'El texto en español es obligatorio'),
  en: z.string().trim().min(1, 'English text is required'),
});

const depthRangeSchema = z
  .object({
    min: z.number().finite().min(0, 'depthM.min debe ser >= 0'),
    avg: z.number().finite().min(0, 'depthM.avg debe ser >= 0'),
    max: z.number().finite().min(0, 'depthM.max debe ser >= 0'),
  })
  .superRefine((depth, ctx) => {
    if (!(depth.min <= depth.avg && depth.avg <= depth.max)) {
      ctx.addIssue({
        code: 'custom',
        message: `Profundidades incoherentes: se requiere 0 <= min (${depth.min}) <= avg (${depth.avg}) <= max (${depth.max})`,
      });
    }
  });

const monthlyConditionSchema = z.object({
  month: z.number().int().min(1).max(12),
  rating: z.enum(SEASON_RATINGS),
  waterTempC: z.number().finite().min(-2).max(35).optional(),
  visibilityM: z.number().finite().min(0).max(150).optional(),
});

const bathymetryPointSchema = z.object({
  distancePct: z.number().finite().min(0).max(100),
  depthM: z.number().finite().min(0),
});

const cameraPresetSchema = z.object({
  zoom: z.number().finite().min(1).max(14),
  pitch: z.number().finite().min(0).max(85),
  headingDeg: z.number().finite().min(-360).max(360),
});

const BEST_FOR_TAGS = [
  'beginners',
  'photographers',
  'wreck_lovers',
  'shark_seekers',
  'families',
  'budget_travelers',
  'drift_lovers',
  'macro_lovers',
  'liveaboard_fans',
];

const MEDIA_CATEGORIES = ['underwater', 'wildlife', 'beach', 'boat', 'map'];
const MARINE_CATEGORIES = ['shark', 'ray', 'turtle', 'macro', 'reef_fish', 'mammal'];
const SIGHTING_PROBS = ['very_high', 'high', 'seasonal', 'rare'];

const localizedListSchema = z.object({
  es: z.array(z.string().trim().min(1)).min(1),
  en: z.array(z.string().trim().min(1)).min(1),
});

const mediaItemSchema = z.object({
  url: z
    .string()
    .trim()
    .refine(
      (u) => u.startsWith('/media/') || /^https:\/\/\S+$/i.test(u),
      'media.url debe ser ruta local /media/... o URL HTTPS válida',
    ),
  type: z.enum(MEDIA_CATEGORIES),
  caption: localizedTextSchema,
  alt: localizedTextSchema,
  credit: z.string().trim().min(1).optional(),
  license: z.string().trim().min(1).optional(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
});

const detailedMarineLifeSchema = z.object({
  id: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: localizedTextSchema,
  category: z.enum(MARINE_CATEGORIES),
  probability: z.enum(SIGHTING_PROBS),
  bestMonths: z.array(z.number().int().min(1).max(12)).optional(),
  photoUrl: z
    .string()
    .trim()
    .refine(
      (u) => u.startsWith('/media/') || /^https:\/\/\S+$/i.test(u),
      'photoUrl debe ser ruta local /media/... o URL HTTPS válida',
    )
    .optional(),
});

const logisticsSchema = z.object({
  nearestAirport: z.string().trim().min(1).optional(),
  transferTime: localizedTextSchema.optional(),
  typicalDiveDurationMin: z.number().int().min(10).max(240).optional(),
  surfaceIntervalNote: localizedTextSchema.optional(),
  nonDiverActivities: localizedTextSchema.optional(),
});

const operatorSchema = z.object({
  name: z.string().trim().min(1),
  type: z.enum(['dive_center', 'liveaboard', 'marketplace']),
  url: z.string().trim().regex(/^https:\/\/\S+$/i, 'operator.url debe usar HTTPS'),
  padiCenterId: z.string().trim().min(1).optional(),
  verifiedAt: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  isAffiliate: z.boolean().optional(),
});

const bookingSchema = z.object({
  operators: z.array(operatorSchema).optional(),
  priceRangeUsd: z
    .object({
      min: z.number().finite().min(0),
      max: z.number().finite().min(0),
      unit: z.enum(['per_dive', 'two_tank_trip', 'per_day', 'liveaboard_week']),
      note: localizedTextSchema.optional(),
    })
    .superRefine((price, ctx) => {
      if (price.min > price.max) {
        ctx.addIssue({
          code: 'custom',
          message: `priceRangeUsd.min (${price.min}) no puede ser mayor que max (${price.max})`,
        });
      }
    })
    .optional(),
  bookingTip: localizedTextSchema.optional(),
});

const diveSiteSchema = z
  .object({
    id: z
      .string()
      .trim()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'id debe ser kebab-case (a-z, 0-9, guiones)'),
    name: z.string().trim().min(1, 'name es obligatorio'),
    country: localizedTextSchema,
    region: localizedTextSchema,
    coordinates: z
      .tuple([
        z.number().finite().min(-180, 'lng debe estar en [-180, 180]').max(180, 'lng debe estar en [-180, 180]'),
        z.number().finite().min(-90, 'lat debe estar en [-90, 90]').max(90, 'lat debe estar en [-90, 90]'),
      ])
      .superRefine(([lng, lat], ctx) => {
        if (lng === 0 && lat === 0) {
          ctx.addIssue({
            code: 'custom',
            message: 'Coordenadas inválidas: Null Island (0, 0) no está permitido',
          });
        }
      }),
    minCert: z.enum(CERT_LEVELS),
    depthM: depthRangeSchema,
    types: z
      .array(z.enum(DIVE_TYPES))
      .min(1, 'types debe contener al menos un tipo de inmersión')
      .superRefine((types, ctx) => {
        const seen = new Set();
        for (const t of types) {
          if (seen.has(t)) {
            ctx.addIssue({
              code: 'custom',
              message: `Tipo de inmersión duplicado en types: "${t}"`,
            });
          }
          seen.add(t);
        }
      }),
    monthly: z
      .array(monthlyConditionSchema)
      .length(12, 'monthly debe tener exactamente 12 entradas (meses 1..12)')
      .superRefine((entries, ctx) => {
        const seen = new Set();
        for (const entry of entries) {
          if (seen.has(entry.month)) {
            ctx.addIssue({
              code: 'custom',
              message: `Mes duplicado en monthly: ${entry.month}`,
            });
          }
          seen.add(entry.month);
        }
        for (let m = 1; m <= 12; m += 1) {
          if (!seen.has(m)) {
            ctx.addIssue({
              code: 'custom',
              message: `Falta el mes ${m} en monthly`,
            });
          }
        }
      }),
    bathymetryProfile: z.array(bathymetryPointSchema).min(3).optional(),
    headingDeg: z.number().finite().min(-360).max(360).optional(),
    cameraPreset: cameraPresetSchema.optional(),
    current: z.enum(['none', 'mild', 'moderate', 'strong', 'extreme']).optional(),
    entryTypes: z.array(z.string().trim().min(1)).optional(),
    nearestChamberKm: z.number().finite().min(0).optional(),
    bestFor: z.array(z.enum(BEST_FOR_TAGS)).optional(),
    pros: localizedListSchema.optional(),
    cons: localizedListSchema.optional(),
    media: z.array(mediaItemSchema).optional(),
    marineLifeDetailed: z.array(detailedMarineLifeSchema).optional(),
    logistics: logisticsSchema.optional(),
    booking: bookingSchema.optional(),
    summary: localizedTextSchema,
  })
  .superRefine((site, ctx) => {
    if (!site.bathymetryProfile) return;
    let prevDist = -1;
    let maxProfileDepth = 0;
    for (const point of site.bathymetryProfile) {
      if (point.distancePct <= prevDist) {
        ctx.addIssue({
          code: 'custom',
          path: ['bathymetryProfile'],
          message: 'distancePct en bathymetryProfile debe ser estrictamente creciente',
        });
        break;
      }
      prevDist = point.distancePct;
      if (point.depthM > site.depthM.max) {
        ctx.addIssue({
          code: 'custom',
          path: ['bathymetryProfile'],
          message: `depthM (${point.depthM}) en bathymetryProfile excede depthM.max (${site.depthM.max})`,
        });
        break;
      }
      if (point.depthM > maxProfileDepth) maxProfileDepth = point.depthM;
    }
    if (maxProfileDepth < site.depthM.avg) {
      ctx.addIssue({
        code: 'custom',
        path: ['bathymetryProfile'],
        message: `La profundidad máxima del perfil (${maxProfileDepth} m) debe ser >= depthM.avg (${site.depthM.avg} m)`,
      });
    }
  });

function parseArgs(argv) {
  let spotsDir = DEFAULT_SPOTS_DIR;
  let outPath = DEFAULT_INDEX_PATH;
  let checkOnly = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dir' && argv[i + 1]) {
      spotsDir = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--out' && argv[i + 1]) {
      outPath = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--check') {
      checkOnly = true;
    }
  }

  return { spotsDir, outPath, checkOnly };
}

function encodeSeasonString(monthly) {
  const sorted = [...monthly].sort((a, b) => a.month - b.month);
  return sorted.map((entry) => SEASON_CHAR[entry.rating]).join('');
}

function projectToGeoJSON(sites) {
  const sorted = [...sites].sort((a, b) => a.id.localeCompare(b.id));
  return {
    type: 'FeatureCollection',
    features: sorted.map((site) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: site.coordinates,
      },
      properties: {
        id: site.id,
        name: site.name,
        country: site.country,
        region: site.region,
        minCert: site.minCert,
        depthMaxM: site.depthM.max,
        types: site.types,
        season: encodeSeasonString(site.monthly),
        summary: site.summary,
      },
    })),
  };
}

async function main() {
  const { spotsDir, outPath, checkOnly } = parseArgs(process.argv.slice(2));

  let entries;
  try {
    entries = await readdir(spotsDir, { withFileTypes: true });
  } catch (err) {
    console.error(`[validate:spots] No se pudo leer el directorio ${spotsDir}: ${err.message}`);
    process.exit(1);
  }

  const jsonFiles = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));

  if (jsonFiles.length === 0) {
    console.error(`[validate:spots] No se encontraron fichas .json en ${spotsDir}`);
    process.exit(1);
  }

  const errors = [];
  const validSites = [];
  const seenIds = new Set();

  for (const filename of jsonFiles) {
    const filePath = path.join(spotsDir, filename);
    const expectedId = filename.replace(/\.json$/i, '');

    let raw;
    try {
      const content = await readFile(filePath, 'utf8');
      raw = JSON.parse(content);
    } catch (err) {
      errors.push(`${filename}: JSON inválido (${err.message})`);
      continue;
    }

    const result = diveSiteSchema.safeParse(raw);
    if (!result.success) {
      for (const issue of result.error.issues) {
        const issuePath = issue.path.length > 0 ? issue.path.join('.') : '(root)';
        errors.push(`${filename} [${issuePath}]: ${issue.message}`);
      }
      continue;
    }

    const site = result.data;
    if (site.id !== expectedId) {
      errors.push(
        `${filename} [id]: id "${site.id}" no coincide con el nombre del archivo "${expectedId}.json"`,
      );
      continue;
    }

    if (seenIds.has(site.id)) {
      errors.push(`${filename} [id]: id duplicado "${site.id}"`);
      continue;
    }

    seenIds.add(site.id);
    validSites.push(site);
  }

  if (errors.length > 0) {
    console.error(`\n[validate:spots] Falló la validación (${errors.length} error(es)):`);
    for (const msg of errors) {
      console.error(`  - ${msg}`);
    }
    process.exit(1);
  }

  const geojson = projectToGeoJSON(validSites);
  const serialized = `${JSON.stringify(geojson, null, 2)}\n`;

  if (checkOnly) {
    let existing = '';
    try {
      existing = await readFile(outPath, 'utf8');
    } catch {
      console.error(`[validate:spots] Falta el índice proyectado en ${outPath}`);
      process.exit(1);
    }

    if (existing !== serialized) {
      console.error(
        `[validate:spots] ${path.relative(ROOT_DIR, outPath)} está desactualizado. Ejecuta "npm run validate:spots".`,
      );
      process.exit(1);
    }

    console.log(
      `[validate:spots] OK (${validSites.length} sitios válidos, índice sincronizado).`,
    );
    return;
  }

  await writeFile(outPath, serialized, 'utf8');
  console.log(
    `[validate:spots] OK — ${validSites.length} sitios válidos -> ${path.relative(ROOT_DIR, outPath)} generado.`,
  );

  // Coverage report (Phase 6 quality checks)
  const certCounts = Object.fromEntries(CERT_LEVELS.map((c) => [c, 0]));
  const typeCounts = Object.fromEntries(DIVE_TYPES.map((t) => [t, 0]));
  const monthGoodPeak = Array(12).fill(0);

  for (const site of validSites) {
    certCounts[site.minCert] += 1;
    for (const t of site.types) typeCounts[t] += 1;
    for (const entry of site.monthly) {
      if (entry.rating === 'good' || entry.rating === 'peak') {
        monthGoodPeak[entry.month - 1] += 1;
      }
    }
  }

  console.log(
    `  certs: ${CERT_LEVELS.map((c) => `${c}=${certCounts[c]}`).join(', ')}`,
  );
  console.log(
    `  types: ${DIVE_TYPES.map((t) => `${t}=${typeCounts[t]}`).join(', ')}`,
  );
  console.log(
    `  good/peak por mes (1..12): ${monthGoodPeak.map((n, i) => `${i + 1}:${n}`).join(' ')}`,
  );
  if (monthGoodPeak.some((n) => n === 0)) {
    console.warn('[validate:spots] ADVERTENCIA: hay al menos un mes sin sitios good/peak.');
  }
}

main();

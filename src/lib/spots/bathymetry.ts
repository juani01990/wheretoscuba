import type { BathymetryPoint, DepthRange, Locale } from '../../types/dive-site';

function escapeAttr(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function renderBathymetrySvg(
  profile: BathymetryPoint[],
  depthM: DepthRange,
  locale: Locale,
): string {
  if (!profile || profile.length < 2 || depthM.max <= 0) {
    return '';
  }

  const width = 320;
  const height = 118;
  const padLeft = 34;
  const padRight = 10;
  const padTop = 12;
  const padBottom = 16;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const maxDepth = depthM.max;

  const xOf = (distancePct: number) => padLeft + (distancePct / 100) * plotW;
  const yOf = (depth: number) => padTop + (Math.min(maxDepth, Math.max(0, depth)) / maxDepth) * plotH;

  const points = profile.map((p) => ({
    x: xOf(p.distancePct),
    y: yOf(p.depthM),
    depthM: p.depthM,
  }));

  const deepest = points.reduce((best, curr) => (curr.depthM > best.depthM ? curr : best), points[0]);
  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${padTop.toFixed(1)} L ${points[0].x.toFixed(1)} ${padTop.toFixed(1)} Z`;

  const avgY = yOf(depthM.avg);
  const maxY = yOf(maxDepth);
  const midLabel = Math.round(maxDepth / 2);
  const midY = yOf(midLabel);

  const labelAnchor = deepest.x > width - 58 ? 'end' : deepest.x < padLeft + 36 ? 'start' : 'middle';
  const maxLabelX =
    labelAnchor === 'end' ? deepest.x - 6 : labelAnchor === 'start' ? deepest.x + 6 : deepest.x;
  const maxLabelY = deepest.y > height - 28 ? deepest.y - 7 : deepest.y + 13;

  const ariaLabel =
    locale === 'es'
      ? `Perfil batimétrico con profundidad mínima ${depthM.min} m, media ${depthM.avg} m y máxima ${depthM.max} m`
      : `Bathymetry profile with min depth ${depthM.min} m, average ${depthM.avg} m, and max ${depthM.max} m`;

  const surfaceText = '0 m';
  const avgText = locale === 'es' ? `Media ${depthM.avg} m` : `Avg ${depthM.avg} m`;
  const maxText = locale === 'es' ? `Máx ${deepest.depthM} m` : `Max ${deepest.depthM} m`;

  return `<svg class="spot-bathy__svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeAttr(ariaLabel)}">
    <defs>
      <linearGradient id="bathy-water-fill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2f6b84" stop-opacity="0.28" />
        <stop offset="100%" stop-color="#0d2436" stop-opacity="0.52" />
      </linearGradient>
    </defs>

    <!-- Water surface -->
    <line x1="${padLeft}" y1="${padTop}" x2="${width - padRight}" y2="${padTop}" stroke="#1f5368" stroke-width="1.25" />
    <text x="${padLeft - 6}" y="${padTop + 3}" text-anchor="end" class="spot-bathy__axis">${surfaceText}</text>

    <!-- Mid depth grid -->
    <line x1="${padLeft}" y1="${midY.toFixed(1)}" x2="${width - padRight}" y2="${midY.toFixed(1)}" stroke="rgba(13, 32, 47, 0.16)" stroke-width="1" />
    <text x="${padLeft - 6}" y="${(midY + 3).toFixed(1)}" text-anchor="end" class="spot-bathy__axis">${midLabel} m</text>

    <!-- Max depth grid -->
    <line x1="${padLeft}" y1="${maxY.toFixed(1)}" x2="${width - padRight}" y2="${maxY.toFixed(1)}" stroke="rgba(13, 32, 47, 0.28)" stroke-width="1" />
    <text x="${padLeft - 6}" y="${(maxY + 3).toFixed(1)}" text-anchor="end" class="spot-bathy__axis">${maxDepth} m</text>

    <!-- Filled water column profile -->
    <path d="${areaPath}" fill="url(#bathy-water-fill)" />

    <!-- Avg depth reference -->
    <line x1="${padLeft}" y1="${avgY.toFixed(1)}" x2="${width - padRight}" y2="${avgY.toFixed(1)}" stroke="#e05a2b" stroke-width="1" stroke-dasharray="3 3" />
    <text x="${width - padRight}" y="${(avgY - 3).toFixed(1)}" text-anchor="end" class="spot-bathy__avg">${avgText}</text>

    <!-- Seabed contour line -->
    <path d="${linePath}" fill="none" stroke="#0d2436" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" />

    <!-- Deepest point highlight -->
    <circle cx="${deepest.x.toFixed(1)}" cy="${deepest.y.toFixed(1)}" r="4" fill="#e05a2b" stroke="#f3ecdc" stroke-width="1.5" />
    <text x="${maxLabelX.toFixed(1)}" y="${maxLabelY.toFixed(1)}" text-anchor="${labelAnchor}" class="spot-bathy__peak">${maxText}</text>
  </svg>`;
}

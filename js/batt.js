// Dibujo de la batería (se usa en el Inicio y en "Mi batería").
export const BAT_COL = ['#c98585', '#d99a7a', '#e3bf6a', '#b9c97a', '#7cbf95', '#5fb3b0'];
export function batterySVG(level, size = 1) {
  const w = 120 * size, h = 56 * size;
  const bars = Array.from({ length: 5 }, (_, i) => `<rect x="${10 + i * 20}" y="10" width="16" height="36" rx="4" style="fill:${i < level ? BAT_COL[level] : 'var(--line)'}"/>`).join('');
  return `<svg class="batt" width="${w}" height="${h}" viewBox="0 0 120 56" aria-hidden="true"><rect x="3" y="3" width="108" height="50" rx="10" fill="none" stroke="currentColor" stroke-width="3"/><rect x="111" y="20" width="6" height="16" rx="2" fill="currentColor"/>${bars}</svg>`;
}

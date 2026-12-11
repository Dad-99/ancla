// Figuras simples en SVG (viewBox 0 0 100 100) para "Patrones" y "Encajar formas".
export const SHAPES = {
  circle: '<circle cx="50" cy="50" r="40"/>',
  square: '<rect x="12" y="12" width="76" height="76" rx="8"/>',
  triangle: '<path d="M50 10 L92 86 H8 Z"/>',
  star: '<path d="M50 6 L62 37 L95 38 L69 58 L78 91 L50 72 L22 91 L31 58 L5 38 L38 37 Z"/>',
  heart: '<path d="M50 88 C20 66 6 50 6 32 A21 21 0 0 1 50 22 A21 21 0 0 1 94 32 C94 50 80 66 50 88 Z"/>',
  diamond: '<path d="M50 6 L90 50 L50 94 L10 50 Z"/>',
  hexagon: '<path d="M28 10 H72 L94 50 L72 90 H28 L6 50 Z"/>',
  moon: '<path d="M64 8 A42 42 0 1 0 92 70 A34 34 0 1 1 64 8 Z"/>',
};
export const SHAPE_NAME = { circle: 'círculo', square: 'cuadrado', triangle: 'triángulo', star: 'estrella', heart: 'corazón', diamond: 'rombo', hexagon: 'hexágono', moon: 'luna' };
export const svg = (shape, fill, cls = '') => `<svg class="shp ${cls}" viewBox="0 0 100 100" aria-hidden="true" style="fill:${fill}">${SHAPES[shape]}</svg>`;

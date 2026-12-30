// Six-style vocabulary (design system section 6; AI spec section 1.2 grounding).
export const STYLES = [
  { id: 'midcentury', name: 'Midcentury Modern', vocab: 'low profile, walnut, splayed legs', hint: 'clean lines, tapered legs, warm woods' },
  { id: 'traditional', name: 'Traditional', vocab: 'symmetry, crown molding, skirted tables', hint: 'matched pairs, millwork, pattern on pattern' },
  { id: 'boho', name: 'Boho', vocab: 'layered textiles, rattan, plants', hint: 'collected, textured, unhurried' },
  { id: 'memphis', name: 'Memphis', vocab: 'primary shapes, terrazzo, playful geometry', hint: 'postmodern, graphic, deliberately loud' },
  { id: 'scandinavian', name: 'Scandinavian', vocab: 'pale woods, wool, functional calm', hint: 'light-maximizing, uncluttered, soft white' },
  { id: 'organic', name: 'Organic Modern', vocab: 'limewash, boucle, live-edge', hint: 'neutral, sculptural, nature-touched' },
] as const;
export type StyleId = typeof STYLES[number]['id'];
export const LAYERS = [
  { id: 'paint', label: 'walls', hue: 'var(--prov-paint)' },
  { id: 'floor', label: 'floor', hue: 'var(--prov-floor)' },
  { id: 'furnish', label: 'furniture & decor', hue: 'var(--prov-furnish)' },
  { id: 'light', label: 'lighting', hue: 'var(--prov-light)' },
  { id: 'keep', label: 'preserved', hue: 'var(--prov-keep)' },
] as const;
export type LayerId = typeof LAYERS[number]['id'];

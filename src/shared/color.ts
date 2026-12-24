/** A "#rrggbb" colour made lighter (k > 1) or darker (k < 1). */
export const shade = (color: string, k: number) =>
  '#' + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(color.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');

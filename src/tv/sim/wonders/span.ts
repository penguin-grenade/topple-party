import type { TowerDef } from '../towers';
import { H, X, Z, beams, crown, layer, spread } from '../towerKit';

const RED = '#dd5030', DARK = '#c04327', ROAD = '#5b6270';

/**
 * A suspension bridge in two halves. Each half, road and cables together, is one great see-saw: it
 * passes between the legs of its tower and rests there on three cross-beams, touching nothing else.
 * The plank across the gap in the middle, with a crown on it, is the only thing joining them.
 */
export const greatspan: TowerDef = {
  id: 'greatspan',
  name: 'The Great Span',
  blurb: 'Each half of the bridge is a see-saw. What you take from one end you owe to the other.',
  modes: ['pull'],
  substeps: 1,
  yaw: 20,
  build(b) {
    const T = 8.1, HALF = 7.6, LEG = 3.1;
    /** how far the cables reach from the tower, layer by layer: a hanging curve */
    const CABLES = [5.8, 4.9, 4.2, 3.6, 3.1, 2.65, 2.25, 1.9, 1.6, 1.3];
    b.plinth(0, 0, 28, 8, 0.45, 0, '#3a8fd0');
    for (const s of [-1, 1]) {
      b.plinth(s * 15.1, 0, 2.6, 7.4, 2.6, 0, '#7f9c56');
      b.plinth(s * 14.2, 1.4 * s, 2, 3.4, 1.7, 0.3, '#8b8f86');
      b.plinth(s * T, 0, 4.8, 9.6, 1, 0, '#9aa0ae');
    }
    const at = (i: number) => 1 + i * H;
    const DECK = 7, TOP = 31;
    for (const t of [-T, T]) {
      const cols = [t - 0.82, t, t + 0.82];
      // ---- the tower: even layers run across the bridge, odd ones along it
      for (let i = 0; i < TOP; i++) {
        const strut = i === DECK - 1 || i === TOP - 5 || i === TOP - 1;
        if (strut) beams(b, at(i), { ang: Z, at: cols, w: 0.8, len: 8.2, paint: DARK });
        else for (const z of [-LEG, LEG]) {
          if (i % 2) layer(b, at(i), { n: 2, w: 0.95, len: 2.44, ang: X, cx: t, cz: z, paint: RED });
          else beams(b, at(i), { ang: Z, at: i % 4 ? [t - 0.73, t + 0.73] : cols, c: z, w: i % 4 ? 0.95 : 0.8, len: 1.92, paint: RED });
        }
      }
      for (const z of [-LEG, LEG]) crown(b, t, at(TOP), z, 0.8);
      // ---- the see-saw: road beams, a road surface, then cables that shorten as they climb
      let y = beams(b, at(DECK), { ang: X, at: [-1.53, -0.51, 0.51, 1.53], c: t, len: 2 * HALF, paint: ROAD });
      y = beams(b, y, { ang: Z, at: spread(t - HALF + 0.5, t + HALF - 0.5, 11), len: 4.06, paint: (k) => (k % 2 ? ROAD : '#6d7584') });
      for (const reach of CABLES) {
        y = beams(b, y, { ang: X, at: [-1.55, 1.55], c: t, w: 0.9, len: 2 * reach, paint: RED });
        const next = CABLES[CABLES.indexOf(reach) + 1];
        if (next) y = beams(b, y, { ang: Z, at: spread(t - next + 0.4, t + next - 0.4, Math.max(2, Math.round(next / 1.3))), w: 0.6, h: 0.3, len: 4, paint: DARK });
      }
    }
    // the plank between the two halves
    beams(b, at(DECK + 2), { ang: X, at: [0], len: 3.4, paint: '#ffd95a' });
    crown(b, 0, at(DECK + 3), 0, 0.8);
  },
};

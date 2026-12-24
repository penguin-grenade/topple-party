import type { TowerDef } from '../towers';
import { H, X, Z, alt, beams, crown, layer, span, spread } from '../towerKit';

const DECK = '#d3a873', IRON = ['#7d5640', '#87604a', '#946b52', '#a1775c', '#ae8467'];

/**
 * Four legs that curve in towards each other, too far to stand alone: the platforms across their
 * tops are what hold them apart, and arches reach out from leg to leg under the first one.
 */
export const irontower: TowerDef = {
  id: 'irontower',
  name: 'The Iron Tower',
  blurb: 'Four legs lean in on each other all the way up. Take too much from one and the rest follow.',
  modes: ['pull'],
  substeps: 1,
  yaw: 27,
  build(b) {
    b.plinth(0, 0, 15.6, 15.6, 0.5, 0, '#8fae5c');
    for (const x of [-5.1, 5.1]) for (const z of [-5.1, 5.1]) b.plinth(x, z, 4.4, 4.4, 1, 0, '#b9b2a2');
    let y = 1, i = 0;
    const iron = () => IRON[Math.min(IRON.length - 1, Math.floor(i / 9))];
    /** Four open-work legs, `a` from the middle. `reach` stretches their outer pieces towards the next leg. */
    const legs = (a: number, w: number, pitch: number, reach = 0) => {
      const ang = alt(i), len = 2 * pitch + w;
      for (const u of [-1, 1])
        for (const v of [-1, 1]) {
          const [cx, cz] = ang === X ? [u * a, v * a] : [v * a, u * a];
          const outer = v > 0 ? 2 : 0;
          layer(b, y, { n: 3, w, pitch, len, ang, cx, cz, skip: reach ? [outer] : [], paint: iron() });
          if (reach) beams(b, y, { ang: ang as typeof X | typeof Z, at: [v * (a + pitch)], c: u * (a - reach / 2), len: len + reach, w, paint: IRON[4] });
        }
      y += H;
      i++;
    };
    const platform = (half: number, rows: number, layers: number) => {
      for (let k = 0; k < layers; k++, i++) y = beams(b, y, { ang: alt(i) as typeof X | typeof Z, at: spread(0.5 - half, half - 0.5, rows), len: 2 * half, paint: DECK });
    };
    const FIRST = 11, SECOND = 10;
    for (let k = 0; k < FIRST; k++) legs(5.1 - 2.0 * (1 - Math.pow(1 - k / FIRST, 1.4)), 0.7, 1.15, [0, 0, 0, 0, 0, 0.5, 0.7, 1.0, 1.3, 1.6, 1.6][k]);
    platform(5.4, 7, 2);
    for (const x of [-1, 1]) for (const z of [-1, 1]) crown(b, x * 4.9, y, z * 4.9, 0.7);
    for (let k = 0; k < SECOND; k++) legs(2.75 - 1.15 * (1 - Math.pow(1 - k / SECOND, 1.3)), 0.6, 0.95);
    platform(3.1, 5, 2);
    for (let k = 0; k < 19; k++, i++) {
      const w = 0.98 - 0.024 * k, n = k < 11 ? 3 : 2;
      y = layer(b, y, { n, w: n === 3 ? w : 1.5 * w, len: Math.round(10 * span(3, w)) / 10, ang: alt(i), paint: iron(), gold: k === 6 ? [1] : [] });
    }
    y = layer(b, y, { n: 3, w: 0.8, len: 2.6, ang: alt(i++), paint: DECK });
    y = layer(b, y, { n: 2, w: 0.6, len: 1.22, ang: alt(i++), paint: IRON[4] });
    crown(b, 0, y, 0, 0.9);
  },
};

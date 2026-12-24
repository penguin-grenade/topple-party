import type { TowerDef } from '../towers';
import { H, X, alt, crown, layer, post, span, turned } from '../towerKit';

const TAU = Math.PI * 2;

/**
 * Four tiers, each on a ring of candy-striped pillars. A tier needs its pillars more or less all
 * the way round, so what counts is not how many are gone but which ones.
 */
export const cake: TowerDef = {
  id: 'cake',
  name: 'The Party Cake',
  blurb: 'Four tiers on candy pillars, seven candles on top, and one very steady hand.',
  modes: ['pull'],
  substeps: 1,
  yaw: 30,
  build(b) {
    for (const a of [0, Math.PI / 4]) b.plinth(0, 0, 13.2, 13.2, 0.6, a, '#dfe8f6');
    for (const a of [Math.PI / 8, (3 * Math.PI) / 8]) b.plinth(0, 0, 12, 12, 0.4, a, '#8fb8ea');
    let y = 0.6;
    const EIGHTH = Math.PI / 4;
    let ang = 0; // direction of the last layer of cake laid
    const tier = (r: number, w: number, from: number, layers: string[], gold: [number, number][] = []) => {
      y = turned(b, y, layers.map(() => r), { w, from, paint: (i) => layers[i], gold });
      ang = from + (layers.length - 1) * EIGHTH;
    };
    /** A ring of pillars two pieces wide, each turned so that its foot lies across the cake under it. */
    const pillars = (r: number, count: number, color: string, from = TAU / count / 2) => {
      const w = 0.78;
      for (let i = 0; i < 4; i++, y += H)
        for (let k = 0; k < count; k++) {
          const a = from + (k * TAU) / count, along = Math.abs(Math.cos(a - ang)) > Math.SQRT1_2 ? 1 : 0;
          layer(b, y, { n: 2, w, len: span(2, w), ang: a + alt(i + along), cx: Math.cos(a) * r, cz: -Math.sin(a) * r, paint: i % 2 ? '#ffffff' : color });
        }
    };
    tier(6.1, 1.5, 0, ['#e8a05c', '#fff1d6', '#e8a05c', '#ff9ec7']);
    pillars(4.1, 8, '#f25f7a');
    tier(4.8, 1.5, 0, ['#8a5236', '#fff1d6', '#bfe7ff'], [[1, 2], [1, 3]]);
    pillars(2.9, 5, '#4fa8e8', TAU / 20);
    tier(3.6, 1, 0, ['#e8a05c', '#fff1d6', '#c9f2c7']);
    pillars(1.85, 3, '#58b85c');
    tier(2.5, 1, 0, ['#8a5236', '#fff1d6', '#fff6b8']);
    crown(b, 0, post(b, 0, y, 0, 0.7, 2, X, '#7fd6ff'), 0, 0.7);
    for (let k = 0; k < 6; k++) {
      const a = ((k + 0.5) * TAU) / 6, x = Math.cos(a) * 1.7, z = -Math.sin(a) * 1.7;
      crown(b, x, post(b, x, y, z, 0.55, 1.3, X, ['#ff9ec7', '#a5dc5a', '#ffb44d'][k % 3]), z, 0.5);
    }
  },
};

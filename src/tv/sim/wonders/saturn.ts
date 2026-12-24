import type { TowerDef } from '../towers';
import { PIECE_H, column, crown, layer, turned } from '../towerKit';

const TAU = Math.PI * 2;

/**
 * A planet on a slim stand. The ring is twelve spokes with their inner ends caught between the two
 * halves of the planet, so the planet's top half is all that stops them from tipping out. Thin
 * boards bridge from spoke to spoke; every other side of the ring lies one board higher, which
 * leaves both ends of every board free to slide.
 */
export const saturn: TowerDef = {
  id: 'saturn',
  name: 'The Ringed Planet',
  blurb: 'Only the weight of the planet holds the ring up. Lighten one and you loosen the other.',
  modes: ['pull'],
  substeps: 1,
  yaw: 24,
  build(b) {
    const bands = ['#b5622f', '#d98a4a', '#f0b873', '#f9dfae', '#e79a57', '#f6cf92', '#c9713a'];
    b.plinth(0, 0, 6, 6, 1, 0, '#3a3f78');
    let y = column(b, 0, 1, 0, 5, { paint: '#4d549e' });
    y = turned(b, y, [2.0, 2.45], { from: Math.PI / 4, paint: () => '#6a72c4' });
    const half = [3.05, 3.65, 4.2, 4.65, 5.0, 5.25, 5.4];
    // (turned so that every spoke crosses from one piece of the top layer to the next)
    y = turned(b, y, half, { from: Math.PI / 12, turn: TAU / 10, paint: (i) => bands[i] });

    const spokes = 12, r0 = 2.15, r1 = 10.8;
    const ring = y;
    for (let k = 0; k < spokes; k++) {
      const a = (k * TAU) / spokes, m = (r0 + r1) / 2;
      layer(b, y, { n: 1, len: r1 - r0, ang: a, cx: Math.cos(a) * m, cz: -Math.sin(a) * m, paint: '#8f7ad6' });
    }
    const rows = [6.6, 7.62, 8.64, 9.66];
    const thin = PIECE_H / 2;
    const color = ['#fff0bd', '#d8c4ff', '#f7b6d2', '#ffe08a'];
    for (let k = 0; k < spokes; k++) {
      const a = ((k + 0.5) * TAU) / spokes;
      const high = k % 2;
      rows.forEach((r, j) => {
        const len = 2 * r * Math.tan(Math.PI / spokes) + 0.86;
        layer(b, ring + PIECE_H + 0.003 + high * (thin + 0.003), { n: 1, len, h: thin, ang: a + Math.PI / 2, cx: Math.cos(a) * r, cz: -Math.sin(a) * r, paint: color[j] });
      });
      if (k % 4 === 1) crown(b, Math.cos(a) * 8.13, ring + PIECE_H + 0.006 + 2 * thin, -Math.sin(a) * 8.13, 0.8);
    }
    y += PIECE_H + 0.003;
    y = turned(b, y, [...[...half].reverse(), 2.3], { from: 0.7, turn: TAU / 10, paint: (i) => bands[(i * 2 + 5) % 7] });
    crown(b, 0, y, 0);

    // two little moons, each on a stalk of its own
    const moon = (x: number, z: number, layers: number, c: string[]) => {
      const top = column(b, x, 1, z, layers, { w: 0.8, paint: '#6a72c4' });
      crown(b, x, turned(b, top, [1.3, 1.75, 1.9, 1.75, 1.3], { cx: x, cz: z, from: Math.PI / 4, paint: (i) => c[i % 2] }), z, 0.8);
    };
    b.plinth(11.6, -7, 3.6, 3.6, 1, 0, '#3a3f78');
    b.plinth(-12.4, 5, 3.6, 3.6, 1, 0, '#3a3f78');
    moon(11.6, -7, 15, ['#dfe3ee', '#c3c9da']);
    moon(-12.4, 5, 6, ['#9fd8e8', '#7cc3da']);
  },
};

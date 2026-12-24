import type { TowerDef } from '../towers';
import { H, X, Z, alt, beams, column, crown, layer } from '../towerKit';

const STONE = ['#d9bd84', '#c9aa70', '#e4cc98'], MOSS = '#8aa652';

/**
 * A stepped pyramid with nothing inside but its treasure. Each terrace is a square ring of beams
 * two deep, stepping in as it climbs; on the way up every side is broken by a doorway, and the
 * stones beside a doorway are held at one end only, by the weight of everything above them.
 */
export const temple: TowerDef = {
  id: 'temple',
  name: 'The Lost Temple',
  blurb: 'It is hollow. Look through the doors: the treasure stands on a pillar in the middle.',
  modes: ['pull'],
  substeps: 1,
  yaw: 30,
  build(b) {
    b.plinth(0, 0, 18.6, 18.6, 0.6, 0, '#7f9c56');
    for (const [x, z, w, d, h, a] of [[11, 4.6, 2.6, 2, 1.1, 0.4], [-11.2, -2, 1.8, 2.6, 0.8, 0.2], [10.6, -6.4, 2, 1.8, 0.6, 0.9], [-3, 11.4, 2.4, 1.6, 0.7, 0.1]]) b.plinth(x, z, w, d, h, a, '#8c8f7c');
    let y = 0.6, i = 0;
    const next = () => alt(i++) as typeof X | typeof Z;
    // half the width of each terrace, how many layers it has, and half the width of its doorways
    const terraces = [[8.3, 6, 1.7], [6.9, 5, 1.3], [5.5, 4, 1.0], [4.1, 3, 0]];
    terraces.forEach(([half, layers, door], t) => {
      const rows = [half - 0.5, half - 1.52];
      const at = [-rows[0], -rows[1], rows[1], rows[0]];
      for (let k = 0; k < layers; k++) {
        const ang = next(), top = k === layers - 1;
        const color = top ? MOSS : STONE[(i + t) % 3];
        if (top || !door || k === 0) y = beams(b, y, { ang, at, len: 2 * half, paint: color });
        else {
          for (const s of [-1, 1]) beams(b, y, { ang, at, c: (s * (half + door)) / 2, len: half - door, paint: color });
          y += H;
        }
      }
    });
    // ---- the temple on top
    const P = 2.5;
    for (let k = 0; k < 5; k++) {
      const ang = next();
      for (const cx of [-P, P]) for (const cz of [-P, P]) layer(b, y, { n: 3, w: 0.6, len: 1.84, ang, cx, cz, paint: k % 2 ? '#d4603f' : '#c24f35' });
      y += H;
    }
    y = beams(b, y, { ang: next(), at: [-P - 0.4, -P + 0.62, P - 0.62, P + 0.4], len: 7.6, paint: '#2aa198' });
    y = beams(b, y, { ang: next(), at: [-3.2, -1.92, -0.64, 0.64, 1.92, 3.2], len: 7.4, paint: '#e8b93c' });
    y = beams(b, y, { ang: next(), at: [-1.53, -0.51, 0.51, 1.53], len: 4.6, paint: '#c24f35' });
    y = beams(b, y, { ang: next(), at: [-0.8, 0.8], len: 2.8, paint: '#2aa198' });
    crown(b, 0, y, 0);
    // ---- the treasure
    const top = column(b, 0, 0.6, 0, 8, { paint: '#c9c0ea', gold: [[5, 0], [5, 1], [5, 2], [7, 1]] });
    crown(b, 0, top, 0, 0.9);
  },
};

import type { TowerDef } from '../towers';
import { H, X, Z, beams, crown, disc, turned } from '../towerKit';

/** The outline of an onion dome, as a share of its tower's radius. */
const ONION = [1.08, 1.27, 1.38, 1.42, 1.38, 1.24, 1.03, 0.78, 0.54, 0.36];

/**
 * Five onion domes, each wider than the tower under it. A ring of windows just below every dome
 * leaves only a few pieces carrying it, and the four corner towers are tied to their neighbours by
 * galleries that run right through them.
 */
export const domes: TowerDef = {
  id: 'domes',
  name: 'Palace of Domes',
  blurb: 'Every dome is wider than its tower, and stands on a ring of windows. The windows are the hard part.',
  modes: ['pull'],
  substeps: 1,
  yaw: 30,
  build(b) {
    b.plinth(0, 0, 15.4, 15.4, 1, 0, '#d9cdb8');
    b.plinth(0, 0, 16.6, 16.6, 0.5, 0, '#b9ab92');
    const at = (i: number) => 1 + i * H;
    const eighth = (i: number) => (i % 4) * (Math.PI / 4);
    const XWALK = 4, ZWALK = 6; // galleries along x and z: layers that run the right way
    const tower = (x: number, z: number, r: number, layers: number, wall: [string, string], dome: [string, string], tall: number, s: number) => {
      const n = Math.round((2 * r) / 1.02);
      for (let i = 0; i < layers; i++) {
        if (x && (i === XWALK || i === ZWALK)) continue;
        const window = i === layers - 2 || (n > 3 && i === layers - 5);
        disc(b, at(i), { r, ang: eighth(i), cx: x, cz: z, skip: window ? (n > 3 ? [1, n - 2] : [1]) : [], paint: i % 5 === 3 || i === layers - 1 ? wall[1] : wall[0] });
      }
      const radii = Array.from({ length: tall }, (_, i) => Math.max(0.6, r * ONION[Math.round((i * (ONION.length - 1)) / (tall - 1))]));
      const top = turned(b, at(layers), radii, { cx: x, cz: z, from: eighth(layers), turn: Math.PI / 5, paint: () => (k) => dome[k % 2] });
      crown(b, x, top, z, s);
    };
    const RED = '#c8473f', CREAM = '#f7f0e2';
    tower(0, 0, 2.55, 17, [RED, CREAM], ['#2f9e8f', '#ffd23f'], 12, 1);
    tower(-5, 5, 1.6, 10, [CREAM, RED], ['#e2583e', '#fff4e0'], 9, 0.8);
    tower(5, 5, 1.6, 12, [RED, CREAM], ['#3f7fe0', '#ffffff'], 9, 0.8);
    tower(5, -5, 1.6, 15, [CREAM, '#3f7fe0'], ['#4fae4b', '#ffd95a'], 9, 0.8);
    tower(-5, -5, 1.6, 13, [RED, CREAM], ['#a65fd0', '#ffd2ea'], 9, 0.8);
    for (const s of [-1, 1]) {
      beams(b, at(XWALK), { ang: X, at: [s * 5 - 0.51, s * 5 + 0.51], len: 13, paint: '#ffd95a' });
      beams(b, at(ZWALK), { ang: Z, at: [s * 5 - 0.51, s * 5 + 0.51], len: 13, paint: '#ffd95a' });
    }
    crown(b, 0, at(XWALK + 1), 5, 0.8);
    crown(b, 5, at(ZWALK + 1), 0, 0.8);
  },
};

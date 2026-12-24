import type { TowerDef } from '../towers';
import { H, X, Z, beams, crown, post } from '../towerKit';

const G = ['#3f9e4d', '#4db35b', '#358a44'], BONE = '#2f7d3d', BELLY = '#f6dfa0', WING = '#e2583e', HORN = '#fff0c9';

/**
 * A dragon sitting on its hoard. The wings are long bones laid straight through its back, each
 * longer than the last, so left and right only balance each other; the neck bends back and then
 * forward, with horns at the back to carry the jaws at the front.
 */
export const dragon: TowerDef = {
  id: 'dragon',
  name: 'The Dragon',
  blurb: 'Its wings only balance each other, and its horns balance its jaws. Mind the crown in its claws.',
  modes: ['pull'],
  substeps: 1,
  yaw: 28,
  build(b) {
    const ROCK = 1.2;
    b.plinth(0, 0.5, 9.6, 8.6, ROCK, 0, '#8b8f9e');
    for (const [x, z, s, h, a] of [[-5.4, -2.6, 3, 0.9, 0.4], [5.2, -3.2, 2.6, 1, 0.7], [-3.4, 5.4, 2.8, 0.7, 0.2]]) b.plinth(x, z, s, s, h, a, '#767b8b');
    // its tail, curled round the rock, and the hoard (scenery)
    for (let k = 0; k < 9; k++) {
      const a = -1.75 + k * 0.29, r = 7.4 + 0.12 * k, s = 2.6 - 0.2 * k;
      b.plinth(Math.cos(a) * r, Math.sin(a) * r, s, 2.5, 2 - 0.16 * k, -a, G[k % 3]);
    }
    b.plinth(6.5, 6.4, 1.7, 1.7, 0.75, 0.35, WING);
    for (const [x, z, s, h] of [[-5.9, 3.9, 1.3, 0.8], [-6.7, 2.8, 1, 0.5], [-4.9, 5.2, 1, 1], [-1.4, 6, 1.4, 0.6], [0.4, 6.6, 1, 0.9], [1.9, 5.9, 1.2, 0.5], [-7, 4.9, 0.9, 0.35], [-2.9, 7.2, 0.9, 0.4], [3.4, 6.7, 0.9, 0.6]]) b.plinth(x, z, s, s, h, x + z, '#f5c542');

    const at = (i: number) => ROCK + i * H;
    const rows5 = [-2.04, -1.02, 0, 1.02, 2.04], g = (i: number) => G[i % 3];
    // ---- haunches, with long feet
    for (const s of [-1, 1]) {
      const cols = [-1.02, 0, 1.02].map((d) => s * 2.3 + d);
      beams(b, at(0), { ang: Z, at: cols, c: 0.8, len: 7.2, paint: G[2] });
      beams(b, at(1), { ang: X, at: rows5, c: s * 2.3, len: 3.04, paint: g(1) });
      beams(b, at(2), { ang: Z, at: cols, len: 5.1, paint: g(2) });
      beams(b, at(3), { ang: X, at: rows5, c: s * 2.3, len: 3.04, paint: g(3) });
      beams(b, at(4), { ang: Z, at: cols, len: 5.1, paint: g(4) });
    }
    // ---- belly and chest: green behind, pale in front
    const across = (i: number, len: number) => beams(b, at(i), { ang: X, at: rows5, len, paint: (k) => (k === 4 ? BELLY : g(i)) });
    const along = (i: number, cols: number[], arms = false) => {
      cols.forEach((x, k) => {
        const outer = k === 0 || k === cols.length - 1;
        if (arms && outer) {
          beams(b, at(i), { ang: Z, at: [x], c: -1.5, len: 2.06, paint: g(i) });
          beams(b, at(i), { ang: Z, at: [x], c: 2.1, len: 5, paint: G[2] });
        } else {
          beams(b, at(i), { ang: Z, at: [x], c: -1.02, len: 3.04, paint: g(i) });
          beams(b, at(i), { ang: Z, at: [x], c: 1.53, len: 2.02, paint: outer ? g(i) : BELLY });
        }
      });
    };
    across(5, 6.6);
    along(6, [-2.55, -1.53, -0.51, 0.51, 1.53, 2.55]);
    across(7, 6.1);
    along(8, rows5);
    across(9, 5.1);
    along(10, rows5, true);
    across(11, 5.1);
    beams(b, at(11), { ang: X, at: [4.05], len: 5.1, paint: HORN });
    crown(b, 0, at(12), 4.05, 0.8);
    along(12, rows5);

    // ---- wings: bones (x) and membrane between them (z), over the shoulders
    const bones = [9, 12.6, 16.2, 19.6, 22];
    bones.forEach((len, k) => {
      const i = 13 + 2 * k;
      beams(b, at(i), { ang: X, at: [-2.04, -1.02], len, paint: BONE });
      beams(b, at(i), { ang: X, at: k === 0 ? [0, 1.02, 2.04] : [0, 1.02], len: k === 0 ? 4.06 : 3.04, paint: (j) => (j === (k === 0 ? 2 : 1) ? BELLY : g(i)) });
      if (k === bones.length - 1) return;
      beams(b, at(i + 1), { ang: Z, at: k === 0 ? [-1.53, -0.51, 0.51, 1.53] : [-1.02, 0, 1.02], c: -0.5, len: 4.08, paint: g(i + 1) });
      for (let x = len / 2 - 0.5; x > (k === 0 ? 2.6 : 2.1); x -= 1.4) beams(b, at(i + 1), { ang: Z, at: [-x, x], c: -1.53, len: 2.04, paint: WING });
    });
    const TOP = 13 + 2 * bones.length - 1;
    for (const s of [-1, 1]) crown(b, s * 10.4, at(TOP), -1.53, 0.8);

    // ---- neck
    const neck = [0, -0.25, -0.45, -0.5, -0.4, -0.15, 0.2, 0.55];
    neck.forEach((z, k) => {
      const i = TOP + k;
      if (k % 2 === 0) beams(b, at(i), { ang: Z, at: [-1.02, 0, 1.02], c: z, len: 3.04, paint: (j) => (j === 1 ? BELLY : g(i)) });
      else {
        beams(b, at(i), { ang: X, at: [z - 1.02], len: 1.8, paint: WING });
        beams(b, at(i), { ang: X, at: [z, z + 1.02], len: 3.04, paint: (j) => (j ? BELLY : g(i)) });
      }
    });
    // ---- head: jaws with teeth and a tongue of flame, then eyes, brow and horns
    const h = TOP + neck.length, hz = 0.55;
    const wide = [-1.53, -0.51, 0.51, 1.53];
    beams(b, at(h), { ang: Z, at: wide, c: hz + 0.8, len: 5.6, paint: (k) => (k === 0 || k === 3 ? G[2] : BELLY) });
    beams(b, at(h + 1), { ang: X, at: [hz - 1.2, hz - 0.18, hz + 0.84], len: 4.06, paint: g(1) });
    beams(b, at(h + 1), { ang: Z, at: [0], c: hz + 3, len: 3.2, paint: '#ff9a2e' });
    for (const s of [-1, 1]) for (const z of [2, 3.3]) post(b, s * 1.6, at(h + 1), hz + z, 0.6, 0.6, X, HORN);
    beams(b, at(h + 2), { ang: Z, at: wide, c: hz + 1, len: 5.6, paint: (k) => (k === 0 || k === 3 ? G[2] : G[0]) });
    beams(b, at(h + 3), { ang: X, at: [hz + 0.9], len: 4.4, paint: '#ffe14d' });
    beams(b, at(h + 3), { ang: X, at: [hz - 1.2, hz - 0.18], len: 4.06, paint: g(1) });
    beams(b, at(h + 4), { ang: Z, at: [-1.53, 1.53], c: hz - 1.4, len: 6.6, paint: HORN });
    beams(b, at(h + 4), { ang: Z, at: [-0.51, 0.51], c: hz - 0.1, len: 3.6, paint: G[2] });
    crown(b, 0, at(h + 5), hz - 0.2, 0.9);
  },
};

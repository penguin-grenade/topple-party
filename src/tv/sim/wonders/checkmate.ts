import type { TowerDef } from '../towers';
import { H, X, Z, beams, crown, post, turned } from '../towerKit';

const S = 5.6;
const IVORY: [string, string] = ['#f3ead6', '#dcb56a'], EBONY: [string, string] = ['#434a63', '#8f68d8'];

/**
 * Six chessmen standing on their own squares. None of them touches another, so every one is a
 * separate balancing act with its own weak spot, and every one of them wears a crown.
 */
export const checkmate: TowerDef = {
  id: 'checkmate',
  name: 'Checkmate',
  blurb: 'Six giant chessmen, each balanced its own way, and every one of them wears a crown.',
  modes: ['pull'],
  substeps: 1,
  yaw: 24,
  build(b) {
    b.plinth(0, 0, 3 * S + 1, 3 * S + 1, 0.4, 0, '#6b4a34');
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) b.plinth(i * S, j * S, S, S, 0.6, 0, (i + j) % 2 ? '#2f3448' : '#efe6d2');
    const FOOT = [2.3, 2.2, 1.9, 1.55];
    /** One chessman. `bands` are the layers in its second colour, `open` the ones without a middle piece. */
    const man = (i: number, j: number, [main, trim]: [string, string], bands: number[], open: number[], radii: number[], from = 0) =>
      turned(b, 0.6, [...FOOT, ...radii], { cx: i * S, cz: j * S, from, skip: (l) => (open.includes(l) ? [1] : []), paint: (l) => (l === 1 || bands.includes(l) ? trim : main) });
    /** Posts in a circle, the first one in direction `from`. */
    const ring = (i: number, j: number, y: number, from: number, n: number, r: number, s: number, h: number, color: string) => {
      for (let k = 0; k < n; k++) {
        const a = from + (k * Math.PI * 2) / n;
        post(b, i * S + Math.cos(a) * r, y, j * S - Math.sin(a) * r, s, h, a, color);
      }
    };
    // king, with a cross
    let y = man(0, -1, IVORY, [12, 17], [6, 8], [1.45, 1.4, 1.4, 1.4, 1.4, 1.4, 1.45, 1.6, 2.0, 1.5, 1.6, 1.75, 1.9, 2.05, 1.6], Math.PI / 4);
    y = post(b, 0, y, -S, 0.9, 0.7, Z, IVORY[1]);
    y = beams(b, y, { ang: X, at: [-S], len: 2.4, w: 0.9, paint: IVORY[1] });
    crown(b, 0, y, -S, 0.9);
    // queen, with a coronet
    y = man(1, -1, EBONY, [11, 16], [6, 8], [1.4, 1.4, 1.4, 1.4, 1.4, 1.45, 1.6, 2.0, 1.45, 1.6, 1.8, 2.0, 2.2]);
    ring(1, -1, y, Math.PI / 6, 6, 1.65, 0.55, 0.8, EBONY[1]);
    crown(b, S, y, -S, 0.9);
    // rook, with battlements: the first stands right along the pieces under it, and so across two of them
    y = man(-1, -1, EBONY, [9], [5, 7], [1.6, 1.55, 1.55, 1.55, 1.6, 1.8, 2.1, 2.1]);
    ring(-1, -1, y, 0.75 * Math.PI, 5, 1.65, 0.8, 0.8, EBONY[0]);
    crown(b, -S, y, -S, 0.9);
    // bishop, with a slit in its mitre
    y = 0.6;
    const mitre = [...FOOT, 1.4, 1.35, 1.35, 1.35, 1.4, 1.9, 1.35, 1.6, 1.8, 1.8, 1.65, 1.4, 1.05];
    y = turned(b, y, mitre, { cx: -S, cz: 0, paint: (l) => (l === 1 || l === 9 ? IVORY[1] : IVORY[0]), skip: (l) => (l === 13 ? [0] : l === 5 || l === 7 ? [1] : []) });
    crown(b, -S, y, 0, 0.7);
    // pawn
    y = man(-1, 1, EBONY, [7], [5], [1.4, 1.35, 1.4, 1.9, 1.35, 1.6, 1.75, 1.75, 1.55, 1.1]);
    crown(b, -S, y, S, 0.7);
    // knight: a horse's head in profile, with a mane down the back of its neck
    const [main, mane] = IVORY, kx = S, kz = S;
    y = turned(b, 0.6, [2.3, 2.1, 1.75], { cx: kx, cz: kz, from: Math.PI / 4, paint: (l) => (l === 1 ? mane : main) });
    const across = (...xs: number[]) => (y = beams(b, y, { ang: Z, at: xs.map((x) => kx + x), c: kz, len: 3.04, paint: (k) => (k === xs.length - 1 ? mane : main) }));
    const along = (x0: number, x1: number) => (y = beams(b, y, { ang: X, at: [kz - 1.02, kz, kz + 1.02], c: kx + (x0 + x1) / 2, len: x1 - x0, paint: main }));
    along(-1.6, 1.6);
    across(-0.8, 0.25, 1.3);
    along(-0.9, 1.9);
    across(-0.4, 0.62, 1.64);
    along(-0.9, 2.1);
    across(-0.7, 0.4, 1.5);
    along(-2.7, 1.9);
    y = beams(b, y, { ang: Z, at: [kx - 2.4, kx - 1.2], c: kz, len: 3.04, paint: main }) - H;
    across(0.1, 1.2);
    along(-3, 1.6);
    y = beams(b, y, { ang: Z, at: [kx - 0.9], c: kz, len: 3.04, paint: '#2f3448' }) - H; // eyes
    across(0.13, 1.15);
    along(-1.5, 1.4);
    for (const z of [-1.02, 1.02]) post(b, kx + 0.7, y, kz + z, 0.7, 1.1, Z, main);
    crown(b, kx - 0.5, y, kz, 0.8);
  },
};

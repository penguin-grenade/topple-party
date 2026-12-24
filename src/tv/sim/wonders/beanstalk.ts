import type { TowerDef } from '../towers';
import { H, X, Z, alt, beams, column, crown, layer, turned } from '../towerKit';

const LEAF = ['#3f9e4d', '#57b84f', '#2f8a42'], CLOUD = ['#d9e6f5', '#ecf3fb', '#ffffff'], STONE = ['#c9cede', '#b4bbd0'];

/**
 * A castle on a cloud, and the cloud on one twisting stalk. The cloud spreads out
 * a step at a time, so every ring of it hangs over the one below and the castle's weight is what
 * holds it down. Two small clouds sit on the ends of a branch and balance each other.
 */
export const beanstalk: TowerDef = {
  id: 'beanstalk',
  name: 'Castle in the Clouds',
  blurb: 'A whole castle on a cloud, and the whole cloud on one twisting beanstalk.',
  modes: ['pull'],
  substeps: 1,
  yaw: 32,
  build(b) {
    b.plinth(0, 0, 5.2, 5.2, 1, 0, '#8a5f3c');
    b.plinth(0, 0, 6.4, 6.4, 0.5, Math.PI / 4, '#6f4a2d');
    // ---- the stalk
    const STALK = 15, BRANCH = 7;
    let y = 1;
    for (let i = 0; i < STALK; i++) {
      const ang = (i - BRANCH) * (Math.PI / 6);
      const cx = 0.45 * Math.cos(i * 0.45), cz = 0.45 * Math.sin(i * 0.45);
      const leaf = i % 4 === 3 && i !== STALK - 1;
      const green = (k: number) => LEAF[(i + k) % 3];
      if (i === BRANCH) {
        layer(b, y, { n: 4, len: 13.6, ang, skip: [0, 3], paint: LEAF[2] });
        layer(b, y, { n: 4, len: 4.1, ang, skip: [1, 2], paint: LEAF[1] });
        for (const s of [-1, 1]) {
          const top = turned(b, y + H, [1.9, 2.1, 1.6], { cx: s * 5.6, w: 1.5, from: Math.PI / 2, turn: Math.PI / 3, paint: (k) => CLOUD[k] });
          crown(b, s * 5.6, top, 0, 0.8);
        }
      } else if (leaf) {
        layer(b, y, { n: 4, len: 4.1, ang, cx, cz, skip: [1], paint: green });
        layer(b, y, { n: 4, len: 7.6, ang, cx, cz, skip: [0, 2, 3], paint: '#a5dc5a' });
      } else layer(b, y, { n: i < 8 ? 4 : 3, w: i < 8 ? 1 : 1.2, len: 4.1 - 0.05 * i, ang, cx, cz, paint: green });
      y += H;
    }
    // ---- the cloud, on wide pieces
    y = turned(b, y, [2.0, 2.6, 3.35, 4.1, 4.85, 5.6], { w: 1.5, from: Math.PI / 2, paint: (i) => CLOUD[Math.min(2, i >> 1)] });

    // ---- the castle: walls and a gate between four corner towers, and a keep
    const P = 2.95, top = y;
    const corners = [[-P, P], [P, P], [P, -P], [-P, -P]];
    for (let i = 0; i < 8; i++) {
      const ang = alt(i);
      if (i === 3 || i === 4) for (const s of [-1, 1]) beams(b, y, { ang: ang as typeof X | typeof Z, at: [s * P - 0.41, s * P + 0.41], w: 0.8, len: 2 * P + 1.62, paint: STONE[0] });
      else for (const [cx, cz] of corners) layer(b, y, { n: 2, w: 0.8, len: 1.62, ang, cx, cz, paint: STONE[i % 2] });
      y += H;
    }
    corners.forEach(([cx, cz], k) => {
      const tip = turned(b, y, [1.2, 0.9, 0.6], { w: 0.8, cx, cz, from: Math.PI / 4, paint: () => '#e0526e' });
      if (k < 2) crown(b, cx, tip, cz, 0.6);
    });
    let ky = column(b, 0, top, 0, 13, { paint: STONE[1], gold: [[6, 1]] });
    ky = turned(b, ky, [1.9, 1.6, 1.3, 1.0, 0.7], { from: Math.PI / 4, paint: () => '#4a62c9' });
    crown(b, 0, ky, 0, 0.9);
  },
};

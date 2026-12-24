import type { TowerDef } from '../towers';
import { H, X, Z, alt, crown, layer, span, turned } from '../towerKit';

const BARK = ['#6b4427', '#7a5030', '#5e3b21'], LEAF = ['#3f9e4d', '#57b84f', '#7cc63f'], BLOSSOM = '#ffb3cf';

/**
 * A bent trunk with four great branches. Each branch is two long pieces laid right through the
 * trunk with a cloud of leaves on either end, a big one close in against a small one further out,
 * so it is a see-saw pinned down by the rest of the tree.
 */
export const bonsai: TowerDef = {
  id: 'bonsai',
  name: 'The Thousand-Year Bonsai',
  blurb: 'Every cloud of leaves is the counterweight for another one. Prune with care.',
  modes: ['pull'],
  substeps: 1,
  yaw: 20,
  build(b) {
    // the pot (scenery): feet, body, rim, soil
    b.plinth(0, 0, 7.4, 5, 0.3, 0, '#1f3568');
    b.plinth(0, 0, 9, 6.4, 1.1, 0, '#2f4f8f');
    b.plinth(0, 0, 9.8, 7.2, 1.0, 0, '#3d63ad');
    b.plinth(0, 0, 8.2, 5.6, 1.3, 0, '#4a3222');
    const TRUNK = 22;
    const cx = (i: number) => 0.5 * Math.sin((i / TRUNK) * Math.PI * 1.4);
    /** A cloud of leaves on the end of a branch that runs along `ang`. */
    const cloud = (x: number, z: number, y0: number, ang: number, radii: number[]) => {
      const top = layer(b, y0, { n: 4, len: 4.2, ang: ang === X ? Z : X, cx: x, cz: z, paint: (k) => LEAF[k % 2] });
      return leaves(x, z, top, radii, Math.PI / 4);
    };
    const leaves = (x: number, z: number, y0: number, radii: number[], from: number) =>
      turned(b, y0, radii, { cx: x, cz: z, from, paint: (l) => (k) => ((k + l) % 3 === 1 ? BLOSSOM : LEAF[(k + l) % 3]) });
    const BIG = [2.5, 2.4, 1.7], SMALL = [2.2, 1.5];
    // which layer, which end has the big cloud, and how far out each cloud sits
    const branches: Record<number, { big: number; near: number; far: number }> = {
      4: { big: -1, near: 5.2, far: 6.8 },
      9: { big: 1, near: 4.9, far: 6.2 },
      14: { big: 1, near: 4.9, far: 6.2 },
      17: { big: -1, near: 4.5, far: 5.6 },
    };
    let y = 1.3;
    for (let i = 0; i < TRUNK; i++) {
      const ang = alt(i), x = cx(i), br = branches[i];
      if (!br) {
        const n = i < 3 ? 5 : i < 14 ? 4 : 3;
        layer(b, y, { n, len: span(n), ang, cx: x, paint: BARK[i % 3] });
      } else {
        const [ux, uz] = ang === X ? [br.big, 0] : [0, br.big];
        const mid = (br.near - br.far) / 2;
        layer(b, y, { n: 3, len: br.near + br.far + 3.2, ang, cx: x + ux * mid, cz: uz * mid, skip: [1], paint: BARK[1] });
        const top = cloud(x + ux * br.near, uz * br.near, y + H, ang, BIG);
        cloud(x - ux * br.far, -uz * br.far, y + H, ang, SMALL);
        crown(b, x + ux * br.near, top, uz * br.near, 0.8);
      }
      y += H;
    }
    y = leaves(cx(TRUNK), 0, y, [2.1, 2.7, 3.1, 2.9, 2.3, 1.4], Math.PI / 4);
    crown(b, cx(TRUNK), y, 0);
  },
};

import type { TowerDef } from '../towers';
import { X, Z, alt, beams, crown, layer } from '../towerKit';

const RED = '#c23b33', ROOF = ['#1f7a78', '#238a86', '#2b9a94'], WALL = '#f3e6cc', GOLD = '#f2c14e';

/**
 * Five storeys. Each roof is a grid of long rafters lying on a core and four corner posts, and the
 * whole of the next storey stands on that grid, so a post taken out low down is felt all the way up.
 */
export const pagoda: TowerDef = {
  id: 'pagoda',
  name: 'Pagoda of Five Winds',
  blurb: 'Five wide roofs, one on top of another. Whatever you do to one storey, the others hear about it.',
  modes: ['pull'],
  substeps: 1,
  yaw: 33,
  build(b) {
    b.plinth(0, 0, 12.6, 12.6, 0.6, 0, '#a9a294');
    b.plinth(0, 0, 11, 11, 1, 0, '#c4bdae');
    let y = 1, i = 0;
    const next = () => alt(i++) as typeof X | typeof Z; // every layer crosses the one below
    for (let s = 0; s < 5; s++) {
      const post = 3.75 - 0.35 * s, eave = 6.6 - 0.65 * s;
      for (let k = 0; k < 4; k++) {
        const ang = next();
        for (const cx of [-post, post]) for (const cz of [-post, post]) layer(b, y, { n: 2, w: 0.7, len: 1.42, ang, cx, cz, paint: RED });
        y = layer(b, y, { n: 3, len: 3.04, ang, paint: k === 1 ? GOLD : WALL, gold: s === 1 && k === 2 ? [1] : [] });
      }
      // rafters one way, then the other, then a smaller deck that the next storey starts on
      const inner = [-1.02, 0, 1.02], up = post - 0.35;
      y = beams(b, y, { ang: next(), at: [-post, ...inner, post], len: 2 * eave - 0.6, paint: ROOF[0] });
      y = beams(b, y, { ang: next(), at: [0.5 - eave, -post, ...inner, post, eave - 0.5], len: 2 * eave, paint: ROOF[1] });
      if (s % 2 === 0) for (const x of [-1, 1]) for (const z of [-1, 1]) crown(b, x * (eave - 0.5), y, z * (eave - 0.5), 0.6);
      y = beams(b, y, { ang: next(), at: s < 4 ? [-up, ...inner, up] : inner, len: s < 4 ? 2 * up + 1.8 : 4.4, paint: ROOF[2] });
    }
    for (let k = 0; k < 5; k++) y = layer(b, y, { n: 2, w: 0.8, len: 1.62, ang: next(), paint: k % 2 ? RED : GOLD });
    crown(b, 0, y, 0, 0.9);
  },
};

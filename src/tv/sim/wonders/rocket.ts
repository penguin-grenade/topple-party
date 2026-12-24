import type { TowerDef } from '../towers';
import { H, X, Z, alt, beams, crown, disc, layer, turned } from '../towerKit';

const RED = '#d8433b', WHITE = '#f6f7fb', DARK = '#3d4356', ORANGE = '#f0822e';

/**
 * A rocket on its own flames, narrowest just under the engine. Two boosters are strapped to it by
 * long ties that run right through all three, and the launch tower's two arms are pieces of the
 * rocket's own body, so rocket, boosters and launch tower all lean on each other.
 */
export const rocket: TowerDef = {
  id: 'rocket',
  name: 'Lift-Off',
  blurb: 'One second after launch: a rocket balanced on its flames, strapped to everything around it.',
  modes: ['pull'],
  substeps: 1,
  yaw: 26,
  build(b) {
    b.plinth(0.6, 0, 15.4, 9, 1, 0, '#8d93a3');
    b.plinth(-10.4, 0, 6.2, 6.2, 1, 0, '#6f7688');
    // smoke rolling out from under it (scenery)
    const puffs = [[2.4, 4.9, 2.6, 1.5, 0.3], [-1.7, 5.3, 3.2, 1.2, 0.9], [5.7, 4.3, 2.2, 1.25, 0.6], [-5, 4.2, 2, 1.6, 0.2], [2.2, -5, 3, 1.3, 0.5], [-2.2, -4.9, 2.4, 1.7, 1.1], [6.6, -3.8, 2.6, 1.15, 0.8], [8.6, 1.4, 2.4, 1.45, 0.4], [-5.4, -4.1, 2.3, 1.2, 0.7]];
    for (const [x, z, s, h, a] of puffs) b.plinth(x, z, s, s, h, a, h > 1.4 ? '#f7f8fc' : '#e2e5ee');
    const at = (i: number) => 1 + i * H;
    const eighth = (i: number) => (i % 4) * (Math.PI / 4);

    // ---- the rocket: smoke, fire, engine, body, nose. Every fourth layer runs along x.
    turned(b, at(0), [2.7, 2.6, 2.45, 2.25, 2.05, 1.85, 1.65], { paint: (i) => ['#d3d7e2', '#f5f6fa', '#e2472f', '#f0702e', '#f78f2f', '#fcb13a', '#ffe07a'][i] });
    const body = (i: number) => (i === 7 ? DARK : i === 18 || i === 19 || i === 27 ? RED : WHITE);
    const TIES = [8, 16], ARMS = [24, 28], NOSE = 30;
    for (let i = 7; i < NOSE; i++) {
      const y = at(i);
      if (TIES.includes(i)) {
        beams(b, y, { ang: X, at: [-1.53, 1.53], len: 2.6, paint: body(i) });
        beams(b, y, { ang: X, at: [-0.51, 0.51], len: 12.8, paint: DARK });
      } else if (ARMS.includes(i)) {
        beams(b, y, { ang: X, at: [-1.02, 1.02], len: 3.6, paint: body(i) });
        beams(b, y, { ang: X, at: [0], c: -5.2, len: 13.4, paint: ORANGE });
      } else if (i >= 9 && i <= 14) {
        // fins: long pieces straight through the body, with short ones between their tips
        const reach = [5.2, 0, 4.6, 0, 3.8, 0][i - 9];
        if (reach) {
          beams(b, y, { ang: Z, at: [-1.53, 1.53], len: 2.6, paint: body(i) });
          beams(b, y, { ang: Z, at: [-0.51, 0.51], len: 2 * reach, paint: RED });
        } else {
          beams(b, y, { ang: X, at: [-1.53, -0.51, 0.51, 1.53], len: 4.06, paint: body(i) });
          const next = [0, 4.6, 0, 3.8, 0, 0][i - 9];
          if (next) beams(b, y, { ang: X, at: [-next + 0.5, next - 0.5], len: 2.02, paint: RED });
        }
      } else disc(b, y, { r: 2.15, ang: eighth(i), paint: body(i), gold: i === 21 ? [1, 2] : [] });
    }
    crown(b, 0, turned(b, at(NOSE), [2.1, 2.0, 1.85, 1.65, 1.45, 1.2, 0.95, 0.7], { from: Math.PI / 2, paint: () => RED }), 0, 0.9);

    // ---- boosters
    for (const s of [-1, 1]) {
      const cx = s * 4.8;
      const r = (i: number) => [1.75, 1.65, 1.5, 1.4][i] ?? [1.5, 1.35, 1.1, 0.8][i - 18] ?? 1.55;
      for (let i = 0; i < 22; i++)
        if (!TIES.includes(i)) disc(b, at(i), { r: r(i), ang: eighth(i), cx, paint: i < 4 ? ['#f0702e', '#f78f2f', '#fcb13a', '#ffe07a'][i] : i === 4 ? DARK : i >= 18 ? RED : i === 12 ? RED : WHITE });
      crown(b, cx, at(22), 0, 0.8);
    }

    // ---- the launch tower: an open lattice, three pieces a layer but only two in every fourth
    const TOP = 33;
    for (let i = 0; i < TOP; i++) {
      const open = ARMS.includes(i) || i % 4 === 3;
      layer(b, at(i), { n: 3, w: 0.8, pitch: 1.4, len: 3.6, ang: alt(i), cx: -10.4, skip: open ? [1] : [], paint: i % 6 === 5 ? WHITE : ORANGE });
    }
    crown(b, -10.4, at(TOP), 0, 0.8);
    crown(b, -6.4, at(ARMS[1] + 1), 0, 0.8);
  },
};

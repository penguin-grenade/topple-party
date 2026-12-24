import type { TowerDef } from '../towers';
import { H, PIECE_H, alt, crown, layer } from '../towerKit';

const TRESTLES = 20;
const HUES = ['#e8433b', '#f08a3a', '#f6c33c', '#5cc05a', '#3f9fe0', '#7d5fd0', '#e06ab0'];
/** The height of each stretch of track, in layers. Always even, so it can take a layer's place. */
const TRACK = [20, 20, 18, 14, 10, 6, 4, 4, 6, 10, 12, 12, 10, 6, 4, 4, 6, 10, 14, 18];

/**
 * A ring of slim trestles. Every stretch of track is built into the trestle at each end of it, as
 * one of that trestle's own layers, so each trestle holds up two stretches of track and each
 * stretch steadies two trestles, all the way round.
 */
export const coaster: TowerDef = {
  id: 'coaster',
  name: 'The Vertigo Express',
  blurb: 'The trestles hold up the track, and the track holds up the trestles. The train is all crowns.',
  modes: ['pull'],
  substeps: 1,
  yaw: 26,
  build(b) {
    b.plinth(0, 0, 26, 18, 0.5, 0, '#8ccf5e');
    b.plinth(0, 0, 9, 4.6, 0.7, 0.2, '#58a8e0');
    // points evenly spaced along an oval
    const A = 11, B = 7.2, oval = (a: number): [number, number] => [A * Math.cos(a), B * Math.sin(a)];
    const steps = 2000, dist = [0];
    for (let k = 1; k <= steps; k++) {
      const [x0, z0] = oval(((k - 1) * 2 * Math.PI) / steps), [x1, z1] = oval((k * 2 * Math.PI) / steps);
      dist.push(dist[k - 1] + Math.hypot(x1 - x0, z1 - z0));
    }
    const pts = Array.from({ length: TRESTLES }, (_, k) => oval((dist.findIndex((d) => d >= (dist[steps] * k) / TRESTLES) * 2 * Math.PI) / steps));
    const at = (k: number) => pts[(k + TRESTLES) % TRESTLES], track = (k: number) => TRACK[(k + TRESTLES) % TRESTLES];
    const heading = (k: number) => Math.atan2(-(at(k + 1)[1] - at(k)[1]), at(k + 1)[0] - at(k)[0]);
    /** How far a stretch of track reaches past trestle k, whose other stretch is as high or not. */
    const reach = (k: number, level: boolean) => {
      if (!level) return 0.8; // right through it
      const turn = Math.abs(Math.sin((heading(k) - heading(k - 1)) / 2)); // half each, mitred where the track bends
      return -0.03 - 0.85 * turn;
    };
    for (let k = 0; k < TRESTLES; k++) {
      const [x, z] = at(k), [px, pz] = at(k - 1), [nx, nz] = at(k + 1);
      const along = Math.atan2(-(nz - pz), nx - px);
      const before = track(k - 1), after = track(k);
      for (let i = 0; i < Math.max(before, after); i++)
        if (i !== before && i !== after) layer(b, 0.5 + i * H, { n: 2, w: 0.8, len: 1.62, ang: along + alt(i), cx: x, cz: z, paint: i % 2 ? '#ffffff' : HUES[k % HUES.length] });
      // the stretch of track from this trestle to the next one
      const ang = heading(k), chord = Math.hypot(nx - x, nz - z);
      const e0 = reach(k, before === after), e1 = reach(k + 1, track(k + 1) === after);
      const mid = chord / 2 + (e1 - e0) / 2;
      const y = 0.5 + after * H, cx = x + ((nx - x) / chord) * mid, cz = z + ((nz - z) / chord) * mid;
      layer(b, y, { n: 2, w: 0.7, pitch: 0.92, len: chord + e0 + e1, ang, cx, cz, paint: '#c4313f' });
      if ([0, 1, 10, 11].includes(k)) for (const d of k < 2 ? [-0.7, 0.7] : [0]) crown(b, x + ((nx - x) / chord) * (chord / 2 + d), y + PIECE_H + 0.003, z + ((nz - z) / chord) * (chord / 2 + d), 0.8);
    }
  },
};

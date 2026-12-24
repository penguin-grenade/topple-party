import type { TowerDef } from '../towers';
import { H, X, Z, beams, crown, layer, span, spread } from '../towerKit';

const SKIN = ['#7a4fc0', '#8b5fd0', '#7a4fc0', '#6a42ad'], SUCKER = '#ff9ec7';
const HULL = ['#6b3f22', '#8d5831', '#9c6538'], DECK = '#d9b27a', TRIM = '#f0c04a', SAIL = '#fdf8ea', MAST = '#6d4326', FLAG = '#c9362f';

/**
 * A galleon lifted clean out of the sea. The four tentacles under it lean inwards, too far to stand
 * up by themselves: it is the ship lying across them that keeps them apart, and they keep the ship
 * up. Two more tentacles rear up at bow and stern on their own.
 */
export const kraken: TowerDef = {
  id: 'kraken',
  name: "The Kraken's Catch",
  blurb: 'Four leaning tentacles hold a galleon out of the sea, and only the galleon keeps them standing.',
  modes: ['pull'],
  substeps: 1,
  yaw: 30,
  build(b) {
    b.plinth(0, 0, 27, 13.4, 0.8, 0, '#2f86c9');
    const waves = [[-3, 5, 3.4, 1.2, 0.3], [4, -5.2, 3, 1.3, 0.5], [0.5, 4.4, 2.6, 0.9, -0.4], [9, 5.2, 3.2, 1.1, 0.2], [-9.6, -4.8, 3.2, 1.2, -0.3], [0, -3.4, 2.8, 1, 0.1], [8.8, 0.6, 2.4, 1, 0.6]];
    for (const [x, z, w, d, a] of waves) b.plinth(x, z, w, d, 0.92, a, '#58a8e0');

    // a tentacle: three pieces a layer, turning as it climbs, its middle following `path`
    const tentacle = (layers: number, first: number, path: (t: number) => [number, number], w: (i: number) => number = () => 0.95) => {
      const [fx, fz] = path(0);
      b.plinth(fx, fz, 4.2, 4.2, 1, 0.4, '#e8f4fc');
      let y = 1;
      for (let i = 0; i < layers; i++) {
        const [x, z] = path(i / (layers - 1));
        y = layer(b, y, { n: 3, w: w(i), len: span(3, w(i)), ang: first + (i * Math.PI) / 6, cx: x, cz: z, paint: (k) => (k === 0 ? SUCKER : SKIN[i % 4]) });
      }
      return y;
    };
    const ARMS = 13;
    let y = 1;
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) y = tentacle(ARMS, sx * sz > 0 ? 0 : Math.PI / 3, (t) => [sx * (5.8 + 0.4 * Math.sin(t * Math.PI) - 1.9 * t * t), sz * (3.5 + 0.3 * Math.sin(t * Math.PI) - 1.3 * t * t)]);
    for (const s of [-1, 1]) {
      const path = (t: number): [number, number] => [s * (11 + 0.75 * Math.sin(t * Math.PI * 1.6)), s * (-3.4 + 0.5 * Math.sin(t * Math.PI * 1.2))];
      const top = tentacle(20, 0, path, (i) => (i < 12 ? 0.95 : 0.95 - 0.045 * (i - 11)));
      const [x, z] = path(1);
      crown(b, x, top, z, 0.8);
    }

    // ---- the hull, wider and longer with every layer: planks along it, ribs across it
    // (the first pieces are the tentacles' tips, curled up round its sides)
    for (const x of [-3.9, 3.9]) {
      beams(b, y, { ang: Z, at: [x - 1.02, x, x + 1.02], len: 8.4, paint: (k) => SKIN[k] });
      beams(b, y + H, { ang: X, at: [-3.65, 3.65], c: x, len: 3.04, paint: SUCKER });
    }
    y += H;
    y = beams(b, y, { ang: X, at: [-1.02, 0, 1.02], c: 0.2, len: 11.4, paint: HULL[0] });
    y = beams(b, y, { ang: Z, at: spread(-5, 5.4, 9), len: 4.4, paint: HULL[1], gold: [1, 4, 7] });
    y = beams(b, y, { ang: X, at: spread(-2.04, 2.04, 5), c: 0.5, len: 13.4, paint: HULL[2] });
    y = beams(b, y, { ang: Z, at: spread(-5.8, 6.6, 10), len: 5.4, paint: HULL[1] });
    const STERN = -7;
    spread(-2.55, 2.55, 6).forEach((z) => {
      const len = [16, 15, 13.4][Math.round(Math.abs(z) / 1.02 - 0.5)];
      beams(b, y, { ang: X, at: [z], c: STERN + len / 2, len, paint: Math.abs(z) > 2 ? TRIM : DECK });
    });
    y += H;
    const deck = y;

    // ---- the stern castle, with lit windows
    const castle = [-6.4, -5.38, -4.36];
    y = beams(b, y, { ang: Z, at: castle, len: 5.6, paint: HULL[2] });
    y = beams(b, y, { ang: X, at: [-2.3, -0.8, 0.8, 2.3], c: -5.38, len: 3.04, paint: '#b5383a' });
    y = beams(b, y, { ang: Z, at: castle, len: 5.6, paint: HULL[1] });
    y = beams(b, y, { ang: X, at: [-2.3, -0.8, 0.8, 2.3], c: -5.38, len: 3.04, paint: '#b5383a', gold: [1, 2] });
    y = beams(b, y, { ang: Z, at: castle, len: 6, paint: TRIM });
    const poop = y;
    // ---- the forecastle, which holds down the bowsprit
    y = beams(b, deck, { ang: Z, at: [5, 6.02], len: 5.2, paint: HULL[2] });
    beams(b, y, { ang: X, at: [0], c: 7.5, len: 6.2, paint: MAST });
    y = beams(b, y, { ang: X, at: [-2, 2], c: 5.5, len: 2.6, paint: '#b5383a' });
    beams(b, y, { ang: Z, at: [4.9, 5.92], len: 5.2, paint: TRIM });

    // ---- masts: three boards to a sail, but only two spreaders between one sail and the next
    const mast = (x: number, y0: number, sails: number[][], foot = true) => {
      let my = y0;
      sails.forEach((sail, s) => {
        if (s || foot) my = layer(b, my, { n: 3, w: 0.6, len: 1.84, ang: Z, cx: x, paint: MAST });
        my = layer(b, my, { n: 2, w: 0.91, len: 1.84, ang: X, cx: x, paint: MAST });
        sail.forEach((len, i) => {
          my = layer(b, my, { n: 3, w: 0.6, len, ang: Z, cx: x, paint: SAIL });
          my = layer(b, my, { n: 2, w: 0.91, len: 1.84, h: 0.4, ang: X, cx: x, paint: i < sail.length - 1 ? SAIL : MAST });
        });
      });
      my = layer(b, my, { n: 1, len: 2.6, ang: Z, cx: x, paint: FLAG });
      crown(b, x, my, 0, 0.7);
    };
    mast(2.7, deck, [[6, 6, 5.6], [4.6, 4]]);
    mast(-1.3, deck, [[6.6, 6.6, 6.2, 5.6], [4.8, 4.2]]);
    mast(-5.38, poop, [[4.6, 4]], false);
  },
};

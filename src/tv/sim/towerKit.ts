// The pieces towers are made from: straight layers, single pieces, round layers, columns and crowns.
// Every helper lays blocks with their bottom at `y` and returns the height of the next layer.

import type { Builder } from './levels';

export const PIECE_H = 0.6;
const GAP = 0.003; // Builder.box() leaves this gap under every block
export const PITCH = 1.02; // centre-to-centre spacing of side-by-side pieces (1 wide + 0.02 gap)
const AIR = PITCH - 1;
export const X = 0;
export const Z = Math.PI / 2;
/** height of one layer */
export const H = GAP + PIECE_H;
export const alt = (i: number) => (i % 2 ? Z : X);

/** Full-width span of n pieces of width w side by side. */
export const span = (n: number, w = 1) => n * w + (n - 1) * AIR;

/** Paint for piece k of a layer: one colour for all of them, or a choice per piece. */
export type Paint = string | ((k: number) => string | null) | null;
const dip = (b: Builder, paint: Paint | undefined, k: number) => {
  if (paint !== undefined) b.color = typeof paint === 'function' ? paint(k) : paint;
};
/** Run `fn` with the brush set to `paint` (when given), and put the old colour back afterwards. */
function painted<T>(b: Builder, fn: () => T): T {
  const was = b.color;
  const r = fn();
  b.color = was;
  return r;
}

export interface LayerOpts {
  /** number of side-by-side pieces */
  n: number;
  /** piece length */
  len: number;
  /** direction the pieces run: 0 = along x, PI/2 = along z, anything else for twisted towers */
  ang?: number;
  cx?: number;
  cz?: number;
  pitch?: number;
  /** piece width (default 1) and height (default 0.6) */
  w?: number;
  h?: number;
  /** slots (0..n-1) left empty */
  skip?: number[];
  /** slide pieces along their length (one value, or one per slot) */
  shift?: number | number[];
  /** slots made of gold (worth a bonus when pulled out) */
  gold?: number[];
  paint?: Paint;
}

/** One layer of parallel pieces with its bottom at `y`. Returns the layer's top. */
export function layer(b: Builder, y: number, o: LayerOpts): number {
  const ang = o.ang ?? X;
  // rotY = ang turns local +x into (cos, 0, -sin); local +z (the side-by-side direction) into (sin, 0, cos)
  const ax = Math.cos(ang), az = -Math.sin(ang);
  const px = Math.sin(ang), pz = Math.cos(ang);
  const w = o.w ?? 1, h = o.h ?? PIECE_H;
  const pitch = o.pitch ?? w + AIR;
  return painted(b, () => {
    for (let k = 0; k < o.n; k++) {
      if (o.skip?.includes(k)) continue;
      dip(b, o.paint, k);
      const off = (k - (o.n - 1) / 2) * pitch;
      const sh = Array.isArray(o.shift) ? o.shift[k] ?? 0 : o.shift ?? 0;
      b.box(o.gold?.includes(k) ? 'jgold' : 'jenga', (o.cx ?? 0) + px * off + ax * sh, y, (o.cz ?? 0) + pz * off + az * sh, o.len, h, w, ang);
    }
    return y + GAP + h;
  });
}

export interface BeamOpts {
  ang: typeof X | typeof Z;
  /** where each piece lies: the z of X pieces, the x of Z pieces */
  at: number[];
  /** the middle of the pieces along their length: the x of X pieces, the z of Z pieces */
  c?: number;
  len: number;
  w?: number;
  h?: number;
  gold?: number[];
  paint?: Paint;
}

/** Parallel pieces wherever you want them, for frames, decks and rafters. */
export function beams(b: Builder, y: number, o: BeamOpts): number {
  const h = o.h ?? PIECE_H, c = o.c ?? 0;
  return painted(b, () => {
    o.at.forEach((v, k) => {
      dip(b, o.paint, k);
      const type = o.gold?.includes(k) ? 'jgold' : 'jenga';
      if (o.ang === X) b.box(type, c, y, v, o.len, h, o.w ?? 1, X);
      else b.box(type, v, y, c, o.len, h, o.w ?? 1, Z);
    });
    return y + GAP + h;
  });
}

/** `n` evenly spaced positions from a to b, ends included. */
export const spread = (a: number, b: number, n: number) => Array.from({ length: n }, (_, k) => (n === 1 ? (a + b) / 2 : a + ((b - a) * k) / (n - 1)));

/** A single piece centred at (x, z) with its bottom at `y`. Returns the top of its layer. */
export function piece(b: Builder, x: number, y: number, z: number, len: number, ang = X, gold = false): number {
  b.box(gold ? 'jgold' : 'jenga', x, y, z, len, PIECE_H, 1, ang);
  return y + H;
}

/**
 * Pieces side by side, starting flush with `from` and adding more toward `to` while they fit.
 * X pieces (running along x) are laid out across z, centred on x = `at`; Z pieces across x, centred
 * on z = `at`. Returns how far the last piece reaches (its outer edge).
 */
export function fill(b: Builder, y: number, o: { ang: number; from: number; to: number; at: number; len: number; gold?: number[] }): number {
  const dir = Math.sign(o.to - o.from) || 1;
  let edge = o.from;
  for (let k = 0; ; k++) {
    const c = o.from + dir * (0.5 + k * PITCH);
    if ((c + dir * 0.5 - o.to) * dir > 0.011) break;
    const gold = o.gold?.includes(k) ?? false;
    if (o.ang === X) piece(b, o.at, y, c, o.len, X, gold);
    else piece(b, c, y, o.at, o.len, Z, gold);
    edge = c + dir * 0.5;
  }
  return edge;
}

export interface DiscOpts {
  /** radius of the circle the layer fills */
  r: number;
  ang?: number;
  cx?: number;
  cz?: number;
  /** piece width (default 1) */
  w?: number;
  /** slots left empty, counted across the disc */
  skip?: number[];
  gold?: number[];
  paint?: Paint;
}

/** How many pieces of width w a disc() of radius r is made of. */
export const discCount = (r: number, w = 1) => Math.max(1, Math.round((2 * r) / (w + AIR)));

/**
 * A round layer: side-by-side pieces, each cut to the length of the circle where it lies. Turn each
 * layer a little further than the last and the result reads as round from every side.
 */
export function disc(b: Builder, y: number, o: DiscOpts): number {
  const w = o.w ?? 1;
  const n = discCount(o.r, w);
  const ang = o.ang ?? X;
  const px = Math.sin(ang), pz = Math.cos(ang);
  return painted(b, () => {
    for (let k = 0; k < n; k++) {
      if (o.skip?.includes(k)) continue;
      dip(b, o.paint, k);
      const off = (k - (n - 1) / 2) * (w + AIR);
      // the chord halfway between the piece's middle and its outer edge looks the roundest
      const at = Math.min(o.r * 0.94, Math.abs(off) + w * 0.25);
      // whole tenths of a unit, so layers share piece sizes (one draw call per size)
      const len = Math.max(w * 1.05, Math.round(20 * Math.sqrt(o.r * o.r - at * at)) / 10);
      b.box(o.gold?.includes(k) ? 'jgold' : 'jenga', (o.cx ?? 0) + px * off, y, (o.cz ?? 0) + pz * off, len, PIECE_H, w, ang);
    }
    return y + H;
  });
}

export interface TurnedOpts {
  cx?: number;
  cz?: number;
  w?: number;
  /** how far each layer is turned past the one below (default an eighth of a turn) */
  turn?: number;
  /** direction of the first layer */
  from?: number;
  /** paint for each layer */
  paint?: (layer: number) => Paint;
  /** gold pieces, as [layer, piece] */
  gold?: [number, number][];
  /** pieces left out of a layer */
  skip?: (layer: number) => number[];
}

/** Round layers on top of each other, like something turned on a lathe: one radius per layer. */
export function turned(b: Builder, y: number, radii: number[], o: TurnedOpts = {}): number {
  radii.forEach((r, i) => {
    y = disc(b, y, {
      r,
      w: o.w,
      ang: (o.from ?? 0) + i * (o.turn ?? Math.PI / 4),
      cx: o.cx,
      cz: o.cz,
      paint: o.paint?.(i),
      gold: o.gold?.filter(([l]) => l === i).map(([, k]) => k),
      skip: o.skip?.(i),
    });
  });
  return y;
}

/** A small upright post (candle, finial, chimney): `s` square and `h` tall. Returns its top. */
export function post(b: Builder, x: number, y: number, z: number, s = 0.8, h = 1.2, ang = X, paint?: string): number {
  return painted(b, () => {
    dip(b, paint, 0);
    // a hair longer than it is wide, so it knows which way it slides
    b.box('jenga', x, y, z, s * 1.02, h, s, ang);
    return y + GAP + h;
  });
}

/** A straight column: `layers` layers of n pieces, crossing at right angles. Returns its top. */
export function column(b: Builder, x: number, y: number, z: number, layers: number, o: { n?: number; w?: number; len?: number; turn?: number; first?: number; paint?: Paint; gold?: [number, number][] } = {}): number {
  const n = o.n ?? 3, w = o.w ?? 1;
  const len = o.len ?? span(n, w);
  for (let i = 0; i < layers; i++)
    y = layer(b, y, { n, w, len, ang: (o.turn ?? 0) + alt(i + (o.first ?? 0)), cx: x, cz: z, paint: o.paint, gold: o.gold?.filter(([l]) => l === i).map(([, k]) => k) });
  return y;
}

export function crown(b: Builder, x: number, y: number, z: number, s = 1): number {
  return b.box('crown', x, y, z, s, s, s);
}

// Tower Pull rules shared by the game mode and the headless tower tests, so both agree on what
// counts as "pulled out" and "toppled".

import { pos, type Entity, type Sim, type V3 } from './sim';
import { footprintsOverlap } from './towerFile';

/** Pieces a player can grab. */
export const isPiece = (e: Entity) => (e.type === 'jenga' || e.type === 'jgold') && !e.gone;

/** Length of a piece (its long horizontal side). */
export const pieceLength = (e: Entity) => Math.max(e.size.x, e.size.z);

type Quat = V3 & { w: number };
/** `v` rotated by `q`, or by its inverse. */
function rotate(q: Quat, v: V3, inverse = false): V3 {
  const s = inverse ? -1 : 1, x = s * q.x, y = s * q.y, z = s * q.z;
  // v' = v + 2w(q×v) + 2 q×(q×v)
  const cx = y * v.z - z * v.y, cy = z * v.x - x * v.z, cz = x * v.y - y * v.x;
  return { x: v.x + 2 * (q.w * cx + y * cz - z * cy), y: v.y + 2 * (q.w * cy + z * cx - x * cz), z: v.z + 2 * (q.w * cz + x * cy - y * cx) };
}

/** World-space horizontal unit vector along the piece's length, from its current rotation. */
export function pieceAxis(e: Entity): V3 {
  const { x, z } = rotate(e.body.rotation(), e.size.x >= e.size.z ? { x: 1, y: 0, z: 0 } : { x: 0, y: 0, z: 1 });
  const l = Math.hypot(x, z) || 1;
  return { x: x / l, y: 0, z: z / l };
}

/** How far a piece has slid along `axis` from where it was built (signed). */
export function outDistance(e: Entity, axis: V3): number {
  const p = pos(e);
  return (p.x - e.home.x) * axis.x + (p.z - e.home.z) * axis.z;
}

/** Slide distance at which a piece counts as out (and is lifted away). */
export const outThreshold = (e: Entity) => 0.72 * pieceLength(e);

/**
 * How much tower stands on each piece of a freshly built tower: the height of the pieces stacked on
 * it, whether they rest on it directly or on others that do.
 */
export function towerAbove(ents: Entity[]): Map<Entity, number> {
  const boxes = ents
    .filter(isPiece)
    .map((e) => {
      const p = pos(e), h = e.size.y / 2;
      return { e, x: p.x, z: p.z, hl: e.size.x / 2, hw: e.size.z / 2, ax: Math.cos(e.rotY), az: -Math.sin(e.rotY), bottom: p.y - h, top: p.y + h, highest: p.y + h };
    })
    .sort((a, b) => b.bottom - a.bottom);
  boxes.forEach((a, i) => {
    // whatever rests on `a` is higher up, so it has been through here already
    for (let k = 0; k < i; k++) {
      const b = boxes[k];
      if (b.highest > a.highest && Math.abs(b.bottom - a.top) < 0.05 && footprintsOverlap(a, b, 0.05)) a.highest = b.highest;
    }
  });
  return new Map(boxes.map((b) => [b.e, b.highest - b.top]));
}

/** How much a thumb movement of 1 moves the grab target: longer pieces need to travel further. */
export const pullReach = (e: Entity) => 2.6 * Math.max(1, pieceLength(e) / 3);

/** Where something was at the start of a turn, which way it was turned, and the blocks it stood on. */
export interface Pose {
  p: V3;
  q: Quat;
  on: Entity[];
}
export const snapshotOf = (sim: Sim): Map<Entity, Pose> => new Map(sim.blocks().map((e) => [e, { p: pos(e), q: e.body.rotation(), on: sim.under(e) }]));

/** How level something is: 1 = flat, 0 = on its side (the y component of its own up axis). */
const levelness = (q: Quat) => 1 - 2 * (q.x * q.x + q.z * q.z);

/** A piece has fallen once it drops most of a layer or tips well over. Sliding sideways doesn't count. */
export const FALL_DROP = 0.45;
const TIP_UP = 0.8; // about 37 degrees
const CROWN_TIP_UP = 0.7;
/**
 * Riding down on whatever it stands on doesn't count either, up to this far. When something wide
 * rocks a little, its rim dips by more than a layer without anything on it falling.
 */
const RIDE_DROP = 1.2;

/** A test for what has fallen since `snapshot`. It looks at each block once, so make a new one for each frame. */
function fallTest(snapshot: Map<Entity, Pose>): (e: Entity) => boolean {
  const known = new Map<Entity, boolean>();
  /** Is `e` still about where `under`, which it stood on, has carried it? */
  const rides = (e: Entity, was: Pose, under: Entity) => {
    const u = snapshot.get(under)!;
    const at = rotate(under.body.rotation(), rotate(u.q, { x: was.p.x - u.p.x, y: was.p.y - u.p.y, z: was.p.z - u.p.z }, true));
    return pos(under).y + at.y - pos(e).y <= FALL_DROP;
  };
  const look = (e: Entity): boolean => {
    const was = snapshot.get(e);
    if (!was || e.gone) return true; // pulled out, cleared away, or off the island entirely
    if (levelness(e.body.rotation()) < Math.min(e.type === 'crown' ? CROWN_TIP_UP : TIP_UP, levelness(was.q) - 0.1)) return true;
    const drop = was.p.y - pos(e).y;
    return drop > FALL_DROP && (drop > RIDE_DROP || !was.on.some((under) => !fell(under) && rides(e, was, under)));
  };
  const fell = (e: Entity): boolean => {
    let f = known.get(e);
    if (f === undefined) known.set(e, (f = look(e)));
    return f;
  };
  return fell;
}

/** Pieces (not crowns) that have fallen since `snapshot`, skipping any in `skip`. */
export function fallenPieces(snapshot: Map<Entity, Pose>, skip?: Set<Entity>): Entity[] {
  const fell = fallTest(snapshot);
  return [...snapshot.keys()].filter((e) => e.type !== 'crown' && !skip?.has(e) && fell(e));
}

/** The first crown that has fallen since `snapshot` (that ends the tower), or null. */
export function fallenCrown(snapshot: Map<Entity, Pose>): Entity | null {
  const fell = fallTest(snapshot);
  for (const e of snapshot.keys()) if (e.type === 'crown' && fell(e)) return e;
  return null;
}

/** Points lost for knocking other pieces down on a turn (the tower keeps going unless a crown fell). */
export const spillPenalty = (fell: number) => Math.min(15, 5 * fell);

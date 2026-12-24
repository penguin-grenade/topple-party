// Quick checks of things that broke once: hostile or oversized input, and Tower Pull's bookkeeping
// between towers. No browser needed: the game around the mode is faked.
import assert from 'node:assert/strict';
import { esc } from '../src/shared/html';
import { messageJoiner, splitMessage } from '../src/shared/net';
import { cleanName } from '../src/shared/protocol';
import { PullMode } from '../src/tv/modes';
import type { Game, Player } from '../src/tv/game';
import { buildLevel } from '../src/tv/sim/levels';
import { fallenCrown, fallenPieces, snapshotOf } from '../src/tv/sim/pull';
import { Sim, initPhysics, pos } from '../src/tv/sim/sim';

const tests: [string, () => void | Promise<void>][] = [
  ['text from outside is escaped', () => {
    assert.equal(esc('<img src=x onerror="a(\'&\')">'), '&lt;img src=x onerror=&quot;a(&#39;&amp;&#39;)&quot;&gt;');
  }],
  ['a name that is not text becomes a default name', () => {
    for (const n of [undefined, null, 7, {}, [], '  <> ']) assert.equal(cleanName(n), 'Player');
    assert.equal(cleanName(' Ann <b>'), 'Ann b');
  }],
  ['short messages are sent as they are', () => {
    const m = { t: 'aim', x: 0.5, y: 0.25 };
    assert.deepEqual(splitMessage(m), [m]);
    assert.equal(messageJoiner()(m), m);
  }],
  ['a 400 KB message fits the channel in parts and comes back whole', () => {
    const m = { t: 'host', a: 'tower-json', json: JSON.stringify({ q: '"é"'.repeat(80_000) }) };
    const parts = splitMessage(m);
    assert.ok(parts.length > 1);
    // PeerJS's JSON channel refuses 16300 bytes and up
    for (const p of parts) assert.ok(new TextEncoder().encode(JSON.stringify(p)).length < 16_000);
    const join = messageJoiner();
    const got = parts.map(join).filter((x) => x !== undefined);
    assert.deepEqual(got, [m]);
  }],
  ['broken parts are dropped without upsetting the next message', () => {
    const join = messageJoiner();
    const a = splitMessage({ t: 'x', s: 'a'.repeat(9000) }), b = splitMessage({ t: 'y', s: 'b'.repeat(9000) });
    assert.equal(join(a[0]), undefined);
    assert.equal(join(a[2]), undefined); // a[1] went missing
    assert.equal(join({ t: 'part', id: 1, i: 0, n: 1e9, s: '' }), undefined);
    assert.deepEqual(b.map(join).at(-1), { t: 'y', s: 'b'.repeat(9000) });
  }],
  ['riding down on a board that rocks is not falling, but coming off it is', async () => {
    await initPhysics();
    const sim = new Sim();
    sim.load(buildLevel({ id: 'rock', name: 'Rock', blurb: '', modes: ['pull'], build(b) {
      const top = b.box('jenga', 0, b.plinth(0, 0, 4, 4, 1), 0, 3, 0.6, 3);
      const board = b.box('jenga', 0, top, 0, 16, 0.6, 1);
      for (const x of [-7, 7]) b.box('crown', x, board, 0);
    } }, 1), { autoScore: false });
    sim.settle(60);
    const [, board, left, right] = sim.blocks();
    const start = snapshotOf(sim), b0 = pos(board);
    assert.deepEqual([start.get(board)!.on.length, start.get(left)!.on], [1, [board]]);
    /** Tilt the board by `deg` about its middle and take the crowns along, the right one `off` below its place. */
    const rock = (deg: number, off = 0) => {
      const a = (-deg * Math.PI) / 180, q = { x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) };
      for (const e of [board, left, right]) {
        const p = start.get(e)!.p, x = p.x - b0.x, y = p.y - b0.y;
        e.body.setTranslation({ x: b0.x + x * Math.cos(a) - y * Math.sin(a), y: b0.y + x * Math.sin(a) + y * Math.cos(a) - (e === right ? off : 0), z: p.z }, false);
        e.body.setRotation(q, false);
      }
      return right.home.y - pos(right).y;
    };
    assert.ok(rock(6) > 0.6);
    assert.deepEqual([fallenCrown(start), fallenPieces(start)], [null, []]);
    rock(6, 0.6);
    assert.equal(fallenCrown(start), right);
    assert.ok(rock(15) > 1.5); // that is no rocking any more
    assert.equal(fallenCrown(start), right);
    rock(0);
    sim.remove(board); // whatever it stood on is gone
    right.body.setTranslation({ ...pos(right), y: pos(right).y - 0.6 }, false);
    assert.equal(fallenCrown(start), right);
  }],
  ['leaving at the start of a new tower does not topple it', async () => {
    await initPhysics();
    const nothing: any = new Proxy(() => nothing, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : nothing), set: () => true });
    const player = (id: number) => ({ id, seat: id, name: `P${id}`, color: '#fff', connected: true, score: 0, aim: { x: 0, y: 0 }, aimShown: { x: 9, y: 9 } }) as unknown as Player;
    const sim = new Sim();
    const game = {
      sim, renderer: nothing, hud: nothing, sfx: nothing, players: [player(0), player(1)], rounds: 2, towerStart: 0,
      loadLevel: (spec: any, opts: any) => sim.load(spec, opts),
      pick: () => null, buzz() {}, pushViews() {}, finishGame() {},
      award: (p: Player, n: number) => (p.score += n),
    };
    const mode = new PullMode(game as unknown as Game) as any;
    const until = (phase: string) => {
      for (let i = 0; i < 1200 && mode.phase !== phase; i++) {
        sim.step();
        mode.update(1 / 60);
      }
      assert.equal(mode.phase, phase);
    };
    mode.start();
    until('turn');
    const crown = sim.blocks().find((e) => e.type === 'crown')!;
    sim.remove(crown); // as if it went over the edge
    until('toppled');
    until('build');
    until('intro');
    const before = game.players.map((p) => p.score);
    mode.active.connected = false;
    mode.onLeave(mode.active);
    until('result');
    assert.deepEqual(game.players.map((p) => p.score), before);
  }],
];

for (const [name, fn] of tests) {
  try {
    await fn();
    console.log(`ok   ${name}`);
  } catch (e) {
    console.log(`FAIL ${name}\n${(e as Error).stack}`);
    process.exitCode = 1;
  }
}

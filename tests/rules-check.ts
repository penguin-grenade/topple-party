// Quick checks of things that broke once: hostile or oversized input, and Tower Pull's bookkeeping
// between towers. No browser needed: the game around the mode is faked.
import assert from 'node:assert/strict';
import { esc } from '../src/shared/html';
import { messageJoiner, splitMessage } from '../src/shared/net';
import { cleanName } from '../src/shared/protocol';
import { PullMode } from '../src/tv/modes';
import type { Game, Player } from '../src/tv/game';
import { Sim, initPhysics } from '../src/tv/sim/sim';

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
    mode.topple();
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

import { esc } from '../shared/html';
import type { PadView } from '../shared/protocol';
import type { Game, Player } from './game';
import { BLOCK_TYPES, isPrize, type BlockType } from './sim/blocks';
import { buildLevel, levelsFor, PRACTICE, type LevelDef } from './sim/levels';
import { TOWERS, TOWER_CONTACT_HZ, frameTower, type TowerDef } from './sim/towers';
import { isPiece, pieceAxis, pieceLength, outDistance, outThreshold, pullReach, snapshotOf, fallenPieces, fallenCrown, spillPenalty, towerAbove, type Pose } from './sim/pull';
import * as THREE from 'three';
import { pos, type Entity, type SimEvent, type V3 } from './sim/sim';

export type PadPart = Pick<PadView, 'screen' | 'title' | 'sub' | 'control' | 'ammo' | 'camera'>;
export interface HudPart {
  left: string;
  center: string;
  sub?: string;
  urgent?: boolean;
  showJoin?: boolean;
  /** put `center` under `left` instead, clear of whatever stands in the middle of the picture */
  aside?: boolean;
}
export type ScoreEvent = Extract<SimEvent, { e: 'score' }>;

export abstract class Mode {
  finished = false;
  constructor(protected game: Game) {}
  abstract start(): void;
  abstract update(dt: number): void;
  abstract view(p: Player): PadPart;
  abstract hud(): HudPart;
  canThrow(_p: Player): boolean {
    return false;
  }
  cooldown(_p: Player): number {
    return 0.75;
  }
  onThrow(_p: Player): void {}
  /** Decide who gets points for a knocked-off block. */
  onScore(ev: ScoreEvent): { player: Player | null; points: number } | null {
    return { player: this.game.byId(ev.player), points: ev.points };
  }
  onGrab(_p: Player, _x: number, _y: number): void {}
  onPull(_p: Player, _d: number, _s: number): void {}
  onRelease(_p: Player): void {}
  onCamera(_p: Player, _dx: number, _dy: number, _dz: number): void {}
  onJoin(_p: Player): void {}
  onLeave(_p: Player): void {}
  reticleVisible(p: Player): boolean {
    return this.canThrow(p);
  }
  activeId(): number | null {
    return null;
  }
  dispose(): void {}
}

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
function pickLevels(defs: LevelDef[], n: number): LevelDef[] {
  const out: LevelDef[] = [];
  while (out.length < n) out.push(...shuffle(defs));
  return out.slice(0, n);
}
const seed = () => Math.floor(Math.random() * 1e9);

// =============================================================================== Lobby practice
/** The part of the picture the lobby's panels and player chips leave free (see frameTower). */
const LOBBY_ROOM = { side: 0.34, up: 0.9, down: 0.72 };

/** Something to look at, and to throw at, while everyone joins. For Tower Pull it's the tower picked to start with. */
export class PracticeMode extends Mode {
  private idleT = 0;
  /** what stands on the island, what was picked last, and how long ago that was */
  private shown: LevelDef = PRACTICE;
  private wanted: LevelDef = PRACTICE;
  private wantedT = 0;
  /** a tower has had balls thrown at it */
  private hit = false;

  private picked(): LevelDef {
    return this.game.selMode === 'pull' ? TOWERS[this.game.towerStart] : PRACTICE;
  }
  start() {
    const g = this.game;
    const def = (this.shown = this.wanted = this.picked());
    const spec = buildLevel(def, seed());
    if (def !== PRACTICE) spec.cam = frameTower(spec, (def as TowerDef).yaw, LOBBY_ROOM).cam;
    g.loadLevel(spec, def === PRACTICE ? {} : { autoScore: false, contactHz: TOWER_CONTACT_HZ });
    if (def !== PRACTICE) g.sim.settle(1); // wake it all at once, or it slumps (see settle)
    this.idleT = 0;
    this.hit = false;
  }
  update(dt: number) {
    // follow the picker, but only once it rests: building a big tower takes a TV a moment
    const want = this.picked();
    if (want !== this.wanted) {
      this.wanted = want;
      this.wantedT = 0;
    }
    this.wantedT += dt;
    if (want !== this.shown) {
      if (this.wantedT > 0.3) this.start();
      return;
    }
    const sim = this.game.sim;
    const left = sim.blocks().filter((b) => !b.scored);
    let again: boolean;
    if (want === PRACTICE) again = (left.length <= 4 || sim.time > 120) && sim.settled();
    else {
      // a tower goes back up once the last ball has rolled away
      const balls = sim.ents.some((e) => e.kind === 'ball' && !e.gone);
      this.hit ||= balls;
      again = this.hit && !balls;
    }
    this.idleT = again ? this.idleT + dt : 0;
    if (this.idleT > 2) {
      for (const b of left.slice(0, 40)) this.game.renderer.fx.poof(pos(b), '#ffffff', 3);
      this.start();
      this.game.sfx.pop();
    }
  }
  canThrow() {
    return true;
  }
  cooldown() {
    return 0.6;
  }
  onScore(ev: ScoreEvent) {
    return { player: this.game.byId(ev.player), points: 0 };
  }
  view(p: Player): PadPart {
    const host = this.game.host();
    return {
      screen: 'lobby',
      control: 'throw',
      title: "You're in!",
      sub:
        host === p
          ? "You're the host: pick a mode and start. Practice throws meanwhile!"
          : `Waiting for ${host?.name ?? 'the host'} to start. Practice throws meanwhile!`,
    };
  }
  hud(): HudPart {
    return { left: '', center: '' };
  }
}

// =============================================================================== Blast Party
export class BlastMode extends Mode {
  private levels: LevelDef[] = [];
  private idx = -1;
  private phase: 'intro' | 'play' | 'outro' = 'intro';
  private t = 0;
  private timeLeft = 60;
  private clearT = 0;
  private lastBeep = 99;
  private startScores = new Map<number, number>();
  private endText = '';

  start() {
    this.levels = pickLevels(levelsFor('blast'), this.game.rounds);
    this.next();
  }
  private next() {
    this.idx++;
    if (this.idx >= this.levels.length) {
      this.finished = true;
      this.game.finishGame();
      return;
    }
    const spec = buildLevel(this.levels[this.idx], seed());
    this.game.loadLevel(spec);
    this.phase = 'intro';
    this.t = 0;
    this.timeLeft = spec.time;
    this.clearT = 0;
    this.lastBeep = 99;
    this.startScores = new Map(this.game.players.map((p) => [p.id, p.score]));
    this.game.hud.banner(spec.name, spec.blurb, '#ffd23f', 2600);
    this.game.pushViews();
  }
  update(dt: number) {
    this.t += dt;
    const g = this.game;
    if (this.phase === 'intro' && this.t > 2.8) {
      this.phase = 'play';
      this.t = 0;
      g.hud.banner('GO!', '', '#6cff8f', 900);
      g.sfx.countdown(true);
      g.pushViews();
    } else if (this.phase === 'play') {
      this.timeLeft -= dt;
      const s = Math.ceil(this.timeLeft);
      if (s <= 5 && s >= 1 && s !== this.lastBeep) {
        this.lastBeep = s;
        g.sfx.countdown(false);
      }
      const prizesLeft = g.sim.blocks().some((b) => !b.scored && isPrize(b.type as BlockType));
      if (!prizesLeft) this.clearT += dt;
      if (this.timeLeft <= 0) this.end("TIME'S UP!");
      else if (this.clearT > 1.8) this.end('CLEARED!');
    } else if (this.phase === 'outro' && this.t > 4.2) {
      this.next();
    }
  }
  private end(text: string) {
    this.phase = 'outro';
    this.t = 0;
    this.endText = text;
    const g = this.game;
    let best: Player | null = null;
    let bestPts = 0;
    for (const p of g.players) {
      const d = p.score - (this.startScores.get(p.id) ?? 0);
      if (d > bestPts) {
        bestPts = d;
        best = p;
      }
    }
    g.hud.banner(text, best ? `<span style="color:${best.color}">${best.name}</span> scored the most: +${bestPts}` : 'Nobody scored this time!', '#ffffff', 3800);
    g.sfx.countdown(true);
    g.pushViews();
  }
  canThrow() {
    return this.phase === 'play';
  }
  onScore(ev: ScoreEvent) {
    if (this.phase === 'play' || (this.phase === 'outro' && this.t < 2)) return { player: this.game.byId(ev.player), points: ev.points };
    return null;
  }
  view(p: Player): PadPart {
    const L = this.levels[this.idx];
    if (this.phase === 'play') return { screen: 'play', control: 'throw', title: 'Knock blocks off!', sub: 'Gold 10 · Gem 25 · Skull −10' };
    if (this.phase === 'intro') return { screen: 'wait', control: 'none', title: L?.name ?? '', sub: 'Get ready…' };
    void p;
    return { screen: 'wait', control: 'none', title: this.endText, sub: 'Next level coming up' };
  }
  hud(): HudPart {
    const L = this.levels[this.idx];
    return {
      left: `<b>Level ${this.idx + 1}/${this.levels.length}</b> · ${L?.name ?? ''}`,
      center: this.phase === 'play' ? String(Math.max(0, Math.ceil(this.timeLeft))) : this.phase === 'intro' ? 'Get ready' : '',
      sub: this.phase === 'play' ? 'seconds' : '',
      urgent: this.phase === 'play' && this.timeLeft < 10,
      showJoin: true,
    };
  }
}

// =============================================================================== Best Shot (turns)
/** seconds a player has to throw their three balls */
const SHOT_TIME = 30;

export class BestShotMode extends Mode {
  private levels: LevelDef[] = [];
  private round = -1;
  private order: number[] = [];
  private turnIdx = -1;
  private active: Player | null = null;
  private phase: 'intro' | 'turn' | 'settle' | 'turnEnd' | 'roundEnd' = 'intro';
  private t = 0;
  private balls = 3;
  private turnScore = 0;
  private levelSeed = 0;
  private roundScores = new Map<number, number>();

  start() {
    this.levels = pickLevels(levelsFor('best'), this.game.rounds);
    this.nextRound();
  }
  private nextRound() {
    this.round++;
    if (this.round >= this.levels.length) {
      this.finished = true;
      this.game.finishGame();
      return;
    }
    this.levelSeed = seed();
    this.order = this.game.players.filter((p) => p.connected).sort((a, b) => a.seat - b.seat).map((p) => p.id);
    this.roundScores = new Map();
    this.turnIdx = -1;
    this.nextTurn();
  }
  private nextTurn() {
    const g = this.game;
    do this.turnIdx++;
    while (this.turnIdx < this.order.length && !g.byId(this.order[this.turnIdx])?.connected);
    if (this.turnIdx >= this.order.length) {
      this.roundEnd();
      return;
    }
    this.active = g.byId(this.order[this.turnIdx]);
    const def = this.levels[this.round];
    g.loadLevel(buildLevel(def, this.levelSeed));
    this.balls = 3;
    this.turnScore = 0;
    this.phase = 'intro';
    this.t = 0;
    const a = this.active!;
    g.hud.banner(`${a.name}'s turn`, `Round ${this.round + 1}: ${def.name} — 3 balls`, a.color, 2200);
    g.buzz(a, [60, 60, 60]);
    g.pushViews();
  }
  private roundEnd() {
    const g = this.game;
    this.phase = 'roundEnd';
    this.t = 0;
    this.active = null;
    let best: Player | null = null, bestPts = -1;
    for (const [id, pts] of this.roundScores) {
      if (pts > bestPts) {
        bestPts = pts;
        best = g.byId(id);
      }
    }
    g.hud.banner('Round over!', best && bestPts > 0 ? `Best shot: <span style="color:${best.color}">${best.name}</span> +${bestPts}` : '', '#ffd23f', 3600);
    g.pushViews();
  }
  update(dt: number) {
    this.t += dt;
    const g = this.game;
    switch (this.phase) {
      case 'intro':
        if (this.t > 2.3) {
          this.phase = 'turn';
          this.t = 0;
          g.pushViews();
        }
        break;
      case 'turn':
        if (this.balls <= 0 || this.t > SHOT_TIME) {
          this.phase = 'settle';
          this.t = 0;
          g.pushViews();
        }
        break;
      case 'settle':
        if ((this.t > 1.8 && g.sim.settled()) || this.t > 6) {
          this.phase = 'turnEnd';
          this.t = 0;
          const a = this.active;
          if (a) {
            this.roundScores.set(a.id, (this.roundScores.get(a.id) ?? 0) + this.turnScore);
            g.hud.banner(this.turnScore > 0 ? `+${this.turnScore}` : 'No points', a.name, a.color, 1900);
          }
          g.pushViews();
        }
        break;
      case 'turnEnd':
        if (this.t > 2.1) this.nextTurn();
        break;
      case 'roundEnd':
        if (this.t > 4) this.nextRound();
        break;
    }
  }
  canThrow(p: Player) {
    return this.phase === 'turn' && p === this.active && this.balls > 0;
  }
  cooldown() {
    return 0.9;
  }
  onThrow() {
    this.balls--;
    this.game.pushViews();
  }
  onScore(ev: ScoreEvent) {
    if ((this.phase === 'turn' || this.phase === 'settle') && this.active) {
      this.turnScore += ev.points;
      return { player: this.active, points: ev.points };
    }
    return null;
  }
  onLeave(p: Player) {
    if (p === this.active && (this.phase === 'turn' || this.phase === 'intro')) {
      this.phase = 'settle';
      this.t = 5;
    }
  }
  reticleVisible(p: Player) {
    return p === this.active && (this.phase === 'turn' || this.phase === 'intro');
  }
  activeId() {
    return this.active?.id ?? null;
  }
  view(p: Player): PadPart {
    const a = this.active;
    if (p === a && this.phase === 'turn') return { screen: 'play', control: 'throw', ammo: this.balls, title: 'Your turn!', sub: `${this.balls} ball${this.balls === 1 ? '' : 's'} left` };
    if (p === a && this.phase === 'intro') return { screen: 'wait', control: 'none', ammo: 3, title: 'Your turn next!', sub: 'Point at the TV and get ready' };
    if (this.phase === 'roundEnd') return { screen: 'wait', control: 'none', title: 'Round over', sub: 'Next round coming up' };
    if (a && p !== a) return { screen: 'wait', control: 'none', title: `${a.name}'s turn`, sub: 'Watch and learn…' };
    return { screen: 'wait', control: 'none', title: 'Nice!', sub: '' };
  }
  hud(): HudPart {
    const def = this.levels[this.round];
    const a = this.active;
    const left = this.phase === 'turn' ? Math.max(0, Math.ceil(SHOT_TIME - this.t)) : SHOT_TIME;
    const balls = a ? '●'.repeat(Math.max(0, this.balls)) + '○'.repeat(Math.max(0, 3 - this.balls)) : '';
    return {
      left: `<b>Round ${this.round + 1}/${this.levels.length}</b> · ${def?.name ?? ''}`,
      center: a ? `<span style="color:${a.color}">${a.name}</span>` : this.phase === 'roundEnd' ? 'Round over' : '',
      sub: a ? `${balls} &nbsp; +${this.turnScore}${left <= 10 ? ` &nbsp; ${left} s left` : ''}` : '',
      urgent: left <= 10,
      showJoin: true,
    };
  }
}

// =============================================================================== Tower Pull (turns)
/** The tower for round `i` of a game that starts at tower `start` (after the last one comes the first). */
export function towerFor(start: number, i: number): TowerDef {
  return TOWERS[(start + i) % TOWERS.length];
}

/** The colour of the puff a piece leaves behind. */
const dustOf = (e: Entity) => (e.type === 'jgold' ? '#ffd23f' : e.color ?? '#f4d29b');

export class PullMode extends Mode {
  private tower = 0;
  private def: TowerDef = TOWERS[0];
  private turnCount = 0;
  private active: Player | null = null;
  private phase: 'build' | 'intro' | 'turn' | 'check' | 'result' | 'toppled' = 'build';
  private t = 0;
  /** how long the result of a turn stays up before the next turn */
  private resultFor = 0;
  /** where everything was when the turn started: a piece has fallen if it dropped or tipped since */
  private snapshot = new Map<Entity, Pose>();
  private grabbed: Entity | null = null;
  private grabAxis: V3 = { x: 1, y: 0, z: 0 };
  /** camera basis frozen at grab time: horizontal "toward the viewer" and "screen right" */
  private grabToward: V3 = { x: 0, y: 0, z: 1 };
  private grabRight: V3 = { x: 1, y: 0, z: 0 };
  private hover: Entity | null = null;
  private checkMsg = '';
  private endMsg = '';
  private creakT = 0;
  /** how much tower stood on each piece when it was built (more makes a piece worth more), and the most any has */
  private above = new Map<Entity, number>();
  private most = 1;
  // ---- this turn
  /** the piece the player last took hold of (if it tips out on its own, that's their pull) */
  private handled: Entity | null = null;
  /** points for the piece that came out, paid once the tower settles without anything else falling */
  private pending = 0;
  private pendingAt: V3 = { x: 0, y: 5, z: 0 };
  /** other pieces knocked down this turn, waiting to be cleared away (they can't be grabbed) */
  private rubble = new Set<Entity>();
  private fell = 0;
  private clears = 0;

  start() {
    this.game.renderer.camRate = 7; // snappy: the active player steers it
    this.buildTower();
  }
  dispose() {
    this.game.renderer.camRate = 2.6;
    this.game.renderer.camLimits = null;
  }
  private buildTower() {
    const g = this.game;
    this.def = towerFor(g.towerStart, this.tower);
    const spec = buildLevel(this.def, seed());
    const frame = frameTower(spec, this.def.yaw);
    spec.cam = frame.cam;
    g.loadLevel(spec, { autoScore: false, substeps: this.def.substeps, contactHz: TOWER_CONTACT_HZ });
    // wake it all at once so it settles gently instead of slumping as it wakes body by body
    g.sim.settle(30);
    g.renderer.camLimits = frame.limits;
    this.above = towerAbove(g.sim.blocks());
    this.most = Math.max(0.1, ...this.above.values());
    this.phase = 'build';
    this.t = 0;
    this.grabbed = null;
    this.rubble.clear();
    this.snapshot.clear(); // the last tower's pieces are gone, which would read as "fallen"
    g.hud.banner(esc(this.def.name), esc(this.def.blurb), '#ffd23f', 3500, 'low');
    g.pushViews();
  }
  private nextTurn() {
    const g = this.game;
    const players = g.players.filter((p) => p.connected).sort((a, b) => a.seat - b.seat);
    if (!players.length) return;
    // continue the rotation from whoever went last
    const lastSeat = this.active?.seat ?? -1;
    const next = players.find((p) => p.seat > lastSeat) ?? players[0];
    this.active = next;
    this.turnCount++;
    this.phase = 'intro';
    this.t = 0;
    this.grabbed = null;
    this.handled = null;
    this.hover = null;
    this.pending = 0;
    this.fell = 0;
    this.clears = 0;
    this.rubble.clear();
    g.renderer.setOutline(null);
    // each turn starts at the default height/zoom, looking from wherever the last player left the camera
    g.renderer.lift = 0;
    g.renderer.zoom = 1;
    g.hud.banner(`${next.name}'s turn`, 'Drag the camera pad to look around · hold GRAB to pull', next.color, 1800, 'high');
    g.buzz(next, [60, 60, 60]);
    g.pushViews();
  }
  private takeSnapshot() {
    this.snapshot = snapshotOf(this.game.sim);
  }
  private movement(): number {
    let m = 0;
    for (const e of this.game.sim.blocks()) {
      if (e === this.grabbed || e.body.isSleeping()) continue;
      const v = e.body.linvel();
      m = Math.max(m, Math.hypot(v.x, v.y, v.z));
    }
    return m;
  }
  /** Points for pulling a piece out: the more tower it carries, the better; long and gold pieces pay extra. */
  pieceValue(e: Entity): number {
    const load = (this.above.get(e) ?? 0) / this.most;
    return 5 + Math.round(13 * load) + (pieceLength(e) >= 5 ? 3 : 0) + (e.type === 'jgold' ? 15 : 0);
  }
  /** Pieces the active player may grab: still in the tower, not knocked down this turn. */
  private grabbable(e: Entity | null | undefined): e is Entity {
    return !!e && isPiece(e) && !this.rubble.has(e);
  }
  /**
   * Watch for falls. A crown coming down ends the tower. Any other piece that drops or tips over is
   * rubble, except the player's own piece tipping out, which counts as pulling it.
   */
  private watchFalls(): boolean {
    const crown = fallenCrown(this.snapshot);
    if (crown) {
      this.topple(crown);
      return true;
    }
    for (const e of fallenPieces(this.snapshot, this.rubble)) {
      if (this.phase === 'turn' && e === this.handled) {
        this.pulledOut(e);
        continue;
      }
      if (this.grabbed === e) this.release();
      this.rubble.add(e);
      if (this.hover === e) {
        this.hover = null;
        this.game.renderer.setOutline(null);
      }
      if (this.rubble.size === 1) {
        this.game.sfx.creak();
        this.game.pushViews();
      }
    }
    return false;
  }

  update(dt: number) {
    this.t += dt;
    const g = this.game;
    switch (this.phase) {
      case 'build':
        // long enough to read the new tower's name and description
        if (this.t > 3.6) this.nextTurn();
        break;
      case 'intro':
        if (this.t > 1.6) {
          this.phase = 'turn';
          this.t = 0;
          this.takeSnapshot();
          g.pushViews();
        }
        break;
      case 'turn': {
        // No time limit: the turn only ends when a piece comes all the way out (or a crown falls).
        this.updateHover();
        if (this.grabbed && !this.grabbed.gone) {
          const e = this.grabbed;
          const out = outDistance(e, this.grabAxis);
          const moving = Math.hypot(e.body.linvel().x, e.body.linvel().z);
          this.creakT -= dt;
          if (moving > 0.3 && this.creakT <= 0) {
            g.sfx.creak();
            this.creakT = 0.35;
          }
          if (Math.abs(out) > outThreshold(e)) this.pulledOut(e);
        }
        if (this.phase === 'turn') this.watchFalls();
        break;
      }
      case 'check':
        if (this.watchFalls()) break;
        // wait for the tower to settle (but never forever: a big tower can keep trembling)
        if (this.t > 2.4 && (this.movement() < 0.2 || this.t > 9)) {
          if (this.rubble.size && this.clears < 5) this.clearRubble();
          else this.resolveTurn();
        }
        break;
      case 'result': {
        const crown = fallenCrown(this.snapshot);
        if (crown) this.topple(crown);
        else if (this.t > this.resultFor) this.nextTurn();
        break;
      }
      case 'toppled':
        if (this.t > 4.8) {
          this.tower++;
          if (this.tower >= g.rounds) {
            this.finished = true;
            g.finishGame();
          } else this.buildTower();
        }
        break;
    }
  }

  /** Sweep away what fell, then let the tower settle again (clearing it can shift what's left). */
  private clearRubble() {
    const g = this.game;
    for (const e of this.rubble) {
      if (!e.gone) {
        g.renderer.fx.poof(pos(e), dustOf(e), 6);
        g.sim.remove(e);
      }
      this.snapshot.delete(e);
      this.fell++;
    }
    this.rubble.clear();
    this.clears++;
    g.sfx.pop();
    this.t = 1.2;
  }

  private resolveTurn() {
    const g = this.game;
    const a = this.active;
    this.resultFor = 0.8;
    if (a && this.fell > 0) {
      const pen = spillPenalty(this.fell);
      g.award(a, -pen, this.pendingAt);
      const what = `${this.fell} piece${this.fell > 1 ? 's' : ''} fell`;
      g.hud.banner('SPILL!', `<span style="color:${a.color}">${a.name}</span>: ${what} (−${pen}). The tower stands, so play on!`, '#ff9f43', 2600, 'high');
      g.sfx.sad();
      g.buzz(a, [120, 60, 120]);
      this.checkMsg = `Spill! −${pen}`;
      this.resultFor = 2.6;
    } else if (a && this.pending) {
      g.award(a, this.pending, this.pendingAt);
      this.checkMsg = `Nice! +${this.pending}`;
    }
    // nothing left to pull? then this tower is done
    if (!g.sim.blocks().some((e) => isPiece(e))) {
      this.endMsg = 'Tower cleared!';
      g.hud.banner('TOWER CLEARED!', 'Every piece is out and the crown never fell.', '#33c46a', 4200, 'high');
      this.phase = 'toppled';
      this.t = 0;
      g.pushViews();
      return;
    }
    this.phase = 'result';
    this.t = 0;
    g.pushViews();
  }

  private updateHover() {
    const a = this.active;
    if (!a || this.grabbed) return;
    const hit = this.game.pick(a.aimShown.x, a.aimShown.y);
    const e = this.grabbable(hit?.ent) ? hit!.ent : null;
    if (e !== this.hover) {
      this.hover = e;
      this.game.renderer.setOutline(e, '#ffffff');
    }
  }

  private pulledOut(e: Entity) {
    const g = this.game;
    const a = this.active!;
    this.pending = this.pieceValue(e);
    if (this.grabbed === e) g.sim.grabEnd();
    const p = pos(e);
    this.pendingAt = p;
    g.renderer.fx.poof(p, dustOf(e), 10);
    g.renderer.fx.sparkle(p, a.color, 16);
    g.sim.remove(e);
    this.snapshot.delete(e);
    g.renderer.setOutline(null);
    this.grabbed = null;
    this.handled = null;
    g.sfx.pop();
    this.checkMsg = `Out! +${this.pending} if nothing else falls`;
    this.phase = 'check';
    this.t = 0;
    g.pushViews();
  }

  /** A crown came down, and that ends the tower. With up to a dozen crowns about, the one that fell gets a red outline. */
  private topple(crown: Entity) {
    const g = this.game;
    const a = this.active;
    this.release();
    this.phase = 'toppled';
    this.endMsg = '';
    this.t = 0;
    const lost = crown.gone; // right off the island
    const at = lost ? { x: 0, y: 6, z: 0 } : pos(crown);
    g.renderer.setOutline(lost ? null : crown, '#ff5a6e');
    g.renderer.fx.sparkle(at, '#ff5a6e', 24);
    g.sfx.sad();
    g.renderer.fx.shake = 0.5;
    if (a) {
      g.award(a, -15, at);
      g.hud.banner('TOPPLED!', `<span style="color:${a.color}">${a.name}</span> brought a crown down (−15)`, '#ff5a6e', 4200, 'high');
      g.buzz(a, [300, 100, 300]);
    }
    g.pushViews();
  }

  private release() {
    if (!this.grabbed) return;
    this.game.sim.grabEnd();
    this.grabbed = null;
    this.game.renderer.setOutline(null);
  }

  onGrab(p: Player, x: number, y: number) {
    const g = this.game;
    if (p !== this.active || this.phase !== 'turn' || this.grabbed) return;
    p.aim = { x, y };
    const hit = g.pick(x, y);
    const e = hit?.ent;
    if (!this.grabbable(e)) {
      g.buzz(p, [20, 40, 20]);
      return;
    }
    this.grabAxis = pieceAxis(e);
    // The player steers in screen terms (thumb down / tilt back = toward me, left/right = screen
    // left/right). Freeze the camera's horizontal basis now so moving the camera mid-pull can't
    // yank the block somewhere else.
    const dir = g.renderer.camera.getWorldDirection(new THREE.Vector3());
    const len = Math.hypot(dir.x, dir.z) || 1;
    const fx = dir.x / len, fz = dir.z / len;
    this.grabToward = { x: -fx, y: 0, z: -fz };
    this.grabRight = { x: -fz, y: 0, z: fx };
    g.sim.grabStart(e, this.grabAxis);
    this.grabbed = e;
    this.handled = e;
    this.hover = null;
    g.renderer.setOutline(e, p.color, true);
    g.buzz(p, 35);
    g.sfx.blip(true);
  }
  onCamera(p: Player, dx: number, dy: number, dz: number) {
    if (p !== this.active || (this.phase !== 'turn' && this.phase !== 'intro')) return;
    this.game.renderer.nudgeCamera(dx, dy, dz);
  }
  /** d: toward (+) / away from (-) the viewer, s: screen right (+) / left (-); 1 = about one block length */
  onPull(p: Player, d: number, s: number) {
    if (p !== this.active || !this.grabbed) return;
    const t = this.grabToward, r = this.grabRight;
    const k = pullReach(this.grabbed);
    this.game.sim.grabOffset((t.x * d + r.x * s) * k, (t.z * d + r.z * s) * k);
  }
  onRelease(p: Player) {
    if (p !== this.active) return;
    this.release();
  }
  onLeave(p: Player) {
    if (p === this.active && (this.phase === 'turn' || this.phase === 'intro')) {
      this.release();
      this.game.renderer.setOutline(null);
      this.phase = 'check';
      this.t = 0;
    }
  }
  onScore() {
    return null;
  }
  reticleVisible(p: Player) {
    return p === this.active && this.phase === 'turn';
  }
  activeId() {
    return this.active?.id ?? null;
  }
  view(p: Player): PadPart {
    const a = this.active;
    if (this.phase === 'toppled') {
      if (this.endMsg) return { screen: 'wait', control: 'none', title: this.endMsg, sub: 'On to the next one…' };
      return { screen: 'wait', control: 'none', title: 'TOPPLED!', sub: a ? `${a.name} brought a crown down` : '' };
    }
    if (this.phase === 'build') return { screen: 'wait', control: 'none', title: 'New tower!', sub: 'Get ready…' };
    if (p === a) {
      if (this.phase === 'turn')
        return { screen: 'play', control: 'grab', title: this.rubble.size ? 'Pieces are falling!' : 'Your turn!', sub: this.rubble.size ? 'Get your piece out anyway' : 'Pull one piece all the way out', camera: true };
      if (this.phase === 'intro') return { screen: 'wait', control: 'none', title: 'Your turn next!', sub: 'Point at the TV', camera: true };
      return { screen: 'wait', control: 'none', title: this.checkMsg || 'Nice!', sub: this.phase === 'result' ? (this.fell ? 'Pieces fell, but the crown held' : 'Clean pull!') : 'Waiting for the tower to settle…' };
    }
    return { screen: 'wait', control: 'none', title: a ? `${a.name}'s turn` : 'Get ready', sub: 'Hold your breath…' };
  }
  hud(): HudPart {
    const a = this.active;
    const left = `<b>Tower ${this.tower + 1}/${this.game.rounds}</b> · ${esc(this.def.name)}`;
    if (!a || this.phase === 'build') return { left, center: '' };
    return {
      left,
      center: `<span style="color:${a.color}">${a.name}</span>`,
      sub: this.phase === 'turn' ? 'must pull a piece out' : this.phase === 'check' ? 'settling…' : '',
      aside: true, // the crown is up there
    };
  }
}

export { BLOCK_TYPES };

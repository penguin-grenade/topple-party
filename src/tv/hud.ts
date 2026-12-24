// DOM overlay for the TV: lobby, scores, banners, reticles, results, pause.

import { MODES, type ModeId } from '../shared/protocol';
import { esc } from '../shared/html';
import { qrCanvas } from '../shared/qr';

const $ = (id: string) => document.getElementById(id) as HTMLElement;

export interface ChipInfo {
  id: number;
  name: string;
  color: string;
  score: number;
  host: boolean;
  connected: boolean;
  active?: boolean;
  delta?: number;
}

export interface ReticleInfo {
  id: number;
  x: number;
  y: number;
  color: string;
  name: string;
  visible: boolean;
  dim?: boolean;
}

// inline SVG instead of emoji/symbol characters: many TV browsers ship without those glyphs
const CROWN = '<svg class="crown" viewBox="0 0 24 18"><path fill="#ffd23f" stroke="#1b1238" stroke-width="1.6" stroke-linejoin="round" d="M2 16V5l5 5 5-8 5 8 5-5v11z"/></svg>';
export const ICON_SOUND_ON =
  '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 9v6h4l5 5V4L7 9H3z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>';
export const ICON_SOUND_OFF =
  '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 9v6h4l5 5V4L7 9H3z"/><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M16 9l6 6M22 9l-6 6"/></svg>';

export type LobbyFocus = 'mode0' | 'mode1' | 'mode2' | 'rounds' | 'tower' | 'start';
export const LOBBY_FOCUS: LobbyFocus[] = ['mode0', 'mode1', 'mode2', 'rounds', 'tower', 'start'];

/** Tower Pull's tower picker, as the lobby shows it. */
export interface TowerPick {
  /** the set the first tower is in, and its number (from 1) in that set */
  set: string;
  n: number;
  count: number;
  name: string;
  /** what the game goes on to, e.g. "Then Ziggurat and Lighthouse" */
  plan: string;
  svg: string;
}

export class Hud {
  private reticleEls = new Map<number, HTMLElement>();
  private toastTimer = 0;
  private bannerTimer = 0;

  setJoin(url: string, displayUrl: string, code: string) {
    const holder = $('qr');
    holder.innerHTML = '';
    holder.appendChild(qrCanvas(url, 420));
    const mini = $('miniQr');
    mini.innerHTML = '';
    mini.appendChild(qrCanvas(url, 160));
    $('joinUrl').textContent = displayUrl;
    $('roomCode').textContent = code;
    $('miniCode').textContent = code;
  }

  setNetStatus(text: string, kind: 'ok' | 'warn' | 'err' | 'busy') {
    const el = $('netStatus');
    el.textContent = text;
    el.dataset.kind = kind;
  }

  showLobby(on: boolean) {
    $('lobby').classList.toggle('hidden', !on);
    document.body.classList.toggle('in-lobby', on);
  }

  renderLobby(mode: ModeId, rounds: number, focus: LobbyFocus, hostName: string | null, playerCount: number, tower: TowerPick | null) {
    const modes = $('modes');
    modes.innerHTML = MODES.map(
      (m, i) => `<div class="modeCard ${m.id === mode ? 'sel' : ''} ${focus === `mode${i}` ? 'focus' : ''}" data-act="mode" data-i="${i}">
        <div class="mName">${m.name}</div><div class="mTag">${esc(m.tagline)}</div>
        <div class="mBadge">${m.turns ? 'Take turns' : 'All at once'}</div></div>`,
    ).join('');
    const label = MODES.find((m) => m.id === mode)!.roundsLabel;
    const rr = $('roundsRow');
    rr.innerHTML = `<span class="arrow" data-act="rounds-">◀</span><b>${rounds}</b> ${label}<span class="arrow" data-act="rounds+">▶</span>`;
    rr.classList.toggle('focus', focus === 'rounds');
    const tr = $('towerRow');
    tr.classList.toggle('hidden', !tower);
    if (tower) {
      const html = `<span class="arrow" data-act="tower-">◀</span>${tower.svg}<div class="tTxt" data-act="towerSet"><div class="tSet"><span>${esc(tower.set)} <b>${tower.n}</b> of ${tower.count}</span><small>OK: next set</small></div><div class="tName">${esc(tower.name)}</div><small>${esc(tower.plan)}</small></div><span class="arrow" data-act="tower+">▶</span>`;
      if (tr.innerHTML !== html) tr.innerHTML = html;
      tr.classList.toggle('focus', focus === 'tower');
    }
    const sb = $('startBtn');
    sb.classList.toggle('focus', focus === 'start');
    sb.classList.toggle('disabled', playerCount === 0);
    $('hostHint').innerHTML =
      playerCount === 0
        ? 'Waiting for players to join…'
        : hostName
          ? `<b>${esc(hostName)}</b> is the host and can pick on their phone — or use the TV remote.`
          : 'Use the TV remote to pick a mode.';
  }

  renderPlayers(chips: ChipInfo[], lobby: boolean) {
    const el = $('players');
    const slots = lobby ? Math.max(chips.length, Math.min(8, Math.max(4, chips.length + 1))) : chips.length;
    document.body.classList.toggle('crowded', slots > 5);
    let html = '';
    for (let i = 0; i < slots; i++) {
      const c = chips[i];
      if (!c) {
        html += `<div class="chip empty"><div class="dot">+</div><div class="cName">Join!</div></div>`;
        continue;
      }
      html += `<div class="chip ${c.connected ? '' : 'away'} ${c.active ? 'active' : ''}" style="--c:${c.color}">
        <div class="dot">${esc(c.name.slice(0, 1).toUpperCase())}${c.host ? CROWN : ''}</div>
        <div class="cName">${esc(c.name)}</div>
        ${lobby ? '' : `<div class="cScore">${c.score}</div>`}
        ${c.delta ? `<div class="cDelta ${c.delta < 0 ? 'neg' : ''}">${c.delta > 0 ? '+' : ''}${c.delta}</div>` : ''}
      </div>`;
    }
    if (el.dataset.html !== html) {
      el.innerHTML = html;
      el.dataset.html = html;
    }
    el.classList.toggle('lobby', lobby);
  }

  bumpChip(index: number) {
    const chip = $('players').children[index] as HTMLElement | undefined;
    if (!chip) return;
    chip.classList.remove('bump');
    void chip.offsetWidth;
    chip.classList.add('bump');
  }

  setHud(on: boolean, left = '', center = '', centerSub = '', showJoin = false, aside = false) {
    $('hud').classList.toggle('hidden', !on);
    $('hudLeft').innerHTML = left;
    const c = $('hudCenter');
    const html = `<div class="hc1">${center}</div>${centerSub ? `<div class="hc2">${centerSub}</div>` : ''}`;
    if (c.dataset.html !== html) {
      c.innerHTML = html;
      c.dataset.html = html;
    }
    c.classList.toggle('aside', aside);
    $('miniJoin').classList.toggle('hidden', !showJoin);
  }

  setTimerUrgent(on: boolean) {
    $('hudCenter').classList.toggle('urgent', on);
  }

  /**
   * `big` and `small` are HTML: escape anything that isn't ours (tower names, for one).
   * 'high' and 'low' keep clear of the middle, where Tower Pull's tower stands.
   */
  banner(big: string, small = '', color = '#ffffff', ms = 2200, at: 'middle' | 'high' | 'low' = 'middle') {
    const b = $('banner');
    b.classList.toggle('high', at === 'high');
    b.classList.toggle('low', at === 'low');
    b.innerHTML = `<div class="bBig" style="--c:${color}">${big}</div>${small ? `<div class="bSmall">${small}</div>` : ''}`;
    b.classList.remove('show');
    void b.offsetWidth;
    b.classList.add('show');
    clearTimeout(this.bannerTimer);
    if (ms > 0) this.bannerTimer = window.setTimeout(() => b.classList.remove('show'), ms);
  }
  hideBanner() {
    $('banner').classList.remove('show');
  }

  popup(x: number, y: number, text: string, color: string, size = 1) {
    const el = document.createElement('div');
    el.className = 'popup';
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.setProperty('--c', color);
    el.style.setProperty('--s', String(size));
    $('popups').appendChild(el);
    setTimeout(() => el.remove(), 1400);
  }

  reticles(list: ReticleInfo[]) {
    const root = $('reticles');
    const seen = new Set<number>();
    for (const r of list) {
      seen.add(r.id);
      let el = this.reticleEls.get(r.id);
      if (!el) {
        el = document.createElement('div');
        el.className = 'reticle';
        el.innerHTML = `<div class="ring"></div><div class="rdot"></div><div class="rname"></div>`;
        root.appendChild(el);
        this.reticleEls.set(r.id, el);
      }
      el.style.setProperty('--c', r.color);
      (el.querySelector('.rname') as HTMLElement).textContent = r.name;
      el.style.transform = `translate3d(${r.x}px, ${r.y}px, 0)`;
      el.classList.toggle('hidden', !r.visible);
      el.classList.toggle('dim', !!r.dim);
    }
    for (const [id, el] of this.reticleEls) {
      if (!seen.has(id)) {
        el.remove();
        this.reticleEls.delete(id);
      }
    }
  }

  pulseReticle(id: number) {
    const el = this.reticleEls.get(id);
    if (!el) return;
    el.classList.remove('pulse');
    void el.offsetWidth;
    el.classList.add('pulse');
  }

  showResults(rows: { name: string; color: string; score: number; rank: number }[], title: string, focus: number, hostName: string | null) {
    const el = $('results');
    el.classList.remove('hidden');
    const podium = rows
      .slice(0, 3)
      .map(
        (r) => `<div class="pod p${Math.min(3, r.rank)}" style="--c:${r.color}"><div class="pAvatar">${esc(r.name.slice(0, 1).toUpperCase())}</div>
        <div class="pName">${esc(r.name)}</div><div class="pScore">${r.score} pts</div><div class="pStep">${r.rank}</div></div>`,
      );
    // order podium 2-1-3
    const ordered = [podium[1] ?? '', podium[0] ?? '', podium[2] ?? ''].join('');
    const rest = rows
      .slice(3)
      .map((r) => `<div class="restRow" style="--c:${r.color}"><span>${r.rank}.</span><b>${esc(r.name)}</b><i>${r.score} pts</i></div>`)
      .join('');
    el.innerHTML = `<div class="resTitle">${title}</div><div class="podium">${ordered}</div><div class="rest">${rest}</div>
      <div class="resBtns"><div class="btn ${focus === 0 ? 'focus' : ''}" data-act="again">Play again</div><div class="btn ${focus === 1 ? 'focus' : ''}" data-act="lobby">Back to lobby</div></div>
      <div class="resHint">${hostName ? `${esc(hostName)} (host) can choose on their phone.` : ''}</div>`;
  }
  hideResults() {
    $('results').classList.add('hidden');
  }

  showPause(on: boolean, focus = 0, muted = false) {
    const el = $('pause');
    el.classList.toggle('hidden', !on);
    if (on)
      el.innerHTML = `<div class="pTitle">Paused</div><div class="resBtns col"><div class="btn ${focus === 0 ? 'focus' : ''}" data-act="resume">Resume</div>
      <div class="btn ${focus === 1 ? 'focus' : ''}" data-act="sound">Sound: ${muted ? 'off' : 'on'}</div>
      <div class="btn ${focus === 2 ? 'focus' : ''}" data-act="lobby">Quit to lobby</div></div>`;
  }

  /** A short plain-text message. With `who`, it starts with that player's name in their color. */
  toast(text: string, color = '#ffffff', who?: { name: string; color: string }) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.style.setProperty('--c', color);
    if (who) {
      const b = document.createElement('b');
      b.style.color = who.color;
      b.textContent = who.name;
      t.append(b, ' ');
    }
    t.append(text);
    $('toasts').appendChild(t);
    setTimeout(() => t.classList.add('out'), 2600);
    setTimeout(() => t.remove(), 3200);
    clearTimeout(this.toastTimer);
  }

  confetti(colors: string[]) {
    const root = $('popups');
    for (let i = 0; i < 90; i++) {
      const c = document.createElement('div');
      c.className = 'confetti';
      c.style.left = `${Math.random() * 100}vw`;
      c.style.background = colors[i % colors.length];
      c.style.animationDelay = `${Math.random() * 0.8}s`;
      c.style.animationDuration = `${2.2 + Math.random() * 1.6}s`;
      c.style.setProperty('--r', `${Math.random() * 720 - 360}deg`);
      c.style.setProperty('--dx', `${(Math.random() - 0.5) * 20}vw`);
      root.appendChild(c);
      setTimeout(() => c.remove(), 4800);
    }
  }

  setDebug(text: string) {
    const d = $('debug');
    d.textContent = text;
  }
}

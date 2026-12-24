import '../shared/fonts';
import { esc } from '../shared/html';
import { Game } from './game';
import { initPhysics } from './sim/sim';
import { LEVELS, PRACTICE, buildLevel } from './sim/levels';
import { TOWERS } from './sim/towers';
import { loadTowerFiles } from './towerLoader';

async function boot() {
  if ((window as any).__compatFail) return; // the inline check already explained what's missing
  const canvas = document.getElementById('gl') as HTMLCanvasElement;
  const bootEl = document.getElementById('boot')!;
  try {
    // let the display font load so block numbers and UI render in it (don't wait long)
    await Promise.race([(document as any).fonts?.ready, new Promise((r) => setTimeout(r, 1500))]);
    await initPhysics();
    const notes = await loadTowerFiles();
    const game = new Game(canvas);
    for (const n of notes) game.hud.toast(n);
    (window as any).__game = game;
    Object.assign(window as any, { __levels: [...LEVELS, PRACTICE, ...TOWERS], __towers: TOWERS, __buildLevel: buildLevel });
    game.begin();
    (window as any).__booted = true;
    keepAwake(() => game.players.some((p) => p.connected));
    const inApp = /TopplePartyTV/.test(navigator.userAgent);
    const hint = document.getElementById('soundHint')!;
    if (inApp) {
      game.sfx.unlock();
      hint.remove();
    } else {
      const unlock = () => {
        game.sfx.unlock();
        if (game.sfx.ready) hint.remove();
      };
      window.addEventListener('pointerdown', unlock);
      window.addEventListener('keydown', unlock);
      setTimeout(unlock, 50);
    }
    bootEl.classList.add('done');
    setTimeout(() => bootEl.remove(), 800);
    await game.start();
  } catch (e) {
    console.error(e);
    bootEl.innerHTML = `<div class="bootErr">Something went wrong starting the game.<br><small>${esc(String((e as Error)?.message ?? e))}</small></div>`;
  }
}

/**
 * Hold off the TV's screensaver while someone is playing, and let it start when nobody is (Android
 * TV requires that). The TV app does it through its bridge, browsers through the Wake Lock API.
 */
function keepAwake(wanted: () => boolean) {
  const app = (window as any).TopplePartyApp;
  if (app?.setKeepAwake) {
    let last: boolean | null = null;
    const tell = () => {
      const on = wanted();
      if (on !== last) app.setKeepAwake((last = on));
    };
    tell();
    setInterval(tell, 1000);
    return;
  }
  const nav = navigator as any;
  if (!nav.wakeLock) return;
  let lock: any = null;
  let pending = false;
  const req = () => {
    if (!wanted()) {
      lock?.release?.();
      return;
    }
    if (lock || pending || document.visibilityState !== 'visible') return;
    pending = true;
    nav.wakeLock
      .request('screen')
      .then((l: any) => {
        lock = l;
        l.addEventListener?.('release', () => (lock = null));
      })
      .catch(() => {})
      .then(() => (pending = false));
  };
  req();
  setInterval(req, 2000);
  document.addEventListener('visibilitychange', req);
  window.addEventListener('pointerdown', req);
  window.addEventListener('keydown', req);
}

boot();

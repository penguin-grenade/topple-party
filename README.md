# Topple Party

A Boom Blox–style party game for **Android TV** where everyone's **phone is the controller**.
Players scan a QR code on the TV, then point their phone at the screen like a Wii remote and
**flick their wrist to throw**. Knock blocks off their stands, set off bombs, and pull blocks out
of a wobbly tower without toppling it: anything from a classic stack to a dragon, a galleon in the
arms of a kraken or a ringed planet.

![Lobby](docs/lobby.jpg)

| Blast Party | Tower Pull | Phone controller |
| --- | --- | --- |
| ![Blast Party](docs/blast.jpg) | ![Tower Pull](docs/pull.jpg) | ![Phone](docs/phone.png) |

## Game modes

| Mode | Style | How it works |
| --- | --- | --- |
| **Blast Party** | Everyone at once | Timed levels. Knock blocks off their stands; whoever's ball knocked it gets the points. Gold = 10, Gem = 25, Skull = −10. |
| **Best Shot** | Take turns | Everyone gets 3 balls on an identical copy of the level. Biggest topple wins the round. |
| **Tower Pull** | Take turns | Jenga-style, on thirty-five towers: twenty-one classics that get harder as you climb, and [the Wonders](#the-wonders), fourteen huge painted structures. Aim at a piece, hold **GRAB**, and slide your thumb (or tilt the phone) the way it should go to pull it out. Every piece slides; the physics is the challenge. There's no time limit, but you can't pass: your turn only ends when a piece comes all the way out. If only your piece comes out, it scores 5 to 18 points (the more tower stands on it, the more it's worth), long pieces +3, **gold** pieces +15. If other pieces fall too, that's a **spill**: no points, −5 for each piece that fell (−15 at most), the fallen pieces are cleared away and play goes on. Pieces that just slide, rock or get nudged don't count. The tower only ends when a **crown** falls (−15 for whoever dropped it); the one that fell is outlined in red. On your turn, the **camera pad** on your phone turns the tower (drag ↔), looks higher/lower (drag ↕) and zooms (pinch or ＋/−). |

Special blocks: **bombs** (explode on a hard knock), **chemical** blocks (explode when two touch),
**ghost** blocks (vanish when hit), **ice** (slippery), **stone** (heavy).

### The towers

In the lobby, Tower Pull shows a tower picker, and the tower you pick stands on the island for
everyone to look at (and throw balls at). On the TV remote, ◀ ▶ go through the towers one by one and
**OK** jumps to the next set: the Classics, the Wonders, and any towers you imported. The host's
phone has the same picker, with all of them in one list.
A game plays one tower per round, climbing from the one you pick: "3 towers" from tower 4 plays
towers 4, 5 and 6. After the last tower comes the first.

#### The Classics

Towers 11–16 are the blueprint set: much more complicated structures, for groups who've mastered the first ten.
Towers 17–21 are the megastructures: whole buildings of 240–630 pieces.

| # | Tower | What makes it tricky |
| --- | --- | --- |
| 1 | **Classic** | Three across, fourteen high. |
| 2 | **Four Square** | Four across, eighteen high, longer pieces. More choices, and your first gold piece. |
| 3 | **Ziggurat** | Steps of long, medium and short pieces: solid below, a skinny two-wide top. |
| 4 | **Lighthouse** | A skinny tower holding up a heavy gallery of extra-long pieces that overhang every side. |
| 5 | **Twister** | Every layer turns 30°, so every piece slides a different way. You'll need the camera. |
| 6 | **Leaning Tower** | Leans hard, balanced by long counterweights sticking out the back. The low side holds it up. |
| 7 | **The Scales** | A see-saw on a one-piece pivot with a crowned pan on each end. Take from one pan and the other gets heavy. |
| 8 | **The Gate** | Two skinny legs that only stand because the long bridges tie them together. |
| 9 | **The Arch** | Two towers leaning so far in that neither could stand alone. Watch their feet. |
| 10 | **The Colossus** | 115 pieces, 22 high: wide foundation, see-through window, a neck leaning out, a balcony with a second crown, and a twisted spire leaning back. |
| 11 | **Flying Buttress** | A spire propped up by two buttresses that lean too far to stand alone, tied into the spire at the top. |
| 12 | **Corkscrew** | Every layer turns 45° and shifts, so the whole tower winds up like a spring. |
| 13 | **Double Pivot** | The top half balances on one piece, and the top of that on another, turned 90°. |
| 14 | **Corbel Arch** | Two pillars step inward layer by layer until they meet overhead; long balconies keep them from tipping in. Five crowns, two of them out on the balconies. |
| 15 | **The Trident** | A hollow frame where every piece is load-bearing, a wide deck, and three spires tied by bridges. Three crowns. |
| 16 | **J-78-D** | 200 pieces: two corbelled arches, a diagonal truss buttress, cantilevered balconies, and three spires, the middle one on a single-piece pivot. Four crowns. |
| 17 | **The Aqueduct** | 510 pieces: two tiers of corbelled arches on six skinny pillars, a deck of 26 short pieces, six turrets. Three crowns. |
| 18 | **The Citadel** | 320 pieces: four corner towers tied by two rings of 14-long walls, around a keep with a gallery. Nine crowns, four of them perched on the walls. |
| 19 | **Babel** | 240 pieces, 25 high: a tapering tower with a landing cantilevered off every layer, spiralling up its corners, and two hollow bands. Four crowns. |
| 20 | **The Cathedral** | 430 pieces: a nave with three flying buttresses down each side tied in by a course of 10-long pieces, twin towers at the west end, and a spire on a pivot. Three crowns. |
| 21 | **Metropolis** | 630 pieces: eight towers of every height on one slab, tied together by eight sky-bridges, with crowned balconies hanging off the tallest. Eight crowns, two of them mid-bridge. |

#### The Wonders

Fourteen original structures, painted and each built around a structural trick of its own. They run
from the sturdiest to the meanest.

![The Wonders](docs/wonders.jpg)

| # | Wonder | What makes it tricky |
| --- | --- | --- |
| 1 | **The Dragon** | 210 pieces, 23 high. The wings are long bones laid straight through its back, so left and right only balance each other, and horns at the back carry the jaws at the front. Four crowns, one in its claws. |
| 2 | **The Party Cake** | 220 pieces: four tiers, each on a ring of candy-striped pillars. It isn't how many pillars you spoil that counts, but which ones. Seven candles on top, a crown on each. |
| 3 | **Lift-Off** | 350 pieces: a rocket standing on its own flames, with two boosters strapped on by ties that run through all three and a launch tower holding it by the shoulder. Five crowns. |
| 4 | **The Thousand-Year Bonsai** | 220 pieces: every branch is a see-saw with a cloud of leaves on each end, pinned down by the tree above it. Five crowns. |
| 5 | **The Vertigo Express** | 470 pieces: a roller coaster on a ring of twenty slim trestles. The trestles hold up the track, and the track is all that steadies the trestles. Six crowns ride the train. |
| 6 | **The Iron Tower** | 330 pieces, 30 high: four legs curving in too far to stand alone, held apart by the platforms across their tops. Five crowns. |
| 7 | **The Kraken's Catch** | 430 pieces: four leaning tentacles hold a three-masted galleon out of the sea, and only the galleon keeps them apart. Five crowns. |
| 8 | **The Ringed Planet** | 310 pieces: the ring's spokes are caught between the two halves of the planet, and only the weight of the top half stops them from tipping out. Two moons, six crowns. |
| 9 | **Checkmate** | 320 pieces: six giant chessmen, each a balancing act with its own weak spot, and each wearing a crown. |
| 10 | **Pagoda of Five Winds** | 310 pieces, 26 high: five wide roofs, each carrying everything above it, so a post pulled out low down is felt all the way up. Thirteen crowns, twelve of them on the corners of the roofs. |
| 11 | **The Great Span** | 390 pieces: a suspension bridge whose two halves are see-saws, joined by nothing but the plank in the middle. Five crowns. |
| 12 | **The Lost Temple** | 210 pieces: a hollow stepped pyramid. The stones beside every doorway are held at one end only. Two crowns, one of them deep inside. |
| 13 | **Palace of Domes** | 380 pieces: five onion domes, each wider than its tower and standing on a ring of windows. Seven crowns. |
| 14 | **Castle in the Clouds** | 230 pieces, 25 high: a castle on a cloud, and the whole cloud on one twisting beanstalk. Five crowns. |

Each tower was tuned headlessly: it has to stand on its own, every piece has to slide out, no piece
may rest on a single piece running the same way (pulling that one would drop it), and bot playtests
check how long each lasts. A careless player (random pieces) drops a crown after about 8 pulls on
Classic and about 3 on The Trident; a careful one lasts roughly 8–30 pulls on any of them. The Wonders
have more pieces to choose from, so they last longer: a careless player gets about 12 pulls out of
The Dragon and 5 out of Castle in the Clouds, and a careful one usually lasts fifty or more.

## Controls (phone)

* Hold the phone like a TV remote, top edge pointing at the TV. On joining, tap **I'm pointing at it!**
  while aiming at the middle of the screen. Tap **◎ Re-center** any time the pointer drifts.
  (Holding it upright like a camera works too; re-center in that grip.)
* **Throw:** hold the big button and flick your wrist toward the TV. Harder flick = faster ball.
  A quick tap lobs a gentle ball.
* **Grab (Tower Pull):** hold **GRAB** on a piece, then slide your thumb (or tilt the phone) the
  way you want the piece to go, as seen on the TV: down/back = toward you, up = away, left/right =
  left/right. Pieces only slide along their length (on the Twister that's a different way every
  layer); arrows on the TV show the two ways the grabbed piece can move. Longer pieces move further
  for the same thumb slide.
  Use the **camera pad** above the button to get a better angle first. On the TV remote, the
  arrow keys move the camera too.
* No motion sensors? ⚙ → **Aiming: Touch pad**, then drag to aim and hold-and-release to throw.
* The controller stays upright while you swing the phone. On Android, tapping JOIN switches to
  full screen with portrait locked. On iPhone (or after leaving full screen), the page turns itself
  back if the phone auto-rotates. You can turn this off in ⚙ (**Keep the screen upright**).
* The first player to join is the **host** (♛) and picks the mode on their phone. The TV remote works too.

## Setting it up

The game is a web app hosted on GitHub Pages. The Android TV app is a thin full-screen WebView that
opens it, so game updates only need a `git push`, not a new APK.

1. **Create the repo.** On GitHub, make a new repository called `topple-party` under your account
   and push this folder to its `main` branch:
   ```sh
   git init && git add -A && git commit -m "Topple Party"
   git branch -M main
   git remote add origin https://github.com/penguin-grenade/topple-party.git
   git push -u origin main
   ```
2. **Turn on Pages.** Repo → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
   Then re-run the **Build & deploy** workflow (Actions tab), or just push again.
3. **Try it in a browser.** When the workflow finishes, open
   <https://penguin-grenade.github.io/topple-party/> on a computer. Scan the QR code with your phone.
4. **Install the TV app.** Download `TopplePartyTV.apk` from
   `https://penguin-grenade.github.io/topple-party/TopplePartyTV.apk` after the first deploy:
   * **Easiest:** install the free *Downloader* app on the TV, enter that URL, and install.
     (Allow "Install unknown apps" for Downloader when asked.)
   * **Or with adb:** enable Developer options + USB/network debugging on the TV, then
     `adb connect <tv-ip>` and `adb install TopplePartyTV.apk`.
5. Launch **Topple Party** from the TV's app row and scan the QR code with your phones.

If you fork/rename the repo, the workflow builds an APK pointing at *your* Pages URL automatically
(grab it from the Actions run's artifacts or from `<your pages url>/TopplePartyTV.apk`).
If the TV app can't reach the game it shows a screen where you can edit the URL with the remote (HTTPS only).

### TV remote

Arrows move, **OK** selects, **Back** pauses / goes back. The pause menu also has the sound switch. In the lobby: pick a mode, set the
number of rounds with ◀ ▶, then **START**. `M` on a keyboard toggles sound, `F` toggles full screen.
Pointer remotes (LG Magic Remote, Samsung's cursor) and mice can click every card and button.

## Playing in a smart TV's web browser (no app needed)

Any TV (or streaming stick, console, or laptop plugged into the TV) with a modern enough browser
can run the game straight from the web page:

1. Open **<https://penguin-grenade.github.io/topple-party/>** in the TV's browser (Samsung Internet
   on Tizen, the LG webOS browser, Silk on Fire TV, and so on). Bookmark it; typing URLs with a remote
   is no fun.
2. Click **Full screen** (bottom right), or press `F` on a keyboard.
3. Press OK or click once so the browser allows sound.
4. Phones scan the QR code as usual.

The remote's **Back** button pauses the game instead of leaving the page.

**Requirements:** WebGL 2, WebAssembly, and WebRTC in a roughly Chrome 75-level browser engine. That
usually means TVs from about 2020–2021 onward. If a browser is too old, the page says what's
missing instead of showing a blank screen. This hasn't been tested on real TVs yet, and some TV
browsers may block WebRTC (phones then can't connect); the Android TV app avoids that.

## How the networking works

* The TV page creates a room on the free public [PeerJS](https://peerjs.com) broker
  (`0.peerjs.com`) and shows a QR code with a 4-letter room code.
* Phones open `…/p/#CODE`, and the broker only brokers the handshake. After that, phone and TV talk
  directly over a WebRTC data channel on your local network (with PeerJS's TURN relay as a fallback
  on networks that block device-to-device traffic).
* The controller page must be served over **HTTPS**, because phones only expose motion sensors to
  secure pages. GitHub Pages takes care of that.
* Internet is needed to load the game and for the handshake. A dropped phone reconnects automatically and keeps
  its score and color.
* If every player leaves mid-game, the game freezes and the TV counts down 10 seconds for someone to
  rejoin, then ends and goes back to the lobby.

**Self-hosting the broker (optional):** run `npm run signal` (starts a PeerJS server on port 9000)
and open the TV page with `?peerHost=<host>&peerPort=9000&peerSecure=0`. The QR code passes those
settings on to the phones. A page loaded over HTTPS (GitHub Pages included) can only reach a broker that
also has HTTPS, so leave out `peerSecure=0` there and put the broker behind a certificate.

## Development

```sh
npm install
npm run dev          # http://localhost:5173
```

* `http://localhost:5173/?local` runs without the network: open the phone page from the QR link in
  another tab of the same browser (it uses BroadcastChannel).
* Press **K** on the TV page to add a **mouse player** (move to aim, hold and release to throw;
  in Tower Pull hold on a block and drag down).
* `npm run dev:https` serves over HTTPS with a self-signed certificate, so real phones on your Wi-Fi
  can use motion sensors against your dev machine (accept the certificate warning once).
* **F2** toggles an FPS / render-scale readout. Rendering resolution adapts automatically to keep weak
  TV GPUs smooth.
* `npm run build` type-checks and outputs the static site to `dist/`.
* `npm test` runs the quick checks (under a minute on four cores): game rules, networking, levels, tower files, and that every
  tower stands on its own. CI runs it on every pull request and before every deploy.
* `npm run test:physics` runs headless physics checks: every level must stand still when untouched,
  sample throws, and every Tower Pull tower must stand on its own with every piece able to slide out
  (about 20 minutes on four cores, most of it pulling every piece of every tower).
* `npm run test:towers` adds bot playtests of each tower (slow: around 40 minutes). `tests/towers-check.ts`
  is a small tower lab: pass tower ids or numbers, `--survey` (which first pulls topple it),
  `--games N` (random-pull bots), `--careful N` (bots that test before they pull). It checks as many
  towers at once as there are cores (`--jobs N` to change that). Try new designs
  in `tests/tower-variants.ts` before adding them to the game.

### Project layout

```
index.html            TV page (lobby, HUD, results)
p/index.html          phone controller page
src/shared/           protocol, networking (PeerJS / BroadcastChannel), QR encoder
src/controller/       phone: motion.ts (pointer + flick detection), main.ts (UI)
src/tv/sim/           physics (Rapier): blocks, levels, explosions, scoring, Tower Pull grab
src/tv/sim/towers.ts  the twenty-one classic Tower Pull towers; pull.ts has the shared pulled-out/toppled rules
src/tv/sim/wonders/   the fourteen Wonders, one file each
src/tv/sim/towerKit.ts  what towers are built from: layers, round layers, columns, paint
src/tv/sim/towerFile.ts  tower file format: validation, structural checks, to/from JSON (no three.js/physics)
src/tv/towerLoader.ts bundled tower files, ?tower= URLs, phone imports
edit/index.html       Tower Editor page; src/editor/ has the plan view, 3D preview and document model
src/tv/sim/pullSim.ts simulated pulls and settle runs, shared by the tower lab and the editor
public/towers/        tower files the game loads (index.json lists them); examples/ = the built-ins as files
scripts/towers.ts     export the built-ins, rebuild the index, check a file
docs/tower-format.md  the tower file format
src/tv/render/        three.js scene, procedural textures, particles
src/tv/game.ts        players, lobby, networking glue, TV remote input
src/tv/modes.ts       Practice, Blast Party, Best Shot, Tower Pull
android/              Android TV app (WebView wrapper, Gradle project)
.github/workflows/    builds the site + APK and deploys to GitHub Pages
```

Adding a level: add an entry to `LEVELS` in `src/tv/sim/levels.ts`. Builders like `b.plinth`,
`b.column`, `b.row`, `b.pyramid` and `b.pyramid3d` place blocks; anything that falls below its
stand's top scores.

Adding a tower in code: add an entry to `TOWERS` in `src/tv/sim/towers.ts`. `layer(b, y, { n, len, ang, cx, cz, skip, gold })`
lays `n` pieces of length `len` side by side, running along `ang` (any angle), and returns the top;
`piece()` places a single piece and `fill()` packs pieces across a span (handy for corbels).
`src/tv/sim/towerKit.ts` has these and more: `disc()` for round layers, `turned()` for anything made on
a lathe (domes, tree tops, chessmen), `column()` and `post()` for legs, `beams()` for decks and rafters.
Every helper takes a `paint` ('#rrggbb', or a function that picks one per piece), and `b.color` is the brush
for everything placed after it. The structures in `src/tv/sim/wonders/` are worked examples.
The camera frames each tower automatically. Run `tsx tests/towers-check.ts <id> --survey --games 12`
to check it.

### Tower Editor and tower files

**<https://penguin-grenade.github.io/topple-party/edit/>** is the Tower Editor: a top-down,
layer-by-layer designer with a 3D preview. Place pieces, rows, crowns and plinths (snapping to the
game's grid), paint them, duplicate a layer turned 90° with one key, and watch the checks panel flag overlaps,
floating blocks and single-parallel supports as you go. **Settle test** builds the tower in the
real physics engine and shows whether it stands; **Pull selected** pulls a piece the way a player
would and reports a clean pull, a spill or a dropped crown. **Save .json** downloads the tower
file, **Copy JSON** puts it on the clipboard for the phone's import, and **Play in game** opens the
game with the tower already in its list. The editor autosaves to the browser. Locally it's
`http://localhost:5173/edit/`.

Towers are plain JSON **tower files**: a flat list of pieces and crowns any tool can write.
[docs/tower-format.md](docs/tower-format.md) has the format; `public/towers/examples/` has every
built-in tower exported as one (the editor's *Load example…* menu opens them). The game loads files listed in `public/towers/index.json`
at start-up, any `?tower=<url>` on the TV page, and files the host pastes or picks on their phone
(**Import tower file…** in the lobby). `npm run towers:check my.json` runs the structural checks
(overlaps, floating blocks, single-parallel supports) and `tsx tests/towers-check.ts my.json --survey`
runs the physics.

## Android app details

* Package `io.github.penguingrenade.toppleparty`, min Android 5.0, shows in the Android TV / Google TV
  launcher (leanback banner) and also installs on phones/tablets.
* The game URL lives in `android/app/src/main/java/.../Config.java` (the workflow rewrites it).
* Open `android/` in Android Studio to build it yourself.
* CI also builds `TopplePartyTV.aab`, the app bundle Google Play needs. `versionCode` is the workflow's run number.
* The TV may start its screensaver when no players are connected; it's held off while anyone is playing.
* **Signing:** CI builds are signed with a throwaway debug key unless you add repo secrets
  `TOPPLE_KEYSTORE_BASE64` (base64 of a `.jks` with key alias `topple`) and
  `TOPPLE_KEYSTORE_PASSWORD`. Use the same key every time if you want TV app updates to install
  over the old version. Otherwise uninstall the old one first.

## Troubleshooting

* **Phone says "No game found":** check the 4-letter code; the TV must show "Ready for players".
* **Stuck on "Connecting…" / "Reconnecting…":** the phone and TV both need internet. Some guest
  Wi-Fi networks block devices from talking to each other. The TURN fallback usually handles that,
  but a phone hotspot or home network is more reliable.
* **Pointer doesn't move (iPhone):** allow Motion & Orientation access when prompted. If you denied
  it, reload the page. **Firefox on Android** has limited sensor support, so use Chrome.
* **Pointer drifts:** aim at the middle of the TV and tap **◎ Re-center**. Adjust sensitivity in ⚙.
* **Choppy on the TV:** the game lowers its render resolution automatically. Press **F2** with a
  keyboard to see FPS. Blocks are drawn instanced (one draw call per kind of block), so even the
  630-piece Metropolis is only a few dozen draw calls and the Wonders are at most 150. The physics is a SIMD
  build where the browser has it (Chrome 91 and up) and the plain one where it doesn't. If a TV still
  struggles, the megastructures (Classics 17–21) and the biggest Wonders are the ones to skip.

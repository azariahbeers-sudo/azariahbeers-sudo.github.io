# Sky Aces

A browser-based flying game built with Three.js.

## Play locally

Run `npm start`, then open http://localhost:3000.

## Plane shop

Open the PLANE SHOP on the menu (or press `3`). Flying earns coins:
a ring is 🪙25, a balloon 🪙10 and a shot-down plane 🪙75.
Spend them on nine different planes, including the Sopwith Camel, Fokker
D.VII, Spitfire, SPAD S.XIII, Messerschmitt Bf 109, P-51 Mustang, Golden Flyer
and the super-fast P-38 Lightning. Each plane really flies differently
(speed and turning), and your
coins, owned planes and chosen plane are saved in the browser.
In multiplayer your plane keeps the shape you bought, coloured with
your lobby colour.

## Race mode

Pick **RACE** on the menu (or press `R`). Fourteen small glowing gates are
set in a zig-zag course around the globe that climbs and dives, and only the
next gate is shown — the last gate is gold. Fly through all fourteen as fast
as you can while the race clock counts up. Each gate pays 🪙25, and your
fastest time is saved in this browser. A green arrow points you toward the
next gate if it is off screen. The race course is clean: golden rings,
balloons, gift boxes, enemies and portals sit out race mode.

## Leaderboard

Pick **LEADERBOARD** on the menu (or press `L`) to see your best five Arcade
scores and fastest five Race times, along with the plane you flew and the
date. Every Arcade flight that scores points and every finished race can earn
a place on the board. Records are saved in this browser (and an old best
score or time shows up there too).

## Upgrades

At the bottom of the PLANE SHOP you will find four upgrades. They work with
**every plane** you own, and each upgrade has 5 levels that get more expensive:

- ⚙️ **Engine** — fly 10% faster per level (up to 50% faster)
- 🪶 **Handling** — turn 10% quicker per level (up to 50% quicker)
- 🔫 **Guns** — shoot 10% faster per level (up to 50% faster)
- ⏱️ **Clock** — Arcade rewards give 20% more time per level

Your upgrade levels are saved in the browser too.

## Achievements

Open **ACHIEVEMENTS** on the menu, press `4`, or tap the floating 🏅 icon at
the bottom of the screen to see 30 goals and your progress. The icon shows the
unlocked count and works during flight too; the game pauses while the panel is
open. They cover flying, rings, balloons, dogfights, loops, portals,
power-ups, the plane shop, high scores and multiplayer. Unlocking one shows a
gold pop-up. Visit all four worlds and try all four powers to complete their
collections. Unlock the other 29 to earn the final **Sky Legend** crown.
Achievement progress is saved in this browser.

## Power-up boxes

Fly through a spinning gift box to gain a power (and 🪙15 coins). The box
colour and floating emoji show which one it holds:

- 🛡️ **Shield** (blue) — blocks enemy bullets for 10 seconds
- ⚡ **Turbo** (orange) — fly much faster for 10 seconds
- 💥 **Rapid Guns** (red) — your guns fire much faster for 10 seconds
- ❤️ **Repair** (green) — mends 6 health straight away

The first box is straight ahead of the starting area, past the first ring
and balloon. Collected boxes reappear somewhere new after 20 seconds with a
new random power. Your active powers and their countdown show above the
health bar. In single-player games an arrow on the screen edge points to
the nearest ⚡ Turbo box (with its distance) until it is on screen.
In multiplayer each player picks up their own boxes locally.

## Become an Ace — the boss dimension

Shoot down 5 enemy planes and you become an **Ace** 🏅: flash! — you are
teleported to the dark **Boss Dimension** to fight a giant boss plane
(20 hits to shoot it down; it chases you, turns fast and shoots often —
watch its health bar at the top). Grabbing a Shield, Turbo or Rapid Guns
box in there still works and really helps. Shoot the boss down for
🪙300 coins (+1000 points and 15 seconds in Arcade) and a golden portal
opens where it fell: fly through it to return to the world you came from.
Every 5 kills takes you back for another boss fight. This is a
single-player adventure — computer enemies (and the boss) do not appear
in multiplayer games.

## Sky portal

Fly straight ahead from the starting area to find a glowing portal. Each one
leads to the next world in a loop:

**Sunny Seas → Rose Sunset → Crystal Frost → Golden Isles → Sunny Seas**

Every world has a different coastline, landscape colours and sky. Turn around
after arriving to find the next portal. The top-left display names the current
world and the next destination. Portals work in every game mode, including
multiplayer; you can only see and shoot other players in the same world.

## Build

Run `npm run build`. The `dist/` folder contains the complete static site.
Run `npm test` to check that the build includes the game and its Three.js files.

## Publish

In the repository's **Settings → Pages**, set **Source** to **GitHub Actions**.
Push to `master` (or run the Pages workflow manually) to test, build, and deploy.

Live site: https://azariahbeers-sudo.github.io/

GitHub Pages serves the built files; it does not run the local Node.js server.

## Multiplayer

For local multiplayer, run `npm start` and open the game from that server (on
this computer or on your Wi-Fi). For public multiplayer on the live website,
the included Node.js server needs its own public host.

### Public multiplayer setup (one time)

1. Push the latest code, including `render.yaml`, to GitHub.
2. Open [Deploy multiplayer server to Render](https://render.com/deploy?repo=https://github.com/azariahbeers-sudo/azariahbeers-sudo.github.io).
3. Sign in to Render and apply the blueprint. It creates the free Node.js
   service named `sky-aces-azariah`; no credit card or database is needed.
4. Wait for Render's deployment, then refresh the live game. Its MULTIPLAYER
   button uses the public server configured by `PUBLIC_MULTIPLAYER_URL` in
   `game.js`.

The free server sleeps when nobody uses it. The first visit can take about a
minute while it wakes; the game retries automatically. If Render gives the
service a different address, update `PUBLIC_MULTIPLAYER_URL` near the
multiplayer settings in `game.js`.

A temporary Cloudflare quick tunnel may also be used while testing. That kind
of server only works while the host computer, Node.js server and tunnel are
running, and its address can change when the tunnel restarts. Use Render or
another permanent host for a dependable public address.

Choose MULTIPLAYER on the menu, pick a plane name and a colour, and fly.
Up to 8 players fit in a game, and no two planes can have the same colour.
Every plane has 15 health. Multiplayer bullets do half a point of damage,
so it takes 30 hits to shoot another plane down and score a point.
A shot-down player is back in the air after 5 seconds.
Press Esc (or the LEAVE button) to leave the game.

### Voice chat

Voice chat is optional and starts switched off. During multiplayer, click
**VOICE: OFF** (or press **T**) and allow the browser to use your microphone.
Other players who have also switched voice on can then hear you. Click the
button or press T again to switch your microphone off completely.

Browsers only allow microphones on secure sites or on `localhost`. Two windows
on this computer can use `http://localhost:3000`; other devices need an HTTPS
address because plain network addresses such as `http://192.168...` are not
considered secure.

Start the server with `DEBUG=1 npm start` to see who joins, leaves and shoots.

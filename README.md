# Sky Aces

A browser-based flying game built with Three.js.

## Play locally

Run `npm start`, then open http://localhost:3000.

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

Multiplayer needs the Node.js server, so it only works when you run `npm start`
and open the game from that server (on this computer or on your Wi-Fi).
On the live site the MULTIPLAYER button stays switched off.

Choose MULTIPLAYER on the menu, pick a plane name and a colour, and fly.
Up to 8 players fit in a game, and no two planes can have the same colour.
Every plane has 15 health. Shoot another plane down to score a point.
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

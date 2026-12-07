# Sky Aces

A browser-based flying game built with Three.js.

## Play locally

Run `npm start`, then open http://localhost:3000.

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

Start the server with `DEBUG=1 npm start` to see who joins, leaves and shoots.

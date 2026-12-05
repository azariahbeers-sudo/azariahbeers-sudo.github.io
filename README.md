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

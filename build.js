const { cpSync, mkdirSync, rmSync } = require('node:fs');
const path = require('node:path');

const output = path.join(__dirname, 'dist');
rmSync(output, { recursive: true, force: true });
mkdirSync(output);
for (const file of ['index.html', 'game.js', 'vendor']) {
  cpSync(path.join(__dirname, file), path.join(output, file), { recursive: true });
}
console.log('Built Sky Aces in dist/');

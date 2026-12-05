const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { readFileSync, readdirSync, writeFileSync } = require('node:fs');

test('build includes only the game and replaces stale output', () => {
  const build = () => execFileSync(process.execPath, ['build.js'], { cwd: __dirname });
  build();
  writeFileSync(`${__dirname}/dist/stale.txt`, 'old output');
  build();
  assert.deepEqual(readdirSync(`${__dirname}/dist`).sort(), ['game.js', 'index.html', 'vendor']);
  assert.deepEqual(readdirSync(`${__dirname}/dist/vendor`).sort(), ['three.core.js', 'three.module.js']);
  for (const file of ['index.html', 'game.js', 'vendor/three.module.js', 'vendor/three.core.js']) {
    assert.deepEqual(readFileSync(`${__dirname}/dist/${file}`), readFileSync(`${__dirname}/${file}`));
  }
});

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');

test('the menu has a race mode with its own HUD', () => {
  const html = readFileSync(`${__dirname}/index.html`, 'utf8');
  assert.match(html, /data-mode="race"/);
  assert.match(html, /<span class="name">RACE<\/span>/);
  assert.match(html, /id="raceHud"/);
  assert.match(html, /id="raceGate"/);
  assert.match(html, /id="raceTime"/);
});

test('race mode has a hard gate course, saves the best time and finishes through the game-over screen', () => {
  const source = readFileSync(`${__dirname}/game.js`, 'utf8');
  assert.match(source, /const RACE_GATE_COUNT = 14;/);
  assert.match(source, /const RACE_GATE_RADIUS = 8;/);
  assert.match(source, /const RACE_GATE_OFFSET = 65;/);
  assert.match(source, /chosen !== 'race'/);
  assert.match(source, /function makeRaceGates\(\)/);
  assert.match(source, /function startRace\(\)/);
  assert.match(source, /function updateRace\(dt\)/);
  assert.match(source, /localStorage\.setItem\('skyAcesBestRace2'/);
  assert.match(source, /localStorage\.getItem\('skyAcesBestRace2'\)/);
  assert.match(source, /endGame\('RACE COMPLETE!'\)/);
  assert.match(source, /mode !== 'race' && input\.fire/);
});

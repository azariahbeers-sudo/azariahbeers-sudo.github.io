const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');

test('the menu has a leaderboard button and screen for scores and race times', () => {
  const html = readFileSync(`${__dirname}/index.html`, 'utf8');
  assert.match(html, /id="leaderboardButton"/);
  assert.match(html, /id="leaderboard"/);
  assert.match(html, /id="arcadeLeaderboard"/);
  assert.match(html, /id="raceLeaderboard"/);
  assert.match(html, /id="leaderboardBack"/);
  assert.match(html, /Press L/);
});

test('the leaderboard keeps the best five scores and race times and saves them', () => {
  const source = readFileSync(`${__dirname}/game.js`, 'utf8');
  assert.match(source, /const LEADERBOARD_SIZE = 5;/);
  assert.match(source, /loadLeaderboard\('skyAcesArcadeLeaderboard', 'score'\)/);
  assert.match(source, /loadLeaderboard\('skyAcesRaceLeaderboard', 'time'\)/);
  assert.match(source, /localStorage\.setItem\('skyAcesArcadeLeaderboard'/);
  assert.match(source, /localStorage\.setItem\('skyAcesRaceLeaderboard'/);
  assert.match(source, /addLeaderboardEntry\(arcadeLeaderboard, 'score', score\)/);
  assert.match(source, /addLeaderboardEntry\(raceLeaderboard, 'time', raceTime\)/);
  assert.match(source, /function openLeaderboard\(\)/);
  assert.match(source, /event\.code === 'KeyL'/);
});

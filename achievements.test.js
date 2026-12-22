const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');

test('the game has exactly 30 unique achievements including Sky Legend', () => {
  const source = readFileSync(`${__dirname}/game.js`, 'utf8');
  const block = source.split('const ACHIEVEMENTS = [')[1]?.split('];\nconst ACHIEVEMENT_STATS')[0];
  assert.ok(block, 'achievement definitions can be found');
  const ids = [...block.matchAll(/\{ id: '([^']+)'/g)].map((match) => match[1]);
  assert.equal(ids.length, 30);
  assert.equal(new Set(ids).size, 30);
  assert.equal(ids.at(-1), 'skyLegend');
  for (const id of [
    'firstFlight', 'firstRing', 'ringRunner', 'firstBalloon', 'balloonBaron',
    'firstEnemy', 'acePilot', 'bossBreaker', 'loopPilot', 'firstPortal',
    'worldTour', 'firstPower', 'allPowers', 'newWings', 'fullHangar',
    'coinCollector', 'multiplayerDebut', 'multiplayerWin', 'highScore',
    'frequentFlyer', 'ringRoyalty', 'balloonBlizzard', 'sharpshooter',
    'loopChampion', 'portalHopper', 'boxCollector', 'bossHunter',
    'coinTycoon', 'skyChampion',
  ]) {
    assert.ok(ids.includes(id), `missing achievement: ${id}`);
  }
});

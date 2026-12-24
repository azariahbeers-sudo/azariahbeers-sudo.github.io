const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');

test('the shop has four upgrades with five levels each', () => {
  const source = readFileSync(`${__dirname}/game.js`, 'utf8');
  const block = source.split('const UPGRADE_CATALOG = [')[1]?.split('\n];')[0];
  assert.ok(block, 'upgrade catalog can be found');
  const upgrades = [...block.matchAll(/id: '([^']+)', icon: '[^']+', name: '([^']+)'.*?baseCost: (\d+), maxLevel: (\d+)/g)]
    .map((match) => ({ id: match[1], name: match[2], baseCost: Number(match[3]), maxLevel: Number(match[4]) }));
  assert.equal(upgrades.length, 4);
  assert.equal(new Set(upgrades.map((upgrade) => upgrade.id)).size, 4);
  for (const id of ['engine', 'handling', 'guns', 'clock']) {
    assert.ok(upgrades.some((upgrade) => upgrade.id === id), `missing upgrade: ${id}`);
  }
  for (const upgrade of upgrades) {
    assert.ok(upgrade.baseCost > 0);
    assert.equal(upgrade.maxLevel, 5);
  }
});

test('upgrades are saved and change flying, shooting and Arcade time', () => {
  const source = readFileSync(`${__dirname}/game.js`, 'utf8');
  assert.match(source, /localStorage\.setItem\('skyAcesUpgrades'/);
  assert.match(source, /localStorage\.getItem\('skyAcesUpgrades'\)/);
  assert.ok((source.match(/\* speedUpgradeMul\(\)/g) || []).length >= 3, 'Engine upgrade applies to all speed calculations');
  assert.match(source, /selectedPlaneDef\.turnMul \* turnUpgradeMul\(\)/);
  assert.match(source, /\(rapidTime > 0 \? RAPID_INTERVAL : FIRE_INTERVAL\) \* gunUpgradeMul\(\)/);
  assert.match(source, /return 1 \+ 0\.1 \* getUpgradeLevel\('engine'\)/);
  assert.match(source, /return 1 \+ 0\.1 \* getUpgradeLevel\('handling'\)/);
  assert.match(source, /return 1 - 0\.1 \* getUpgradeLevel\('guns'\)/);
  assert.match(source, /return 1 \+ 0\.2 \* getUpgradeLevel\('clock'\)/);
  assert.match(source, /Math\.round\(seconds \* timeUpgradeMul\(\)\)/);
});

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');

test('the shop has nine unique planes with ascending prices', () => {
  const source = readFileSync(`${__dirname}/game.js`, 'utf8');
  const block = source.split('const PLANE_CATALOG = [')[1]?.split('\n];\n\nlet coins')[0];
  assert.ok(block, 'plane catalog can be found');
  const planes = [...block.matchAll(/id: '([^']+)', name: '([^']+)', price: (\d+)/g)]
    .map((match) => ({ id: match[1], name: match[2], price: Number(match[3]) }));
  assert.equal(planes.length, 9);
  assert.equal(new Set(planes.map((plane) => plane.id)).size, 9);
  for (let i = 1; i < planes.length; i++) assert.ok(planes[i].price >= planes[i - 1].price);
  for (const id of ['dvii', 'spad', 'mustang', 'lightning']) {
    assert.ok(planes.some((plane) => plane.id === id), `missing plane: ${id}`);
  }
});

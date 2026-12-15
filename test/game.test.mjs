import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore, MAX, dailyGoal, next, level } from '../src/game.ts'

const day = '2026-10-23'
const step = (g, action) => next(g, action, () => 0.8, day).game
const join = (from, to) => ({ type: 'join', from, to })

test('fresh board, valid saves, legacy progress, corrupt saves', () => {
  const g = fresh(day)
  assert.equal(g.tiles.length, 25)
  assert.deepEqual(restore(JSON.stringify(g), day), g)
  const old = { tiles: Array(25).fill(1), best: 2, moves: 10, coins: 160 }
  assert.equal(restore(JSON.stringify(old), day).coins, 160)
  for (const bad of [
    null,
    '{}',
    'false',
    '[',
    JSON.stringify({ ...g, coins: -1 }),
    JSON.stringify({ ...g, tiles: [2] }),
    JSON.stringify({ ...g, tiles: Array(25).fill(10) }),
  ]) {
    assert.deepEqual(restore(bad, day), g)
  }
})
test('drop boundaries, mismatches and moves', () => {
  const g = fresh(day)
  for (const a of [
    join(0, 0),
    join(1, 0),
    join(-1, 0),
    join(0, 25),
    join(0, 2),
    join(0, 2.1),
    { type: 'plant', at: 6 },
  ]) {
    assert.equal(step(g, a), g)
  }
  const moved = step(g, join(0, 1))
  assert.deepEqual(moved.tiles.slice(0, 2), [0, 1])
  assert.equal(moved.coins, g.coins)
  assert.equal(moved.moves, 1)
  assert.equal(g.tiles[0], 1)
})
test('first quest, coins, level-up, travel and purchases', () => {
  const g = fresh(day)
  assert.equal(step(g, { type: 'travel', land: 1 }), g)
  assert.equal(step(g, { type: 'buy', item: 2 }), g)
  const merged = step({ ...g, xp: 85 }, join(6, 18))
  assert.equal(merged.coins, 50 + 8 + 50 + 20)
  assert.equal(merged.tiles[18], 5)
  assert.equal(merged.quest, 6)
  assert.equal(level(merged), 2)
  assert.equal(step(merged, { type: 'travel', land: 1 }).land, 1)
  const bought = step(merged, { type: 'buy', item: 2 })
  assert.equal(bought.coins, 48)
  assert.equal(bought.tiles.filter((v) => v === 5).length, 2)
})
test('can always plant or merge even on a full board of palaces', () => {
  const g = { ...fresh(day), tiles: Array(25).fill(MAX), best: MAX }
  assert.equal(step(g, { type: 'plant' }), g)
  assert.equal(step(g, { type: 'buy', item: 1 }), g)
  const room = step(g, join(1, 3))
  assert.equal(room.tiles[3], MAX)
  assert.equal(room.tiles[1], 0)
  assert.equal(step(room, { type: 'plant' }).tiles[1], 1)
})
test('daily reward once and rollover on UTC day change', () => {
  const g = fresh(day)
  assert.equal(step(g, { type: 'claim' }), g)
  g.daily = dailyGoal(day)
  const earned = step(g, { type: 'claim' })
  assert.equal(earned.coins, 110)
  assert.equal(step(earned, { type: 'claim' }), earned)
  assert.equal(restore(JSON.stringify(earned), '2026-10-24').daily, 0)
  assert.equal(next(earned, join(0, 3), Math.random, '2026-10-24').game.daily, 1)
})
test('a player can win even with the worst possible planting rolls', () => {
  let g = fresh(day)
  const quests = []
  for (let i = 0; i < 500; i++) {
    const from = g.tiles.findIndex((n, j) => n && g.tiles.indexOf(n) !== j)
    const action = from < 0 ? { type: 'plant' } : join(from, g.tiles.indexOf(g.tiles[from]))
    const result = next(g, action, () => 0.99, day)
    assert.notEqual(result.game, g)
    if (result.reward) quests.push(g.quest)
    g = result.game
    if (result.won) break
  }
  assert.equal(g.best, MAX)
  assert.equal(g.victories, 1)
  assert.deepEqual(quests, [5, 6, 7, 8, 9])
})

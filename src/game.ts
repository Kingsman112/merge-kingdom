export const names = [
  'Plot',
  'Sprout',
  'Berry Bush',
  'Oak',
  'Cottage',
  'Windmill',
  'Watchtower',
  'Keep',
  'Castle',
  'Sky Palace',
]
export const MAX = names.length - 1
export const lands = ['Sunlit Vale', 'Amber Hills', 'Moonlit Glen']
export const unlocks = [1, 5, 7]
export const goods = [
  { tier: 3, price: 25 },
  { tier: 4, price: 45 },
  { tier: 5, price: 80 },
]
export type Game = {
  tiles: number[]
  coins: number
  best: number
  moves: number
  xp: number
  quest: number
  victories: number
  land: number
  day: string
  daily: number
  claimed: boolean
}
export type Action =
  | { type: 'plant'; at?: number }
  | { type: 'join'; from: number; to: number }
  | { type: 'buy'; item: number }
  | { type: 'travel'; land: number }
  | { type: 'claim' }
export type Result = {
  game: Game
  changed: number[]
  merged?: number
  reward?: number
  message?: string
  won?: boolean
}
export const dateKey = () => new Date().toISOString().slice(0, 10)
export const dailyGoal = (date: string) => 8 + (Number(date.slice(-2)) % 5)
export const level = (g: Game) => Math.floor(g.xp / 100) + 1
export const bounty = (tier: number) => 10 * tier
export const goalName = (tier: number) => 'Build a ' + names[tier]
export function fresh(day = dateKey()): Game {
  return {
    tiles: [1, 0, 3, 1, 0, 2, 4, 0, 2, 3, 0, 1, 3, 0, 1, 3, 0, 2, 4, 0, 1, 2, 0, 1, 2],
    coins: 50,
    best: 4,
    moves: 0,
    xp: 0,
    quest: 5,
    victories: 0,
    land: 0,
    day,
    daily: 0,
    claimed: false,
  }
}
function valid(n: unknown, min = 0, max = 1e12): n is number {
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= min && n <= max
}
export function restore(raw: string | null, day = dateKey()): Game {
  const base = fresh(day)
  if (!raw) return base
  try {
    const g = JSON.parse(raw)
    if (
      !Array.isArray(g.tiles) ||
      g.tiles.length !== 25 ||
      !g.tiles.every((t: unknown) => valid(t, 0, MAX)) ||
      !valid(g.moves) ||
      !valid(g.coins)
    )
      return base
    const best = Math.max(...g.tiles, valid(g.best, 1, MAX) ? g.best : 1)
    const sameDay = g.day === day
    return {
      ...base,
      tiles: g.tiles,
      best,
      coins: g.coins,
      moves: g.moves,
      xp: valid(g.xp) ? g.xp : 0,
      quest: valid(g.quest, 5, MAX) ? g.quest : Math.min(MAX, Math.max(5, best + 1)),
      victories: valid(g.victories) ? g.victories : 0,
      land: valid(g.land, 0, lands.length - 1) && unlocks[g.land] <= best ? g.land : 0,
      daily: sameDay && valid(g.daily, 0, dailyGoal(day)) ? g.daily : 0,
      claimed: sameDay && g.claimed === true,
    }
  } catch {
    return base
  }
}
export function next(g: Game, action: Action, random = Math.random, today = dateKey()): Result {
  const game = { ...g, tiles: g.tiles.slice() }
  const { tiles } = game
  if (game.day !== today) Object.assign(game, { day: today, daily: 0, claimed: false })
  const reject = (message: string): Result => ({ game: g, changed: [], message })
  const plot = (i: number) => valid(i, 0, 24)
  const holes = tiles.flatMap((v, i) => (v === 0 ? [i] : []))
  const free = () => holes.splice(Math.floor(random() * holes.length), 1)[0]
  const full = 'Board full! Merge a matching pair.'
  switch (action.type) {
    case 'plant': {
      if (!holes.length) return reject(full)
      const { at } = action
      if (at !== undefined && (!plot(at) || tiles[at])) return reject('Choose an empty plot.')
      const changed = at === undefined ? Array.from({ length: Math.min(3, holes.length) }, free) : [at]
      for (const i of changed) {
        const roll = random()
        tiles[i] = roll < 0.07 && game.best >= 3 ? 3 : roll < 0.27 && game.best >= 2 ? 2 : 1
      }
      game.moves++
      return { game, changed }
    }
    case 'join': {
      const { from, to } = action
      if (!plot(from) || !plot(to) || from === to || !tiles[from]) return reject('Choose two plots.')
      const tier = tiles[from]
      if (tiles[to] && tiles[to] !== tier) return reject('Match two of the same kind.')
      tiles[from] = 0
      game.moves++
      if (!tiles[to]) {
        tiles[to] = tier
        return { game, changed: [to] }
      }
      const merged = (tiles[to] = Math.min(MAX, tier + 1))
      game.best = Math.max(game.best, merged)
      game.daily = Math.min(game.daily + 1, dailyGoal(today))
      game.xp += tier * 5
      game.coins += tier * 2 + (level(game) > level(g) ? 20 : 0)
      const won = merged === MAX && game.victories === 0
      if (merged === MAX) game.victories++
      let reward = 0
      if (merged === game.quest) {
        reward = bounty(merged)
        game.coins += reward
        game.quest = merged === MAX ? 5 : merged + 1
      }
      return { game, changed: [to], merged, reward, won }
    }
    case 'buy': {
      const item = goods[action.item]
      if (!item || game.coins < item.price) return reject('Merge more tiles to earn coins.')
      if (!holes.length) return reject(full)
      const at = free()
      tiles[at] = item.tier
      game.best = Math.max(game.best, item.tier)
      game.coins -= item.price
      return { game, changed: [at] }
    }
    case 'claim':
      if (game.claimed || game.daily < dailyGoal(today)) return reject('Finish today’s challenge first.')
      game.claimed = true
      game.coins += 60
      return { game, changed: [] }
    case 'travel':
      if (!valid(action.land, 0, lands.length - 1) || game.best < unlocks[action.land])
        return reject('Discover more tiles to unlock this land.')
      game.land = action.land
      return { game, changed: [] }
  }
}

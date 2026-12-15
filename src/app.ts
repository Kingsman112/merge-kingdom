import {
  type Action,
  type Game,
  fresh,
  restore,
  next,
  names,
  level,
  bounty,
  goalName,
  dateKey,
  dailyGoal,
} from './game.ts'
import { logo, icon } from './icons.ts'
import { tile, island } from './tiles.ts'
import { landscape } from './world.ts'
import { sheet, type View } from './dialogs.ts'
import { ring, grass, bounce, reduceMotion } from './effects.ts'
import { bindBoard } from './input.ts'

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const board = el('board')
const dialog = el<HTMLDialogElement>('dialog')
const key = 'mergeKingdom'
let storage = true
function read(name: string) {
  try {
    return localStorage.getItem(name)
  } catch {
    storage = false
    return null
  }
}
function write(name: string, value: string) {
  try {
    localStorage.setItem(name, value)
  } catch {
    storage = false
  }
}
const loadGame = () => restore(read(key))
let g = loadGame()
let mute = read(key + 'Mute') === '1',
  motion = read(key + 'Still') !== '1'
let coinAnimation: Animation | undefined
let selected = -1,
  view: View = 'help',
  toastTimer = 0
const history: Game[] = []
const sprites = names.map((_, i) => (i ? tile(i).url() : ''))
const icons: Record<string, string> = { sprout: sprites[1] }
const goals: Record<number, string> = {}
function decorate(root: ParentNode = document) {
  for (const item of root.querySelectorAll<HTMLElement>('[data-icon]')) {
    const name = item.dataset.icon!
    item.style.backgroundImage = 'url(' + (icons[name] ??= icon(name).url()) + ')'
    item.setAttribute('aria-hidden', 'true')
  }
}

function notify(message: string) {
  clearTimeout(toastTimer)
  el('toast').textContent = message
  el('toast').classList.add('show')
  toastTimer = window.setTimeout(() => el('toast').classList.remove('show'), 2100)
}
function audio(notes: number[]) {
  ring(!mute, notes)
}
function sound() {
  el('sound').innerHTML = `<i data-icon="${mute ? 'mute' : 'sound'}"></i>`
  const label = mute ? 'Enable sound' : 'Mute sound'
  el('sound').title = label + ' (M)'
  el('sound').setAttribute('aria-label', label)
  decorate(el('sound'))
}
function toggleMute() {
  mute = !mute
  write(key + 'Mute', mute ? '1' : '0')
  sound()
  audio([523, 659])
}

let scene = '',
  frame = 0,
  visibleLand = -1
function drawWorld() {
  const world = el('world')
  const ratio = world.clientWidth / Math.max(world.clientHeight, 1)
  const h = 316,
    w = Math.max(120, Math.min(940, Math.round(ratio * h)))
  const id = [w, g.land, motion].join()
  if (scene === id) return
  scene = id
  visibleLand = g.land
  const bg = landscape(w, h, g.land).el
  world.replaceChildren(bg)
  if (motion)
    for (let i = 0; i < 24; i++) {
      const mote = document.createElement('i')
      mote.style.cssText = `left:${(i * 39) % 100}%;top:${59 + ((i * 19) % 44)}%;animation-delay:-${i * 0.77}s`
      world.append(mote)
    }
}
window.addEventListener('resize', () => {
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(drawWorld)
})

const cells = g.tiles.map((_, i) => {
  const b = document.createElement('button')
  b.className = 'cell'
  b.style.backgroundImage = 'url(' + grass(i) + ')'
  const img = new Image()
  img.alt = ''
  img.draggable = false
  img.hidden = true
  b.append(img)
  board.append(b)
  return b
})
const hint = 'Drag or tap matching tiles to merge'
function select(i = -1) {
  selected = i
  for (const [j, b] of cells.entries()) {
    b.classList.toggle('selected', i === j)
    b.classList.toggle('match', i >= 0 && i !== j && g.tiles[i] === g.tiles[j])
    b.setAttribute('aria-pressed', String(i === j))
  }
  el('hint').textContent =
    i < 0
      ? g.tiles.includes(0)
        ? hint
        : 'Board full! Merge two matching tiles'
      : g.tiles.indexOf(g.tiles[i]) !== g.tiles.lastIndexOf(g.tiles[i])
        ? names[g.tiles[i]] + ' selected. Match or move.'
        : 'No match. Tap again to cancel.'
}
function paint() {
  cells.forEach((b, i) => {
    const v = g.tiles[i]
    if (b.dataset.tier === String(v)) return
    b.dataset.tier = String(v)
    const img = b.firstElementChild as HTMLImageElement
    img.hidden = !v
    if (v) img.src = sprites[v]
    else img.removeAttribute('src')
    b.setAttribute(
      'aria-label',
      `${v ? names[v] : 'Empty plot'}, row ${1 + Math.floor(i / 5)}, column ${(i % 5) + 1}`,
    )
  })
  select()
  const xp = g.xp % 100
  el('bar').setAttribute('aria-valuenow', String(xp))
  el('bar').firstElementChild!.setAttribute('style', `width:${xp}%`)
  el('xp').textContent = xp + '/100 XP'
  el('level').textContent = 'Level ' + level(g)
  el('coins').textContent = String(g.coins)
  el('market').setAttribute('aria-label', `Market, ${g.coins} coins`)
  el('moves').textContent = String(g.moves)
  el('moveLabel').textContent = g.moves === 1 ? 'Move' : 'Moves'
  el('task').textContent = goalName(g.quest)
  el('prize').textContent = '+' + bounty(g.quest)
  el('stats').classList.toggle('compact', g.coins > 9999 || g.moves > 9999 || level(g) > 99)
  const goal = el<HTMLImageElement>('goal')
  if (goal.dataset.quest !== String(g.quest)) {
    goal.dataset.quest = String(g.quest)
    goal.src = goals[g.quest] ??= island(g.quest).url()
  }
  el<HTMLButtonElement>('undo').disabled = !history.length
  const full = !g.tiles.includes(0)
  el<HTMLButtonElement>('plant').disabled = full
  el('plant').querySelector('span')!.textContent = full ? 'Board Full' : 'Plant Seeds'
  el('notice').hidden = g.claimed || g.daily < dailyGoal(g.day)
  if (visibleLand !== g.land) drawWorld()
}
function save() {
  write(key, JSON.stringify(g))
  paint()
}
function record() {
  if (history.length >= 32) history.shift()
  history.push(g)
}
function refreshDay() {
  const day = dateKey()
  if (g.day !== day) g = { ...g, day, daily: 0, claimed: false }
}
function reset() {
  record()
  g = { ...fresh(), daily: g.daily, claimed: g.claimed, day: g.day }
  for (const a of board.getAnimations({ subtree: true })) a.cancel()
  save()
  audio([659, 523])
  notify('Fresh kingdom! Undo to restore.')
}
function undo() {
  abort()
  const previous = history.pop()
  if (!previous) return
  g = previous
  refreshDay()
  save()
  audio([440, 330])
  notify('Last action undone')
}

function act(action: Action) {
  abort()
  el('toast').classList.remove('show')
  refreshDay()
  const result = next(g, action)
  if (result.message) {
    select()
    audio([150])
    notify(result.message)
    return
  }
  const { changed, merged, reward, won } = result
  const old = g
  record()
  g = result.game
  save()
  if (motion) for (const at of changed) bounce(cells[at], !!merged)
  if (merged) {
    if (motion && !reduceMotion()) {
      const counter = el('coins')
      coinAnimation?.cancel()
      coinAnimation = counter.animate(
        [{ transform: 'scale(1.28)', color: '#fff' }, { transform: 'scale(1)' }],
        { duration: 275 },
      )
    }
    const bonus = level(g) > level(old)
    audio(reward || won ? [523, 659, 784, 1047] : [392, 523, 659])
    if (won) openView('victory')
    else if (reward) notify(`Quest complete! +${reward} coins${bonus ? ' · Level up! +20' : ''}`)
    else if (bonus) notify(`Level ${level(g)}! +20 coins`)
    else if (g.daily === dailyGoal(g.day) && g.daily !== old.daily)
      notify('Daily reward ready in Journal!')
    else if (g.best > old.best) notify(names[merged] + ' discovered!')
  } else {
    audio(action.type === 'plant' ? [330, 494] : [494])
    if (action.type === 'claim') notify('Daily reward collected! +60 coins')
    if (action.type === 'buy') notify(names[g.tiles[changed[0]]] + ' added!')
  }
}
function pick(i: number) {
  el('toast').classList.remove('show')
  if (selected === i) {
    select()
    return
  }
  if (selected < 0 && !g.tiles[i]) act({ type: 'plant', at: i })
  else if (selected < 0 || (g.tiles[i] && g.tiles[selected] !== g.tiles[i])) {
    select(i)
    audio([440])
  } else act({ type: 'join', from: selected, to: i })
}
const abort = bindBoard(board, cells, {
  source: (i) => !!g.tiles[i],
  valid: (i, j) => !g.tiles[j] || g.tiles[j] === g.tiles[i],
  select: pick,
  lift: select,
  cancel: () => select(),
  drop: (from, to) => act({ type: 'join', from, to }),
})
function openView(target: View) {
  abort()
  select()
  refreshDay()
  view = target
  el('toast').classList.remove('show')
  const { title, html } = sheet(view, g, mute, motion, storage, sprites)
  el('title').textContent = title
  el('content').innerHTML = html
  decorate(el('content'))
  if (!dialog.open) dialog.showModal()
  dialog.querySelector('.sheet')!.scrollTop = 0
}
for (const id of ['help', 'settings', 'journal', 'market'] as const) el(id).onclick = () => openView(id)
el('undo').onclick = undo
el('sound').onclick = toggleMute
el('plant').onclick = () => act({ type: 'plant' })
el('close').onclick = () => dialog.close()
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close()
}
el('content').onclick = (e) => {
  const command = (e.target as HTMLElement).closest('button')?.dataset.do
  if (!command) return
  if (['help', 'journal', 'daily', 'lands'].includes(command)) {
    openView(command as View)
    return
  }
  if (command === 'audio' || command === 'motion') {
    if (command === 'audio') toggleMute()
    else {
      motion = !motion
      write(key + 'Still', motion ? '0' : '1')
      drawWorld()
    }
    openView(view)
    el('content')
      .querySelector<HTMLButtonElement>('[data-do=' + command + ']')
      ?.focus()
    return
  }
  dialog.close()
  if (command === 'reset') reset()
  if (command === 'claim') act({ type: 'claim' })
  if (command.startsWith('buy')) act({ type: 'buy', item: Number(command.slice(3)) })
  if (command.startsWith('land')) act({ type: 'travel', land: Number(command.slice(4)) })
}
document.addEventListener('keydown', (e) => {
  if (dialog.open || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
  switch (e.key.toLowerCase()) {
    case 'p':
      act({ type: 'plant' })
      break
    case 'z':
      undo()
      break
    case 'j':
      openView('journal')
      break
    case 'm':
      toggleMute()
      break
    case '?':
      openView('help')
      break
    case 'escape':
      abort()
      select()
      break
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) abort()
  else if (g.day !== dateKey()) {
    refreshDay()
    paint()
    if (dialog.open) openView(view)
  }
})
window.addEventListener('storage', (e) => {
  if (e.key === key && e.newValue) {
    abort()
    history.length = 0
    g = loadGame()
    paint()
    if (dialog.open) dialog.close()
  }
})
el<HTMLImageElement>('logo').src = logo().url()
document.querySelector<HTMLLinkElement>('link[rel=icon]')!.href = icons.sprout
decorate()
sound()
save()
el('game').hidden = false
el('loading').remove()
if (!storage) notify('Storage blocked. Playing without autosave.')

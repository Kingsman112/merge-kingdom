import { type Game, names, MAX, goods, lands, unlocks, dailyGoal } from './game.ts'

export type View = 'settings' | 'help' | 'market' | 'journal' | 'daily' | 'lands' | 'victory'

export function sheet(
  view: View,
  g: Game,
  mute: boolean,
  motion: boolean,
  storage: boolean,
  sprites: string[],
) {
  const img = (tier: number) => `<img alt="${names[tier]}" src="${sprites[tier]}">`
  const key = (action: string, label: string, disabled = false, classes = '') =>
    `<button class="key ${classes}" data-do="${action}" ${disabled ? 'disabled' : ''}>${label}</button>`
  const coin = '<i data-icon="coin"></i>'
  const title = {
    settings: 'Settings',
    help: 'How to play',
    market: 'Market',
    journal: 'Kingdom Journal',
    daily: 'Kingdom Journal',
    lands: 'Kingdom Journal',
    victory: 'Kingdom complete!',
  }[view]
  let html = ''
  const tabs: View[] = ['journal', 'daily', 'lands']
  if (tabs.includes(view)) {
    html = `<div class="tabs">${tabs.map((t, i) => key(t, ['Tiles', 'Daily', 'Lands'][i], false, t === view ? 'current' : '')).join('')}</div>`
  }
  switch (view) {
    case 'help':
      html = `<div class="example">${img(1)} + ${img(1)} = ${img(2)}</div>
      <p><strong>Drag</strong> one tile onto its match, or tap both in turn. They can be anywhere on the board. Move a tile onto grass to rearrange it.</p>
      <p><strong>Plant Seeds</strong> fills up to three free plots. Tap an empty plot to plant just one. Planting is free and sometimes yields a bush or oak.</p>
      <p>Build the pictured tile by merging to earn a quest bonus. Spend coins with <strong>+</strong>. Earn XP, explore the Journal and build a Sky Palace to win.</p>
      <p>Each move, planting or merge counts as one turn. At level-up, earn 20 extra coins.</p>
      <p>Use arrows and Enter or Space to play. P plants, Z undoes, J opens the journal, M toggles sound and Esc cancels.</p>
      ${key('close', 'Got it', false, 'gold')}`
      break
    case 'settings':
      html = `<p>${storage ? 'Progress saves automatically in this browser.' : 'Storage is unavailable. Progress lasts for this session.'}</p>
      ${key('audio', 'Sound ' + (mute ? 'off' : 'on'))}
      ${key('motion', 'Effects ' + (motion ? 'on' : 'off'))}
      ${key('help', 'How to play')}
      <p>Reset starts a fresh board. Use Undo to bring back this kingdom.</p>
      ${key('reset', 'Reset game', false, 'gold')}`
      break
    case 'market':
      html = `<p><strong>${g.coins} coins</strong> available. Purchases fill an empty plot. Only merges count toward quests.</p>
      ${goods
        .map(
          ({ tier, price }, i) => `<div class="entry">${img(tier)}<span>${names[tier]}</span>
      ${key('buy' + i, coin + price, g.coins < price || !g.tiles.includes(0))}</div>`,
        )
        .join('')}
      <p>${g.tiles.includes(0) ? 'Earn more coins with each merge.' : 'Merge a pair to make room first.'}</p>`
      break
    case 'journal':
      html += `<p>${g.best} / ${MAX} discovered. Merge two of each to unlock the next tile.</p>
      <div class="collection">${names
        .slice(1)
        .map((name, i) => `<div>${i < g.best ? img(i + 1) : '<i data-icon="lock"></i>'}${name}</div>`)
        .join('')}</div>
      <p>${g.victories ? 'Palace merges completed: ' + g.victories + '. Merge two palaces to earn more coins and free a plot.' : 'Build a Sky Palace to complete the kingdom.'}</p>`
      break
    case 'daily': {
      const goal = dailyGoal(g.day)
      html += `<p><strong>Daily harvest</strong></p><p>Merge ${goal} matching pairs today for 60 bonus coins. The challenge refreshes at midnight UTC.</p>
      <p>${g.daily} / ${goal} merges</p>${key('claim', g.claimed ? 'Collected' : 'Collect 60 coins', g.claimed || g.daily < goal, g.claimed || g.daily < goal ? '' : 'gold')}`
      break
    }
    case 'lands':
      html +=
        '<p>Discover new tiles to unlock different views of the valley.</p>' +
        lands
          .map((land, i) => {
            const locked = g.best < unlocks[i]
            return `<div class="entry"><span>${land}<br><small>${locked ? 'Needs ' + names[unlocks[i]] : 'Unlocked'}</small></span>
        ${key('land' + i, g.land === i ? 'Here' : locked ? 'Locked' : 'Visit', locked || g.land === i)}</div>`
          })
          .join('')
      break
    case 'victory':
      html = `<div class="big">${img(MAX)}<p>You built a <strong>Sky Palace</strong> in ${g.moves} moves. All three lands are yours to explore.</p></div>
      ${key('close', 'Keep playing', false, 'gold')}${key('lands', 'Visit lands')}${key('reset', 'Play again')}`
  }
  return { html, title }
}

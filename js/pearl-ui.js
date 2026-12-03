// Shared presentation for original AUT. No save or combat rules live here.
import { missionOrder, campaignMission } from './transfer-campaign.js?v=claude-1'

const paths = {
  armory: '<path d="m6 3 3 3-3 3-3-3Zm12 0 3 3-3 3-3-3ZM6 9v12m12-12v12M3 16h6m6 0h6"/>',
  missions: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M8 12l3 3 5-6"/>',
  players: '<circle cx="9" cy="8" r="3"/><path d="M3 21v-2a6 6 0 0 1 12 0v2M17 5a3 3 0 0 1 0 6m1 4a5 5 0 0 1 3 4v2"/>',
  guide: '<path d="M4 3h13a3 3 0 0 1 3 3v15H7a3 3 0 0 1-3-3Zm0 14h16M8 7h8m-8 4h6"/>',
  pass: '<path d="m12 3 3 6 6 1-4.5 4.5 1 6.5-5.5-3-5.5 3 1-6.5L3 10l6-1Z"/>',
  boss: '<path d="m4 3 2 6 6-2 6 2 2-6v12l-5 5-3-3-3 3-5-5Z"/><path d="m7 12 3 1m4 0 3-1"/>',
  pack: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M5 7h14M5 17h14m-7-7v4m-2-2h4"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
}
const icon = key => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[key] || paths.pass) + '</svg>'
const destinations = [['armory', 'ARMORY'], ['missions', 'MISSIONS'], ['players', 'PLAYERS'], ['achieve', 'ACHIEVEMENTS'], ['guide', 'HOW TO PLAY']]

export function installPearlShell({ h, go, openModal, closeModal }) {
  document.body.classList.add('pearl')
  const nav = document.querySelector('#nav'), top = document.querySelector('#top')
  const brand = h('button', 'au-brand', '<b>AUT</b><span>ANIME ULTIMATE TEAM</span>')
  brand.type = 'button'; brand.setAttribute('aria-label', 'Anime Ultimate Team home'); brand.onclick = () => go('home'); nav.prepend(brand)
  const wordmark = h('span', 'au-wordmark', 'ANIME <b>ULTIMATE TEAM</b>'); top.prepend(wordmark)
  const group = h('div', 'au-secondary-nav'); group.setAttribute('aria-label', 'More game screens')
  for (const [route, label] of destinations) {
    const button = h('button', '', icon(route) + '<span>' + label + '</span>')
    button.dataset.go = route; button.onclick = () => go(route); group.append(button)
  }
  nav.append(group)
  const more = h('button', 'au-more', icon('menu')); more.type = 'button'; more.setAttribute('aria-label', 'More game menus')
  more.onclick = () => openModal(sheet => {
    sheet.append(h('h2', '', 'YOUR CLUB'))
    const menu = h('div', 'au-menu-sheet')
    for (const [route, label] of [...destinations, ['pass', 'SEASON PASS'], ['deck', 'ARTS DECK'], ['museum', 'CARD MUSEUM']]) {
      const button = h('button', '', icon(route) + '<span>' + label + '</span>')
      button.onclick = () => { closeModal(); go(route) }; menu.append(button)
    }
    for (const original of top.querySelectorAll('.chips2 button')) {
      const button = h('button', '', original.getAttribute('aria-label') || original.title || 'AUDIO SETTINGS')
      button.onclick = () => { closeModal(); original.click() }; menu.append(button)
    }
    sheet.append(menu)
  })
  top.append(more)
}

const headings = {
  team: ['YOUR TEAM', 'Build your six-card squad. Choose three fighters before each PvE battle.'],
  shop: ['SUMMON & SHOP', 'Open packs, explore the banner and add to your collection.'],
  missions: ['MISSIONS', 'Your daily goals and unclaimed rewards.'],
  players: ['PLAYERS', 'Your profile, friends and the community.'],
  wonder: ['WONDER PICK', 'One pick. A new possibility for your team.'],
  deck: ['BATTLE LOADOUT', 'Prepare your Arts Deck and battle items.'],
  guide: ['HOW TO PLAY', 'Everything you need to build your team and take on PvE.'],
  museum: ['CARD MUSEUM', 'Explore your collection and its strongest forms.'],
  pulls: ['PULL HISTORY', 'The latest additions to your club.'],
}
export function finishPearlPage(el, route, h) {
  el.dataset.view = route
  if (headings[route] && !el.querySelector(':scope > .au-page-heading')) {
    const [title, description] = headings[route]
    el.prepend(h('header', 'au-page-heading', '<small>ANIME ULTIMATE TEAM / YOUR CLUB</small><h1>' + title + '</h1><p>' + description + '</p>'))
  }
  if (route === 'cards') {
    const tools = el.querySelector('.au-collection-tools')
    if (tools && !tools.querySelector('.au-advanced-filters')) {
      const filters = [...tools.children].filter(child => child.matches('.tp-f, .chips'))
      const advanced = h('details', 'au-advanced-filters')
      advanced.append(h('summary', '', 'FILTER BY SERIES, RARITY OR TEAM AURA'), ...filters)
      tools.append(advanced)
    }
  }
  if (route === 'team') {
    const presets = el.querySelector('.tm-top'), main = el.querySelector('.tm-main'), actions = el.querySelector('.tm-acts')
    if (presets && main) presets.after(main)
    if (main && actions) main.after(actions)
    const power = presets?.querySelector('.tm-pow')
    if (power) el.querySelector('.au-page-heading')?.append(power)
    const right = main?.querySelector('.tm-right')
    if (right && !right.querySelector('.au-squad-options')) {
      const options = h('div', 'au-squad-options')
      for (const row of right.querySelectorAll('.tm-mainrow,.tm-subrow')) options.append(...row.children)
      right.querySelectorAll('.tm-lbl,.tm-mainrow,.tm-subrow').forEach(node => node.remove())
      right.append(h('div', 'tm-lbl', 'YOUR OTHER FIVE · CHOOSE THREE FROM THE FULL SQUAD FOR PVE'), options)
    }
  }
  // Large exchanges stay accessible without overwhelming the shop landing screen.
  if (route === 'shop') {
    const grid = el.querySelector('.ppgrid')
    if (grid && !grid.closest('details')) {
      const drawer = h('details', 'au-exchange'), summary = h('summary', '', 'BROWSE PACK POINT EXCHANGE')
      grid.before(drawer); drawer.append(summary, grid)
    }
  }
}

export function renderPearlHome(el, ctx) {
  const { h, P, ST, POOL, BYKEY, eff, cardImg, cardDetail, go, act, openPack, now, loginSheet, onbBlock, todoStrip, showcaseBlock, homeLife, leaderboard } = ctx
  if (new URLSearchParams(location.search).get('pvp') && !window.__pvpGo) { window.__pvpGo = true; sessionStorage.setItem('bmode', 'live'); setTimeout(() => go('battle'), 0) }
  const battle = mode => { sessionStorage.setItem('bmode', mode); go('battle') }
  const current = missionOrder.find(id => !P.transferCampaign?.[id]) || missionOrder.at(-1)
  const mission = campaignMission(current, P.transferCampaign || {})
  const hero = POOL.find(c => c.id === 'natsu_ignias_flame') || POOL.find(c => c.name === 'NATSU') || POOL[0]
  const banner = ST.banner, partner = P.avatar && BYKEY[P.avatar]
  const heading = h('header', 'au-home-heading', '<div><small>YOUR CLUB. YOUR FIGHTERS.</small><h1>READY FOR THE<br class="au-mobile-break"> NEXT FIGHT?</h1></div><span class="au-season-label">ANIME ULTIMATE TEAM</span>')
  el.append(heading)
  const heroRow = h('div', 'au-hero-row'), campaign = h('section', 'au-campaign')
  const artwork = h('img', 'au-campaign-art'); artwork.src = hero.url; artwork.alt = ''; artwork.setAttribute('aria-hidden', 'true')
  const copy = h('div', 'au-campaign-copy', '<small>CAMPAIGN · CHAPTER ' + (mission?.chapter || 1) + '</small><h2>CONTINUE<br>CAMPAIGN</h2><p>Choose your three.<br>Take on the next challenge.</p>')
  const play = h('button', 'btn gold au-play', 'PLAY CAMPAIGN'); play.onclick = () => battle('transfer-campaign'); copy.append(play)
  campaign.append(artwork, copy)
  const lineup = h('section', 'au-lineup'), squad = (P.team || []).map(k => BYKEY[k]).filter(Boolean)
  lineup.append(h('div', 'au-section-title', '<h2>YOUR LINEUP</h2><span>' + squad.length + '/6</span>'))
  const cards = h('div', 'au-lineup-cards')
  for (let i = 0; i < 3; i++) {
    const card = squad[i], button = h('button', 'au-lineup-card' + (!card ? ' empty' : ''))
    if (card) { button.append(cardImg(eff(card), 260), h('span', '', card.name)); button.onclick = () => cardDetail(card.key) }
    else { button.innerHTML = '<b>+</b><span>ADD FIGHTER</span>'; button.onclick = () => go('team') }
    cards.append(button)
  }
  const edit = h('button', 'btn dark au-edit', 'EDIT TEAM'); edit.onclick = () => go('team')
  lineup.append(cards, h('p', 'au-lineup-note', 'Pick three from your six-card squad before battle.'), edit); heroRow.append(campaign, lineup); el.append(heroRow)
  const activities = h('div', 'au-activities')
  const tile = (key, title, subtitle, card, fn) => {
    const button = h('button', 'au-activity au-' + key)
    if (card) { const image = h('img'); image.src = card.url; image.alt = ''; image.loading = 'lazy'; button.append(image) }
    button.append(h('span', 'au-activity-copy', icon(key) + '<small>' + subtitle + '</small><b>' + title + '</b>')); button.onclick = fn; return button
  }
  const boss = ST.boss && BYKEY[ST.boss.key]
  activities.append(
    tile('boss', 'DAILY BOSS', ST.boss ? Math.max(0, ST.boss.tries - ST.boss.me.tries) + ' ATTEMPTS LEFT' : 'PVE CHALLENGE', boss, () => battle('boss')),
    tile('pack', 'FREE PACK', ST.free.charges ? ST.free.charges + ' READY TO OPEN' : 'NEXT PACK RECHARGING', null, async () => { if (!ST.free.charges) return go('shop'); const result = await act('freePack'); if (!result.error) openPack('standard') }),
    tile('pass', 'SEASON PASS', ST.pass ? 'TIER ' + ST.pass.tier : 'SEASON REWARDS', banner && BYKEY[banner.featured[0]], () => go('pass')),
  ); el.append(activities)
  const recent = h('section', 'au-recent'), recentHead = h('div', 'au-section-title', '<h2>RECENT PULLS</h2>')
  const allCards = h('button', 'link', 'VIEW COLLECTION'); allCards.onclick = () => go('cards'); recentHead.append(allCards); recent.append(recentHead)
  const row = h('div', 'au-recent-cards'), latest = (P.last || []).map(k => BYKEY[k]).filter(Boolean).slice(0, 6)
  if (latest.length) for (const card of latest) { const button = h('button', ''); button.append(cardImg(eff(card), 220)); button.setAttribute('aria-label', card.name + ' ' + card.ver); button.onclick = () => cardDetail(card.key); row.append(button) }
  else row.append(h('div', 'au-empty-pulls', '<b>Your collection starts here.</b><span>Open a pack to see your newest fighters.</span>'))
  recent.append(row); el.append(recent)
  el.append(todoStrip())
  const quick = h('div', 'au-quick-links')
  for (const [title, sub, fn] of [
    ['WONDER PICK', ST.wonderE.charges + '/' + ST.wonderE.max + ' energy', () => go('wonder')],
    ['ARMORY', Object.keys(ST.gear?.items || {}).length + ' gear pieces', () => go('armory')],
    ['LOGIN REWARDS', (ST.login.streak || 0) + '-day streak', loginSheet],
    ['PLAYERS', 'Friends & leaderboard', () => go('players')],
    ['HOW TO PLAY', 'Team & battle guide', () => go('guide')],
  ]) { const button = h('button', '', '<b>' + title + '</b><span>' + sub + '</span>'); button.onclick = fn; quick.append(button) }
  if (partner || banner) {
    const card = partner || BYKEY[banner.featured[0]], button = h('button', 'au-featured-link')
    button.append(cardImg(card, 150), h('span', '', '<small>' + (partner ? 'YOUR PARTNER' : 'FEATURED BANNER') + '</small><b>' + card.name + '</b><span>' + card.ver + '</span>'))
    button.onclick = () => partner ? cardDetail(card.key) : go('shop'); quick.append(button)
  }
  el.append(quick)
  if (ST.onb?.some(item => !item.claimed)) el.append(onbBlock(ST.onb))
  const clubDetails = h('details', 'au-club-details'), summary = h('summary', '', 'SHOWCASE & CLUB ACTIVITY'); clubDetails.append(summary, showcaseBlock())
  try { homeLife({ el: clubDetails, ST, P, POOL, BYKEY, go, cardDetail, leaderboard, now }) } catch (error) { console.warn('homeLife', error) }
  el.append(clubDetails)
  if (ST.login.can && !window.__loginShown) { window.__loginShown = true; setTimeout(loginSheet, 700) }
}

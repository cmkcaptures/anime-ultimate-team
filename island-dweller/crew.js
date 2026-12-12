// The Crew tab: three saved crews of six. Fights read the same saved crew (crews() / active()).
import { CARDS, RANKS, card } from './roster.js?v=6b1ca744'
import { has, START } from './owned.js?v=6b1ca744'
import { ICON, RC, HUE, face } from './ui.js?v=6b1ca744'
import { gear, GEAR, GRADE, GICON } from './bag.js?v=6b1ca744'
import { KITS, ASSIST, HAKI } from './kits.js?v=6b1ca744'
import { links, linked } from './links.js?v=6b1ca744'
import { level, stat, poster, stars, raise, ready } from './bounty.js?v=6b1ca744'
const read = (k, d) => { try { return JSON.parse(localStorage.getItem('id_' + k)) ?? d } catch { return d } }, write = (k, v) => { try { localStorage.setItem('id_' + k, JSON.stringify(v)) } catch { } }
const FIRST = ['luffy1', 'koby1', 'smoker1', 'nami1', 'sanji1', 'usopp1'], NONE = Array(6).fill(null)
const tidy = a => { const seen = new Set(); return NONE.map((_, i) => { const k = a?.[i]; if (!k || !card(k) || !has(k) || seen.has(k)) return null; seen.add(k); return k }) }
export function crews() { const s = read('crews', null); return Array.isArray(s) ? [0, 1, 2].map(i => tidy(s[i])) : [tidy(read('crew', FIRST)), [...NONE], [...NONE]] }
export const current = () => Math.min(2, Math.max(0, read('crewn', 0) | 0))
export const active = () => crews()[current()]
export const use = n => write('crewn', n)
export const ROLE = ['Captain', 'Fighter', 'Fighter', 'Bench', 'Bench', 'Bench']
const GIVES = { Pirates: 'Power', Marines: 'Defence', Revolutionaries: 'Technique' }
export function bonuses(c) { const o = linked(c).map(L => [L.n, L.now[2] + '.']); if (c[0]) o.push(['Captain ' + card(c[0]).name, KITS[c[0]].captain]); for (const k of c.slice(3)) if (k) o.push([card(k).name + ' on the bench', KITS[k].bench])
  for (const s in GIVES) { const n = c.filter(k => k && card(k).side === s).length; if (n > 1) o.push([`${n} ${s}`, `${s} get ${n > 5 ? 10 : n > 3 ? 6 : 3}% more ${GIVES[s]}.${n < 6 ? ` Reach ${n > 3 ? 6 : 4} for ${n > 3 ? 10 : 6}%.` : ''}`]) } return o }

// the crew page lists team-ups on their own, so they are left out here
const rest = c => bonuses(c).slice(linked(c).length)
const teamups = c => `<ul class="tu">${links(c).sort((a, b) => !!b.now - !!a.now || b.have.length / b.in.length - a.have.length / a.in.length).map(L => `<li class="${L.now ? 'on' : ''}"><b>${L.n}</b><div>${L.in.map(k => face(k).replace('class="face"', `class="face ${L.have.includes(k) ? '' : 'off'}" title="${card(k).name}"`)).join('')}</div><p>${L.now ? L.now[2] + '.' : ''}${L.next ? `${L.now ? '<small>' : ''}${L.must && !L.have.includes(L.must) ? `${card(L.must).name} and ${Math.max(1, L.next[0] - 1)} of the others` : `${L.next[0] - L.have.length} more`} for ${L.next[2]}.${L.now ? '</small>' : ''}` : ''}</p></li>`).join('')}</ul>`
export function crew(app, { go, toast, purse, still }) { const all = crews(), pool = RANKS.flatMap(r => CARDS.filter(c => c.rarity === r)); let n = current(), slot = null, look = all[n][0], hold = null, shown = 0
  const save = () => { write('crews', all); write('crewn', n) }, put = (k, i) => { const c = all[n], j = c.indexOf(k); if (j === i) return; if (j >= 0) c[j] = c[i]; c[i] = k; slot = hold = null; look = k; save() }
  const info = () => { if (!look) return '<p class="cw-hint">Tap a card to see what it does.</p>'; const c = card(look), K = KITS[look], now = stat(look), row = (a, b) => `<dt>${a}</dt><dd>${b}</dd>`
    const st = (n, v, max) => `<li><span>${n}</span><b>${v.toLocaleString()}</b><u><i style="width:${Math.min(100, v / max * 100)}%"></i></u></li>`, mv = (a, m) => `<li><img src="cards/p_${look}_${a}.webp?v=6b1ca744" alt="${m.n}"><p>${m.d || 'A quick hit for 1 Stamina.'}</p></li>`
    return `<header style="--r:${RC[c.rarity]};--h:${HUE[c.color]}"><img src="cards/f_${look}.webp?v=6b1ca744" alt=""><div><h3>${c.name}</h3><p><b>${c.rarity}</b><span>${c.side}</span></p></div></header>${has(look) ? '' : '<p class="cw-no">Not recruited yet. Find them in the Shop.</p>'}
    ${has(look) ? `<div class="cw-up">${stars(level(look))}<button data-do="raise" class="${ready(look) ? 'rdy' : ''}">${level(look) > 4 ? 'See poster' : 'Raise bounty'}</button></div>` : ''}<ul class="cw-st">${st('Health', now.hp, 14000)}${st('Power', now.pow, 2200)}${st('Speed', K.s.spd, 130)}</ul><ul class="cw-mv">${mv('strike', K.strike || {})}${mv('special', K.special)}${mv('ult', K.ult)}</ul>
    <dl>${row('As captain', K.captain)}${row('On the bench', K.bench)}${row('Bench assist', ASSIST[c.color])}${row('Always on', K.passive.join(' '))}${K.haki ? row('Haki', K.haki.map(x => HAKI[x][0]).join(', ')) : ''}</dl>` }
  const spot = i => { const k = all[n][i]; return `<button style="--r:${k ? RC[card(k).rarity] : '#fff'}" class="cw-s ${k ? '' : 'mt'} ${hold || slot === i ? 'aim' : ''}" data-s="${i}" ${k ? 'draggable="true"' : ''} aria-label="${ROLE[i]}: ${k ? card(k).name : 'empty'}">${k ? poster(k) : '<i>+</i>'}<span>${ROLE[i]}</span></button>` }
  function draw() { const c = all[n], left = c.filter(k => !k).length, b = rest(c), y = app.scrollTop, had = document.activeElement?.closest?.('[data-s],[data-k],[data-n],[data-do]'), key = had && Object.entries(had.dataset)[0]
    const msg = hold ? `Tap a spot for ${card(hold).name}.` : slot !== null && !c[slot] ? `Tap a card below to fill ${ROLE[slot].toLowerCase()}.` : left ? `${left} more to pick.` : ''
    app.innerHTML = `<section class="page cw"><div class="chead"><h2>Your crew</h2><div class="sides">${[0, 1, 2].map(i => `<button data-n="${i}" aria-pressed="${i === n}">Crew ${i + 1}</button>`).join('')}</div></div>
    <div class="cw-top"><div class="cw-deck"><div class="cw-f">${[0, 1, 2].map(spot).join('')}</div><div class="cw-b">${[3, 4, 5].map(spot).join('')}</div><div class="cw-go"><button class="go" data-do="fight" ${left ? 'disabled' : ''}>Fight with this crew</button>${left ? '<button class="cw-fill" data-do="fill">Fill the gaps for me</button>' : ''}${look && c.includes(look) ? `<div class="cw-do"><button data-do="move">Move ${card(look).name}</button><button data-do="out">Take out</button></div>` : ''}<p role="status">${msg}</p></div></div>
    <div class="cw-mid"><h3 class="cw-h">Your cards</h3><div class="cw-pool">${pool.map(({ k, name }) => `<button data-k="${k}" class="${c.includes(k) ? 'in' : has(k) ? '' : 'no'} ${k === look ? 'lk' : ''}" draggable="true" aria-label="${name}${c.includes(k) ? ', ' + ROLE[c.indexOf(k)] : has(k) ? '' : ', not recruited'}"><img src="cards/s_${k}.webp?v=6b1ca744" alt="" draggable="false">${c.includes(k) ? `<span>${ROLE[c.indexOf(k)]}</span>` : has(k) ? '' : ICON.lock}</button>`).join('')}</div></div>
    <aside class="cw-side">${info()}</aside><div class="cw-end"><h3 class="cw-h">Team-ups</h3>${teamups(c)}<h3 class="cw-h">Crew bonuses</h3>${b.length ? `<ul class="cw-bon">${b.map(([t, d]) => `<li><b>${t}</b>${d}</li>`).join('')}</ul>` : '<p class="cw-hint">Pick a captain to get your first bonus.</p>'}<h3 class="cw-h">Gear</h3><ul class="cw-gear">${Object.entries(gear()).map(([s, g]) => `<li style="--c:${g < 0 ? '#5d7587' : RC[GRADE[g][0]]}"><svg viewBox="0 0 60 60" aria-hidden="true">${GICON[s]}</svg><div><b>${GEAR[s][0]}</b>${g < 0 ? 'None yet. Nami sells crates.' : `${GRADE[g][0]}, +${GRADE[g][1] * 100}% ${GEAR[s][1]}`}</div></li>`).join('')}</ul></div></div></section>`; if (shown) app.firstChild.style.animation = 'none'; shown = 1
    app.scrollTop = y; if (key) app.querySelector(`[data-${key[0]}="${key[1]}"]`)?.focus({ preventScroll: true }) }
  const click = e => { const b = e.target.closest('button'); if (!b || !app.contains(b)) return; const d = b.dataset, c = all[n]; if (d.k && !has(d.k)) { look = d.k; slot = hold = null; return draw() }
    if (d.n) { n = +d.n; slot = hold = null; look = all[n].find(Boolean) || null; save() }
    else if (d.s) { const i = +d.s; if (hold) put(hold, i); else { slot = slot === i ? null : i; if (c[i]) look = c[i] } }
    else if (d.k) { const k = d.k; if (hold === k) hold = null; else if (slot !== null && c[slot] !== k) put(k, slot); else { look = k; hold = null; const i = c.indexOf(k); if (i >= 0) slot = i; else { const j = c.indexOf(null); if (j >= 0) put(k, j); else hold = k } } }
    else if (d.do === 'raise') return raise(look, { purse, still, from: b, done: draw }); else if (d.do === 'move') { hold = look; slot = null } else if (d.do === 'out') { const i = c.indexOf(look); if (i >= 0) c[i] = null; slot = hold = null; save() }
    else if (d.do === 'fill') { for (const { k } of pool) { const j = c.indexOf(null); if (j < 0) break; if (has(k) && !c.includes(k)) c[j] = k } slot = hold = null; look ||= c[0]; save() }
    else if (d.do === 'fight') { save(); location.href = 'battle.html'; return } else return
    draw() }
  let drag = null; const over = e => { const s = e.target.closest?.('[data-s]'); if (drag && s) e.preventDefault() }, begin = e => { const b = e.target.closest?.('[data-k],[data-s]'); drag = b ? b.dataset.k || all[n][b.dataset.s] : null; if (drag && !has(drag)) { drag = null; e.preventDefault() } if (drag) e.dataTransfer.setData('text/plain', drag) }, drop = e => { const s = e.target.closest?.('[data-s]'); if (drag && s) { e.preventDefault(); put(drag, +s.dataset.s); draw() } drag = null }
  const on = [['click', click], ['dragstart', begin], ['dragover', over], ['drop', drop]]; on.forEach(([t, f]) => app.addEventListener(t, f)); draw(); return () => on.forEach(([t, f]) => app.removeEventListener(t, f)) }

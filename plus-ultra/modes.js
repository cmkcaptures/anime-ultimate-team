// Ranked gates, Daily Patrol and the Dead Zone. All fights use the player's own team.
import { KITS } from './kits.js'
import { sfx } from './fx.js'
import { team as myTeam, mods, award, addGems } from './team.js'
import { SAVE, store } from './opening.js'
import { fight } from './fight.js'
import { xpScreen } from './story.js'
import { today } from './pull.js'

// ---------- Rank gates: a rival agency blocks each milestone until you beat them ----------
export const GATES = [
  { r: 90, n: 'TEAM INGENIUM', s: 'The speed agency that eats rookies for breakfast.', foes: ['iida', 'uraraka'], boss: { iida: { layers: 1, hp: 1.26, m: { atk: 1.12 } }, uraraka: { layers: 1, hp: 1.26, m: { atk: 1.12 } } }, g: 500 },
  { r: 75, n: 'SHADOW BRIGADE', s: 'Control, creation and the dark. They never fight fair.', foes: ['tokoyami', 'shinso', 'momo'], boss: { tokoyami: { layers: 1, hp: .84, m: { atk: .75 } }, shinso: { layers: 1, hp: .84, m: { atk: .75 } }, momo: { layers: 1, hp: .84, m: { atk: .75 } } }, g: 800 },
  { r: 50, n: 'CLASS 1-A ACES', s: 'The Sports Festival podium, all grown up. Your rival leads them.', foes: ['deku', 'bakugo', 'todoroki'], boss: { deku: { layers: 1, hp: .78, m: { atk: .7 } }, bakugo: { layers: 1, hp: .78, m: { atk: .7 } }, todoroki: { layers: 1, hp: .78, m: { atk: .7 } } }, g: 1200 },
  { r: 25, n: 'RABBIT HERO MIRKO', s: 'The #5 hero brings two hand-picked partners. She hits first.', foes: ['mirko', 'todoroki', 'tokoyami'], boss: { mirko: { layers: 1, hp: .74, m: { atk: .71, spd: .15 } }, todoroki: { layers: 1, hp: .74, m: { atk: .67 } }, tokoyami: { layers: 1, hp: .74, m: { atk: .67 } } }, g: 2000 },
  { r: 10, n: 'WING HERO HAWKS', s: 'The #2 hero, faster than anyone. Get into the Top Ten through him.', foes: ['hawks', 'mirko', 'bakugo'], boss: { hawks: { layers: 1, hp: .6, m: { atk: .55, spd: .2 } }, mirko: { layers: 1, hp: .57, m: { atk: .52 } }, bakugo: { layers: 1, hp: .57, m: { atk: .52 } } }, g: 3500 },
  { r: 1, n: 'FLAME HERO ENDEAVOR', s: 'The Number One. Alone. He doesn\u2019t need anyone else.', foes: ['endeavor'], boss: { endeavor: { layers: 1, hp: 3.15, m: { atk: 2.76, spd: .2 } } }, g: 10000 }]
export const beaten = () => SAVE().gates || []
// the next gate standing in your way, or null
export const gateAt = r => GATES.find(g => r > g.r && !beaten().includes(g.r)) || null

// ---------- Daily Patrol: 3 paid runs a day, the villains change every day ----------
export const PAT_RUNS = 3
const PAT = [
  { n: 'Back-Alley Gang', foes: ['thug1', 'thug2'], m: 1.9 },
  { n: 'Nomu Sighting', foes: ['nomu', 'thug1'], m: .88 },
  { n: 'The Blood Trail', foes: ['toga', 'thug2'], m: 1.9 },
  { n: 'Blue Flames at Night', foes: ['dabi', 'thug1'], m: 1.16 },
  { n: 'League Recruits', foes: ['toga', 'dabi'], m: 1.34 },
  { n: 'Lab Escapees', foes: ['nomu', 'thug2', 'thug1'], m: .57 },
  { n: 'Gang War', foes: ['thug1', 'thug2', 'nomu'], m: .58 }]
const dayNo = () => Math.floor(Date.now() / 864e5)
export const patToday = () => PAT[dayNo() % PAT.length]
export const patLeft = () => { const p = SAVE().pat; return p?.d === today() ? Math.max(0, PAT_RUNS - p.n) : PAT_RUNS }

// ---------- Dead Zone: brutal one-off bosses. Hard, but beatable with the right team ----------
export const DZ = [
  { id: 1, n: 'NOMU PRIME', s: 'Bio-engineered to kill heroes. Halves all damage, regenerates 8% a turn, and evolves twice, restoring all 3 guard layers.', foes: ['nomu'], boss: { nomu: { layers: 3, hp: 2.2, m: { atk: -.3 }, rules: { regen: .08, armor: .4, phases: [.66, .33], relayer: 3, rage: .2, every: 5, ccRes: 1 } } }, weak: 'Burn or Break it to stop the regen. Armour drops while it\u2019s Broken: save Ultimates for then. Every 5th turn it charges RAMPAGE: break or stun it to cancel. Can\u2019t be stunned twice in a row. Transformation heroes crack its guard fastest.', g: 1500 },
  { id: 2, n: 'BLOOD & FIRE', s: 'Toga and Dabi, together, with nothing left to lose.', foes: ['toga', 'dabi'], boss: { toga: { layers: 2, hp: 1.24, m: { atk: 1.09, spd: .3 } }, dabi: { layers: 3, hp: 1.24, m: { atk: 1.02 } } }, weak: 'Take out Toga first: she brainwashes your best fighter. Dabi burns himself every time he attacks.', g: 2000 },
  { id: 3, n: 'THE PODIUM', s: 'The Sports Festival top three, pushed past their limit in the sim.', foes: ['bakugo', 'todoroki', 'deku'], boss: { bakugo: { layers: 2, hp: .71, m: { atk: .66, spd: .2 } }, todoroki: { layers: 2, hp: .71, m: { atk: .62 } }, deku: { layers: 2, hp: .71, m: { atk: .69 } } }, weak: 'All three burn Strain fast. Drag the fight out, and kill Deku first: he can\u2019t take a hit.', g: 3000 },
  { id: 4, n: 'TOP OF THE CHART', s: 'Endeavor, Hawks and Mirko. The three best heroes alive.', foes: ['endeavor', 'hawks', 'mirko'], boss: { endeavor: { layers: 3, hp: .49, m: { atk: .43, spd: .2 } }, hawks: { layers: 2, hp: .43, m: { atk: .4, spd: .3 } }, mirko: { layers: 2, hp: .43, m: { atk: .4, spd: .2 } } }, weak: 'Hawks is the engine. Silence him with brainwash or stuns, then focus Mirko before Endeavor\u2019s flames build up.', g: 5000 }]
export const dzDone = () => SAVE().dz || []
export const dzOpen = id => id === 1 || dzDone().includes(id - 1)

// ---------- shared fight runner ----------
function run(app, go, back, o, after) { let stop; const T = myTeam()
  const f = () => { stop = fight(app, { mine: T.slice(0, 3).filter(Boolean), mods: mods(T), onQuit: () => go(back), ...o, onEnd: async (won, R) => { if (!won) return f(); await after(T, R) } }) }
  f(); return () => stop && stop() }

export function gateFight(app, { go, climbDone }) { const g = gateAt(SAVE().rank || 99); if (!g) { go('billboard'); return () => { } }
  return run(app, go, 'billboard', { foes: g.foes, boss: g.boss, title: 'RANK BATTLE', sub: `#${g.r} · ${g.n}`, bg: 'kamino', tips: [{ text: g.s }] }, async (T, R) => {
    store({ gates: [...beaten(), g.r] }); addGems(g.g); const ups = award(T, 150 + Math.round(R.pts / 4)); const C = climbDone(R)
    await xpScreen(app, ups, { title: `${g.n} DEFEATED`, btn: 'CONTINUE', note: `+${g.g.toLocaleString()} Gems · The way to #${g.r} is open · Billboard #${C.from} → #${C.to}` }); go('billboard') }) }

export function patrolFight(app, { go, climbDone }) { const P = patToday(), left = patLeft()
  const boss = Object.fromEntries(P.foes.map(k => [k, { layers: 1, hp: P.m, m: { atk: P.m } }]))
  return run(app, go, 'battle', { foes: P.foes, boss, title: 'DAILY PATROL', sub: `${P.n} · ${left ? left + ' paid run' + (left > 1 ? 's' : '') + ' left' : 'practice run'}`, bg: 'amcity' }, async (T, R) => {
    let note = 'Practice run · XP only (paid runs reset tomorrow)', C = null
    if (left) { const p = SAVE().pat, n = p?.d === today() ? p.n + 1 : 1, bonus = n === 1 ? 200 : 0; store({ pat: { d: today(), n } }); addGems(100 + bonus); C = climbDone(R)
      note = `+${100 + bonus} Gems${bonus ? ' (first run of the day)' : ''} · Billboard #${C.from} → #${C.to} · ${PAT_RUNS - n} paid left today` }
    const ups = award(T, 90 + Math.round(R.pts / 4)); await xpScreen(app, ups, { title: 'PATROL CLEARED', btn: 'CONTINUE', note }); go('battle') }) }

// Dead Zone stage list
export function deadzone(app, { go }) {
  const D = dzDone()
  app.innerHTML = `<div class="hq dz"><header class="h2-top"><button class="s2-back"><kbd>ESC</kbd>BACK</button><div class="s2-ttl"><b>DEAD ZONE</b><small>Brutal bosses · your own team · one-time rewards</small></div><span class="sp"></span></header>
    <section class="dz-l">${DZ.map((z, i) => { const open = dzOpen(z.id), done = D.includes(z.id), k = z.foes[z.foes.length - 1]
      return `<button class="dz-e ${open ? '' : 'lock'} ${done ? 'done' : ''}" data-id="${z.id}" style="--i:${i};--c:${KITS[k].c}">
        <span class="pics">${z.foes.map(f => `<i style="background-image:url(art/${f}.webp)"></i>`).join('')}</span>
        <span class="tx"><small>DZ-${z.id}</small><b>${z.n}</b><em>${z.s}</em><span class="wk">${open ? '\u26A0 ' + z.weak : 'Clear DZ-' + (z.id - 1) + ' to unlock'}</span></span>
        <i class="tg">${done ? 'CLEARED' : open ? '\u25C6 ' + z.g.toLocaleString() : 'LOCKED'}</i></button>` }).join('')}</section>
    <footer class="h2-keys"><span><kbd>ESC</kbd>Back</span></footer></div>`
  app.querySelectorAll('.dz-e').forEach(b => b.onclick = () => { const id = +b.dataset.id; if (!dzOpen(id)) return sfx('deny'); sfx('start'); store({ dzPick: id }); go('dzfight') })
  app.querySelector('.s2-back').onclick = () => go('battle')
  const k = e => { if (e.key === 'Escape') go('battle') }; addEventListener('keydown', k); return () => removeEventListener('keydown', k) }

export function dzFight(app, { go }) { const z = DZ.find(d => d.id === SAVE().dzPick) || DZ[0]
  return run(app, go, 'deadzone', { foes: z.foes, boss: z.boss, title: 'DEAD ZONE', sub: `DZ-${z.id} · ${z.n}`, bg: 'ruins', tips: [{ text: z.weak }] }, async (T, R) => {
    const first = !dzDone().includes(z.id); if (first) { store({ dz: [...dzDone(), z.id] }); addGems(z.g) }
    const ups = award(T, 200 + Math.round(R.pts / 3)); await xpScreen(app, ups, { title: `DZ-${z.id} CLEARED`, btn: 'CONTINUE', note: first ? `+${z.g.toLocaleString()} Gems (first clear)` : 'Replay cleared · XP only' }); go('deadzone') }) }

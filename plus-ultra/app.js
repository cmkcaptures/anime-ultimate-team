// Router: preloads the art behind a boot screen, then swaps screens with a short wipe.
import { battle2 } from './screens2.js'
import { settings } from './settings.js'
import { watch as cloudWatch } from './pucloud.js'
import { music } from './music.js'
import { home2 } from './home2.js'
import { agency } from './teamui.js'
import { recruit } from './recruit.js'
import { debutAfter, xpScreen } from './story.js'
import { team as myTeam, mods, award, addGems } from './team.js'
import { fight } from './fight.js'
import { opening, firstFight, SAVE, store } from './opening.js'
import { initGfx } from './gfx.js'
import { climb as climbChart, track } from './progress.js'
import { billboard, missions, milePop } from './hq.js'
import { festival, storyHub } from './festival.js'
import { chapter2 } from './chapter2.js'
initGfx()

const $ = (q, el = document) => el.querySelector(q)
const app = $('#app')

// soft colour grade behind screens (the old 3D city is gone)
let world = null
function stage(grade) {
  if (!world) { world = document.createElement('div'); world.className = 'world'; world.innerHTML = '<div class="grade"></div><div class="vig"></div>'; document.body.prepend(world) }
  world.querySelector('.grade').className = 'grade ' + (grade || '')
}
// each win moves you up the chart by one
const win = R => { track('win'); if (R.g === 'S') track('s'); return climbChart(R.g) }

function story() { stage('red'); let stop
  const after = (n, R) => debutAfter(app, { name: n, R, done: () => go('team') })
  const fightNow = n => { stop = firstFight(app, n, (win, R) => win ? after(n, R) : fightNow(n)) }
  stop = opening(app, n => fightNow(n)); off.push(() => stop && stop()) }
function fightTest() { stage('red'); let stop; const n = SAVE().name || 'ROOKIE'; const f = () => { stop = firstFight(app, n, (win, R) => win ? debutAfter(app, { name: n, R, done: () => go('team') }) : f()) }; f(); off.push(() => stop && stop()) }
function patrol() { stage('red'); let stop; const T = myTeam(), mine = T.slice(0, 3)
  const f = () => { stop = fight(app, { mine, foes: ['thug1', 'nomu', 'thug2'], mods: mods(T), title: 'NIGHT PATROL', sub: 'Your team', bg: 'amcity', onQuit: () => go('battle'),
    onEnd: async (win, R) => { if (!win) return f(); const C = win(R); const ups = award(T, 90 + Math.round(R.pts / 4)); addGems(100); await xpScreen(app, ups, { title: 'PATROL CLEARED', btn: 'CONTINUE', note: `+100 Gems · Billboard #${C.from} → #${C.to}` }); await milePop(app, C.hit); go('battle') } }) }
  f(); off.push(() => stop && stop()) }
function versus() { stage('blue'); let stop; const T = myTeam(), mine = T.slice(0, 3), pros = ['mirko', 'hawks', 'endeavor'].sort(() => Math.random() - .5)
  const f = () => { stop = fight(app, { mine, foes: pros, mods: mods(T), title: 'EXHIBITION', sub: 'vs Rival Agency', bg: 'kamino', onQuit: () => go('battle'),
    onEnd: async (win, R) => { if (!win) return f(); const C = win(R); const ups = award(T, 60 + Math.round(R.pts / 6)); addGems(50); await xpScreen(app, ups, { title: 'EXHIBITION WON', btn: 'CONTINUE', note: `+50 Gems · Billboard #${C.from} → #${C.to}` }); await milePop(app, C.hit); go('battle') } }) }
  f(); off.push(() => stop && stop()) }

const SCREENS = {
  home: () => { stage(''); off.push(home2(app, { go, save: SAVE() })) },
  battle: () => { stage('red'); off.push(battle2(app, { go, save: SAVE() })) },
  team: () => { stage('blue'); off.push(agency(app, { go, save: SAVE() })) },
  recruit: () => { stage('gold'); off.push(recruit(app, { go })) },
  settings: () => { stage(''); off.push(settings(app, { go })) },
  billboard: () => { stage('gold'); off.push(billboard(app, { go })) },
  missions: () => { stage('blue'); off.push(missions(app, { go })) },
  story: () => SAVE().ch1done ? (stage('gold'), off.push(storyHub(app, { go, playMain: () => { off.forEach(f => f()); off = []; story(); music('epic') } }))) : story(),
  festival: () => { stage('red'); off.push(festival(app, { go })) },
  ch2: () => { stage('red'); off.push(chapter2(app, { go })) },
  patrol, versus, fight: fightTest,
  debut: () => { stage('red'); debutAfter(app, { name: SAVE().name, R: { g: 'S', pts: 400 }, done: () => go('team') }) } }
const TRACK = { ch2: 'epic', festival: 'epic', patrol: 'fight', versus: 'fight', fight: 'fight', story: 'epic', debut: 'epic' }
let off = [], first = true
// story / cutscene routes get a fixed BACK button (fights have their own pause menu, so it hides during a fight)
const BACK = { story: 'home', ch2: 'story', festival: 'story', debut: 'home', fight: 'home' }
function exitBtn(p) { let b = $('.exitb'); if (!BACK[p]) return b && b.remove()
  if (!b) { b = document.createElement('button'); b.className = 'exitb'; b.innerHTML = '<span>←</span> BACK'; document.body.append(b) }
  b.onclick = () => go(p === 'story' && SAVE().ch1done && !$('.sty, .op, .fight') ? 'home' : BACK[p]) }
function go(p, now) {
  if (!SCREENS[p]) p = 'home'
  const run = () => { off.forEach(f => f()); off = []; app.classList.remove('in'); void app.offsetWidth; app.classList.add('in'); SCREENS[p](); music(TRACK[p] || 'menu'); if (location.hash.slice(1) !== p) history[first ? 'replaceState' : 'pushState'](null, '', '#' + p); first = false; exitBtn(p) }
  if (now || matchMedia('(prefers-reduced-motion: reduce)').matches) return run()
  const w = $('.wipe'); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); setTimeout(run, 280)
}
addEventListener('hashchange', () => { const p = location.hash.slice(1); if (SCREENS[p]) go(p, true) })

// ---------- boot: preload every card / backdrop image so nothing pops in ----------
const ART = ['you', 'mirko', 'hawks', 'endeavor', 'allmight', 'deku', 'nomu', 'thug1', 'thug2', 'shigaraki', 'afo', 'afo2', 'amcity', 'amdeku', 'amface', 'kamino', 'ruins', 'deku', 'todoroki', 'bakugo', 'shinso', 'iida', 'midnight', 'deku_pro', 'tokoyami', 'momo', 'dabi', 'toga', 'uraraka']
async function boot() {
  const b = $('#boot'), bar = b?.querySelector('i'), pc = b?.querySelector('em'); let done = 0
  const tick = () => { done++; const v = Math.round(done / ART.length * 100); if (bar) bar.style.width = v + '%'; if (pc) pc.textContent = v + '%' }
  const load = k => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => { (i.decode ? i.decode().catch(() => { }) : Promise.resolve()).then(() => { tick(); r() }) }; i.src = `art/${k}.webp` })
  const keep = window.__art = []; ART.forEach(k => { const i = new Image(); i.src = `art/${k}.webp`; keep.push(i) })
  await Promise.race([Promise.all(ART.map(load)), new Promise(r => setTimeout(r, 8000))])
  await document.fonts?.ready
  go('home', true) // a refresh always lands on Home
  cloudWatch()
  if (b) { b.classList.add('out'); setTimeout(() => b.remove(), 600) }
}
boot()

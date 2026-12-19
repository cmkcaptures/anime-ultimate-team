// Chapter 1 opening: comic recap → live Billboard broadcast → your #99 debut + hero name → first choice → villain attack → first fight.
import { fight } from './fight.js'
import { BOSS1 } from './kits.js'
import { sfx, burst, shatter } from './fx.js'
import { cinema } from './cinema.js'

const $ = (q, el = document) => el.querySelector(q)
const wait = ms => new Promise(r => setTimeout(r, ms))
export const SAVE = () => JSON.parse(localStorage.pu_save || '{}')
export const store = s => localStorage.pu_save = JSON.stringify({ ...SAVE(), ...s })

// recap captions are our own words
const RECAP = [
  { c: '#ffcf1a', k: 'allmight', t: 'For years, one man held the line.', s: 'THE SYMBOL OF PEACE' },
  { c: '#3a2a5a', k: 'afo', t: 'Then came the night he spent the last of it.', s: 'KAMINO WARD' },
  { c: '#ffcf1a', k: 'allmight', t: 'He pointed at the cameras. At the future. Then he was gone.', s: 'RETIRED' },
  { c: '#2fd15a', k: 'deku', t: 'Somewhere, a kid in a green suit took that personally.', s: 'THE SUCCESSOR?' },
  { c: '#9a90c0', k: 'shigaraki', t: 'And in the dark, the villains started counting down too.', s: 'THE LEAGUE GROWS' },
  { c: '#ec1f2e', k: 'endeavor', t: 'The world needs a new Number One. Tonight, it finds out who.', s: 'A NEW ERA' }]
const TOP10 = [[10, 'Yoroi Musha', 'Samurai Hero'], [9, 'Ryukyu', 'Dragoon Hero'], [8, 'Wash', 'Cleaning Hero'], [7, 'Kamui Woods', 'Arbor Hero'], [6, 'Crust', 'Shield Hero'],
  [5, 'Mirko', 'Rabbit Hero'], [4, 'Edgeshot', 'Ninja Hero'], [3, 'Best Jeanist', 'Fibre Hero'], [2, 'Hawks', 'Wing Hero'], [1, 'Endeavor', 'Flame Hero']]
const CHOICES = [
  { k: 'bold', t: '"Remember the name. I\'m going to be Number One."', d: 'Bold · Deku and Bakugo take notice', style: 'symbol', rival: 'bakugo' },
  { k: 'humble', t: '"I\'m just here to help people. The rank will come."', d: 'Humble · Public approval up', style: 'symbol', rival: 'deku' },
  { k: 'cocky', t: '"This new era deserves someone better than what\'s up there."', d: 'Cocky · The press loves it. Endeavor doesn\'t.', style: 'vigilante', rival: 'endeavor' }]

export function opening(app, done) {
  let skip = false, alive = true
  const grade = $('.world .grade'); if (grade) grade.className = 'grade'
  app.innerHTML = `<div class="op"><button class="op-skip">SKIP <kbd>▸▸</kbd></button><div class="op-stage"></div></div>`
  const op = $('.op', app), st = $('.op-stage', op)
  $('.op-skip', op).onclick = () => { skip = true; sfx('ui') }
  const w = async ms => { const t = Date.now(); while (Date.now() - t < ms) { if (skip || !alive) return; await wait(40) } }

  ;(async () => {
    // 1. cinematic intro
    await cinema(st, () => skip || !alive)
    skip = false

    // 2. the broadcast
    st.innerHTML = `<div class="tv"><div class="tv-top"><span class="live">● LIVE</span><b>HERO BILLBOARD CHART JP</b><span>THE FIRST CHART OF A NEW ERA</span></div>
      <div class="tv-list"></div><div class="tv-low"><b>BREAKING</b><span class="run">The Symbol of Peace has retired · Who carries the new era? · Crime up 4% since Kamino · Hero approval at a record low</span></div></div>`
    const list = $('.tv-list', st)
    for (const [n, name, h] of TOP10) { if (skip) break
      const r = document.createElement('div'); r.className = `tv-r ${n === 1 ? 'one' : ''}`; r.innerHTML = `<i>#${n}</i><b>${name}</b><span>${h}</span>`; list.prepend(r); sfx(n === 1 ? 'big' : 'ui'); await w(n === 1 ? 1600 : n <= 3 ? 900 : 420) }
    if (skip) { list.innerHTML = TOP10.slice().reverse().map(([n, name, h]) => `<div class="tv-r ${n === 1 ? 'one' : ''}"><i>#${n}</i><b>${name}</b><span>${h}</span></div>`).join('') }
    skip = false; await w(900)

    // 3. your debut
    st.insertAdjacentHTML('beforeend', `<div class="deb"><div class="deb-in"><small>AND DEBUTING ON THE CHART FOR THE FIRST TIME</small><div class="deb-n">#99</div>
      <div class="deb-card"><div class="pic"><svg viewBox="0 0 100 160"><path d="M50 6c9 0 15 7 15 16s-6 17-15 17-15-8-15-17S41 6 50 6zM30 44c6-3 13-4 20-4s14 1 20 4l12 6 14 30-9 5-13-22-2 30 6 60H70l-8-48h-4l-8 48H38l6-60-2-30-13 22-9-5 14-30z"/></svg></div>
      <label>YOUR HERO NAME<input maxlength="16" placeholder="Type your hero name" value="${SAVE().name || ''}"></label><span class="sub">Rookie Pro · Your own agency</span></div>
      <button class="btn deb-go" disabled><span>STEP UP TO THE MIC ▸</span></button></div></div>`)
    sfx('plus'); const [cx, cy] = [innerWidth / 2, innerHeight * .38]; burst(cx, cy, 'quake', 2.2)
    const inp = $('.deb input', st), go = $('.deb-go', st); inp.focus(); const chk = () => go.disabled = inp.value.trim().length < 2; chk(); inp.oninput = chk
    await new Promise(r => { go.onclick = r; inp.onkeydown = e => { if (e.key === 'Enter' && !go.disabled) r() } })
    const name = inp.value.trim().toUpperCase(); store({ name }); sfx('select')

    // 4. first choice
    $('.deb', st).remove()
    st.insertAdjacentHTML('beforeend', `<div class="ch"><div class="ch-q"><small>LIVE · THE REPORTER TURNS TO YOU</small><b>"${name}! Seven seconds on air. Anything to say to Japan?"</b></div>
      <div class="ch-o">${CHOICES.map((c, i) => `<button data-c="${i}" style="--i:${i}"><kbd>${i + 1}</kbd><b>${c.t}</b><span>${c.d}</span></button>`).join('')}</div></div>`)
    const pick = await new Promise(r => { st.querySelectorAll('.ch-o button').forEach(b => b.onclick = () => r(CHOICES[+b.dataset.c])); const k = e => { const n = +e.key; if (n >= 1 && n <= CHOICES.length) { removeEventListener('keydown', k); r(CHOICES[n - 1]) } }; addEventListener('keydown', k) })
    store({ style: pick.style, rival: pick.rival, first: pick.k, rank: 99 }); sfx('select')
    $('.ch', st).innerHTML = `<div class="ch-said"><b>${pick.t}</b></div>`; await wait(1800)

    // 5. attack
    st.innerHTML = `<div class="alarm"><div class="al-b">⚠ VILLAIN ATTACK ⚠</div><p>The broadcast hall is hit. Something huge is tearing through the street outside.</p><p class="al-s">Mirko and Hawks are already moving. <b>${name}</b>, this is your first fight on the chart.</p><button class="btn rd al-go"><span>TO THE STREET</span><kbd>ENTER</kbd></button></div>`
    sfx('sting'); shatter(innerWidth / 2, innerHeight / 2, '#ec1f2e')
    await new Promise(r => { $('.al-go', st).onclick = r; const k = e => { if (e.key === 'Enter') { removeEventListener('keydown', k); r() } }; addEventListener('keydown', k) }); sfx('select')
    alive = false; done(name)
  })()
  return () => { alive = false }
}

// the first fight, with tips
export function firstFight(app, name, after) {
  const tips = [
    { text: 'It\'s your turn. Pick a <b>move</b>, then click a villain to hit. Hover a villain to see how much damage you\'ll do.' },
    { text: 'The <b>gold bar</b> under each villain is their guard. Hit their <b>type weakness</b> (Emitter beats Transformation, Transformation beats Mutant, Mutant beats Emitter) to break it. Broken villains lose a turn and take +50% damage.' },
    { text: 'Quirk moves build <b>Strain</b>. When it\'s maxed, hit <b>PLUS ULTRA</b> for 3 turns of free moves and +60% damage, or <b>Rest</b> to cool down. Ignore it and your drawback kicks in.' },
    { text: 'Watch the icons above villains: they show the <b>next move</b>. A ☠ means an Ultimate is coming. Break their guard to <b>interrupt</b> it.' },
    { text: 'You and Mirko can fire a <b>Team-Up</b> when you both have 3 Energy. Look for the green card.' }]
  return fight(app, { mine: ['you', 'mirko', 'hawks'], foes: ['thug1', 'nomu', 'thug2'], boss: BOSS1, title: 'CHAPTER 1 · DEBUT NIGHT', sub: `${name} vs the Nomu`, tips,
    onEnd: (win, R) => { if (!win) return after(false); const s = SAVE(); store({ rank: Math.max(80, 99 - Math.round(R.pts / 40)), ch1: 1, pts: (s.pts || 0) + R.pts }); after(true, R) } })
}

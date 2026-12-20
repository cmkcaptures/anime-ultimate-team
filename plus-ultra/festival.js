// Side story: the UA Sports Festival, watched on tape at your agency. Two playable flashback fights.
import { KITS } from './kits.js'
import { sfx } from './fx.js'
import { addGems, team as myTeam, mods } from './team.js'
import { SAVE, store } from './opening.js'
import { fight } from './fight.js'
import { stageEl, tapper, xpScreen } from './story.js'
const BOSS = { r2: { todoroki: { layers: 2, hp: 1.7, m: { atk: 2.4, spd: .3 } } }, fin: { bakugo: { hp: 1.4, m: { atk: .8, spd: .2 } }, todoroki: { hp: 1.4, m: { atk: .8, spd: .2 } } } }
const ART = k => `art/${k}.webp`, wait = ms => new Promise(r => setTimeout(r, ms))

export function festival(app, { go }) {
  let stop = null, dead = false
  const me = (SAVE().name || 'ROOKIE').toUpperCase(), first = !SAVE().sfDone
  const scene = async lines => { if (dead) return
    const root = stageEl(app), box = root.querySelector('.sty-in'), T = tapper(root)
    const show = (cls, html) => { box.className = 'sty-in ' + cls; box.innerHTML = html; void box.offsetWidth; box.classList.add('on') }
    for (const L of lines) { if (T.skip || dead) break
      if (L.cap) { show('cap' + (L.cls ? ' ' + L.cls : ''), `<div class="cp"><small>${L.cap}</small><b>${L.b}</b>${L.p ? `<p>${L.p}</p>` : ''}</div>`); sfx(L.s || 'whoosh'); await T.tap(L.ms || 2600); continue }
      if (L.tv) { show('news', `<div class="nw-live"><i></i>${L.live || 'REPLAY'}</div><div class="nw-ch">${L.ch || 'UA SPORTS FESTIVAL · FIRST YEARS'}</div><div class="nw-img" style="background-image:url(${ART(L.tv)})"></div>
          <div class="nw-low"><span class="br">${L.tag || 'FINAL TOURNAMENT'}</span><b>${L.b}</b><p>${L.p || ''}</p></div><div class="nw-tick"><span>${L.tick || ''}</span></div>`); sfx('charge'); await T.tap(L.ms || 6000); continue }
      for (const t of [].concat(L.t)) { if (T.skip || dead) break
        show(`talk ${L.side || 'L'}`, `<div class="tk-bg" style="background-image:url(art/bg_${L.k}.webp)"></div><div class="tk-fig"><img src="${ART(L.k)}" alt=""></div>
          <div class="tk-box" style="--c:${KITS[L.k]?.c || '#ffd60a'}"><b>${L.who || KITS[L.k]?.name}</b><p>${t.replace(/\{n\}/g, me)}</p><span class="nx"><kbd>ENTER</kbd></span></div>`)
        sfx('ui'); await T.tap() } }
    T.done() }
  const battle = (o) => new Promise(res => { const f = () => { stop = fight(app, { ...o, onQuit: () => { dead = true; go('story') }, onEnd: (win) => win ? res() : f() }) }; f() })

  ;(async () => {
    await scene([
      { cap: 'SIDE STORY', b: 'UA SPORTS FESTIVAL', p: 'Three years ago', s: 'ult', ms: 3200 },
      { k: 'hawks', side: 'R', t: ['You keep asking how Deku climbs so fast, {n}.', 'Simple. You don\u2019t study the hero. You study the kid he used to be.', 'Got the tape right here. First-year Sports Festival. Grab a seat.'] },
      { tv: 'deku', b: 'MIDORIYA vs TODOROKI', p: 'Round two of the final tournament. The recommended student against the kid who breaks himself to win.', tick: 'PRESENT MIC ON COMMENTARY · ERASER HEAD ON THE MIC WHETHER HE LIKES IT OR NOT · PRO SCOUTS IN EVERY SEAT · ' },
      { k: 'todoroki', side: 'R', t: ['I\u2019ll win this using only my mother\u2019s power.', 'I won\u2019t use his fire. Not once. That\u2019s how I prove him wrong.'] },
      { k: 'deku', side: 'L', t: ['Everyone here is giving it everything they\u2019ve got...', 'And you\u2019re fighting with half your strength?!'] },
      { k: 'hawks', side: 'R', t: ['Pause it there. Agency sim room is booted up with the match data.', 'Take your team in, {n}. See if you can make Todoroki use that fire.'] },
      { cap: 'TRAINING SIM', b: 'YOUR TEAM vs TODOROKI', p: 'Recreated from the festival footage.', s: 'ult', ms: 2600 },
    ])
    if (dead) return
    { const T = myTeam(); await battle({ mine: T.slice(0, 3).filter(Boolean), foes: ['todoroki'], boss: BOSS.r2, mods: mods(T), title: 'SPORTS FESTIVAL SIM', sub: 'Round 2 · Todoroki', bg: 'amcity',
      tips: [{ text: 'Todoroki is tough while healthy. Break his guard, then push. He fights back hardest when low.' }] }) }
    if (dead) return
    await scene([
      { k: 'deku', side: 'L', t: ['It\u2019s YOUR power, isn\u2019t it?! Not his!'] },
      { cap: 'THE STADIUM GOES QUIET', b: 'FIRE', p: 'For the first time in years, Shoto Todoroki burns.', s: 'big', ms: 3000 },
      { k: 'endeavor', who: 'ENDEAVOR (ON TAPE)', side: 'R', t: ['Shoto! Finally, you\u2019ve accepted it! Now you can surpass me!'] },
      { k: 'endeavor', who: 'ENDEAVOR', side: 'R', t: ['...Turn it off, Hawks.', 'I know what I sounded like. I don\u2019t need to hear it again.'] },
      { k: 'hawks', side: 'L', t: ['Hold on, the kid\u2019s about to learn something. Both of you are, actually.'] },
      { tv: 'deku', tag: 'RESULT', b: 'MIDORIYA OUT OF BOUNDS', p: 'The explosion threw him out of the ring. Todoroki goes through. Midoriya leaves on a stretcher, smiling.', tick: 'RECOVERY GIRL ON STANDBY · CEMENTOSS REBUILDS THE RING FOR THE SEMI-FINAL · ', ms: 6000 },
      { k: 'allmight', who: 'ALL MIGHT', side: 'R', t: ['He lost that match, young {n}.', 'But he saved that boy from his father\u2019s shadow. That is the day I knew I chose right.'] },
      { tv: 'bakugo', b: 'BAKUGO vs TODOROKI', p: 'The final. Bakugo wants a real win. Todoroki still isn\u2019t sure he deserves his fire.', tick: 'GRAND FINAL · FIRST-YEAR STAGE · ' },
      { k: 'bakugo', side: 'L', t: ['Don\u2019t you dare hold back on me, Half-and-Half!', 'A win you hand me isn\u2019t worth anything! USE IT!'] },
      { k: 'todoroki', side: 'R', t: ['...I don\u2019t know if I can.'] },
      { k: 'hawks', side: 'R', t: ['Same deal. Sim room, festival data, both finalists at once this time.', 'Bakugo hits harder every second. Don\u2019t let it drag on.'] },
      { cap: 'TRAINING SIM', b: 'YOUR TEAM vs THE FINALISTS', p: 'Bakugo and Todoroki, recreated from the final.', s: 'ult', ms: 2600 },
    ])
    if (dead) return
    { const T = myTeam(); await battle({ mine: T.slice(0, 3).filter(Boolean), foes: ['bakugo', 'todoroki'], boss: BOSS.fin, mods: mods(T), title: 'SPORTS FESTIVAL SIM', sub: 'Final · Bakugo & Todoroki', bg: 'amcity',
      tips: [{ text: 'Bakugo\u2019s blasts grow every hit. Take him down first.' }] }) }
    if (dead) return
    await scene([
      { cap: 'THE FINAL', b: 'THE FLAMES GO OUT', p: 'At the last second, Todoroki lets his fire die. Bakugo wins, and hates it.', s: 'big', ms: 3200 },
      { tv: 'bakugo', tag: 'MEDAL CEREMONY', b: 'BAKUGO WINS THE FESTIVAL', p: 'Chained to the podium. Muzzled. Still screaming that it doesn\u2019t count.', tick: 'GOLD · BAKUGO · SILVER · TODOROKI · BRONZE · TOKOYAMI AND IIDA · ' },
      { k: 'allmight', who: 'ALL MIGHT', side: 'R', t: ['I hung a gold medal on a boy in chains that day. He wouldn\u2019t look at it.', 'Remember that, {n}. A rank you didn\u2019t earn the hard way is just a number.'] },
      { k: 'hawks', side: 'L', t: ['So. Deku broke his own arm to wake up a rival. Bakugo refused a win that wasn\u2019t real.', 'That\u2019s who you\u2019re climbing against. Still think the chart is about numbers?'] },
      { k: 'endeavor', side: 'R', t: ['Enough history. Shoto is still out there getting stronger.', 'So is Deku. Get back to work.'] },
    ])
    if (dead) return
    const g = first ? 1000 : 100; addGems(g); store({ sfDone: 1 })
    await xpScreen(app, [], { title: 'SIDE STORY CLEARED', btn: 'BACK TO STORY', note: first ? 'UA Sports Festival · +1,000 Gems (first clear)' : 'UA Sports Festival · +100 Gems (replay)' })
    if (!dead) go('story')
  })()
  return () => { dead = true; stop && stop() }
}

// Story hub: the main chapter plus side stories
export function storyHub(app, { go, playMain }) {
  const S = SAVE(), done1 = !!S.ch1done, sf = !!S.sfDone
  const E = [
    { id: 'main', k: 'hawks', kick: 'MAIN STORY', t: done1 ? 'CHAPTER 1 · DEBUT NIGHT' : 'CHAPTER 1 · DEBUT NIGHT', d: done1 ? 'Cleared. Replay your debut any time. Chapter 2 is in the works.' : 'The Billboard Chart is live. You debut at #99.', tag: done1 ? 'CLEARED' : 'START HERE' },
    { id: 'sf', k: 'deku', kick: 'SIDE STORY', t: 'UA SPORTS FESTIVAL', d: 'Hawks puts the old tape on. Then take your team into the sim against the festival finalists.', tag: !done1 ? 'LOCKED' : sf ? 'CLEARED' : 'NEW · 1,000 GEMS', lock: !done1 },
  ]
  app.innerHTML = `<div class="hq sh"><header class="h2-top"><button class="s2-back"><kbd>ESC</kbd>BACK</button><div class="s2-ttl"><b>STORY</b><small>Main story and side stories</small></div><span class="sp"></span></header>
    <section class="sh-l">${E.map((e, i) => `<button class="sh-e ${e.lock ? 'lock' : ''}" data-id="${e.id}" style="--i:${i};--c:${KITS[e.k].c}"><span class="pic" style="background-image:url(art/${e.k}.webp)"></span>
      <span class="tx"><small>${e.kick}</small><b>${e.t}</b><em>${e.d}</em></span><i class="tg">${e.tag}</i></button>`).join('')}</section></div>`
  const pick = id => { const e = E.find(x => x.id === id); if (!e || e.lock) return sfx('deny'); sfx('start'); id === 'main' ? playMain() : go('festival') }
  app.querySelectorAll('.sh-e').forEach(b => b.onclick = () => pick(b.dataset.id)); app.querySelector('.s2-back').onclick = () => go('home')
  const k = e => { if (e.key === 'Escape') go('home') }; addEventListener('keydown', k)
  return () => removeEventListener('keydown', k)
}

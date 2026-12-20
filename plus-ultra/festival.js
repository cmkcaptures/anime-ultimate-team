// Side story: the UA Sports Festival, watched on tape at your agency. Two playable flashback fights.
import { KITS } from './kits.js'
import { sfx } from './fx.js'
import { addGems, team as myTeam, mods } from './team.js'
import { SAVE, store } from './opening.js'
import { fight } from './fight.js'
import { stageEl, tapper, xpScreen } from './story.js'
const BOSS = { shinso: { layers: 2, hp: 2.6, m: { atk: 4, spd: .2 } }, iida: { layers: 2, hp: 2.6, m: { atk: 3.5, spd: .2 } }, todoroki: { layers: 2, hp: 2.3, m: { atk: 2 } }, deku: { layers: 2, hp: 2.3, m: { atk: 2.3 } }, bakugo: { layers: 2, hp: 2.4, m: { atk: 2.3, spd: .3 } } }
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

  const MID = (t, side = 'R') => ({ k: 'midnight', who: 'MIDNIGHT', side, t })
  const sim = async (foe, sub, tip) => { if (dead) return; const T = myTeam()
    await battle({ mine: T.slice(0, 3).filter(Boolean), foes: [foe], boss: { [foe]: BOSS[foe] }, mods: mods(T), title: 'SPORTS FESTIVAL SIM', sub, bg: 'amcity', tips: [{ text: tip }] }) }
  ;(async () => {
    await scene([
      { cap: 'SIDE STORY', b: 'UA SPORTS FESTIVAL', p: 'Three years ago', s: 'ult', ms: 3200 },
      { k: 'hawks', side: 'R', t: ['You keep asking how those kids climbed so fast, {n}.', 'Don\u2019t study the pros. Study the first-years they used to be.', 'First-year Sports Festival. Every round\u2019s been loaded into the sim room. You\u2019re fighting all of them.'] },
      { tv: 'midnight', live: 'REPLAY', tag: 'OPENING CEREMONY', b: 'THE FINAL TOURNAMENT', p: 'Sixteen first-years left. One stage. Every pro agency in the country watching.', tick: 'CHIEF REFEREE · MIDNIGHT · COMMENTARY · PRESENT MIC & ERASER HEAD · ' },
      MID(['Welcome, everyone, to the main event!', 'One on one. Out of bounds or knocked down means you lose. Now show me some youthful passion!']),
      // ROUND 1: Shinso
      { cap: 'ROUND 1', b: 'SHINSO', p: 'General Studies. Nobody\u2019s pick.', s: 'whoosh', ms: 2400 },
      { k: 'shinso', side: 'R', t: ['A quirk like mine doesn\u2019t get you into the hero course. Everyone says so.', 'So go on. Answer me. Say anything at all.'] },
      MID(['Careful! Whoever answers that boy stops moving on their own. Round one, begin!']),
    ])
    await sim('shinso', 'Round 1 · Shinso', 'Brainwashed fighters attack their own team. Keep the pressure on so he can\u2019t set it up.')
    if (dead) return
    await scene([
      { k: 'shinso', side: 'R', t: ['...Fine. You won. Just remember my name.', 'I\u2019m getting into the hero course. One way or another.'] },
      MID(['What a fighter! Hero course, keep an eye on that one!'], 'L'),
      // ROUND 2: Iida
      { cap: 'ROUND 2', b: 'IIDA', p: 'Class 1-A\u2019s representative. Fastest legs in the year.', s: 'whoosh', ms: 2400 },
      { k: 'iida', side: 'R', t: ['My brother is a pro hero. I won\u2019t embarrass the Iida name!', 'Recipro Burst. You won\u2019t see me coming!'] },
    ])
    await sim('iida', 'Round 2 · Iida', 'Iida is fast and can take two turns in a row, but he can\u2019t take a hit. Break his guard.')
    if (dead) return
    await scene([
      { k: 'iida', side: 'R', t: ['Outmatched... I misjudged my engine time. A valuable lesson. Thank you!'] },
      { k: 'hawks', side: 'L', t: ['Watch this next one closely. This is the match that changed everything for that family.'] },
      // ROUND 3: Todoroki
      { cap: 'ROUND 3', b: 'TODOROKI', p: 'Recommended student. Son of Endeavor.', s: 'whoosh', ms: 2400 },
      { tv: 'todoroki', tag: 'ROUND 3', b: 'HALF-COLD HALF-HOT', p: 'He ended his first match with one wall of ice. He hasn\u2019t used his left side once.', tick: 'MIDORIYA VS TODOROKI WAS THE MATCH OF THE DAY · SCOUTS SAY HE\u2019S A TOP 10 PROSPECT · ' },
      { k: 'todoroki', side: 'R', t: ['I\u2019ll win using only my mother\u2019s side.', 'I won\u2019t use his fire. That\u2019s how I prove him wrong.'] },
      { k: 'endeavor', side: 'L', t: ['...'] },
    ])
    await sim('todoroki', 'Round 3 · Todoroki', 'Todoroki burns through Strain fast. Drag the fight out and he\u2019ll freeze himself up.')
    if (dead) return
    await scene([
      { k: 'deku', side: 'L', who: 'DEKU (ON TAPE)', t: ['It\u2019s YOUR power, isn\u2019t it?! Not his!'] },
      { cap: 'THE STADIUM GOES QUIET', b: 'FIRE', p: 'For the first time in years, Shoto Todoroki burns.', s: 'big', ms: 3000 },
      { k: 'endeavor', who: 'ENDEAVOR (ON TAPE)', side: 'R', t: ['Shoto! Finally, you\u2019ve accepted it!'] },
      { k: 'endeavor', side: 'R', t: ['...Skip it, Hawks.', 'I know what I sounded like. I don\u2019t need to hear it again.'] },
      // ROUND 4: Deku
      { cap: 'ROUND 4', b: 'DEKU', p: 'The kid who breaks himself to win.', s: 'whoosh', ms: 2400 },
      { k: 'deku', side: 'R', t: ['Every Smash breaks something. I know.', 'But if I hold back, I\u2019ve already lost!'] },
      MID(['Recovery Girl, stay close. Begin!'], 'L'),
    ])
    await sim('deku', 'Round 4 · Deku', 'Deku hits harder than anyone, but his defence is paper. Hit first, hit hard.')
    if (dead) return
    await scene([
      { k: 'allmight', who: 'ALL MIGHT', side: 'R', t: ['He lost that day on the real stage, young {n}.', 'But he saved that boy from his father\u2019s shadow. That\u2019s when I knew I chose right.'] },
      // FINAL: Bakugo
      { cap: 'THE FINAL', b: 'BAKUGO', p: 'He doesn\u2019t want a win. He wants a total win.', s: 'ult', ms: 2800 },
      { k: 'bakugo', side: 'R', t: ['Don\u2019t you dare go easy on me!', 'A win you hand me isn\u2019t worth anything. Come at me with EVERYTHING!'] },
      MID(['The final match of the first-year stage! Begin!'], 'L'),
    ])
    await sim('bakugo', 'Final · Bakugo', 'Bakugo\u2019s blasts grow every hit, and his Strain burns fast. Break his guard before he snowballs.')
    if (dead) return
    await scene([
      { tv: 'bakugo', tag: 'MEDAL CEREMONY', b: 'BAKUGO WINS THE FESTIVAL', p: 'On the real stage, Todoroki let his flames die at the last second. Bakugo won and wouldn\u2019t accept it. Chained to the podium, still screaming.', tick: 'GOLD · BAKUGO · SILVER · TODOROKI · BRONZE · TOKOYAMI AND IIDA · ' },
      MID(['And that\u2019s the first-year stage! What a year, everyone!']),
      { k: 'allmight', who: 'ALL MIGHT', side: 'R', t: ['I hung a gold medal on a boy in chains. He wouldn\u2019t look at it.', 'A rank you didn\u2019t earn the hard way is just a number, {n}.'] },
      { k: 'hawks', side: 'L', t: ['Brainwashing, speed, ice and fire, a kid who breaks himself, and one who won\u2019t take a cheap win.', 'Every one of them is out there now. That\u2019s who you\u2019re climbing against.'] },
      { k: 'endeavor', side: 'R', t: ['Enough history. Get back to work.'] },
    ])
    if (dead) return
    const g = first ? 1500 : 150; addGems(g); store({ sfDone: 1 })
    await xpScreen(app, [], { title: 'SIDE STORY CLEARED', btn: 'BACK TO STORY', note: first ? 'UA Sports Festival · +1,500 Gems (first clear)' : 'UA Sports Festival · +150 Gems (replay)' })
    if (!dead) go('story')
  })()
  return () => { dead = true; stop && stop() }
}

// Story hub: the main chapter plus side stories
export function storyHub(app, { go, playMain }) {
  const S = SAVE(), done1 = !!S.ch1done, sf = !!S.sfDone, done2 = !!S.ch2done
  const E = [
    { id: 'main', k: 'hawks', kick: 'MAIN STORY', t: done1 ? 'CHAPTER 1 · DEBUT NIGHT' : 'CHAPTER 1 · DEBUT NIGHT', d: done1 ? 'Cleared. Replay your debut any time.' : 'The Billboard Chart is live. You debut at #99.', tag: done1 ? 'CLEARED' : 'START HERE' },
    { id: 'ch2', k: 'dabi', kick: 'MAIN STORY', t: 'CHAPTER 2 · THE RIVAL', d: 'Hosu. A villain wearing your face, a clash with Deku, and blue flames.', tag: !done1 ? 'LOCKED' : done2 ? 'CLEARED' : 'NEW · 2,500 GEMS', lock: !done1 },
    { id: 'ch3', k: 'endeavor', kick: 'MAIN STORY', t: 'CHAPTER 3 · BLUE FLAME', d: 'Kyushu. A High-End Nomu, the League, and the truth about Dabi.', tag: !done2 ? 'LOCKED' : S.ch3done ? 'CLEARED' : 'NEW · 3,000 GEMS', lock: !done2 },
    { id: 'sf', k: 'deku', kick: 'SIDE STORY', t: 'UA SPORTS FESTIVAL', d: 'Hawks loads the first-year tournament into the sim. Five rounds, Shinso to Bakugo, with your team.', tag: !done1 ? 'LOCKED' : sf ? 'CLEARED' : 'NEW · 1,500 GEMS', lock: !done1 },
  ]
  app.innerHTML = `<div class="hq sh"><header class="h2-top"><button class="s2-back"><kbd>ESC</kbd>BACK</button><div class="s2-ttl"><b>STORY</b><small>Main story and side stories</small></div><span class="sp"></span></header>
    <section class="sh-l">${E.map((e, i) => `<button class="sh-e ${e.lock ? 'lock' : ''}" data-id="${e.id}" style="--i:${i};--c:${KITS[e.k].c}"><span class="pic" style="background-image:url(art/${e.k}.webp)"></span>
      <span class="tx"><small>${e.kick}</small><b>${e.t}</b><em>${e.d}</em></span><i class="tg">${e.tag}</i></button>`).join('')}</section></div>`
  const pick = id => { const e = E.find(x => x.id === id); if (!e || e.lock) return sfx('deny'); sfx('start'); id === 'main' ? playMain() : go(id === 'ch2' || id === 'ch3' ? id : 'festival') }
  app.querySelectorAll('.sh-e').forEach(b => b.onclick = () => pick(b.dataset.id)); app.querySelector('.s2-back').onclick = () => go('home')
  const k = e => { if (e.key === 'Escape') go('home') }; addEventListener('keydown', k)
  return () => removeEventListener('keydown', k)
}

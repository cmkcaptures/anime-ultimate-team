// Chapter 2 · The Rival. Hosu: a joint patrol, Toga wearing your face, a clash with Deku, and Dabi's blue flames.
// Every fight uses the player's own team (never a forced story character).
import { KITS } from './kits.js'
import { sfx } from './fx.js'
import { addGems, give, owned, team as myTeam, mods } from './team.js'
import { SAVE, store } from './opening.js'
import { fight } from './fight.js'
import { stageEl, tapper, xpScreen } from './story.js'
export const BOSS2 = { thug1: { layers: 1, hp: 1.6, m: { atk: 1.6 } }, thug2: { layers: 1, hp: 1.6, m: { atk: 1.6 } },
  toga: { layers: 2, hp: 3, m: { atk: 3, spd: .25 } }, deku: { layers: 2, hp: 2.5, m: { atk: 2.45 } }, dabi: { layers: 2, hp: 2.4, m: { atk: 2.15, spd: .1 } } }
const ART = k => `art/${k}.webp`

export function chapter2(app, { go }) {
  let stop = null, dead = false
  const me = (SAVE().name || 'ROOKIE').toUpperCase(), first = !SAVE().ch2done
  const scene = async lines => { if (dead) return
    const root = stageEl(app), box = root.querySelector('.sty-in'), T = tapper(root)
    const show = (cls, html) => { box.className = 'sty-in ' + cls; box.innerHTML = html; void box.offsetWidth; box.classList.add('on') }
    for (const L of lines) { if (T.skip || dead) break
      if (L.cap) { show('cap' + (L.cls ? ' ' + L.cls : ''), `<div class="cp"><small>${L.cap}</small><b>${L.b}</b>${L.p ? `<p>${L.p.replace(/\{n\}/g, me)}</p>` : ''}</div>`); sfx(L.s || 'whoosh'); await T.tap(L.ms || 2600); continue }
      if (L.tv) { show('news', `<div class="nw-live"><i></i>${L.live || 'LIVE'}</div><div class="nw-ch">${L.ch || 'HERO NEWS NETWORK'}</div><div class="nw-img" style="background-image:url(${ART(L.tv)})"></div>
          <div class="nw-low"><span class="br">${L.tag || 'BREAKING'}</span><b>${L.b.replace(/\{n\}/g, me)}</b><p>${(L.p || '').replace(/\{n\}/g, me)}</p></div><div class="nw-tick"><span>${(L.tick || '').replace(/\{n\}/g, me)}</span></div>`); sfx('charge'); await T.tap(L.ms || 6000); continue }
      for (const t of [].concat(L.t)) { if (T.skip || dead) break
        show(`talk ${L.side || 'L'}`, `<div class="tk-bg" style="background-image:url(art/bg_${L.k}.webp)"></div><div class="tk-fig"><img src="${ART(L.k)}" alt=""></div>
          <div class="tk-box" style="--c:${KITS[L.k]?.c || '#ffd60a'}"><b>${(L.who || KITS[L.k]?.name).replace(/\{n\}/g, me)}</b><p>${t.replace(/\{n\}/g, me)}</p><span class="nx"><kbd>ENTER</kbd></span></div>`)
        sfx('ui'); await T.tap() } }
    T.done() }
  const battle = o => new Promise(res => { const f = () => { stop = fight(app, { ...o, onQuit: () => { dead = true; go('story') }, onEnd: win => win ? res() : f() }) }; f() })
  const war = async (foes, sub, tip, bg = 'amcity') => { if (dead) return; const T = myTeam()
    await battle({ mine: T.slice(0, 3).filter(Boolean), foes, boss: Object.fromEntries(foes.map(k => [k, BOSS2[k]])), mods: mods(T), title: 'CHAPTER 2 · THE RIVAL', sub, bg, tips: [{ text: tip }] })
    if (!dead && first) addGems(300) }
  const pickSR = () => new Promise(res => { if (dead) return res()
    const C = ['momo', 'uraraka', 'toga'], o = document.createElement('div'); o.className = 'c2-pick'
    o.innerHTML = `<div class="c2-in"><small>CHAPTER 2 REWARD</small><h2>CHOOSE A HERO</h2><p>One SR joins your agency. Already own them? They gain a star.</p><div class="c2-row">${C.map(k => `<button data-k="${k}" style="--c:${KITS[k].c}"><img src="${ART(k)}" alt=""><b>${KITS[k].name}</b><span>${KITS[k].hero}</span></button>`).join('')}</div></div>`
    document.body.append(o); sfx('ult')
    o.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k, O = structuredClone(owned())
      if (!O[k]) give(k); else { O[k].st = Math.min(5, (O[k].st || 0) + 1); store({ owned: O }) }
      sfx('start'); o.remove(); res(k) } })

  ;(async () => {
    await scene([
      { cap: 'CHAPTER 2', b: 'THE RIVAL', p: 'Someone is climbing faster than you.', s: 'ult', ms: 3200 },
      { tv: 'deku', tag: 'BILLBOARD CHART', b: 'NEW CHART: {n} CLIMBS TO #87', p: 'But the story everyone is talking about: a UA work-study intern, Izuku Midoriya, has broken onto the list on his first try.', tick: 'FANS ARE ALREADY CALLING IT A RIVALRY · TWO ROOKIES · ONE CHART · ' },
      { k: 'hawks', side: 'R', t: ['A kid still in school, and he\u2019s right on your heels. Don\u2019t look at me like that, I didn\u2019t write the headline.', 'Commission wants your agency in Hosu tonight. Joint patrol with some UA interns.'] },
      { k: 'deku_pro', who: 'DEKU', side: 'L', t: ['You\u2019re {n}, right? I\u2019ve watched every one of your fights!', 'I don\u2019t care what the news says. I just want to be a hero people can rely on.'] },
      { cap: 'HOSU CITY', b: 'NIGHT PATROL', p: 'Momo, Uraraka and Tokoyami cover the rooftops. You take the streets.', ms: 2800 },
      { k: 'momo', side: 'L', t: ['I\u2019ve marked every alley on this map. If anything moves, we\u2019ll know first.'] },
      { k: 'tokoyami', side: 'R', t: ['Stay out of the dark spots tonight. Dark Shadow gets\u2026 hungry when there\u2019s no light.'] },
      { k: 'thug2', side: 'R', t: ['Heroes in OUR district? Guess the Commission\u2019s running low on smart ones.'] },
    ])
    await war(['thug1', 'thug2'], 'Hosu · The Back Streets', 'Two at once. Focus one down before the other gets their Ultimate.')
    if (dead) return
    await scene([
      { k: 'uraraka', side: 'L', t: ['Nice! That\u2019s the whole gang floated, I mean, down!', 'Wait\u2026 {n}, there\u2019s someone on the ground over there. They\u2019re so pale\u2026'] },
      { cap: 'THE BLOOD TRAIL', b: 'DRAINED', p: 'Three civilians tonight. Not a scratch on them, just\u2026 empty.', s: 'big', ms: 3000 },
      { k: 'toga', who: 'PRO HERO?', side: 'R', t: ['Oh thank goodness, a hero! The attacker went that way!'] },
      { k: 'toga', side: 'R', t: ['Hehe\u2026 you\u2019re so sharp, {n}. That\u2019s what makes your blood so cute.', 'Just a little taste. Then I can be you whenever I want~'] },
    ])
    await war(['toga'], 'Hosu · The Alley', 'Toga is fast and heals when she drains you. Hit her hard before she stacks up.')
    if (dead) return
    await scene([
      { k: 'toga', side: 'R', t: ['Ow ow ow! Okay, okay, I\u2019m leaving!', 'But I got some, {n}. A whole vial. See you on TV~'] },
      { cap: 'TWO DAYS LATER', b: 'TWO OF YOU', p: 'Someone wearing your face is attacking people. Live.', s: 'big', ms: 3000 },
      { tv: 'toga', tag: 'BREAKING', b: 'ROOKIE {n} ATTACKS CIVILIANS?', p: 'Footage shows the #87 hero assaulting bystanders in Hosu. The Commission has suspended the agency pending review.', tick: '{n} DROPS OFF THE CHART · HERO COMMISSION: "WE ARE INVESTIGATING" · ' },
      { k: 'endeavor', side: 'R', t: ['You were in my sight the whole night that tape was made. It isn\u2019t you.', 'The public won\u2019t care. Find whoever is wearing your face and drag them into the light.'] },
      { cap: 'HOSU STATION', b: 'FACE TO FACE', p: 'There you are. Same face. Same team. Same moves.', ms: 2800 },
      { k: 'toga', who: '{n}?', side: 'R', t: ['Look at us! We\u2019re twins now!', 'Let\u2019s see which {n} the city believes.'] },
    ])
    await war(['toga'], 'Hosu Station · Toga (Disguised)', 'She copied you. Brainwash and speed tricks are her game. Don\u2019t let her get two turns in a row.')
    if (dead) return
    await scene([
      { k: 'toga', side: 'R', t: ['Mmh. Your blood\u2019s all used up. Boring.', 'Bye-bye, real one~'] },
      { k: 'deku_pro', who: 'DEKU', side: 'L', t: ['Stop right there, {n}! I saw the footage. I saw you hurt those people!', 'I looked up to you. I won\u2019t let you hurt anyone else!'] },
      { k: 'deku', side: 'R', t: ['If you won\u2019t explain, then I\u2019ll stop you myself. Full Cowl!'] },
    ])
    await war(['deku'], 'Rival Clash · Deku', 'Deku hits harder than anyone, but he can\u2019t take a hit. Burst him down first.')
    if (dead) return
    await scene([
      { k: 'deku_pro', who: 'DEKU', side: 'L', t: ['You held back. You could have hurt me and you didn\u2019t\u2026', 'The one on TV never held back once. It wasn\u2019t you, was it? I\u2019m so sorry!'] },
      { k: 'deku_pro', who: 'DEKU', side: 'L', t: ['I\u2019ll tell everyone. And next time we fight, it\u2019s for real. As rivals.'] },
      { cap: 'HOSU IS BURNING', b: 'BLUE FLAMES', p: 'Toga was a distraction. The real fire starts now.', s: 'ult', ms: 3000 },
      { tv: 'dabi', tag: 'LIVE', b: 'HOSU DISTRICT ON FIRE', p: 'A wall of blue flame has cut the district in half. Heroes are still four minutes out.', tick: 'EVACUATE SECTORS 3 TO 7 · HERO RESPONSE TIMES UNDER FIRE · ' },
      { k: 'dabi', side: 'R', t: ['Four minutes. That\u2019s how long people burn while your heroes find their parking spot.', 'Look at you. #87, then nothing, then a TV villain. And still running in to save them.', 'Fine. Let\u2019s see how long you burn.'] },
      { k: 'tokoyami', side: 'L', t: ['We\u2019ll get the civilians out. Momo, Uraraka, with me. {n}, hold him!'] },
    ])
    await war(['dabi'], 'BOSS · Dabi', 'Dabi burns everyone and hits harder on burning targets, but his own flames hurt him too. Outlast him.', 'ruins')
    if (dead) return
    await scene([
      { k: 'dabi', side: 'R', t: ['Heh. Not bad. You\u2019re almost worth the fire.', 'Tell Endeavor I said hi. He\u2019ll know who I am. He just won\u2019t want to.'] },
      { cap: 'HE\u2019S GONE', b: 'SMOKE AND ASH', p: 'The flames die with him. The district is saved.', ms: 2800 },
      { tv: 'deku', tag: 'BILLBOARD CHART', b: '{n} CLEARED · JUMPS TO #48', p: 'UA intern Izuku Midoriya came forward: the attacker was a villain in disguise. {n} held off a fire that could have taken the whole district.', tick: 'HOSU SAVED · ROOKIE RIVALRY HEATS UP · DEKU: "NEXT TIME, IT\u2019S FOR REAL" · ' },
      { k: 'endeavor', side: 'R', t: ['He said my name.', '\u2026Forget it. Good work. Don\u2019t let it go to your head.'] },
      { k: 'deku_pro', who: 'DEKU', side: 'L', t: ['#48. You\u2019re pulling ahead.', 'I\u2019m not letting you get far, {n}!'] },
    ])
    if (dead) return
    let got = null; if (first) { addGems(1000); store({ rank: Math.min(SAVE().rank || 99, 48) }); got = await pickSR() }
    store({ ch2done: 1 })
    await xpScreen(app, [], { title: 'CHAPTER 2 CLEARED', btn: 'BACK TO STORY', note: first ? `The Rival · +2,500 Gems · Rank #48${got ? ' · ' + KITS[got].name + ' joined' : ''}` : 'The Rival · replay cleared' })
    if (!dead) go('story')
  })()
  return () => { dead = true; stop && stop(); document.querySelector('.c2-pick')?.remove() }
}

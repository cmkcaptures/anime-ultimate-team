// Chapter 3 · Blue Flame. Endeavor team-up, a High-End Nomu, a Bakugo spar, the League, and Dabi's true name.
// Every fight uses the player's own team (never a forced story character).
import { KITS } from './kits.js'
import { sfx } from './fx.js'
import { addGems, give, owned, team as myTeam, mods } from './team.js'
import { SAVE, store } from './opening.js'
import { fight } from './fight.js'
import { stageEl, tapper, xpScreen } from './story.js'
export const BOSS3 = { bakugo: { layers: 2, hp: 1.73, m: { atk: 1.52, spd: .1 } }, nomu: { layers: 3, hp: .96, m: { atk: .77 } },
  toga: { layers: 1, hp: 1.17, m: { atk: 1.06, spd: .2 } }, dabi: { layers: 1, hp: 1.17, m: { atk: 1.06, spd: .2 } }, dabi2: { layers: 3, hp: 1.56, m: { atk: 1.32, spd: .15 } } }
const ART = k => `art/${k}.webp`

export function chapter3(app, { go }) {
  let stop = null, dead = false
  const me = (SAVE().name || 'ROOKIE').toUpperCase(), first = !SAVE().ch3done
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
  const war = async (foes, sub, tip, bg = 'amcity', bk) => { if (dead) return; const T = myTeam()
    await battle({ mine: T.slice(0, 3).filter(Boolean), foes, boss: Object.fromEntries(foes.map(k => [k, BOSS3[bk || k]])), mods: mods(T), title: 'CHAPTER 3 · BLUE FLAME', sub, bg, tips: [{ text: tip }] })
    if (!dead && first) addGems(400) }
  const pickSR = () => new Promise(res => { if (dead) return res()
    const C = ['shinso', 'iida', 'mirko'], o = document.createElement('div'); o.className = 'c2-pick'
    o.innerHTML = `<div class="c2-in"><small>CHAPTER 3 REWARD</small><h2>CHOOSE A HERO</h2><p>One SR joins your agency. Already own them? They gain a star.</p><div class="c2-row">${C.map(k => `<button data-k="${k}" style="--c:${KITS[k].c}"><img src="${ART(k)}" alt=""><b>${KITS[k].name}</b><span>${KITS[k].hero}</span></button>`).join('')}</div></div>`
    document.body.append(o); sfx('ult')
    o.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k, O = structuredClone(owned())
      if (!O[k]) give(k); else { O[k].st = Math.min(5, (O[k].st || 0) + 1); store({ owned: O }) }
      sfx('start'); o.remove(); res(k) } })

  ;(async () => {
    await scene([
      { cap: 'CHAPTER 3', b: 'BLUE FLAME', p: '"Tell Endeavor I said hi."', s: 'ult', ms: 3200 },
      { tv: 'endeavor', tag: 'BILLBOARD CHART', b: 'ENDEAVOR REQUESTS {n} BY NAME', p: 'The #1 hero has asked the #48 rookie to join a winter patrol in Kyushu. Nobody knows why.', tick: 'HOSU HERO {n} PICKED BY THE NUMBER ONE · DEKU AND BAKUGO ALSO JOIN AS INTERNS · ' },
      { k: 'endeavor', side: 'R', t: ['That villain in Hosu. Blue fire. He said my name.', 'I want you close when he shows himself again. You\u2019ve already fought him once.'] },
      { k: 'bakugo', side: 'L', t: ['HAH? Why\u2019s the extra here? I don\u2019t need some #48 babysitting me!', 'Spar. Right now. I\u2019ll show you who the real rookie is.'] },
      { k: 'deku_pro', who: 'DEKU', side: 'L', t: ['Kacchan, wait, we\u2019re supposed to be on patrol\u2026', '\u2026Okay, fine. I want to see this too.'] },
    ])
    await war(['bakugo'], 'Endeavor Agency · Bakugo Spar', 'Bakugo gets stronger as the fight drags on. End it before his Strain peaks.', 'kamino')
    if (dead) return
    await scene([
      { k: 'bakugo', side: 'L', t: ['Tch\u2026 lucky shot. Next time I go all out.', '\u2026You\u2019re not bad. Don\u2019t tell anyone I said that.'] },
      { cap: 'KYUSHU', b: 'WINTER PATROL', p: 'Endeavor and Hawks walk the city. Then the sky cracks open.', ms: 2800 },
      { k: 'hawks', side: 'R', t: ['Hey, Endeavor. Got a minute? There\u2019s something I can\u2019t say out loud\u2026', 'Oh. Never mind. Looks like it found us first.'] },
      { tv: 'nomu', tag: 'LIVE', b: 'HIGH-END NOMU ATTACKS KYUSHU', p: 'A Nomu that can speak is tearing through the district. Endeavor is down. Hawks is hurt.', tick: 'EVACUATION UNDER WAY · TOP HEROES FALL · ' },
      { k: 'nomu', who: 'HIGH-END NOMU', side: 'R', t: ['Who\u2026 is\u2026 next.'] },
      { k: 'endeavor', side: 'R', t: ['I\u2019m\u2026 still standing. {n}! Take the field. Show them what a hero looks like!'] },
    ])
    await war(['nomu'], 'Kyushu · High-End Nomu', 'It regenerates its guard again and again. Save your Ultimates for when it\u2019s Broken.', 'ruins')
    if (dead) return
    await scene([
      { cap: 'IT FALLS', b: 'THE CROWD ROARS', p: 'The whole country watched you hold the line beside the Number One.', s: 'big', ms: 3000 },
      { k: 'endeavor', side: 'R', t: ['You stood when I couldn\u2019t. I won\u2019t forget it.'] },
      { k: 'hawks', side: 'R', t: ['{n}. Between us\u2026 the League\u2019s planning something big. I\u2019m close to them. Too close.', 'If you ever see me on their side, trust me anyway. Deal?'] },
      { cap: 'THAT NIGHT', b: 'THE LEAGUE', p: 'An abandoned factory. A hand on every face.', ms: 2800 },
      { k: 'shigaraki', who: 'SHIGARAKI', side: 'R', t: ['So the rookie climbed out of the hole Toga dug for him.', 'Dabi. Toga. Go break his little climb. Again.'] },
      { k: 'toga', side: 'R', t: ['Yay, a rematch! I missed your face, {n}~ I mean, I missed wearing it.'] },
      { k: 'dabi', side: 'R', t: ['Let\u2019s make this quick. I\u2019m saving the good fire for someone else.'] },
    ])
    await war(['toga', 'dabi'], 'Kyushu Docks · Toga & Dabi', 'Toga brainwashes, Dabi burns. Take Toga out first.', 'amcity')
    if (dead) return
    await scene([
      { k: 'toga', side: 'R', t: ['Ugh, no fair, you got stronger!', 'Dabi, I\u2019m going hoooome~'] },
      { k: 'dabi', side: 'R', t: ['Go. This part\u2019s mine anyway.', 'Where\u2019s the old man? I wanted him to watch.'] },
      { k: 'endeavor', side: 'R', t: ['I\u2019m here. Who are you? Why my name?'] },
      { cap: 'LIVE BROADCAST', b: 'THE REVEAL', p: 'Dabi hijacks every screen in the country.', s: 'ult', ms: 3000 },
      { tv: 'dabi', tag: 'HIJACKED', live: 'ON AIR', b: '"MY NAME IS TOYA TODOROKI"', p: 'The villain Dabi claims to be the eldest son of the Number One hero, Endeavor, left for dead years ago.', tick: 'NATION IN SHOCK · ENDEAVOR SILENT · HERO COMMISSION: "NO COMMENT" · ' },
      { k: 'dabi', side: 'R', t: ['Surprised, Dad? You burned me into this.', 'Rookie, you want to be Number One? Then watch what the Number One really is.'] },
      { k: 'todoroki', side: 'L', t: ['\u2026Toya? No. He\u2019s gone.', '{n}. Help me stop him. I can\u2019t do this alone.'] },
    ])
    await war(['dabi'], 'BOSS · Toya Todoroki', 'He\u2019s burning past his limit. His flames hurt him every turn: survive and outlast him.', 'ruins', 'dabi2')
    if (dead) return
    await scene([
      { k: 'dabi', side: 'R', t: ['Heh\u2026 heh. The rookie, again.', 'Doesn\u2019t matter. Everyone saw. The old man\u2019s throne is ash now.'] },
      { cap: 'HE VANISHES', b: 'WARP GATE', p: 'Black mist. He\u2019s gone, and the country is still watching.', ms: 2800 },
      { k: 'endeavor', side: 'R', t: ['\u2026He\u2019s right about one thing. I made mistakes I can\u2019t burn away.', 'But I won\u2019t run from them. And you, {n}, keep climbing. They need someone they can believe in.'] },
      { tv: 'endeavor', tag: 'BILLBOARD CHART', b: '{n} SHOOTS TO #30', p: 'With trust in Endeavor shaken, the public turns to the rookie who stood beside him and never backed down.', tick: 'NATION DIVIDED · RISING HERO {n} · DEKU CLIMBS TOO · ' },
      { k: 'deku_pro', who: 'DEKU', side: 'L', t: ['#30\u2026 I\u2019m right behind you.', 'Something big is coming, {n}. I can feel it. When it does, let\u2019s face it together.'] },
    ])
    if (dead) return
    let got = null; if (first) { addGems(1400); store({ rank: Math.min(SAVE().rank || 99, 30) }); got = await pickSR() }
    store({ ch3done: 1 })
    await xpScreen(app, [], { title: 'CHAPTER 3 CLEARED', btn: 'BACK TO STORY', note: first ? `Blue Flame · +3,000 Gems · Rank #30${got ? ' · ' + KITS[got].name + ' joined' : ''}` : 'Blue Flame · replay cleared' })
    if (!dead) go('story')
  })()
  return () => { dead = true; stop && stop(); document.querySelector('.c2-pick')?.remove() }
}

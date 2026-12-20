// After Debut Night: news, the Billboard Chart climb, Endeavor, All Might's call, the Deku cutaway, then XP. Click / Enter / Space = next.
import { KITS } from './kits.js'
import { sfx } from './fx.js'
import { give, award, team, MAXLV, addGems } from './team.js'
import { SAVE, store } from './opening.js'
const ART = k => `art/${k}.webp`
const wait = ms => new Promise(r => setTimeout(r, ms))

export function stageEl(app) { app.innerHTML = '<div class="sty"><div class="sty-in"></div><button class="sty-skip"><kbd>ESC</kbd>SKIP</button></div>'; return app.querySelector('.sty') }
// resolves on click / Enter / Space, or after ms if given; skip flag ends everything
export function tapper(root) { let res = null, skip = false
  const go = () => { const r = res; res = null; r?.() }
  const k = e => { if (e.key === 'Escape') { skip = true; go() } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go() } }
  root.addEventListener('click', e => { if (e.target.closest('.sty-skip')) { skip = true } go() }); addEventListener('keydown', k)
  return { tap: ms => new Promise(r => { res = r; if (ms) setTimeout(() => { if (res === r) go() }, ms) }), get skip() { return skip }, done: () => removeEventListener('keydown', k) } }

const NEAR = ['Stormcap', 'Brick Wall', 'Lady Lumen', 'Tidecaller', 'Rustbolt', 'Night Owl', 'Glasswing', 'Ironclad', 'Pinwheel', 'Echo Step', 'Thornback', 'Quickdraw', 'Moth Queen', 'Boulderdash']

export async function debutAfter(app, { name, R, done }) {
  const root = stageEl(app), box = root.querySelector('.sty-in'), T = tapper(root), me = (name || 'ROOKIE').toUpperCase()
  const to = Math.min(SAVE().rank || 88, 92), deku = Math.min(to + 3, 92)
  const show = (cls, html) => { box.className = 'sty-in ' + cls; box.innerHTML = html; void box.offsetWidth; box.classList.add('on') }
  const talk = async (k, who, lines, side = 'L') => { for (const l of lines) { if (T.skip) return
      show(`talk ${side}`, `<div class="tk-bg" style="background-image:url(art/bg_${k}.webp)"></div><div class="tk-fig"><img src="${ART(k)}" alt=""></div>
        <div class="tk-box" style="--c:${KITS[k]?.c || '#ffd60a'}"><b>${who}</b><p>${l.replace(/\{n\}/g, me)}</p><span class="nx"><kbd>ENTER</kbd></span></div>`)
      sfx('ui'); await T.tap() } }
  const reward = async (k, top, sub) => { if (T.skip) return
    show('rw', `<div class="rw-rays"></div><div class="rw-card" style="--c:${KITS[k].c}"><img src="${ART(k)}" alt=""><span class="nm"><b>${KITS[k].name}</b><small>${KITS[k].hero}</small></span></div>
      <div class="rw-t"><small>${top}</small><b>${sub}</b></div><span class="nx"><kbd>ENTER</kbd></span>`)
    sfx('ult'); await wait(500); await T.tap() }

  // 1. news
  show('news', `<div class="nw-live"><i></i>LIVE</div><div class="nw-ch">HNN · HERO NEWS NETWORK</div>
    <div class="nw-img" style="background-image:url(${ART('nomu')})"></div>
    <div class="nw-low"><span class="br">BREAKING</span><b>ROOKIE STOPS NOMU ON LIVE TV</b><p>Debut-night hero ${me} held the line in Hosu until the Number One arrived. Hero rating: <em>${R?.g || 'A'}</em></p></div>
    <div class="nw-tick"><span>MIRKO AND HAWKS PRAISE NEW ROOKIE · BILLBOARD CHART UPDATE TONIGHT · NOMU TAKEN INTO CUSTODY · ENDEAVOR AGENCY REFUSES COMMENT · </span></div>`)
  sfx('charge'); await T.tap(6000)

  // 2. Billboard chart
  if (!T.skip) { const top = [['ENDEAVOR', 'endeavor'], ['HAWKS', 'hawks'], ['BEST JEANIST'], ['EDGESHOT'], ['MIRKO', 'mirko']]
    const rows = []; for (let r = to - 3; r <= to + 4; r++) rows.push(r)
    show('bb', `<div class="bb-h"><small>THE HERO BILLBOARD CHART</small><b>RISING</b></div>
      <div class="bb-top">${top.map(([n, k], i) => `<div class="bt" ${k ? `style="background-image:url(${ART(k)})"` : ''}><em>#${i + 1}</em><b>${n}</b></div>`).join('')}</div>
      <div class="bb-list">${rows.map((r, i) => `<div class="br ${r === to ? 'me' : ''} ${r === deku ? 'dk' : ''}" style="--i:${i}"><em>#${r}</em><b>${r === to ? me : r === deku ? 'DEKU' : NEAR[r % NEAR.length]}</b>${r === to ? `<span class="up">▲ ${99 - to}</span>` : r === deku ? '<span class="rv">RIVAL</span>' : ''}</div>`).join('')}</div>
      <div class="bb-me"><small>YOUR RANK</small><b class="num">#99</b></div>`)
    sfx('whoosh'); const num = box.querySelector('.num'); await wait(900)
    for (let r = 99; r >= to && !T.skip; r--) { num.textContent = '#' + r; if ((99 - r) % 2 === 0) sfx('hit', .5); await wait(70) }
    sfx('big'); box.querySelector('.bb-me').classList.add('pop'); await T.tap(7000) }

  // 3. Endeavor
  await talk('endeavor', 'ENDEAVOR', ['You held the line until I got there. Most rookies run.', 'Don\u2019t take that as praise. My agency needs people who don\u2019t run.'], 'L')
  await talk('hawks', 'HAWKS', ['That\u2019s his way of saying welcome aboard, {n}.'], 'R')
  give('endeavor', 5); await reward('endeavor', 'JOINED YOUR AGENCY', 'ENDEAVOR')

  // 4. All Might calls
  await talk('allmight', 'ALL MIGHT', ['Young {n}! I watched all of it. You stood your ground.', 'I can\u2019t fight any more. But I can still stand behind you.'], 'R')
  give('allmight', 1); await reward('allmight', 'NEW SUPPORT CARD', 'ALL MIGHT')

  // 5. Deku
  if (!T.skip) { show('cap', `<div class="cp"><small>MEANWHILE</small><b>MUSUTAFU</b></div>`); sfx('whoosh'); await T.tap(2200) }
  await talk('deku_pro', 'DEKU', [`Number ${deku}... and that rookie jumped to ${to} on the same night.`, 'Good. I was hoping someone would push me.'], 'L')
  if (!T.skip) { show('cap rival', `<div class="cp"><small>RIVAL</small><b>DEKU</b><p>Chapter 2 is next.</p></div>`); sfx('ult'); await T.tap(3000) }

  // 6. XP
  const ups = award(['you', 'mirko', 'hawks'], 160 + Math.round((R?.pts || 300) / 3)); addGems(1500)
  T.done(); await xpScreen(app, ups, { title: 'DEBUT NIGHT CLEARED', btn: 'BUILD YOUR TEAM', note: 'Endeavor and All Might joined · +1,500 Gems · Team building is open in your Agency.' })
  store({ ch1done: 1 }); done()
}

export function xpScreen(app, ups, { title = 'RESULTS', btn = 'CONTINUE', note = '' } = {}) {
  return new Promise(res => {
    app.innerHTML = `<div class="sty xp"><div class="xp-h"><small>XP EARNED</small><b>${title}</b></div>
      <div class="xp-l">${ups.map((u, i) => `<div class="xu" style="--c:${KITS[u.k].c};--i:${i}"><span class="pic" style="background-image:url(${ART(u.k)})"></span>
        <div class="xi"><b>${KITS[u.k].name}</b><span class="lv">Lv <em>${u.from}</em>${u.to > u.from ? ` → <em class="new">${u.to}</em>` : ''}</span>
        <i class="bar"><i style="--w:${u.to >= (u.max || MAXLV) ? 100 : u.xp / u.need * 100}%"></i></i><small>+${u.g} XP</small></div>${u.to > u.from ? '<span class="lup">LEVEL UP!</span>' : ''}</div>`).join('')}</div>
      ${note ? `<p class="xp-n">${note}</p>` : ''}<button class="btn xp-go"><span>${btn}</span></button></div>`
    sfx('win'); const b = app.querySelector('.xp-go'), k = e => { if (e.key === 'Enter') b.click() }
    addEventListener('keydown', k); b.onclick = () => { removeEventListener('keydown', k); res() } })
}

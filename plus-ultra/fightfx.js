// Battle cinematics: character intros, a camera that follows the action, multi-shot ult animations, impact frames.
import { burst, sfx, shake, aura, pace } from './fx.js'
import { rar } from './team.js'
import * as CG from './cinegl.js'
// only SSR and above get intro and ultimate cinematics
export const cine = k => ['SSR', 'LR'].includes(rar(k))
const ART = k => `art/${k}.webp`
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const wait = ms => new Promise(r => setTimeout(r, ms / pace.v))

// intro lines are our own words
export const INTRO = {
  you: { line: 'Number 99. Not for long.', pose: 'R' },
  tokoyami: { line: 'The darkness answers to me. Dark Shadow!', pose: 'L' },
  dabi: { line: 'Heroes. Nothing but frauds wearing smiles.', pose: 'R' },
  momo: { line: 'I\u2019ve already prepared for this.', pose: 'L' },
  toga: { line: 'Let me become you. Just a little~', pose: 'R' },
  uraraka: { line: 'Watch me float you right out of here!', pose: 'L' },
  allmight: { line: 'It\u2019s fine now. Why? Because I am here!', pose: 'C' },
  mirko: { line: 'Keep up or get out of my way.', pose: 'L' },
  thug1: { line: 'Hit me. Go on. See what happens.', pose: 'L' },
  nomu: { line: '...', pose: 'C', roar: 1 },
  thug2: { line: 'Heroes on live TV. Perfect target practice.', pose: 'R' },
  endeavor: { line: 'Stand aside. This is the Number One\u2019s job.', pose: 'L', sig: 'fire', kick: 'FLAME HERO' },
  hawks: { line: 'Let\u2019s make this quick. I\u2019ve got places to be.', pose: 'R', sig: 'feather', kick: 'WING HERO' },
  deku: { line: 'I can\u2019t lose. Not here. Not to anyone.', pose: 'R', sig: 'ofa', kick: 'ONE FOR ALL · 100%' },
  todoroki: { line: 'Both sides. I\u2019m done holding back.', pose: 'L', sig: 'ice', kick: 'HALF-COLD HALF-HOT' },
  bakugo: { line: 'I\u2019m gonna win. A complete, total win!', pose: 'R', sig: 'blast', kick: 'EXPLOSION' }}

function layer(root, cls, html) { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; root.append(d); return d }

// one skippable sequence helper: returns a waiter that resolves early on click/key
function skipper(root) { let skip = false; const on = () => { skip = true }; root.addEventListener('pointerdown', on); addEventListener('keydown', on)
  return { w: async ms => { const t = Date.now(); while (Date.now() - t < ms / pace.v) { if (skip) return true; await wait(30) } return skip }, get skip() { return skip }, done: () => { root.removeEventListener('pointerdown', on); removeEventListener('keydown', on) } } }

export async function intros(root, S, KITS) {
  if (still()) return
  const sk = skipper(root), has = k => new Promise(r => { const i = new Image(); i.onload = () => r(1); i.onerror = () => r(0); i.src = ART(k) })
  const ok = {}; for (const u of [...S.t[0].u, ...S.t[1].u]) ok[u.k] = await has(u.k)
  const all = [...S.t[0].u, ...S.t[1].u].filter(u => ok[u.k] && cine(u.k)); all.forEach(u => CG.prep(u.k))
  const box = layer(root, 'fi', '<div class="fi-bars"></div><div class="fi-shot"></div><div class="fi-hint">CLICK TO SKIP</div>')
  const shot = box.querySelector('.fi-shot')
  for (const u of all) { if (sk.skip) break
    const K = KITS[u.k], I = INTRO[u.k] || { line: '', pose: 'C' }, foe = u.side === 1
    // SSR: full GPU comic-panel intro; falls back to the CSS version if WebGL is missing
    if (CG.has(u.k)) { box.style.visibility = 'hidden'; const r = await CG.intro(u.k, K, I.line, foe); box.style.visibility = ''; if (r === 'skip') break; if (r === 'full') continue }
    // SSR signature beat: their quirk fills the screen before they appear
    if (I.sig) { shot.className = `fi-shot on sigpre fi-${u.k}`; shot.style.setProperty('--c', K.c)
      shot.innerHTML = `<div class="sp-fx">${'<i></i>'.repeat(14)}</div><div class="sp-kick"><span>${I.kick}</span></div>`
      sfx('charge'); setTimeout(() => { burst(innerWidth / 2, innerHeight / 2, I.sig, 2.4); sfx('ult', .6); shake(box, 1.2) }, 420)
      if (await sk.w(950)) break }
    shot.className = `fi-shot on p${I.pose} ${foe ? 'foe' : 'hero'} ${I.sig ? 'sig fi-' + u.k : ''}`; shot.style.setProperty('--c', K.c)
    shot.innerHTML = `${I.sig ? '<div class="sp-fx">' + '<i></i>'.repeat(14) + '</div>' : ''}<div class="blur" style="background-image:url(${ART(u.k)})"></div><div class="bg"></div><div class="lines"></div><div class="slash"></div>
      <div class="fig"><img src="${ART(u.k)}" alt=""></div><div class="sweep"></div>
      <div class="name"><small>${foe ? 'VILLAIN' : K.hero}</small><b>${K.name}</b><i></i>${I.line ? `<p>\u201C${I.line}\u201D</p>` : ''}<span class="ty t-${u.type}">${u.type === 'transform' ? 'TRANSFORMATION' : u.type.toUpperCase()}</span></div>`
    sfx(I.roar ? 'sting' : 'whoosh'); setTimeout(() => sfx(foe ? 'big' : 'hit', .7), 260)
    if (I.roar) setTimeout(() => shake(box, 1.6), 300)
    if (await sk.w(I.sig ? 2300 : 2100)) break
    shot.classList.add('out'); await wait(180) }
  // versus splash
  if (!sk.skip) { const side = (L, cl) => `<div class="half ${cl}"><div class="blur" style="background-image:url(${ART((L.find(u => ok[u.k]) || L[0]).k)})"></div><div class="row">${L.filter(u => ok[u.k]).map(u => `<img src="${ART(u.k)}" alt="" style="--c:${KITS[u.k].c}">`).join('')}</div><div class="lbl">${cl === 'l' ? 'HEROES' : 'VILLAINS'}</div></div>`
    shot.className = 'fi-shot vs on'; shot.innerHTML = `${side(S.t[0].u, 'l')}${side(S.t[1].u, 'r')}<div class="vsx">VS</div><div class="fight">FIGHT!</div>`
    sfx('charge'); setTimeout(() => { sfx('ult'); shake(box, 1.4) }, 700); await Promise.race([sk.w(2200), new Promise(r => setTimeout(r, 4000))]) }
  sk.done(); box.classList.add('gone'); await wait(400); box.remove()
}

// camera: zoom the stage toward an element, then reset
export function cam(root, target, z = 1.18, ms = 380) { const st = root.querySelector('.f-stage'); if (!st || still()) return
  if (!target) { st.style.transition = `transform ${ms}ms cubic-bezier(.2,.8,.2,1)`; st.style.transform = ''; return }
  const r = target.getBoundingClientRect(), s = st.getBoundingClientRect(), cx = r.left + r.width / 2 - s.left, cy = r.top + r.height / 2 - s.top
  const dx = (s.width / 2 - cx) * (z - 1) * .9, dy = (s.height / 2 - cy) * (z - 1) * .6
  st.style.transformOrigin = `${cx}px ${cy}px`; st.style.transition = `transform ${ms}ms cubic-bezier(.2,.8,.2,1)`; st.style.transform = `translate(${dx}px, ${dy}px) scale(${z}) rotate(${(Math.random() - .5) * 1.4}deg)` }

export function impact(root, power = 1) { if (still()) return
  const f = layer(root, `f-imp ${power > 1.5 ? 'big' : ''}`, ''); setTimeout(() => f.remove(), power > 1.5 ? 260 : 140) }
export function ring(x, y, c = '#fff', size = 1) { const r = document.createElement('span'); r.className = 'f-ring'; r.style.cssText = `left:${x}px;top:${y}px;--c:${c};--s:${size}`; document.body.append(r); setTimeout(() => r.remove(), 700) }

// ult: charge shot → eye/close shot → name slam → impact frame. ~3s, click to speed up
export async function ultScene(root, e, KITS) {
  const K = KITS[e.u], T = e.team ? KITS[e.team] : null, foe = e.side === 1
  if (still() || (!cine(e.u) && !e.team)) return
  if (!T && CG.has(e.u)) { const r = await CG.ult(e.u, K, e.n, foe); if (r !== false) return }
  const sk = skipper(root), box = layer(root, `fu fu-${e.u} ${foe ? 'foe' : ''}`, `<div class="fu-bar t"></div><div class="fu-bar b"></div><div class="fu-shot"></div><div class="fu-flash"></div>`)
  box.style.setProperty('--c', K.c); const shot = box.querySelector('.fu-shot'), fl = box.querySelector('.fu-flash')
  const flash = (c = '#fff') => { fl.style.background = c; fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on') }
  // 1. charge
  shot.className = 'fu-shot s1'; shot.innerHTML = `<div class="sp"></div><div class="art" style="background-image:url(${ART(e.u)})"></div><div class="glow"></div><div class="tag">${e.team ? 'TEAM-UP' : foe ? 'VILLAIN ULTIMATE' : 'ULTIMATE'}</div>`
  sfx('charge'); aura(innerWidth / 2, innerHeight / 2, K.c, 120)
  if (!(await sk.w(1050))) {
    // 2. partner / close-up
    flash(); sfx('whoosh')
    shot.className = 'fu-shot s2'; shot.innerHTML = T ? `<div class="sp"></div><div class="duo"><div class="art" style="background-image:url(${ART(e.u)})"></div><div class="art b" style="background-image:url(${ART(e.team)});--c2:${T.c}"></div></div>` : `<div class="sp"></div><div class="art eye" style="background-image:url(${ART(e.u)})"></div>`
    if (!(await sk.w(800))) {
      // 3. name slam
      flash(K.c); sfx('ult'); shake(box, 1.6)
      shot.className = 'fu-shot s3'; shot.innerHTML = `<div class="burst"></div><div class="sig"></div><div class="art" style="background-image:url(${ART(e.u)})"></div><div class="nm"><small>${K.name}${T ? ' × ' + T.name : ''}</small><b>${e.n}</b></div>`
      burst(innerWidth / 2, innerHeight / 2, e.fx, 3)
      await sk.w(1150) } }
  // 4. impact frame
  flash('#000'); box.classList.add('inv'); sfx('big'); await wait(90); flash()
  sk.done(); box.classList.add('gone'); await wait(220); box.remove()
}

// timing ring: a ring closes on the target, press SPACE / click as it lines up. Resolves 'perfect' | 'good' | 'miss'
export function timing(root, { kind = 'atk', c = '#ffd60a', title = '', sub = '' } = {}) {
  if (still()) return Promise.resolve('good')
  return new Promise(res => {
    const T = 900, d = layer(root, `qte ${kind}`, `<div class="qt-t"><small>${sub}</small><b>${title}</b></div><div class="qt-r"><i class="tg"></i><i class="mv"></i><span><kbd>SPACE</kbd></span></div>`)
    d.style.setProperty('--c', c)
    const mv = d.querySelector('.mv'), lab = d.querySelector('.qt-r span'), t0 = performance.now(); let done = false, raf
    const fin = r => { if (done) return; done = true; cancelAnimationFrame(raf); removeEventListener('keydown', kd, true); d.removeEventListener('pointerdown', pd)
      d.classList.add(r); lab.textContent = { perfect: kind === 'def' ? 'PERFECT BLOCK!' : 'PERFECT!', good: kind === 'def' ? 'BLOCKED' : 'GOOD', miss: 'MISS' }[r]
      sfx(r === 'miss' ? 'sting' : r === 'perfect' ? 'big' : 'hit'); if (r === 'perfect') impact(root, 1)
      setTimeout(() => { d.remove(); res(r) }, 420) }
    const judge = () => { const e = Math.abs(performance.now() - t0 - T); fin(e < 80 ? 'perfect' : e < 180 ? 'good' : 'miss') }
    const kd = e => { if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); judge() } }, pd = e => { e.stopPropagation(); judge() }
    const loop = () => { const p = (performance.now() - t0) / T; mv.style.transform = `scale(${Math.max(.2, 3.2 - 2.2 * p)})`; mv.style.opacity = Math.min(1, p * 3); if (p > 1.3) return fin('miss'); raf = requestAnimationFrame(loop) }
    setTimeout(() => { addEventListener('keydown', kd, true); d.addEventListener('pointerdown', pd) }, 150); loop()
  })
}

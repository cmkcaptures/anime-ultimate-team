// Hold any card, or right-click it, and that character's profile pops up. Works on every page, the fight screen included. Loads itself once.
import { card, people } from './roster.js?v=6b2418f4'
import { KITS, ASSIST, HAKI } from './kits.js?v=6b2418f4'
import { LINKS } from './links.js?v=6b2418f4'
import { level, stars, stat, poster } from './bounty.js?v=6b2418f4'
import { copies } from './owned.js?v=6b2418f4'
import { RC, HUE, face } from './ui.js?v=6b2418f4'
const BEATS = { red: 'yellow', yellow: 'purple', purple: 'green', green: 'blue', blue: 'red' }, LOSES = Object.fromEntries(Object.entries(BEATS).map(([a, b]) => [b, a])), HOLD = 420
const known = k => k && KITS[k] && card(k) ? k : null, fromSrc = s => known(/cards\/(?:s_|f_)?([a-z]+\d)\.w/.exec(s || '')?.[1])
// which card is under the finger: a card button, or any picture of a card
const at = t => { if (!t?.closest || t.closest('.pf,.sw,.lg,.cut')) return null; const d = t.closest('[data-k]'); if (d && known(d.dataset.k)) return known(d.dataset.k); if (t.matches('img') && fromSrc(t.src)) return fromSrc(t.src); const b = t.closest('.pc,.cw-s,.fc,.c,.ft,.face,.slots>div,.pst'), im = b && [...b.querySelectorAll('img')].find(i => fromSrc(i.src)); return im ? fromSrc(im.src) : null }
let open = null
export function close() { if (!open) return; const { o, back } = open; open = null; o.classList.add('out'); setTimeout(() => o.remove(), 150); if (back?.isConnected) back.focus?.({ preventScroll: true }) }
export function profile(k) { close(); const c = card(k), K = KITS[k], s = stat(k), n = copies(k), inFight = !!document.querySelector('.f'), o = document.createElement('div'); o.className = 'pf'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', c.name); o.style.cssText = `--r:${RC[c.rarity]};--h:${HUE[c.color]}`
  const bar = (t, v, max) => `<li><span>${t}</span><u><i style="width:${Math.min(100, v / max * 100)}%"></i></u><b>${v.toLocaleString()}</b></li>`, row = (t, d) => `<dt>${t}</dt><dd>${d}</dd>`, mv = (a, t, d) => `<li><img src="cards/p_${k}_${a}.webp?v=6b2418f4" alt="${t}: ${K[a].n}"><p>${d}</p></li>`, dot = h => `<i style="--q:${HUE[h]}"></i>${h[0].toUpperCase() + h.slice(1)}`
  const team = LINKS.filter(L => L.in.some(q => people(k).includes(q)))
  o.innerHTML = `<div class="pf-b"><button class="pf-x">Close</button><div class="pf-l">${poster(k)}<p class="pf-c"><span>Strong against <b>${dot(BEATS[c.color])}</b></span><span>Weak against <b>${dot(LOSES[c.color])}</b></span></p></div>
    <div class="pf-m"><header><h2>${c.name}</h2><p><b>${c.rarity}</b><span>${c.side}</span><span>${n ? n > 1 ? `${n} copies` : 'Recruited' : 'Not recruited yet'}</span></p>${n ? stars(level(k)) : ''}</header>
    <ul class="pf-s">${bar('Health', s.hp, 14000)}${bar('Power', s.pow, 2200)}${bar('Speed', K.s.spd, 130)}${bar('Technique', K.s.tec, 130)}${bar('Defence', K.s.def, 130)}</ul>
    <ul class="pf-v">${mv('strike', 'Strike', K.strike.d || 'A quick hit for 1 Stamina.')}${mv('special', 'Special', K.special.d)}${mv('ult', 'Ultimate', K.ult.d)}</ul>
    <dl>${row('Always on', K.passive.join(' '))}${row('As captain', K.captain)}${row('On the bench', K.bench)}${row('Assist', ASSIST[c.color])}${K.haki ? row('Haki', K.haki.map(h => `${HAKI[h][0]}: ${HAKI[h][2]}`).join(' ')) : ''}${K.form ? row('Transform', `Once a fight, for 3 Stamina: heals 20%, clears bad effects and gives three new moves, ${['strike', 'special', 'ult'].map(a => KITS[K.form][a].n).join(', ')}.`) : ''}</dl>
    ${team.length ? `<h3>Team-ups</h3><ul class="pf-t">${team.map(L => `<li><b>${L.n}</b><div>${L.in.filter(q => !people(k).includes(q)).map(face).join('')}</div></li>`).join('')}</ul>` : ''}
    ${inFight ? '' : '<div class="pf-w"><button class="ult" data-w="ult">Watch their Ultimate</button><button data-w="in" hidden>Watch their entrance</button></div>'}</div></div>`
  document.body.append(o); open = { o, back: document.activeElement }; o.querySelector('.pf-x').focus({ preventScroll: true })
  if (!inFight) import('./theatre.js?v=6b2418f4').then(T => { if (T.hasIntro(k)) { const b = o.querySelector('[data-w=in]'); b.hidden = false; b.onclick = () => { close(); T.playIntro(k).catch(() => { }) } } })
  o.onclick = e => { if (e.target === o || e.target.closest('.pf-x')) close(); else if (e.target.closest('[data-w=ult]')) location.href = `battle.html?watch=${k}` } }
let timer = 0, held = 0, x0 = 0, y0 = 0
const stop = () => { clearTimeout(timer); timer = 0 }
addEventListener('pointerdown', e => { stop(); held = 0; if (e.button || open) return; const k = at(e.target); if (!k) return; x0 = e.clientX; y0 = e.clientY; timer = setTimeout(() => { timer = 0; held = Date.now(); navigator.vibrate?.(12); profile(k) }, HOLD) }, true)
addEventListener('pointermove', e => { if (timer && Math.hypot(e.clientX - x0, e.clientY - y0) > 9) stop() }, true)
for (const t of ['pointerup', 'pointercancel', 'wheel']) addEventListener(t, () => { stop(); if (held) held = Date.now() }, { capture: true, passive: true })
addEventListener('scroll', stop, true)
// the finger coming up after a hold must not also count as a tap
addEventListener('click', e => { if (held && Date.now() - held < 350) { held = 0; e.preventDefault(); e.stopImmediatePropagation() } }, true)
addEventListener('dragstart', e => { if (open) { e.preventDefault(); e.stopImmediatePropagation() } else stop() }, true)
addEventListener('contextmenu', e => { if (open) return e.preventDefault(); const k = at(e.target); if (!k) return; e.preventDefault(); if (e.pointerType !== 'touch') { stop(); profile(k) } }, true)
addEventListener('keydown', e => { if (!open) return; if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close() } if (e.key === 'Tab') { const b = [...open.o.querySelectorAll('button:not([hidden])')]; e.preventDefault(); b[(b.indexOf(document.activeElement) + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus() } }, true)

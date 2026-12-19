// Settings: sound, battle defaults, intros, replay opening, reset save.
import { sfx, muted, setVol, pace } from './fx.js'
import { gfxMode, cycleGfx } from './gfx.js'
import { musicOn, setMusicVol } from './music.js'
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)]

export function settings(app, { go }) {
  let f = 0, armed = false
  const L = localStorage
  const rows = () => [
    { k: 'snd', l: 'Sound effects', d: 'Hits, menus and summon sounds.', v: muted.v ? 'OFF' : 'ON', tog: () => { muted.v = !muted.v; L.pu_mute = muted.v ? '1' : '0' } },
    { k: 'vol', l: 'Volume', d: 'Master volume for all sound.', vol: +(L.pu_vol ?? 60) },
    { k: 'mus', l: 'Music', d: 'Plays tracks from your local music folder.', v: L.pu_music === '0' ? 'OFF' : 'ON', tog: () => musicOn(L.pu_music === '0') },
    { k: 'mvol', l: 'Music volume', d: 'Background music level.', vol: +(L.pu_mvol ?? 45), set: v => setMusicVol(v) },
    { k: 'gfx', l: 'Graphics', d: 'Auto drops to Low if the game runs slow. Low turns off glow, shine and particle effects.', v: { auto: 'AUTO', high: 'HIGH', low: 'LOW' }[gfxMode()], tog: () => cycleGfx() },
    { k: 'spd', l: 'Battle speed', d: 'Default speed when a fight starts. S changes it mid-fight.', v: (+L.pu_speed || 1) + 'x', tog: () => { const v = (+L.pu_speed || 1) % 3 + 1; L.pu_speed = v; pace.v = v } },
    { k: 'auto', l: 'Auto battle', d: 'Fights start on auto. A toggles it mid-fight.', v: L.pu_auto === '1' ? 'ON' : 'OFF', tog: () => { L.pu_auto = L.pu_auto === '1' ? '0' : '1' } },
    { k: 'intro', l: 'Fighter intros', d: 'The character intro shots before each fight.', v: L.pu_nointro === '1' ? 'OFF' : 'ON', tog: () => { L.pu_nointro = L.pu_nointro === '1' ? '0' : '1' } },
    { k: 'open', l: 'Replay opening', d: 'Watch the opening cinematic and Debut Night again.', btn: 'PLAY', act: () => go('story') },
    { k: 'reset', l: 'Reset save', d: 'Deletes your heroes, levels, gems and story progress. This cannot be undone.', btn: armed ? 'PRESS AGAIN TO CONFIRM' : 'RESET', danger: 1, act: () => { if (!armed) { armed = true; sfx('deny'); return draw() } L.removeItem('pu_save'); armed = false; sfx('back'); go('home') } }]
  const draw = () => { const R = rows()
    app.innerHTML = `<div class="st2 live"><div class="st2-bg"></div>
      <header class="h2-top"><button class="s2-back"><kbd>ESC</kbd>BACK</button><div class="s2-ttl"><b>SETTINGS</b><small>Options</small></div><span class="sp"></span></header>
      <section class="st2-list">${R.map((r, i) => `<div class="st2-r ${i === f ? 'on' : ''} ${r.danger ? 'danger' : ''} ${r.danger && armed ? 'armed' : ''}" data-i="${i}">
        <div class="tx"><b>${r.l}</b><small>${r.d}</small></div>
        ${r.vol != null ? `<div class="vol"><input type="range" min="0" max="100" step="5" value="${r.vol}" aria-label="Volume"><span>${r.vol}</span></div>`
          : r.btn ? `<button class="act">${r.btn}</button>` : `<button class="tog ${r.v === 'OFF' ? 'off' : ''}"><i>‹</i><b>${r.v}</b><i>›</i></button>`}</div>`).join('')}</section>
      <footer class="h2-keys"><span><kbd>↑</kbd><kbd>↓</kbd>Select</span><span><kbd>←</kbd><kbd>→</kbd>Change</span><span><kbd>ENTER</kbd>Confirm</span><span><kbd>ESC</kbd>Back</span></footer></div>`
    $('.s2-back', app).onclick = () => { sfx('back'); go('home') }
    $$('.st2-r', app).forEach(el => { const i = +el.dataset.i, r = R[i]
      el.onmouseenter = () => { if (f !== i) { f = i; $$('.st2-r', app).forEach((x, j) => x.classList.toggle('on', j === i)); sfx('hover') } }
      el.querySelector('.tog, .act')?.addEventListener('click', () => use(i))
      const rg = el.querySelector('input'); if (rg) rg.oninput = () => { (r.set || setVol)(+rg.value); el.querySelector('.vol span').textContent = rg.value; sfx('ui') } }) }
  const use = (i, d = 1) => { const r = rows()[i]; if (r.vol != null) { const v = Math.max(0, Math.min(100, r.vol + d * 5)); (r.set || setVol)(v); sfx('ui'); return draw() }
    if (r.tog) { r.tog(); sfx('select'); return draw() } if (r.act) { if (!r.danger) sfx('select'); r.act() } }
  const key = e => { const k = e.key, n = rows().length
    if (k === 'ArrowDown' || k === 's') { e.preventDefault(); f = (f + 1) % n; armed = false; sfx('hover'); draw() }
    else if (k === 'ArrowUp' || k === 'w') { e.preventDefault(); f = (f - 1 + n) % n; armed = false; sfx('hover'); draw() }
    else if (k === 'ArrowLeft' || k === 'ArrowRight') { const r = rows()[f]; if (r.vol != null || r.tog) use(f, k === 'ArrowLeft' ? -1 : 1) }
    else if (k === 'Enter') use(f)
    else if (k === 'Escape' || k === 'Backspace') { sfx('back'); go('home') } }
  addEventListener('keydown', key); draw()
  return () => removeEventListener('keydown', key)
}

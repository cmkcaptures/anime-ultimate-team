// Festival Part 2 cinematic trailer. Pure CSS animation (transform/opacity only) so it stays smooth on low-end GPUs.
const A = n => `atg/S7_${n}.webp`
const SCENES = [
  { t: 0, d: 3200, cls: 'txt', html: '<p class="tr-q">The Dragon Balls granted a wish…</p>' },
  { t: 3200, d: 2800, cls: 'txt', html: '<p class="tr-q">…and made them <b>small</b>.</p>' },
  { t: 6000, d: 4400, cls: 'art red zoomout', img: A('gomah'), html: '<div class="tr-cap"><small>THE DEMON REALM</small><b>A NEW DEMON KING RISES</b></div><i class="tr-eye"></i>' },
  { t: 10400, d: 2600, cls: 'art pink slideL', img: A('panzy'), html: '<div class="tr-cap r"><small>PANZY</small><b>A GUIDE THROUGH HELL</b></div>' },
  { t: 13000, d: 2600, cls: 'art orange dash', img: A('goku_mini_daima'), html: '<i class="tr-speed"></i><div class="tr-cap"><small>GOKU</small><b>SMALL…</b></div>' },
  { t: 15600, d: 3000, cls: 'art gold bolt', img: A('vegeta_ssj3_daima'), html: '<i class="tr-bolt"></i><div class="tr-cap r"><small>VEGETA · SUPER SAIYAN 3</small><b>…BUT NEVER WEAKER</b></div>' },
  { t: 18600, d: 400, cls: 'art red cut', img: A('gomah') },
  { t: 19000, d: 400, cls: 'art orange cut', img: A('goku_mini_daima') },
  { t: 19400, d: 400, cls: 'art gold cut', img: A('vegeta_ssj3_daima') },
  { t: 19800, d: 2300, cls: 'txt flashin', html: '<p class="tr-q big">BEYOND THE LIMIT</p>' },
  { t: 22100, d: 5200, cls: 'art fire reveal', img: A('goku_ssj4_daima'), html: '<i class="tr-embers"></i><div class="tr-cap big"><small>SUPREME</small><b>SUPER SAIYAN 4</b></div>' },
  { t: 27300, d: 0, cls: 'end', html: '<div class="tr-end"><small>SEVEN STARS FESTIVAL</small><h1>PART 2</h1><h2>THE DEMON KING</h2><p>SSJ4 GOKU · GOMAH · SSJ3 VEGETA · PANZY</p><em>NOW LIVE</em><div class="tr-btns"><button data-tg="summon">SUMMON</button><button data-tg="deadzone">DEAD ZONE</button><button data-tg="replay">REPLAY</button><button data-tg="close">CLOSE</button></div></div>' },
]
export function playTrailer(go) {
  document.querySelector('.tr-p2')?.remove()
  const el = document.createElement('div'); el.className = 'tr-p2'
  el.innerHTML = `<div class="tr-bars"></div>${SCENES.map((s, i) => `<div class="tr-sc ${s.cls}" data-i="${i}">${s.img ? `<div class="tr-img" style="background-image:url('${s.img}')"></div><div class="tr-img bl" style="background-image:url('${s.img}')"></div>` : ''}${s.html || ''}</div>`).join('')}<i class="tr-flash"></i><button class="tr-skip">SKIP ▸▸</button>`
  document.body.append(el)
  const sc = [...el.querySelectorAll('.tr-sc')], fl = el.querySelector('.tr-flash'), T = []
  const at = (ms, f) => T.push(setTimeout(f, ms))
  const flash = () => { fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go') }
  const end = () => { T.forEach(clearTimeout); T.length = 0; sc.forEach(s => s.classList.remove('on')); sc[sc.length - 1].classList.add('on'); el.querySelector('.tr-skip').style.display = 'none' }
  const close = () => { T.forEach(clearTimeout); el.classList.add('out'); setTimeout(() => el.remove(), 400); removeEventListener('keydown', key) }
  const key = e => { if (e.key === 'Escape') close() }
  const run = () => {
    el.querySelector('.tr-skip').style.display = ''
    SCENES.forEach((s, i) => at(s.t, () => { sc.forEach(x => x.classList.remove('on')); sc[i].classList.add('on'); if (/red|flashin|reveal|end/.test(s.cls)) flash(); if (s.cls === 'end') el.querySelector('.tr-skip').style.display = 'none' }))
  }
  el.querySelector('.tr-skip').onclick = end
  el.querySelector('.tr-btns').onclick = e => { const g = e.target.dataset.tg; if (!g) return; if (g === 'replay') { sc.forEach(s => s.classList.remove('on')); run(); return } close(); if (g !== 'close') go?.(g) }
  addEventListener('keydown', key)
  requestAnimationFrame(() => { el.classList.add('in'); run() })
}

// Festival Part 3 cinematic trailer (reuses the Part 2 trailer styles). Pure CSS animation (transform/opacity only) so it stays smooth on low-end GPUs.
const A = n => `atg/S7_${n}.webp`
const SCENES = [
  { t: 0, d: 3000, cls: 'txt', html: '<p class="tr-q">Two movies. Two monsters.</p>' },
  { t: 3000, d: 2600, cls: 'txt', html: '<p class="tr-q">And two answers <b>nobody saw coming</b>.</p>' },
  { t: 5600, d: 4200, cls: 'art green zoomout', img: A('broly_fp'), html: '<div class="tr-cap"><small>THE GLACIER</small><b>THE LEGENDARY SUPER SAIYAN</b></div>' },
  { t: 9800, d: 2600, cls: 'art green slideL', img: A('cell_max'), html: '<div class="tr-cap r"><small>RED RIBBON ARMY</small><b>CELL MAX AWAKENS</b></div>' },
  { t: 12400, d: 2600, cls: 'art red dash', img: A('gamma'), html: '<i class="tr-speed"></i><div class="tr-cap"><small>GAMMA 1 &amp; 2</small><b>SUPERHEROES?</b></div>' },
  { t: 15000, d: 2800, cls: 'art orange bolt', img: A('piccolo_orange'), html: '<i class="tr-bolt"></i><div class="tr-cap r"><small>PICCOLO</small><b>WAKE UP, GOHAN!</b></div>' },
  { t: 17800, d: 350, cls: 'art green cut', img: A('broly_fp') },
  { t: 18150, d: 350, cls: 'art blue cut', img: A('gogeta_blue') },
  { t: 18500, d: 350, cls: 'art green cut', img: A('cell_max') },
  { t: 18850, d: 350, cls: 'art purple cut', img: A('gohan_beast') },
  { t: 19200, d: 2200, cls: 'txt flashin', html: '<p class="tr-q big">TWO SUPREMES</p>' },
  { t: 21400, d: 4200, cls: 'art blue reveal', img: A('gogeta_blue'), html: '<i class="tr-bolt"></i><div class="tr-cap big"><small>SUPREME · BANNER A</small><b>GOGETA BLUE</b></div>' },
  { t: 25600, d: 4600, cls: 'art purple reveal', img: A('gohan_beast'), html: '<i class="tr-embers"></i><div class="tr-cap big r"><small>SUPREME · BANNER B</small><b>BEAST GOHAN</b></div>' },
  { t: 30200, d: 0, cls: 'end', html: '<div class="tr-end"><small>SEVEN STARS FESTIVAL</small><h1>PART 3</h1><h2>LEGENDS &amp; HEROES</h2><p>GOGETA BLUE · BEAST GOHAN · BROLY · ORANGE PICCOLO · GAMMA 1 &amp; 2 · CELL MAX</p><em>NOW LIVE · DUAL BANNERS</em><div class="tr-btns"><button data-tg="summon">SUMMON</button><button data-tg="deadzone">DEAD ZONES</button><button data-tg="replay">REPLAY</button><button data-tg="close">CLOSE</button></div></div>' },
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
    SCENES.forEach((s, i) => at(s.t, () => { sc.forEach(x => x.classList.remove('on')); sc[i].classList.add('on'); if (/red|blue|purple|flashin|reveal|end/.test(s.cls)) flash(); if (s.cls === 'end') el.querySelector('.tr-skip').style.display = 'none' }))
  }
  el.querySelector('.tr-skip').onclick = end
  el.querySelector('.tr-btns').onclick = e => { const g = e.target.dataset.tg; if (!g) return; if (g === 'replay') { sc.forEach(s => s.classList.remove('on')); run(); return } close(); if (g !== 'close') go?.(g) }
  addEventListener('keydown', key)
  requestAnimationFrame(() => { el.classList.add('in'); run() })
}

// CARD STORM: the big-pull cinematic for Legendary / Mythic / Rainbow.
// Phases: 1) cards rain in and orbit in 3D  2) vortex spins faster, rarity colour builds  3) everything collapses to a point
// 4) white-out  5) the real card flies out of the void spinning, slams, flips to its face  6) name plate.
// tier: 4 Legendary, 5 Mythic, 6 Rainbow. Higher tier = more cards, longer, extra phases.
export function cardStorm({ card, img, deco = [], col = '#ffd23a', tier = 4, label = '', sfx = () => { } }) {
  return new Promise(res => {
    const N = tier >= 6 ? 34 : tier >= 5 ? 24 : 14, T = tier >= 6 ? 1 : tier >= 5 ? .85 : .7
    const o = document.createElement('div'); o.className = 'cs t' + tier; o.style.setProperty('--cc', col)
    o.innerHTML = `<i class="cs-bg"></i><i class="cs-tunnel"></i><div class="cs-orbit"></div><i class="cs-core"></i><i class="cs-wave"></i><i class="cs-flash"></i>
      <div class="cs-hero"><div class="cs-flip"><div class="cs-back"></div><div class="cs-face"></div></div></div>
      <div class="cs-name"><small></small><b></b></div><button class="cs-skip">SKIP ›</button>`
    const orbit = o.querySelector('.cs-orbit')
    for (let i = 0; i < N; i++) {
      const d = document.createElement('i'); d.className = 'cs-c'
      const u = deco[i % Math.max(1, deco.length)]
      if (u) d.style.backgroundImage = `url('${u}')`
      d.style.setProperty('--a', (360 / N * i) + 'deg'); d.style.setProperty('--r', (34 + (i % 4) * 9) + 'vmin')
      d.style.setProperty('--y', ((i % 5) - 2) * 7 + 'vmin'); d.style.setProperty('--d', (i * 0.035) + 's'); d.style.setProperty('--s', (0.75 + (i % 3) * 0.18))
      orbit.append(d)
    }
    o.querySelector('.cs-face').append(img)
    o.querySelector('.cs-name small').textContent = label
    o.querySelector('.cs-name b').textContent = card.name + ' · ' + card.ver
    document.body.append(o)
    let done = false, timers = []
    const at = (ms, fn) => timers.push(setTimeout(fn, ms * T))
    const finish = () => { if (done) return; done = true; timers.forEach(clearTimeout); o.classList.add('out'); setTimeout(() => { o.remove(); res() }, 350) }
    o.querySelector('.cs-skip').onclick = e => { e.stopPropagation(); finish() }
    requestAnimationFrame(() => o.classList.add('p1'))
    sfx('orb', 0)
    at(1100, () => { o.classList.add('p2'); sfx('charge', tier) })
    if (tier >= 5) at(1900, () => { o.classList.add('p2b'); sfx('crack', tier - 3) })
    at(tier >= 5 ? 2700 : 2000, () => { o.classList.add('p3'); sfx('whoosh') })
    at(tier >= 5 ? 3150 : 2400, () => { o.classList.add('p4'); sfx('reveal', tier) })
    at(tier >= 5 ? 3450 : 2700, () => o.classList.add('p5'))
    at(tier >= 5 ? 4300 : 3500, () => { o.classList.add('p6'); sfx('fanfare', tier) })
    at(tier >= 5 ? 5600 : 4600, () => { o.onclick = finish })
    at(tier >= 6 ? 7600 : tier >= 5 ? 6800 : 5600, finish)
  })
}

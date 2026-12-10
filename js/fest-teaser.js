// Seven Stars Festival teaser: cinematic silhouette trailer, plays on open once a day until Part 1 starts.
// ?teaser forces it (testing).
const START = Date.parse('2026-12-11T18:00:00Z'), KEY = 's7-fest-teaser'
const SHOTS = [
  { art: 'atg/X_nx_vegito_super2.webp', col: '#ffd23f', part: 'PART 1', date: '11 DEC · 6PM', line: 'TWO RIVALS. ONE WARRIOR.', side: 'r' },
  { art: 'atg/M_goku_ssj4_daima_primal_rush.webp', col: '#ff3a3a', part: 'PART 2', date: '18 DEC · 6PM', line: 'A POWER FROM ANOTHER REALM.', side: 'l' },
  { art: 'atg/M_gogeta_blue_soul_punisher.webp', art2: 'atg/M_beast-gohan-and-orange-piccolo.jpg', col: '#3ab8ff', part: 'PART 3', date: '24 DEC · 6PM', line: 'THE FINAL GIFT.', side: 'c' }
]
const CSS = `
#ftz{position:fixed;inset:0;z-index:100000;background:#000;overflow:hidden;font-family:inherit;color:#fff;cursor:default}
#ftz .bar{border:0;border-radius:0;box-shadow:none;position:absolute;left:0;right:0;height:11vh;background:#000;z-index:5;transition:transform 1s cubic-bezier(.7,0,.2,1)}
#ftz .bar.t{top:0;transform:translateY(-100%)}#ftz .bar.b{bottom:0;transform:translateY(100%)}
#ftz.on .bar{transform:none}
#ftz .grain{position:absolute;inset:-50%;z-index:4;pointer-events:none;opacity:.08;background:repeating-radial-gradient(circle at 30% 40%,#fff 0 1px,transparent 1px 3px);animation:ftzG .3s steps(3) infinite}
@keyframes ftzG{50%{transform:translate(3%,-2%)}}
#ftz .open{position:absolute;inset:0;display:grid;place-items:center;text-align:center;z-index:3;opacity:0;transition:opacity 1.2s}
#ftz .open.v{opacity:1}
#ftz .open i{display:block;font-style:normal;font-size:1.6vh;letter-spacing:1.2em;color:#ffcf3a;opacity:.8}
#ftz .open b{display:block;margin-top:2vh;font-size:4.4vh;font-weight:900;letter-spacing:.35em}
#ftz .balls{display:flex;gap:1.4vh;justify-content:center;margin-bottom:3vh}
#ftz .balls u{width:2.2vh;height:2.2vh;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff7c2,#ff9d00 55%,#7a3a00);box-shadow:0 0 2vh #ff9d00;opacity:0;transform:scale(.3);transition:all .35s}
#ftz .balls u.v{opacity:1;transform:none}
#ftz .shot{position:absolute;inset:0;z-index:2;opacity:0;transition:opacity .5s}
#ftz .shot.v{opacity:1}
#ftz .sil{position:absolute;top:8vh;bottom:-4vh;width:58vh;background-size:cover;background-position:50% 30%;filter:brightness(.42) contrast(1.5) saturate(.5);-webkit-mask:radial-gradient(ellipse 50% 48% at 50% 45%,#000 55%,transparent 100%);mask:radial-gradient(ellipse 50% 48% at 50% 45%,#000 55%,transparent 100%);transform:scale(1.15) translateX(var(--dx));transition:transform 3.4s cubic-bezier(.15,.8,.2,1)}
#ftz .shot.v .sil{transform:scale(1) translateX(0)}
#ftz .sil.r{right:6vw;--dx:8vh}#ftz .sil.l{left:6vw;--dx:-8vh}#ftz .sil.c1{left:calc(50% - 60vh);--dx:-6vh}#ftz .sil.c2{left:calc(50% + 2vh);--dx:6vh}
#ftz .sil::after{content:'';position:absolute;inset:0;background:inherit;filter:brightness(2.4) saturate(1.8);opacity:0}
#ftz .sil::before{content:'';position:absolute;inset:0;background:var(--c);mix-blend-mode:color;opacity:.55}
#ftz .shot.f .sil::after{animation:ftzF .5s}
@keyframes ftzF{0%,100%{opacity:0}8%{opacity:.55}20%{opacity:.05}32%{opacity:.4}}
#ftz .glow{position:absolute;inset:0;background:radial-gradient(ellipse at var(--gx) 60%,color-mix(in srgb,var(--c) 45%,transparent),transparent 60%);opacity:.55}
#ftz .flash{position:absolute;inset:0;z-index:6;background:#fff;opacity:0;pointer-events:none}
#ftz .flash.go{animation:ftzW .6s}
@keyframes ftzW{0%{opacity:0}10%{opacity:.9}100%{opacity:0}}
#ftz .cap{position:absolute;bottom:16vh;z-index:3;max-width:44vw}
#ftz .cap.l{left:7vw}#ftz .cap.r{right:7vw;text-align:right}#ftz .cap.c{left:0;right:0;text-align:center;max-width:none}
#ftz .cap small{display:block;font-size:1.5vh;letter-spacing:.6em;color:var(--c);opacity:0;transform:translateY(1vh);transition:all .6s .4s}
#ftz .cap b{display:block;font-size:5.4vh;font-weight:900;font-style:italic;letter-spacing:.04em;line-height:1.05;margin:1vh 0;opacity:0;transform:translateY(2vh);transition:all .7s .7s;text-shadow:0 0 3vh var(--c)}
#ftz .cap em{display:inline-block;font-style:normal;font-size:1.8vh;font-weight:800;letter-spacing:.3em;padding:.6vh 1.4vh;border:1px solid var(--c);color:#fff;opacity:0;transition:opacity .6s 1.2s}
#ftz .shot.v .cap small,#ftz .shot.v .cap b,#ftz .shot.v .cap em{opacity:1;transform:none}
#ftz .fin{position:absolute;inset:0;z-index:3;display:grid;place-items:center;text-align:center;opacity:0;pointer-events:none;transition:opacity .8s;background:radial-gradient(ellipse at 50% 55%,#3a2400,#000 70%)}
#ftz .fin.v{opacity:1;pointer-events:auto}
#ftz .fin .kick{font-size:1.6vh;letter-spacing:1em;color:#ffcf3a}
#ftz .fin h1{margin:1.4vh 0 0;font-size:10vh;font-weight:900;font-style:italic;line-height:.9;letter-spacing:.02em;background:linear-gradient(180deg,#fff6c9,#ffcf3a 50%,#b06a00);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 3vh rgba(255,170,0,.55));transform:scale(1.6);opacity:0;transition:transform .9s cubic-bezier(.2,1.4,.3,1),opacity .3s}
#ftz .fin.v h1{transform:none;opacity:1}
#ftz .fin .sub{margin-top:2vh;font-size:1.9vh;font-weight:800;letter-spacing:.5em;opacity:.85}
#ftz .fin .cd{margin-top:4vh;font-size:1.5vh;letter-spacing:.5em;color:#ffcf3a}
#ftz .fin .cd b{display:block;margin-top:1vh;font-size:5.2vh;letter-spacing:.12em;color:#fff;font-variant-numeric:tabular-nums}
#ftz .fin button{margin-top:4vh;padding:1.4vh 5vh;border:1px solid #ffcf3a;background:rgba(255,207,58,.12);color:#fff;font:inherit;font-weight:900;letter-spacing:.4em;font-size:1.6vh;cursor:pointer;clip-path:polygon(1.4vh 0,100% 0,calc(100% - 1.4vh) 100%,0 100%)}
#ftz .skip{position:absolute;top:13vh;right:3vw;z-index:7;background:none;border:1px solid rgba(255,255,255,.35);color:#fff;font:inherit;font-size:1.3vh;letter-spacing:.4em;padding:.8vh 1.8vh;cursor:pointer;opacity:.7}
@media (max-width:760px){#ftz .sil{width:70vw}#ftz .sil.c1{left:-4vw}#ftz .sil.c2{left:34vw}#ftz .cap{max-width:none;left:6vw!important;right:6vw!important;text-align:center!important}#ftz .cap b{font-size:3.6vh}#ftz .fin h1{font-size:6.4vh}}
`
export function teaserDue() {
  try {
    if (new URLSearchParams(location.search).has('teaser')) return true
    return Date.now() < START && localStorage.getItem(KEY) !== new Date().toDateString()
  } catch { return false }
}
export function playTeaser() {
  try { localStorage.setItem(KEY, new Date().toDateString()) } catch { }
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st)
  const el = document.createElement('div'); el.id = 'ftz'
  const shot = (s, i) => `<div class="shot" data-i="${i}" style="--c:${s.col};--gx:${s.side === 'l' ? '30%' : s.side === 'r' ? '70%' : '50%'}"><div class="glow"></div>${s.art2
    ? `<div class="sil c1" style="background-image:url('${s.art}')"></div><div class="sil c2" style="background-image:url('${s.art2}')"></div>`
    : `<div class="sil ${s.side}" style="background-image:url('${s.art}')"></div>`}<div class="cap ${s.side === 'r' ? 'l' : s.side === 'l' ? 'r' : 'c'}"><small>${s.part}</small><b>${s.line}</b><em>${s.date}</em></div></div>`
  el.innerHTML = `<i class="bar t"></i><i class="bar b"></i><button class="skip">SKIP ▸</button>
    <div class="open"><div><div class="balls">${'<u></u>'.repeat(7)}</div><i>SEVEN STARS PRESENTS</i><b>THE WISH HAS BEEN MADE</b></div></div>
    ${SHOTS.map(shot).join('')}<div class="flash"></div>
    <div class="fin"><div><div class="kick">3 PARTS · 3 SUPREMES</div><h1>SEVEN STARS<br>FESTIVAL</h1><div class="sub">THE BIGGEST EVENT IN SEVEN STARS HISTORY</div><div class="cd">BEGINS IN<b>--</b></div><button class="go">CONTINUE</button></div></div>`
  document.body.append(el)
  const $ = q => el.querySelector(q), T = [], at = (ms, f) => T.push(setTimeout(f, ms))
  const flash = () => { const f = $('.flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go') }
  let tick
  const close = () => { T.forEach(clearTimeout); clearInterval(tick); el.style.transition = 'opacity .5s'; el.style.opacity = 0; setTimeout(() => { el.remove(); st.remove() }, 500) }
  const finale = () => {
    T.forEach(clearTimeout); el.querySelectorAll('.shot,.open').forEach(s => s.classList.remove('v')); flash(); $('.fin').classList.add('v'); $('.skip').remove()
    const cd = () => { const ms = Math.max(0, START - Date.now()), h = Math.floor(ms / 36e5), m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60; $('.cd b').textContent = ms ? `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : 'NOW LIVE' }
    cd(); tick = setInterval(cd, 1000)
  }
  $('.skip').onclick = finale; $('.go').onclick = close
  requestAnimationFrame(() => el.classList.add('on'))
  at(700, () => $('.open').classList.add('v'))
  el.querySelectorAll('.balls u').forEach((u, i) => at(1000 + i * 180, () => u.classList.add('v')))
  at(3600, () => $('.open').classList.remove('v'))
  SHOTS.forEach((s, i) => {
    const t0 = 4300 + i * 3600, S = el.querySelector(`.shot[data-i="${i}"]`)
    at(t0, () => { flash(); S.classList.add('v') })
    at(t0 + 1500, () => { S.classList.remove('f'); void S.offsetWidth; S.classList.add('f') })
    at(t0 + 3300, () => S.classList.remove('v'))
  })
  at(4300 + SHOTS.length * 3600, finale)
}

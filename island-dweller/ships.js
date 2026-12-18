// Ships: which ones you've earned, how you dressed them, and the Shipyard where you do it. Looks only, no power.
// Unlocks follow your own story: islands you've cleared, Dead Zones you've beaten, coins in the shop.
import { cleared } from './story.js?v=6b248126'
import { dz } from './modes.js?v=6b248126'
import { state as bank, load as loadBank, save as saveBank } from './purse.js?v=6b248126'

const read = (k, d) => { try { return JSON.parse(localStorage.getItem('id_' + k)) ?? d } catch { return d } }, write = (k, v) => localStorage.setItem('id_' + k, JSON.stringify(v))
const isle = i => () => { try { return cleared(i) } catch { return false } }, beat = k => () => !!dz()[k]
// how: the way it sails on the Voyage map
export const SHIPS = [
  { k: 'raft', n: 'Starter Sloop', d: 'A boat, a flag and a dream.', how: 'bob', hull: '#8a4f2b', trim: '#e9c98e', sail: '#fff6e0', got: () => true, why: 'Yours from day one' },
  { k: 'merry', n: 'Going Merry', d: 'Small, brave, loved. Rocks happily on every wave.', how: 'rock', hull: '#c9a46a', trim: '#f4ead2', sail: '#fffaf0', fig: 'ram', got: isle(5), why: 'Clear Arlong Park' },
  { k: 'sunny', n: 'Thousand Sunny', d: 'Coup de Burst: blasts into the sky on long trips.', how: 'burst', hull: '#d9a654', trim: '#2a8f4a', sail: '#fffaf0', fig: 'lion', got: isle(23), why: 'Clear the Bridge of Hesitation' },
  { k: 'tang', n: 'Polar Tang', d: 'A submarine. Dives under and pops up at the next island.', how: 'dive', hull: '#ffd21c', trim: '#1d1d24', sail: null, got: isle(63), why: 'Clear The Yellow Submarine' },
  { k: 'redforce', n: 'Red Force', d: 'The sea goes still and the sky goes dark as it passes.', how: 'calm', hull: '#a51c1c', trim: '#2b1210', sail: '#f2e6d0', fig: 'dragon', got: isle(64), why: 'Clear The End of an Era' },
  { k: 'moby', n: 'Moby Dick', d: 'The biggest ship on the sea. Everything else looks small.', how: 'huge', hull: '#f2f2ee', trim: '#3a3f4a', sail: '#fffaf0', fig: 'whale', got: beat('whitebeard1'), why: 'Beat the Whitebeard Dead Zone' },
  { k: 'punk', n: 'Victoria Punk', d: 'Scrap metal lifts off the sea and sticks to the hull.', how: 'scrap', hull: '#5b4b44', trim: '#c8572a', sail: '#cfc2a8', fig: 'skull', got: beat('magellan1'), why: 'Beat the Magellan Dead Zone' },
  { k: 'chanter', n: 'Queen Mama Chanter', d: 'Sings as it sails. Notes and sweets float behind it.', how: 'sing', hull: '#ff8fc8', trim: '#fff1a8', sail: '#fff', fig: 'swan', got: () => isle(80)() || isle(82)(), why: 'Finish Fire & Ice' }]
export const FIGS = [
  { k: 'none', n: 'None', got: () => true }, { k: 'ram', n: 'Ram', got: () => owns('merry') }, { k: 'lion', n: 'Lion', got: () => owns('sunny') },
  { k: 'dragon', n: 'Dragon', got: () => owns('redforce') }, { k: 'whale', n: 'Whale', got: () => owns('moby') }, { k: 'skull', n: 'Skull', got: () => owns('punk') },
  { k: 'swan', n: 'Swan', got: () => owns('chanter') }, { k: 'shark', n: 'Shark', got: beat('hody1'), why: 'Beat the Hody Dead Zone' }, { k: 'gas', n: 'Gas Head', got: beat('caesar1'), why: 'Beat the Caesar Dead Zone' }]
// sails and trails: some earned, some bought with coins
export const SAILS = [
  { k: 'cream', n: 'Canvas', c: '#fff6e0', got: () => true }, { k: 'white', n: 'Bright White', c: '#ffffff', got: () => true },
  { k: 'black', n: 'Pirate Black', c: '#222228', cost: 40000 }, { k: 'red', n: 'Emperor Red', c: '#b62a24', cost: 60000 },
  { k: 'sky', n: 'Sky Blue', c: '#7ec8ff', cost: 40000 }, { k: 'gold', n: 'Gold Leaf', c: '#f0c24a', cost: 120000 },
  { k: 'stripe', n: 'Navy Stripes', c: '#ffffff', s: '#1f4fa8', cost: 80000 }, { k: 'pink', n: 'Totto Pink', c: '#ff9fd2', cost: 60000 },
  { k: 'abyss', n: 'Abyss', c: '#14264a', s: '#4fd8ff', got: beat('hody1'), why: 'Beat the Hody Dead Zone' },
  { k: 'magma', n: 'Magma', c: '#3a0d06', s: '#ff5a14', got: beat('akainu1'), why: 'Beat the Akainu Dead Zone' },
  { k: 'quake', n: 'Quake', c: '#f4f4f0', s: '#3a3f4a', got: beat('whitebeard1'), why: 'Beat the Whitebeard Dead Zone' },
  { k: 'dark', n: 'Darkness', c: '#120a1e', s: '#8a4fff', got: beat('blackbeard2'), why: 'Beat the Blackbeard Dead Zone' }]
export const TRAILS = [
  { k: 'foam', n: 'Sea Foam', c: '#ffffff', got: () => true }, { k: 'petals', n: 'Petals', c: '#ff8fbf', cost: 90000 },
  { k: 'ice', n: 'Ice', c: '#bfefff', cost: 90000 }, { k: 'lightning', n: 'Lightning', c: '#fff27a', cost: 150000 },
  { k: 'fire', n: 'Fire', c: '#ff7a1c', cost: 150000 }, { k: 'gas', n: 'Poison Gas', c: '#b04aff', got: beat('caesar1'), why: 'Beat the Caesar Dead Zone' }]
// Jolly Roger parts
export const JR = { skull: ['round', 'grin', 'fang'], hat: ['none', 'straw', 'tricorn', 'bandana', 'horns', 'crown'], bones: ['cross', 'swords', 'none', 'flames'], bg: ['#17181c', '#7a1414', '#0f2a55', '#2b1240', '#f4ead2', '#0d3b2a'], fg: ['#ffffff', '#f4d26a', '#ff5a4a', '#8ad8ff', '#17181c'] }

const DEF = { ship: 'raft', sail: 'cream', fig: '', trail: 'foam', jr: { skull: 'round', hat: 'straw', bones: 'cross', bg: '#17181c', fg: '#ffffff' } }
export const look = () => { const s = read('ship', {}); return { ...DEF, ...s, jr: { ...DEF.jr, ...s.jr } } }
const bought = () => read('shipbuy', {})
export const owns = k => !!SHIPS.find(s => s.k === k)?.got()
const have = x => x.got ? x.got() : !!bought()[x.k]
export const shipOf = (L = look()) => SHIPS.find(s => s.k === L.ship && s.got()) || SHIPS[0]
export const sailOf = (L = look()) => SAILS.find(s => s.k === L.sail && have(s)) || SAILS[0]
export const trailOf = (L = look()) => TRAILS.find(s => s.k === L.trail && have(s)) || TRAILS[0]
export const figOf = (L = look()) => { const f = L.fig || shipOf(L).fig || 'none'; return FIGS.find(x => x.k === f && x.got())?.k || 'none' }
const listeners = new Set(); export const onChange = f => { listeners.add(f); return () => listeners.delete(f) }
const save = L => { write('ship', L); listeners.forEach(f => f(L)) }

// the Jolly Roger as an SVG string
export function roger(j = look().jr, size = 120) { const { skull, hat, bones, bg, fg } = j, ink = bg
  const B = { cross: `<g stroke="${fg}" stroke-width="9" stroke-linecap="round"><path d="M22 86 98 118M98 86 22 118"/></g><g fill="${fg}"><circle cx="18" cy="82" r="7"/><circle cx="24" cy="92" r="6"/><circle cx="102" cy="82" r="7"/><circle cx="96" cy="92" r="6"/><circle cx="18" cy="122" r="7"/><circle cx="24" cy="112" r="6"/><circle cx="102" cy="122" r="7"/><circle cx="96" cy="112" r="6"/></g>`,
    swords: `<g stroke="${fg}" stroke-width="5" stroke-linecap="round"><path d="M14 120 104 78M106 120 16 78"/><path d="M30 104 38 118M90 104 82 118" stroke-width="7"/></g>`, none: '',
    flames: `<g fill="${fg}" opacity=".9"><path d="M20 124c6-18 14-10 12-26 12 10 10 22 6 30zM100 124c-6-18-14-10-12-26-12 10-10 22-6 30zM48 128c2-12 10-8 8-20 10 8 8 16 6 22zM72 128c-2-12-10-8-8-20-10 8-8 16-6 22z"/></g>` }
  const S = { round: `<path d="M60 34c-22 0-34 14-34 32 0 12 6 20 14 24v12h40V90c8-4 14-12 14-24 0-18-12-32-34-32z" fill="${fg}"/><circle cx="47" cy="66" r="8" fill="${ink}"/><circle cx="73" cy="66" r="8" fill="${ink}"/><path d="M56 80h8l-4-7z" fill="${ink}"/><path d="M48 92v10M56 92v10M64 92v10M72 92v10" stroke="${ink}" stroke-width="3"/>`,
    grin: `<path d="M60 34c-22 0-34 14-34 32 0 12 6 20 14 24v12h40V90c8-4 14-12 14-24 0-18-12-32-34-32z" fill="${fg}"/><path d="M40 62q7-8 14 0q-7 10-14 0zM66 62q7-8 14 0q-7 10-14 0z" fill="${ink}"/><path d="M42 86q18 14 36 0" stroke="${ink}" stroke-width="4" fill="none"/><path d="M56 78h8l-4-6z" fill="${ink}"/>`,
    fang: `<path d="M60 32c-24 0-36 15-36 33 0 12 7 21 16 25l2 14h36l2-14c9-4 16-13 16-25 0-18-12-33-36-33z" fill="${fg}"/><path d="M38 60l16 6-3 9-13-6zM82 60l-16 6 3 9 13-6z" fill="${ink}"/><path d="M44 88h32l-4 10-4-6-4 8-4-8-4 8-4-6z" fill="${ink}"/><path d="M57 80h6l-3-6z" fill="${ink}"/>` }
  const H = { none: '', straw: `<ellipse cx="60" cy="42" rx="46" ry="9" fill="#f2cf6a"/><path d="M34 42c0-18 10-26 26-26s26 8 26 26z" fill="#f2cf6a"/><path d="M34 38h52v6H34z" fill="#c8281e"/>`,
    tricorn: `<path d="M14 44q46-34 92 0q-20-6-46 4q-26-10-46-4z" fill="#1a1a1a" stroke="${fg}" stroke-width="2"/><path d="M36 40q24-30 48 0z" fill="#1a1a1a" stroke="${fg}" stroke-width="2"/>`,
    bandana: `<path d="M26 54c0-22 14-30 34-30s34 8 34 30q-34-10-68 0z" fill="#c8281e"/><path d="M92 50l14 10-12 2z" fill="#c8281e"/><circle cx="44" cy="38" r="3" fill="#fff"/><circle cx="62" cy="34" r="3" fill="#fff"/><circle cx="78" cy="40" r="3" fill="#fff"/>`,
    horns: `<path d="M34 46C22 40 16 26 20 10c6 14 14 22 24 26zM86 46c12-6 18-20 14-36-6 14-14 22-24 26z" fill="#e8dcc0" stroke="${ink}" stroke-width="2"/>`,
    crown: `<path d="M32 44l4-24 12 12 12-18 12 18 12-12 4 24z" fill="#f4d26a" stroke="#8a5a10" stroke-width="2"/><circle cx="60" cy="34" r="4" fill="#c8281e"/>` }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140" width="${size}" height="${size * 140 / 120}"><rect width="120" height="140" rx="6" fill="${bg}"/>${B[bones] || ''}${S[skull] || S.round}${H[hat] || ''}</svg>` }
// as an image, for three.js textures and the profile
export const rogerURL = j => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(roger(j, 240))

// ------------------------------------------------------------ the Shipyard
const CSS = `.sy{position:fixed;inset:0;z-index:300;background:radial-gradient(120% 90% at 30% 0,#13304f,#060d18 70%);color:#eef4ff;display:flex;flex-direction:column;font-family:system-ui,sans-serif;animation:syin .35s cubic-bezier(.2,.8,.2,1)}@keyframes syin{from{opacity:0;transform:translateY(16px)}}
.sy header{display:flex;align-items:center;gap:14px;padding:14px 20px;border-bottom:1px solid #ffffff14;background:#0008}.sy h2{margin:0;font:900 clamp(20px,2.4vw,30px) 'Dela Gothic One',Impact,sans-serif;letter-spacing:.04em}.sy h2 small{display:block;font:600 11px system-ui;letter-spacing:.3em;color:#8fb6e8;text-transform:uppercase}
.sy header .x{margin-left:auto;background:#ffffff12;border:1px solid #ffffff22;color:#fff;border-radius:6px;padding:8px 14px;cursor:pointer;font-weight:700}.sy .coins{font-weight:800;color:#f4d26a}
.sy .body{flex:1;display:grid;grid-template-columns:minmax(260px,1fr) minmax(320px,1.2fr);gap:18px;padding:18px 20px;overflow:auto}
.sy .stage{position:relative;border-radius:10px;overflow:hidden;background:linear-gradient(#5fb3ff,#bfe6ff 55%,#1d6fb8 56%,#0c3d72);min-height:300px;border:1px solid #ffffff1c;box-shadow:inset 0 -40px 80px #0006}
.sy .stage svg.boat{position:absolute;left:50%;bottom:22%;width:min(78%,460px);transform:translateX(-50%);animation:sybob 3.2s ease-in-out infinite;filter:drop-shadow(0 14px 10px #0005)}@keyframes sybob{50%{transform:translate(-50%,-6px) rotate(-1.5deg)}}
.sy .stage .wv{position:absolute;left:-10%;right:-10%;bottom:14%;height:16%;background:repeating-radial-gradient(circle at 50% -40%,#ffffff55 0 2px,#0000 3px 22px);opacity:.5;animation:sywv 6s linear infinite}@keyframes sywv{to{transform:translateX(44px)}}
.sy .stage .nm{position:absolute;left:16px;top:14px;font:900 22px 'Dela Gothic One',Impact,sans-serif;text-shadow:0 2px 10px #0008}.sy .stage .nm small{display:block;font:600 12px system-ui;max-width:300px;opacity:.9;text-shadow:0 1px 6px #000}
.sy .stage .jr{position:absolute;right:14px;top:14px;width:70px;border-radius:4px;box-shadow:0 6px 16px #0007}
.sy .tabs{display:flex;gap:4px;margin-bottom:12px;flex-wrap:wrap}.sy .tabs button{background:#ffffff0d;border:1px solid #ffffff1a;color:#cfe0f7;padding:8px 14px;border-radius:6px 6px 2px 2px;font-weight:800;cursor:pointer;letter-spacing:.05em}.sy .tabs button.on{background:linear-gradient(#2f7fd8,#1d4f99);color:#fff;border-color:#7ec8ff}
.sy .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}
.sy .it{position:relative;text-align:left;background:linear-gradient(#ffffff10,#ffffff05);border:1px solid #ffffff1c;border-radius:8px;padding:10px;color:#fff;cursor:pointer;transition:transform .15s,border-color .15s}.sy .it:hover{transform:translateY(-2px);border-color:#7ec8ff}
.sy .it.on{border-color:#f4d26a;box-shadow:0 0 0 1px #f4d26a,0 6px 20px #f4d26a33}.sy .it.lock{opacity:.55;cursor:default}.sy .it b{display:block;font-size:13px}.sy .it span{display:block;font-size:11px;opacity:.75;margin-top:3px}.sy .it .sw{height:44px;border-radius:5px;margin-bottom:8px;border:1px solid #ffffff22}
.sy .it .buy{margin-top:6px;display:inline-block;background:#f4d26a;color:#2a1a00;font-weight:900;font-size:11px;padding:3px 8px;border-radius:4px}
.sy .mk{display:grid;grid-template-columns:150px 1fr;gap:16px;align-items:start}.sy .mk .pv{width:150px;border-radius:6px;box-shadow:0 10px 30px #0008}.sy .mk h4{margin:10px 0 6px;font-size:11px;letter-spacing:.25em;text-transform:uppercase;color:#8fb6e8}.sy .mk h4:first-child{margin-top:0}
.sy .row{display:flex;flex-wrap:wrap;gap:6px}.sy .row button{background:#ffffff10;border:1px solid #ffffff22;color:#fff;border-radius:5px;padding:6px 10px;font-weight:700;cursor:pointer;text-transform:capitalize}.sy .row button.on{border-color:#f4d26a;background:#f4d26a22}.sy .row .dot{width:28px;height:28px;padding:0;border-radius:50%}
.sy .msg{min-height:20px;margin-top:10px;font-weight:700;color:#9fe8ff}
@media(max-width:760px){.sy .body{grid-template-columns:1fr}.sy .stage{min-height:230px}.sy .mk{grid-template-columns:1fr}.sy .mk .pv{width:120px}}`
// a side-on picture of the ship for the Shipyard
function boat(L) { const s = shipOf(L), sl = sailOf(L), fg = figOf(L), big = s.how === 'huge', sub = s.how === 'dive'
  const sail = sub ? '' : `<path d="M150 40 Q190 70 150 150 L110 150 Q140 90 110 40z" fill="${sl.c}" stroke="#0003"/>${sl.s ? `<path d="M118 70h40M122 100h40M120 128h36" stroke="${sl.s}" stroke-width="6" opacity=".85"/>` : ''}${big ? `<path d="M240 60 Q270 80 240 150 L210 150 Q230 100 210 60z" fill="${sl.c}" stroke="#0003"/><path d="M60 70 Q90 90 60 150 L36 150 Q56 104 36 70z" fill="${sl.c}" stroke="#0003"/>` : ''}<path d="M130 20v140" stroke="#5f4022" stroke-width="5"/><image href="${rogerURL(L.jr)}" x="132" y="14" width="34" height="40"/>`
  const fig = { ram: `<circle cx="292" cy="150" r="13" fill="#f4ead2"/><path d="M284 142q-10-8-4-16q6 10 10 10M300 142q10-8 4-16q-6 10-10 10" stroke="#c9a46a" stroke-width="4" fill="none"/>`, lion: `<circle cx="292" cy="148" r="18" fill="#ff9a1c"/><circle cx="292" cy="148" r="11" fill="#ffd25a"/>`, dragon: `<path d="M280 160q20-40 26-30q-4 12 8 10q-8 12-20 22z" fill="#2b1210"/>`, whale: `<ellipse cx="296" cy="150" rx="18" ry="12" fill="#f2f2ee"/><circle cx="302" cy="146" r="2" fill="#000"/>`, skull: `<circle cx="292" cy="148" r="12" fill="#e8e2d0"/><circle cx="288" cy="146" r="3"/><circle cx="296" cy="146" r="3"/>`, swan: `<path d="M282 166q6-30 18-30q8 0 6 8q-10-2-12 22z" fill="#fff"/>`, shark: `<path d="M280 160l30-12-10 16z" fill="#4f7fa8"/><path d="M292 150l4-14 6 12z" fill="#4f7fa8"/>`, gas: `<circle cx="294" cy="148" r="14" fill="#b04aff" opacity=".8"/><circle cx="290" cy="146" r="2" fill="#fff"/><circle cx="298" cy="146" r="2" fill="#fff"/>` }[fg] || ''
  const hull = sub ? `<path d="M40 150 Q40 110 120 110 L250 110 Q300 110 300 150 Q300 190 250 190 L90 190 Q40 190 40 150z" fill="${s.hull}" stroke="#0004"/><rect x="130" y="80" width="70" height="36" rx="10" fill="${s.hull}" stroke="#0004"/><circle cx="110" cy="150" r="9" fill="${s.trim}"/><circle cx="150" cy="150" r="9" fill="${s.trim}"/><circle cx="190" cy="150" r="9" fill="${s.trim}"/><image href="${rogerURL(L.jr)}" x="146" y="84" width="24" height="28"/>`
    : `<path d="M30 150 L290 150 Q300 160 280 190 L60 190 Q40 180 30 150z" fill="${s.hull}" stroke="#0004"/><path d="M30 150 L290 150 L288 158 L34 158z" fill="${s.trim}"/>${s.k === 'chanter' ? '<circle cx="200" cy="120" r="24" fill="#ff8fc8"/><circle cx="192" cy="116" r="3"/><circle cx="208" cy="116" r="3"/><path d="M190 128q10 8 20 0" stroke="#000" stroke-width="2" fill="none"/>' : ''}${s.k === 'punk' ? '<path d="M70 150l10-20 8 20M210 150l12-26 8 26" fill="#8a7a70"/>' : ''}`
  return `<svg class="boat" viewBox="0 0 330 200">${sail}${hull}${fig}</svg>` }

let styled = false
export function open() { if (!styled) { styled = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s) }
  loadBank(); const L = look(), o = document.createElement('div'); o.className = 'sy'; let tab = 'ships', msg = ''
  const coin = n => n.toLocaleString(), buy = x => { loadBank(); if (bank.coins < x.cost) { msg = `You need ${coin(x.cost - bank.coins)} more coins.`; return false } bank.coins -= x.cost; saveBank(); const b = bought(); b[x.k] = 1; write('shipbuy', b); msg = `Bought ${x.n}!`; return true }
  const item = (x, on, sw) => { const ok = have(x), lock = !ok && !x.cost; return `<button class="it ${on ? 'on' : ''} ${lock ? 'lock' : ''}" data-k="${x.k}">${sw || ''}<b>${x.n}</b><span>${ok ? (x.d || (on ? 'Equipped' : 'Tap to use')) : x.cost ? '' : '🔒 ' + (x.why || 'Locked')}</span>${!ok && x.cost ? `<i class="buy">${coin(x.cost)} coins</i>` : ''}</button>` }
  const draw = () => { const s = shipOf(L), j = L.jr, have2 = SHIPS.filter(x => x.got()).length
    let pane = ''
    if (tab === 'ships') pane = `<div class="grid">${SHIPS.map(x => item({ ...x, d: x.d }, s.k === x.k, `<div class="sw" style="background:linear-gradient(135deg,${x.hull},${x.trim})"></div>`)).join('')}</div>`
    if (tab === 'sails') pane = `<div class="grid">${SAILS.map(x => item(x, sailOf(L).k === x.k, `<div class="sw" style="background:${x.s ? `repeating-linear-gradient(0deg,${x.c} 0 9px,${x.s} 9px 14px)` : x.c}"></div>`)).join('')}</div>`
    if (tab === 'trails') pane = `<div class="grid">${TRAILS.map(x => item(x, trailOf(L).k === x.k, `<div class="sw" style="background:radial-gradient(circle at 30% 50%,${x.c},#0000 40%),radial-gradient(circle at 70% 50%,${x.c}aa,#0000 35%),#0c2a4a"></div>`)).join('')}</div>`
    if (tab === 'figs') pane = `<div class="grid">${FIGS.map(x => item(x, figOf(L) === x.k)).join('')}</div>`
    if (tab === 'flag') { const r = (key, arr, lab) => `<h4>${lab}</h4><div class="row">${arr.map(v => key === 'bg' || key === 'fg' ? `<button class="dot ${j[key] === v ? 'on' : ''}" data-j="${key}" data-v="${v}" style="background:${v}" aria-label="${v}"></button>` : `<button class="${j[key] === v ? 'on' : ''}" data-j="${key}" data-v="${v}">${v}</button>`).join('')}</div>`
      pane = `<div class="mk"><img class="pv" src="${rogerURL(j)}" alt="Your Jolly Roger"><div>${r('skull', JR.skull, 'Skull')}${r('hat', JR.hat, 'Hat')}${r('bones', JR.bones, 'Behind it')}${r('bg', JR.bg, 'Flag colour')}${r('fg', JR.fg, 'Paint')}<h4>Random</h4><div class="row"><button data-rand>🎲 Surprise me</button></div></div></div>` }
    o.innerHTML = `<header><h2><small>Your fleet · ${have2}/${SHIPS.length} ships</small>SHIPYARD</h2><span class="coins">🪙 ${coin(bank.coins)}</span><button class="x">Set sail</button></header>
      <div class="body"><div class="stage"><div class="wv"></div>${boat(L)}<div class="nm">${s.n}<small>${s.d}</small></div><img class="jr" src="${rogerURL(j)}" alt=""></div>
      <div><div class="tabs">${[['ships', 'Ships'], ['flag', 'Jolly Roger'], ['sails', 'Sails'], ['figs', 'Figurehead'], ['trails', 'Trails']].map(([k, n]) => `<button data-t="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>${pane}<p class="msg">${msg}</p></div></div>` }
  o.onclick = e => { const b = e.target.closest('button'); if (!b) return; msg = ''
    if (b.classList.contains('x')) { o.remove(); return }
    if (b.dataset.t) tab = b.dataset.t
    else if (b.dataset.j) { L.jr[b.dataset.j] = b.dataset.v; save(L) }
    else if ('rand' in b.dataset) { const p = a => a[Math.random() * a.length | 0]; L.jr = { skull: p(JR.skull), hat: p(JR.hat), bones: p(JR.bones), bg: p(JR.bg), fg: p(JR.fg) }; if (L.jr.fg === L.jr.bg) L.jr.fg = '#ffffff'; save(L) }
    else if (b.dataset.k) { const k = b.dataset.k, list = { ships: SHIPS, sails: SAILS, trails: TRAILS, figs: FIGS }[tab], x = list.find(y => y.k === k)
      if (!have(x)) { if (x.cost && !buy(x)) return draw(); if (!x.cost) { msg = x.why ? `Locked: ${x.why}` : 'Locked'; return draw() } }
      if (tab === 'ships') { L.ship = k; L.fig = '' } if (tab === 'sails') L.sail = k; if (tab === 'trails') L.trail = k; if (tab === 'figs') L.fig = k; save(L); if (tab === 'ships') msg = `${x.n} is ready to sail.` }
    draw() }
  addEventListener('keydown', function k(e) { if (e.key === 'Escape' && o.isConnected) { o.remove(); removeEventListener('keydown', k) } })
  draw(); document.body.append(o) }

// ------------------------------------------------------------ 3D, for the Voyage map
// h = { T, add, box, cyl, cone, mat, glow }. Returns the parts the map animates.
export function build3D(h, hull, L = look()) { const { T, add, box, cyl, cone, mat } = h, s = shipOf(L), sl = sailOf(L), sub = s.how === 'dive'
  while (hull.children.length) hull.remove(hull.children[0])
  const shape = new T.Shape(); shape.moveTo(-1.15, .42); shape.lineTo(-.9, -.35); shape.lineTo(.75, -.35); shape.quadraticCurveTo(1.3, 0, 1.5, .52); shape.lineTo(.8, .3); shape.lineTo(-.6, .3); shape.closePath()
  const P = { extra: [] }
  if (sub) { const b = add(hull, new T.CapsuleGeometry(.42, 1.9, 6, 12).rotateZ(Math.PI / 2), s.hull, .1, .05); b.scale.z = .95; add(hull, box(.6, .4, .5), s.hull, -.1, .38); add(hull, cyl(.03, .03, .5, 5), s.trim, .05, .7); for (const x of [-.5, 0, .5]) add(hull, new T.SphereGeometry(.09, 8, 6), s.trim, x, .1, .4) }
  else { add(hull, new T.ExtrudeGeometry(shape, { depth: .72, bevelEnabled: true, bevelSize: .07, bevelThickness: .07, bevelSegments: 1 }).translate(0, 0, -.36), s.hull); add(hull, box(1.7, .06, .86), s.trim, .02, .27); add(hull, box(.6, .42, .7), '#f1e2c2', -.78, .33); add(hull, box(.76, .1, .86), s.trim, -.78, .75); add(hull, cyl(.05, .07, 2.5, 6), '#5f4022', .15, .2) }
  // sail
  const sg = new T.PlaneGeometry(1.5, 1.25, 6, 4), p = sg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.cos(p.getX(i) * 1.7) * .32); sg.computeVertexNormals()
  const sm = mat(sl.c).clone(); sm.side = 2; if (sl.s) { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d'); x.fillStyle = sl.c; x.fillRect(0, 0, 64, 64); x.fillStyle = sl.s; for (let y = 6; y < 64; y += 16) x.fillRect(0, y, 64, 6); sm.color.set('#fff'); sm.map = new T.CanvasTexture(c) }
  const sail = add(hull, sg, sm, .18, 1.75, 0, Math.PI / 2 - .85); sail.visible = !sub; P.sail = sail
  if (s.how === 'huge') { for (const x of [-.6, .85]) { add(hull, cyl(.04, .06, 2, 6), '#5f4022', x, .2); const q = add(hull, sg, sm, x + .03, 1.45, 0, Math.PI / 2 - .85); q.scale.setScalar(.8) } }
  if (!sub) add(hull, cyl(.035, .035, 1.6, 5).rotateX(Math.PI / 2).translate(0, 0, -.8), '#5f4022', .15, 2.4)
  // flag with your Jolly Roger
  const ft = new T.TextureLoader().load(rogerURL(L.jr)); ft.colorSpace = T.SRGBColorSpace
  const fl = new T.Mesh(new T.PlaneGeometry(.6, .7, 6, 1).translate(-.3, 0, 0), new T.MeshStandardMaterial({ map: ft, side: 2 })); fl.position.set(sub ? -.1 : .15, sub ? 1.15 : 2.85, 0); hull.add(fl); P.flag = fl
  if (sub) add(hull, cyl(.02, .02, .55, 4), '#333', -.1, .6)
  // figurehead
  const fg = figOf(L), FC = { ram: '#f4ead2', lion: '#ffb02a', dragon: '#3a1410', whale: '#f2f2ee', skull: '#e8e2d0', swan: '#ffffff', shark: '#4f7fa8', gas: '#b04aff' }[fg]
  if (FC && !sub) { const f = add(hull, new T.SphereGeometry(.2, 10, 8), FC, 1.55, .6); if (fg === 'lion') { const m = add(hull, new T.TorusGeometry(.2, .07, 6, 14).rotateY(Math.PI / 2), '#ff7a1c', 1.55, .6) } if (fg === 'ram') { add(hull, new T.TorusGeometry(.1, .035, 5, 10, 4).rotateY(Math.PI / 2), '#c9a46a', 1.58, .72, .14); add(hull, new T.TorusGeometry(.1, .035, 5, 10, 4).rotateY(Math.PI / 2), '#c9a46a', 1.58, .72, -.14) } if (fg === 'dragon' || fg === 'shark') add(hull, cone(.1, .35), FC, 1.55, .72) }
  // things that ride along
  if (s.how === 'scrap') for (let i = 0; i < 10; i++) { const m = add(hull, box(.12 + (i % 3) * .05, .08, .1), i % 2 ? '#8a7a70' : '#6b5d55', 0, 0); m.userData = { a: i * .63, r: .9 + (i % 4) * .15, h: .3 + (i % 3) * .3 }; P.extra.push(m) }
  if (s.how === 'sing') { const big = add(hull, new T.SphereGeometry(.35, 12, 10), '#ff8fc8', -.6, 1.1); add(hull, new T.SphereGeometry(.05, 6, 5), '#111', -.32, 1.18, .12); add(hull, new T.SphereGeometry(.05, 6, 5), '#111', -.32, 1.18, -.12) }
  hull.parent.scale.setScalar(s.how === 'huge' ? 1.75 : 1.15)
  return P }

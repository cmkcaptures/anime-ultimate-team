// Theatre: watch every entrance and Ultimate whenever you like. Entrances play here, Ultimates play on the real fight screen (battle.html?watch=<card>).
import { CARDS, RANKS, card } from './roster.js?v=6b1f135d'
import { KITS } from './kits.js?v=6b1f135d'
import { RC, HUE } from './ui.js?v=6b1f135d'
import { POSE } from './poses.js?v=6b1f135d'
import { WHO, intro, load } from './legend.js?v=6b1f135d'
import { SOLO, BATCH, showcase } from './show.js?v=6b1f135d'
// rarest first: the same order the arrows use on the Ultimate stage
export const order = () => RANKS.flatMap(r => CARDS.filter(c => c.rarity === r)).flatMap(c => KITS[c.k].form ? [c.k, KITS[c.k].form] : [c.k])
const PLAY = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.5l12 7.5-12 7.5z" fill="currentColor"/></svg>'
export const hasIntro = k => !!WHO[k] || SOLO.some(a => a.k === k)
export async function playIntro(k) { if (WHO[k]) { await load(k); return intro(k) } return showcase({ only: k }) }
const tile = (k, kind, name) => { const c = card(k), [x, y] = POSE[k].face, tag = kind === 'ult' ? 'a' : 'button', at = `${Math.min(80, Math.max(20, x * 100))}% ${Math.max(0, y * 100 - 14)}%`
  return `<${tag} ${kind === 'ult' ? `href="battle.html?watch=${k}"` : `data-in="${k}"`} class="th-t ${WHO[k] ? 'big' : ''}" style="--r:${RC[c.rarity]};--h:${HUE[c.color]}" aria-label="Watch ${c.name}: ${name}"><i style="background-image:url(cards/c_${k}.webp?v=6b1f135d);background-position:${at}"></i><u>${PLAY}</u><span><b>${c.name}</b><em>${name}</em></span></${tag}>` }
export function theatre(app, { toast, go }) { const all = order()
  app.innerHTML = `<section class="page th"><div class="chead"><h2>Theatre</h2><button class="th-go" data-go="cards">Back to Cards</button></div>
    <h3 class="cw-h">Entrances</h3><div class="th-g">${all.filter(hasIntro).map(k => tile(k, 'in', WHO[k] ? WHO[k].line : SOLO.find(a => a.k === k).role)).join('')}
    <button data-in="*" class="th-t all" style="--r:#ffc21c;--h:#ff7a1a" aria-label="Watch the whole ${BATCH.title} showcase"><i style="background-image:url(cards/bg_noon.webp?v=6b1f135d)"></i><u>${PLAY}</u><span><b>${BATCH.title}</b><em>The whole showcase</em></span></button></div>
    <h3 class="cw-h">Ultimates</h3><div class="th-g">${all.map(k => tile(k, 'ult', KITS[k].ult.n)).join('')}</div></section>`
  let busy = false
  const click = async e => { const b = e.target.closest('[data-in]'); if (!b || busy) return; busy = true; b.classList.add('wait'); try { if (b.dataset.in === '*') await showcase({ shop: () => go('shop') }); else await playIntro(b.dataset.in) } catch { toast('This device could not play that scene') } busy = false; b.classList.remove('wait') }
  app.addEventListener('click', click); return () => app.removeEventListener('click', click) }

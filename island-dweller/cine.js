// Cinematics: studio-style cutscenes made of shots. Layered parallax camera, depth of field, rim light, eye close-ups,
// title slams, versus splits, impact frames, film grain, lens flares, letterbox. Tap = next shot, Skip / Esc = leave.
// Shot: { t: 'place'|'hero'|'eyes'|'title'|'vs'|'hit', k, c (light colour), cam, fx, say: [who, line], len, ... }
import * as PZ from './poses.js?v=6b248126'
import { card } from './roster.js?v=6b248126'
import { did } from './world.js?v=6b248126'
import { active } from './crew.js?v=6b248126'
const nm = k => card(k)?.name || k, cap = () => nm(active().filter(Boolean)[0]) || 'Captain'
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const M = (r, m, d) => ({ r, m, d })
const ment = () => did('mentor_r') ? 'rayleigh1' : did('mentor_m') ? 'mihawk1' : did('mentor_d') ? 'dragon1' : 'rayleigh1'
const em = { kaido: { n: 'KAIDO', s: 'Emperor · King of the Beasts', c: '#7a5cff' }, mom: { n: 'BIG MOM', s: 'Emperor · Charlotte Linlin', c: '#ff5aa8' }, jack: { n: 'JACK', s: 'The Drought · All-Star', c: '#4ab0ff' }, pek: { n: 'PEKOMS', s: 'Big Mom Pirates', c: '#ffb84a' } }

// ---- the films. Functions read your own story choices.
export const CINE = {
  ts_r: () => [
    { t: 'title', a: 'TWO YEARS', b: 'Rusukaina · The island of storms', c: '#8fd0ff', len: 3.4 },
    { t: 'place', k: 'rayleigh1', a: 'RUSUKAINA', b: 'Calm Belt · Day 1 of 730', fx: 'rain', c: '#7ab8ff', len: 4.2 },
    { t: 'hero', k: 'rayleigh1', c: '#a8dcff', cam: 'in', fx: 'haki', say: ['rayleigh1', 'Haki is not a trick. It is the thing you do when you have decided you are not going to lose.'], len: 6 },
    { t: 'eyes', k: 'rayleigh1', c: '#ffffff', say: ['rayleigh1', 'Again.'], len: 3.4 },
    { t: 'hit', k: 'rayleigh1', c: '#c8e8ff', word: 'HAOSHOKU', len: 2.6 },
    { t: 'title', a: 'DAY 730', b: `${cap()} is still standing`, c: '#ffe08a', len: 3.6 }],
  ts_m: () => [
    { t: 'title', a: 'TWO YEARS', b: 'Kuraigana · The castle of ruins', c: '#d8c8ff', len: 3.4 },
    { t: 'place', k: 'mihawk1', a: 'KURAIGANA', b: 'Where the baboons hold swords', fx: 'mist', c: '#b8a8ff', len: 4.2 },
    { t: 'eyes', k: 'mihawk1', c: '#ffcf5a', say: ['mihawk1', 'Do not mistake my patience for kindness.'], len: 3.8 },
    { t: 'hero', k: 'mihawk1', c: '#ffd98a', cam: 'right', fx: 'slash', say: ['mihawk1', 'Watch the blade. Then forget the blade. That is the whole lesson.'], len: 6 },
    { t: 'hit', k: 'mihawk1', c: '#fff2c8', word: 'KOKUTO', len: 2.6 },
    { t: 'title', a: 'ADEQUATE', b: 'The only praise in two years', c: '#ffd98a', len: 3.4 }],
  ts_d: () => [
    { t: 'title', a: 'TWO YEARS', b: 'Baltigo · Home of the Revolution', c: '#ffe2a8', len: 3.4 },
    { t: 'place', k: 'dragon1', a: 'BALTIGO', b: 'A white island the Navy cannot find', fx: 'sand', c: '#ffd9a0', len: 4.2 },
    { t: 'hero', k: 'dragon1', c: '#9fe0a8', cam: 'up', fx: 'wind', say: ['dragon1', 'The world wants you quiet. Be loud where it matters.'], len: 6 },
    { t: 'eyes', k: 'dragon1', c: '#d8ffd0', say: ['dragon1', 'The wind does not ask permission.'], len: 3.4 },
    { t: 'title', a: 'MOST WANTED', b: 'The Navy has added a name to the list', c: '#ff8a6a', len: 3.4 }],
  ts_back: () => [
    { t: 'title', a: 'TWO YEARS LATER', b: 'Sabaody Archipelago', c: '#ffe08a', len: 3.8 },
    { t: 'place', k: 'kuma1', a: 'SABAODY', b: 'Grove 41 · The promise was kept', fx: 'bubbles', c: '#a8f0ff', len: 4 },
    { t: 'hero', k: ment(), c: '#ffe2b0', cam: 'out', fx: 'dust', say: [ment(), M('Go on. They are waiting for you. Try not to break the bar on the way out.', 'Go. Do not embarrass me.', 'Every port is watching you now. Good. Let them watch.')[ment() === 'rayleigh1' ? 'r' : ment() === 'mihawk1' ? 'm' : 'd']], len: 5.6 },
    { t: 'vs', k: ['luffy4', 'kuma1'], c: '#ff6a3a', say: ['', 'Twenty Pacifistas. Two years ago they took everything. Today they get the new version.'], len: 4.6 },
    { t: 'hero', k: 'luffy4', c: '#ffcf5a', cam: 'in', fx: 'embers', say: ['', 'The man in the straw hat is back too. Everyone you meet today will remember this week.'], len: 5.4 },
    { t: 'hit', k: 'luffy4', c: '#ff9a4a', word: 'RED HAWK', len: 2.6 },
    { t: 'title', a: 'THE NEW WORLD', b: 'is ten thousand metres straight down', c: '#6fe3ff', len: 3.6 }],
  ts_deep: () => [
    { t: 'place', k: 'shirahoshi1', a: '10,000 METRES', b: 'Below the Red Line', fx: 'deep', c: '#5fe0d8', len: 4.4 },
    { t: 'hero', k: 'caribou1', c: '#c8a8ff', cam: 'left', fx: 'bubbles', say: ['caribou1', 'Kehihihi! A stowaway is just a passenger who has not paid YET!'], len: 4.8 },
    { t: 'title', a: 'FISH-MAN ISLAND', b: 'The island of light at the bottom of the sea', c: '#7af0e0', len: 3.8 },
    { t: 'hero', k: 'shirahoshi1', c: '#ffd0ea', cam: 'up', fx: 'light', say: ['shirahoshi1', 'Please... is there anyone out there who is not afraid?'], len: 5.4 }],
  ts_hody: () => [
    { t: 'eyes', k: 'hody1', c: '#ff4a3a', say: ['hody1', 'Humans. I have waited my whole life to hate you up close.'], len: 4 },
    { t: 'hero', k: 'hody1', c: '#ff6a4a', cam: 'in', fx: 'deep', say: ['hody1', 'One pill makes me ten times stronger. I brought the bottle.'], len: 5.2 },
    { t: 'vs', k: ['hody1', 'jinbe2'], c: '#4ab0ff', say: ['jinbe2', 'Hody. If you take one more step, you will have to go through me.'], len: 4.6 },
    { t: 'hit', k: 'hody1', c: '#ff3a2a', word: 'ENERGY STEROID', len: 2.6 }],
  ts_noah: () => [
    { t: 'title', a: 'THE ARK NOAH', b: 'Falling', c: '#ff8a6a', len: 3.4 },
    { t: 'hero', k: 'hody1', c: '#ff4a3a', cam: 'up', fx: 'deep', say: ['hody1', 'If I sink, your precious island sinks with me!'], len: 4.6 },
    { t: 'hit', k: active().filter(Boolean)[0] || 'luffy4', c: '#ffcf5a', word: 'BREAK IT', len: 2.8 },
    { t: 'hero', k: 'shirahoshi1', c: '#ffd0ea', cam: 'out', fx: 'light', say: ['shirahoshi1', 'The Sea Kings stopped. For you. They stopped for you.'], len: 5 },
    { t: 'hero', k: 'jinbe2', c: '#6fd0ff', cam: 'in', fx: 'bubbles', say: ['jinbe2', 'A pink flag is in the harbour. Big Mom knows your name now.'], len: 5.2 },
    { t: 'title', a: 'FISH-MAN ISLAND IS SAFE', b: 'For now', c: '#7af0e0', len: 3.6 }],
  ts_hazard: () => [
    { t: 'place', k: 'smoker2', a: 'PUNK HAZARD', b: 'Half fire · Half ice · All forbidden', fx: 'embers', c: '#ff8a4a', len: 4.4 },
    { t: 'hero', k: 'smoker2', c: '#d8e8ff', cam: 'right', fx: 'smoke', say: ['smoker2', 'Wherever there is smoke, there is you.'], len: 4.8 },
    { t: 'place', k: 'monet1', a: 'THE FROZEN HALF', b: '−40° and falling', fx: 'snow', c: '#bfe8ff', len: 3.8 },
    { t: 'eyes', k: 'law2', c: '#ffe27a', say: ['law2', 'Island Dweller. I need your help, and I will only say it once.'], len: 4.2 },
    { t: 'title', a: 'PIRATE ALLIANCE', b: 'Two captains · One Emperor to topple', c: '#ffe27a', len: 3.6 }],
  ts_gas: () => [
    { t: 'eyes', k: 'caesar1', c: '#c88aff', say: ['caesar1', 'Shurororo! Breathe in. Go on. It is free!'], len: 3.8 },
    { t: 'hero', k: 'caesar1', c: '#b8ff7a', cam: 'in', fx: 'gas', say: ['caesar1', 'Shinokuni! The land of the dead! Made it myself!'], len: 5.2 },
    { t: 'hero', k: 'vergo1', c: '#9fffb0', cam: 'left', fx: 'smoke', say: ['vergo1', 'You will not leave this lab. Not alive.'], len: 4.6 },
    { t: 'hit', k: 'vergo1', c: '#5aff7a', word: 'FULL-BODY HAKI', len: 2.6 }],
  ts_emperors: () => [
    { t: 'title', a: 'TWO SHIPS', b: 'appear on the horizon at the same time', c: '#ff8ac8', len: 3.6 },
    { t: 'sil', e: 'pek', c: '#ffb84a', say: ['pekoms', 'Mama wants her scientist back. Mama is hungry.'], len: 4.2 },
    { t: 'sil', e: 'jack', c: '#4ab0ff', say: ['jack', '...Kaido wants Caesar. Now.'], len: 4 },
    { t: 'vs', k: [{ e: 'mom' }, { e: 'kaido' }], c: '#ff3a6a', say: ['', 'Two Emperors. One prisoner. And you are standing in the middle.'], len: 5 },
    { t: 'hero', k: 'caesar1', c: '#c88aff', cam: 'out', fx: 'gas', say: ['caesar1', 'Do I get a vote? Somebody? Anybody?'], len: 4 },
    { t: 'title', a: 'CHOOSE', b: 'Big Mom · Kaido · Neither', c: '#ffffff', len: 3.6 }],
  ts_mom: () => [
    { t: 'sil', e: 'mom', c: '#ff5aa8', say: ['', 'On Whole Cake Island, an Emperor laughs, and her whole country laughs with her.'], len: 4.8 },
    { t: 'sil', e: 'kaido', c: '#7a5cff', say: ['', 'In Wano, a barrel the size of a house explodes against a wall.'], len: 4.6 },
    { t: 'hero', k: ment(), c: '#ffe2b0', cam: 'in', fx: 'dust', say: [ment(), M('Big Mom. Ha! Roger owed her money too. Never eat anything she gives you.', 'Linlin. Bold. Foolish.', 'Big Mom remembers the people who help her. Be careful.')[ment() === 'rayleigh1' ? 'r' : ment() === 'mihawk1' ? 'm' : 'd']], len: 5.4 },
    { t: 'title', a: 'KAIDO IS COMING', b: 'Part 2', c: '#7a5cff', len: 4 }],
  ts_kaido: () => [
    { t: 'sil', e: 'kaido', c: '#7a5cff', say: ['', 'In Wano, the King of the Beasts drinks to a pirate he has never met.'], len: 4.8 },
    { t: 'sil', e: 'mom', c: '#ff5aa8', say: ['', 'On Whole Cake Island, somebody tells Big Mom where her weapon went. Nobody tells her twice.'], len: 4.8 },
    { t: 'hero', k: ment(), c: '#ffe2b0', cam: 'in', fx: 'dust', say: [ment(), M('Kaido. He tried to join Roger as a boy. Never forgave any of us.', 'Kaido. I would not have.', 'Kaido wants war. Prove him wrong.')[ment() === 'rayleigh1' ? 'r' : ment() === 'mihawk1' ? 'm' : 'd']], len: 5.4 },
    { t: 'title', a: 'BIG MOM IS COMING', b: 'Part 2', c: '#ff5aa8', len: 4 }],
  ts_dress: () => [
    { t: 'place', k: 'rebecca1', a: 'DRESSROSA', b: 'Flowers · Toys · A king who smiles too much', fx: 'dust', c: '#ff8ac8', len: 4.4 },
    { t: 'hero', k: 'rebecca1', c: '#9fffd0', cam: 'right', fx: 'wind', say: ['rebecca1', 'I have never lost a fight. I have never hurt anyone either.'], len: 4.8 },
    { t: 'eyes', k: 'doflamingo1', c: '#ff5aa8', say: ['doflamingo1', 'Fufufu. Welcome to my country. Do not touch the toys.'], len: 4.2 },
    { t: 'title', a: 'THE COLOSSEUM', b: 'The prize is a Devil Fruit · The fruit was Ace\'s', c: '#ffcf5a', len: 3.8 }],
  ts_cage: () => [
    { t: 'hero', k: 'doflamingo1', c: '#ff5aa8', cam: 'up', fx: 'slash', say: ['doflamingo1', 'Fufufufu! Nobody leaves. Nobody hides. Birdcage!'], len: 5 },
    { t: 'place', k: 'doflamingo1', a: 'THE BIRDCAGE', b: 'Strings from the sky · Closing in', fx: 'rain', c: '#ffffff', len: 4.2 },
    { t: 'hit', k: 'doflamingo1', c: '#ff3a8a', word: 'GAME ON', len: 2.6 }],
  ts_sabo: () => [
    { t: 'eyes', k: 'sabo1', c: '#ffb04a', say: ['sabo1', 'This was my brother\'s. Nobody else is eating it.'], len: 4 },
    { t: 'hero', k: 'sabo1', c: '#ff8a3a', cam: 'in', fx: 'embers', say: ['sabo1', 'Flame Emperor!'], len: 4.8 },
    { t: 'hit', k: 'sabo1', c: '#ff6a1a', word: 'FIRE FIST', len: 2.6 }],
  ts_gear4: () => [
    { t: 'vs', k: ['luffy5', 'doflamingo1'], c: '#ff3a3a', say: ['', 'The top of the mountain. Ten minutes until the cage closes.'], len: 4.6 },
    { t: 'hero', k: 'luffy5', c: '#ff4a4a', cam: 'up', fx: 'haki', say: ['luffy5', 'Gear... FOURTH!'], len: 4.8 },
    { t: 'hit', k: 'luffy5', c: '#ff2a2a', word: 'BOUNDMAN', len: 2.6 }],
  ts_fleet: () => [
    { t: 'place', k: 'luffy5', a: 'THE GRAND FLEET', b: 'Seven crews · One drink · No bosses', fx: 'wind', c: '#ffcf5a', len: 4.4 },
    { t: 'hero', k: active().filter(Boolean)[0] || 'luffy5', c: '#ffcf5a', cam: 'out', fx: 'embers', say: ['', `Seven captains raise their cups to ${cap()}.`], len: 4.8 },
    { t: 'hero', k: 'fujitora1', c: '#d0b0ff', cam: 'in', fx: 'dust', say: ['fujitora1', 'The dice said go. Do not make me roll them twice.'], len: 4.6 },
    { t: 'title', a: 'DRESSROSA IS FREE', b: 'The Emperors are watching', c: '#ff5aa8', len: 4 }],
  ts_defy: () => [
    { t: 'vs', k: [{ e: 'mom' }, { e: 'kaido' }], c: '#ff3a3a', say: ['', 'Two Emperors read the same newspaper that morning.'], len: 4.6 },
    { t: 'hero', k: active().filter(Boolean)[0] || 'luffy4', c: '#ffcf5a', cam: 'up', fx: 'embers', say: ['', `${cap()} said no to both of them. On the same night. In front of witnesses.`], len: 5.2 },
    { t: 'hero', k: ment(), c: '#ffe2b0', cam: 'in', fx: 'dust', say: [ment(), M('Ha! HA! Roger would have bought you a drink. Then run.', '...Not bad.', 'Now the world has to choose who it is afraid of.')[ment() === 'rayleigh1' ? 'r' : ment() === 'mihawk1' ? 'm' : 'd']], len: 5.2 },
    { t: 'hit', k: active().filter(Boolean)[0] || 'luffy4', c: '#ff3a3a', word: 'BOUNTY DOUBLED', len: 2.8 },
    { t: 'title', a: 'BOTH OF THEM ARE COMING', b: 'Part 2', c: '#ff3a3a', len: 4.2 }] }
export const has = id => id in CINE

// ---- images
const SRC = k => ({ a: `art/${k}.webp?v=6b248126`, m: `art/m_${k}.webp?v=6b248126` }), cache = {}
const img = s => cache[s] ??= new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = s })
const keysOf = shots => [...new Set(shots.flatMap(s => [s.k].flat()).filter(k => typeof k === 'string'))]
export const prep = async id => { const S = CINE[id]?.(); if (!S) return; await Promise.all(keysOf(S).flatMap(k => [img(SRC(k).a), img(SRC(k).m)])) }

let styled = false
const CSS = `.cn{position:fixed;inset:0;z-index:9999;background:#000;overflow:hidden;color:#fff;font-family:inherit;cursor:pointer;user-select:none;--c:#fff}
.cn .st{position:absolute;inset:0;overflow:hidden}.cn .sh{position:absolute;inset:0;overflow:hidden}
.cn .bar{position:absolute;left:0;right:0;height:11vh;background:#000;z-index:20;pointer-events:none}.cn .bar.t{top:0}.cn .bar.b{bottom:0}
.cn canvas.fx{position:absolute;inset:0;width:100%;height:100%;z-index:8;pointer-events:none;mix-blend-mode:screen}
.cn canvas.gr{position:absolute;inset:0;width:100%;height:100%;z-index:18;pointer-events:none;opacity:.09;mix-blend-mode:overlay}
.cn .vig{position:absolute;inset:0;z-index:17;pointer-events:none;background:radial-gradient(ellipse at 50% 48%,transparent 42%,#000a 82%,#000e)}
.cn .grade{position:absolute;inset:0;z-index:16;opacity:.5;pointer-events:none;mix-blend-mode:soft-light;background:linear-gradient(160deg,var(--c),transparent 55%,#001a3a)}
.cn .bg{position:absolute;inset:-12%;background-size:cover;background-position:50% 30%;filter:blur(18px) saturate(1.25) brightness(.55)}
.cn .bg2{position:absolute;inset:-6%;background-size:cover;background-position:50% 30%;filter:blur(4px) saturate(1.1) brightness(.75)}
.cn .ch{position:absolute;left:50%;bottom:0;transform-origin:50% 100%}
.cn .ch i{position:absolute;inset:0;background-size:100% 100%;-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-mode:luminance;mask-mode:luminance}
.cn .ch .rim{filter:brightness(0) saturate(0) drop-shadow(0 0 0 var(--c));opacity:.0}
.cn .ch .glow{filter:blur(22px) brightness(1.4);opacity:.3;mix-blend-mode:screen;background:var(--c)!important}
.cn .flare{position:absolute;left:-20%;right:-20%;height:2px;top:42%;z-index:9;background:linear-gradient(90deg,transparent,var(--c) 40%,#fff 50%,var(--c) 60%,transparent);filter:blur(1px);box-shadow:0 0 22px 6px var(--c);opacity:.0;mix-blend-mode:screen}
.cn .sweep{position:absolute;inset:-30%;z-index:10;background:linear-gradient(105deg,transparent 42%,#ffffff40 49%,#fff9 50%,#ffffff40 51%,transparent 58%);mix-blend-mode:overlay;pointer-events:none}
.cn .sub{position:absolute;left:50%;bottom:13.5vh;transform:translateX(-50%);z-index:21;width:min(1100px,86vw);text-align:center;font-size:clamp(16px,2.1vw,26px);line-height:1.35;font-weight:600;text-shadow:0 2px 10px #000,0 0 2px #000;letter-spacing:.01em}
.cn .sub b{display:block;font-size:.62em;letter-spacing:.28em;text-transform:uppercase;color:var(--c);margin-bottom:6px;font-weight:800;text-shadow:0 0 14px var(--c)}
.cn .ttl{position:absolute;inset:0;display:grid;place-content:center;text-align:center;z-index:12;background:radial-gradient(ellipse at 50% 50%,#10131c,#000 70%)}
.cn .ttl h1{margin:0;font:900 clamp(34px,8vw,140px)/.95 'Alfa Slab One',Impact,sans-serif;letter-spacing:.04em;color:#fff;text-shadow:0 0 40px var(--c),0 0 4px #fff;max-width:92vw}
.cn .ttl h1 span{display:inline-block}
.cn .ttl p{margin:18px 0 0;font-size:clamp(13px,1.5vw,20px);letter-spacing:.42em;text-transform:uppercase;color:var(--c);font-weight:700}
.cn .ttl .ca,.cn .ttl .cb{position:absolute;inset:0;display:grid;place-content:center;mix-blend-mode:screen;opacity:.0}
.cn .ttl .ca h1{color:#ff2a5a;text-shadow:none}.cn .ttl .cb h1{color:#2ad8ff;text-shadow:none}
.cn .line{position:absolute;left:50%;top:50%;height:2px;width:0;background:var(--c);box-shadow:0 0 18px var(--c);transform:translate(-50%,calc(-50% + clamp(50px,6vw,92px)))}
.cn .plc{position:absolute;left:6vw;bottom:16vh;z-index:12;text-align:left}
.cn .plc h2{margin:0;font:900 clamp(34px,6vw,96px)/.9 'Alfa Slab One',Impact,sans-serif;letter-spacing:.06em;text-shadow:0 4px 30px #000}
.cn .plc p{margin:10px 0 0;font-size:clamp(12px,1.3vw,18px);letter-spacing:.36em;text-transform:uppercase;color:var(--c);font-weight:700}
.cn .plc i{display:block;height:3px;width:0;background:var(--c);box-shadow:0 0 14px var(--c);margin-bottom:14px}
.cn .eye{position:absolute;left:0;right:0;top:50%;height:22vh;transform:translateY(-50%);overflow:hidden;z-index:5;box-shadow:0 0 0 100vmax #000}
.cn .eye div{position:absolute;background-size:100% 100%}
.cn .half{position:absolute;inset:0;overflow:hidden}
.cn .half.a{clip-path:polygon(0 0,58% 0,42% 100%,0 100%)}.cn .half.b{clip-path:polygon(58% 0,100% 0,100% 100%,42% 100%)}
.cn .cut{position:absolute;inset:0;z-index:11;pointer-events:none;background:linear-gradient(103deg,transparent 49.4%,#fff 49.7%,var(--c) 50%,#fff 50.3%,transparent 50.6%);filter:drop-shadow(0 0 16px var(--c))}
.cn .vsx{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:13;font:900 clamp(60px,10vw,170px)/1 'Alfa Slab One',Impact,sans-serif;color:#fff;text-shadow:0 0 40px var(--c),0 6px 0 #0008;font-style:italic}
.cn .nm{position:absolute;top:21vh;z-index:13;font:900 clamp(24px,3.6vw,56px)/1 'Alfa Slab One',Impact,sans-serif;letter-spacing:.05em;text-shadow:0 3px 20px #000}
.cn .nm small{display:block;font:700 clamp(10px,1vw,14px)/1.6 system-ui,sans-serif;letter-spacing:.3em;text-transform:uppercase;color:var(--c)}
.cn .nm.l{left:5vw}.cn .nm.r{right:5vw;text-align:right}
.cn .silh{position:absolute;inset:0;display:grid;place-items:center}
.cn .silh .shape{position:absolute;bottom:-6%;left:50%;width:min(86vh,96vw);height:96vh;transform:translateX(-50%);filter:drop-shadow(0 0 1.5px var(--c)) drop-shadow(0 0 26px var(--c))}.cn .silh .shape:before{content:'';position:absolute;inset:0;background:linear-gradient(#000,#07060c);clip-path:polygon(46% 6%,54% 6%,58% 12%,57% 20%,64% 23%,82% 27%,92% 37%,97% 62%,100% 100%,0 100%,3% 62%,8% 37%,18% 27%,36% 23%,43% 20%,42% 12%)}.cn .silh .shape.kaido:before{clip-path:polygon(36% 0,44% 9%,47% 7%,53% 7%,56% 9%,64% 0,60% 12%,58% 20%,66% 23%,85% 27%,95% 38%,99% 62%,100% 100%,0 100%,1% 62%,5% 38%,15% 27%,34% 23%,42% 20%,40% 12%)}.cn .silh .shape.mom:before{clip-path:polygon(40% 2%,60% 2%,68% 8%,66% 18%,60% 23%,80% 28%,95% 42%,100% 70%,100% 100%,0 100%,0 70%,5% 42%,20% 28%,40% 23%,34% 18%,32% 8%)}
.cn .silh .eyes{position:absolute;left:50%;top:21%;transform:translateX(-50%);display:flex;gap:4vh}
.cn .silh .eyes i{width:3.4vh;height:.9vh;border-radius:50%;background:#fff;box-shadow:0 0 18px 6px var(--c),0 0 60px 10px var(--c)}
.cn .silh h2{position:absolute;left:6vw;top:16vh;margin:0;white-space:nowrap;font:900 clamp(40px,8vw,130px)/.9 'Alfa Slab One',Impact,sans-serif;letter-spacing:.05em;color:#fff;text-shadow:0 0 30px var(--c);z-index:3}
.cn .silh h2 small{display:block;font:700 clamp(10px,1.05vw,14px)/2.2 system-ui,sans-serif;letter-spacing:.34em;color:var(--c)}
.cn .word{position:absolute;inset:0;display:grid;place-content:center;z-index:14;font:900 clamp(40px,10vw,170px)/.9 'Alfa Slab One',Impact,sans-serif;color:#fff;font-style:italic;letter-spacing:.02em;text-align:center;-webkit-text-stroke:3px #000;text-shadow:0 0 50px var(--c),0 10px 0 #000a}
.cn .flash{position:absolute;inset:0;z-index:19;background:#fff;opacity:0;pointer-events:none}
.cn .skip{position:absolute;right:22px;top:calc(11vh + 14px);z-index:30;background:#0008;border:1px solid #fff4;color:#fff;font:700 13px/1 inherit;letter-spacing:.2em;text-transform:uppercase;padding:10px 16px;border-radius:3px;cursor:pointer;backdrop-filter:blur(6px)}
.cn .skip:hover{background:#fff2}.cn .tap{position:absolute;right:24px;bottom:calc(11vh - 34px);z-index:30;font-size:11px;letter-spacing:.3em;color:#fff7;text-transform:uppercase}`

// lay a character cut-out into a box, height h (px), centred at x (fraction of width)
const fig = (k, A, M2, W, H, { h = 1.05, x = .5, fy = .34, c = '#fff' } = {}) => { const r = A ? A.naturalWidth / A.naturalHeight : .72, P = PZ.POSE[k]?.face || [.5, .25, .25], hh = Math.min(H * h, W * 1.1 / r), ww = hh * r, top = Math.min(H * .14, fy * H - P[1] * hh), d = document.createElement('div'); d.className = 'ch'; d.style.cssText = `width:${ww}px;height:${hh}px;margin-left:${-ww / 2 + (x - .5) * W + (.5 - P[0]) * ww * .5}px;top:${top}px;bottom:auto`
  const mask = M2 ? `-webkit-mask-image:url(${M2.src});mask-image:url(${M2.src});` : ''
  d.innerHTML = `<i class="glow" style="${mask}inset:-1%"></i><i style="background-image:url(${A?.src});${mask}"></i>`; return d }

async function build(S, o, W, H) {
  const out = []
  for (const s of S) {
    const d = document.createElement('div'); d.className = 'sh'; d.style.setProperty('--c', s.c || '#fff'); d.style.opacity = 0
    const ks = [s.k].flat().filter(k => typeof k === 'string'), I = await Promise.all(ks.map(k => Promise.all([img(SRC(k).a), img(SRC(k).m)])))
    const A = I[0]?.[0], Mk = I[0]?.[1]
    if (s.t === 'title') d.innerHTML = `<div class="ttl"><div class="ca"><h1>${s.a}</h1></div><div class="cb"><h1>${s.a}</h1></div><h1>${[...s.a].map(ch => `<span>${ch === ' ' ? '&nbsp;' : ch}</span>`).join('')}</h1><p>${s.b || ''}</p></div><div class="line"></div>`
    else if (s.t === 'place') { d.innerHTML = `<div class="bg2" style="background-image:url(${A?.src})"></div><div class="plc"><i></i><h2>${s.a}</h2><p>${s.b}</p></div>` }
    else if (s.t === 'hero' || s.t === 'hit') { d.innerHTML = `<div class="bg" style="background-image:url(${A?.src})"></div><div class="flare"></div>`; const f = fig(s.k, A, Mk, W, H, { h: s.t === 'hit' ? 1.7 : 1.08, fy: s.t === 'hit' ? .4 : .32, x: s.cam === 'left' ? .38 : s.cam === 'right' ? .62 : .5, c: s.c }); d.append(f); if (s.t === 'hit') d.insertAdjacentHTML('beforeend', `<div class="word">${s.word}</div>`); d.insertAdjacentHTML('beforeend', '<div class="sweep"></div>') }
    else if (s.t === 'eyes') { const P = PZ.POSE[s.k]?.face || [.5, .25, .25], r = A ? A.naturalWidth / A.naturalHeight : .72, w = W / Math.max(.12, P[2]) * .62, h = w / r; d.innerHTML = `<div class="bg" style="background-image:url(${A?.src})"></div><div class="eye"><div style="width:${w}px;height:${h}px;left:${W / 2 - P[0] * w}px;top:${H * .11 - (P[1] - P[2] * .08) * h}px;background-image:url(${A?.src})"></div></div>` }
    else if (s.t === 'vs') { const side = (k, i, j) => typeof k === 'string' ? (() => { const x = document.createElement('div'); x.className = 'half ' + j; x.innerHTML = `<div class="bg" style="background-image:url(${I[i]?.[0]?.src})"></div>`; x.append(fig(k, I[i]?.[0], I[i]?.[1], W, H, { h: 1.0, x: j === 'a' ? .28 : .72 })); return x })() : (() => { const x = document.createElement('div'); x.className = 'half ' + j; const e = em[k.e]; x.style.setProperty('--c', e.c); x.innerHTML = `<div class="silh" style="background:radial-gradient(circle at ${j === 'a' ? 30 : 70}% 40%,${e.c}55,#000 70%)"><div class="shape ${k.e}" style="left:${j === 'a' ? 28 : 72}%"></div><div class="eyes" style="left:${j === 'a' ? 28 : 72}%"><i></i><i></i></div></div>`; return x })()
      let n = 0; const a = side(s.k[0], typeof s.k[0] === 'string' ? n++ : -1, 'a'), b = side(s.k[1], typeof s.k[1] === 'string' ? n++ : -1, 'b'); d.append(a, b); const L = v => typeof v === 'string' ? [nm(v), card(v)?.side || ''] : [em[v.e].n, em[v.e].s]; const [an, as] = L(s.k[0]), [bn, bs] = L(s.k[1]); d.insertAdjacentHTML('beforeend', `<div class="cut"></div><div class="vsx">VS</div><div class="nm l">${an}<small>${as}</small></div><div class="nm r">${bn}<small>${bs}</small></div>`) }
    else if (s.t === 'sil') { const e = em[s.e]; d.style.setProperty('--c', e.c); d.innerHTML = `<div class="silh" style="background:radial-gradient(ellipse at 50% 30%,${e.c}66,#05020a 70%)"><div class="shape ${s.e}"></div><div class="eyes"><i></i><i></i></div><h2><small>${e.s}</small>${e.n}</h2></div>` }
    d.insertAdjacentHTML('beforeend', '<div class="grade"></div>'); out.push(d) }
  return out }

// particles for one shot
function parts(cv, fx, c) { const x = cv.getContext('2d'), P = [], n = { rain: 160, snow: 120, embers: 90, bubbles: 60, dust: 70, deep: 70, gas: 26, smoke: 24, haki: 40, light: 30, sand: 110, wind: 80, mist: 18, slash: 6 }[fx] || 40
  for (let i = 0; i < n; i++) P.push({ x: Math.random(), y: Math.random(), z: .3 + Math.random() * .9, r: Math.random(), a: Math.random() * 6.3 })
  return (dt, t) => { const W = cv.width, H = cv.height; x.clearRect(0, 0, W, H); x.fillStyle = c; x.strokeStyle = c
    for (const p of P) { let px = p.x * W, py = p.y * H, s = p.z
      if (fx === 'rain') { p.y += dt * 1.8 * s; p.x -= dt * .25 * s; x.globalAlpha = .35 * s; x.lineWidth = 1.2 * s; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 8 * s, py + 34 * s); x.stroke() }
      else if (fx === 'snow' || fx === 'sand' || fx === 'wind') { const v = fx === 'snow' ? [.12, .08] : [.7, .05]; p.x += dt * v[0] * s; p.y += dt * (v[1] + .05 * Math.sin(t + p.a)) * s; x.globalAlpha = .6 * s; x.beginPath(); fx === 'snow' ? x.arc(px, py, 1 + 3 * s * p.r, 0, 7) : x.ellipse(px, py, 8 * s, 1.2, 0, 0, 7); x.fill() }
      else if (fx === 'bubbles' || fx === 'deep') { p.y -= dt * .09 * s; p.x += Math.sin(t * 1.3 + p.a) * .0006; x.globalAlpha = .45 * s; x.lineWidth = 1.4; x.beginPath(); x.arc(px, py, 2 + 9 * s * p.r, 0, 7); x.stroke(); if (fx === 'deep' && p.r > .85) { x.globalAlpha = .06; x.fillRect(px - 40, 0, 80 * s, H) } }
      else if (fx === 'gas' || fx === 'smoke' || fx === 'mist') { p.x += dt * .03 * s * (p.r - .5); p.y -= dt * .02 * s; const g = x.createRadialGradient(px, py, 0, px, py, 220 * s); g.addColorStop(0, c); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.globalAlpha = fx === 'mist' ? .12 : .2; x.fillRect(px - 220 * s, py - 220 * s, 440 * s, 440 * s); x.fillStyle = c }
      else if (fx === 'haki') { const a = p.a + t * (.6 + p.r), R = (.25 + p.z * .5) * Math.min(W, H); x.globalAlpha = .5 * (1 - p.r * .5); x.lineWidth = 1 + 2 * p.r; x.beginPath(); x.arc(W / 2, H * .45, R, a, a + .5 + p.r); x.stroke() }
      else if (fx === 'slash') { const k = (t * .6 + p.r) % 1; x.globalAlpha = Math.sin(k * Math.PI) * .7; x.lineWidth = 2 + 3 * p.z; x.beginPath(); x.moveTo(W * (p.x - .4), H * (p.y + .3)); x.lineTo(W * (p.x + .4) * k + W * (p.x - .4) * (1 - k), H * (p.y + .3) * (1 - k) + H * (p.y - .3) * k); x.stroke() }
      else if (fx === 'light') { x.globalAlpha = (.08 + .08 * Math.sin(t * 2 + p.a)) * s; x.save(); x.translate(px, 0); x.rotate(.15); x.fillRect(-30 * s, -50, 60 * s, H + 100); x.restore() }
      else { p.y -= dt * .14 * s; p.x += Math.sin(t * 2 + p.a) * .0008; x.globalAlpha = (fx === 'dust' ? .4 : .9) * s * (.5 + .5 * Math.sin(t * 4 + p.a)); x.beginPath(); x.arc(px, py, (fx === 'dust' ? 1.5 : 1 + 2.4 * p.r) * s, 0, 7); x.fill() }
      if (p.y > 1.1) p.y = -.1; if (p.y < -.1) p.y = 1.1; if (p.x > 1.1) p.x = -.1; if (p.x < -.1) p.x = 1.1 } } }

// animate one shot's insides (camera, type, flash), returns the shot's main animations
function direct(d, s, len, calm) { const ms = len * 1000, A = [], an = (el, k, o) => el && A.push(el.animate(k, { duration: ms, fill: 'both', easing: 'cubic-bezier(.2,.6,.2,1)', ...o }))
  const ch = d.querySelector('.ch'), bg = d.querySelector('.bg,.bg2'), cam = { in: [[1, 0], [1.14, 0]], out: [[1.18, 0], [1.02, 0]], left: [[1.06, 40], [1.1, -40]], right: [[1.06, -40], [1.1, 40]], up: [[1.02, 0, 60], [1.12, 0, -10]] }[s.cam || 'in']
  if (calm) { an(d.querySelector('.ttl h1,.plc h2,.word'), [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1 }]); return A }
  if (ch && cam) { const [a, b] = cam; an(ch, [{ transform: `translate(${a[1]}px,${a[2] || 0}px) scale(${a[0]})` }, { transform: `translate(${b[1]}px,${b[2] || 0}px) scale(${b[0]})` }]); an(bg, [{ transform: `translate(${-a[1] * .4}px,0) scale(1.05)` }, { transform: `translate(${-b[1] * .4}px,0) scale(1.12)` }]) }
  else if (bg) an(bg, [{ transform: 'scale(1.02) translateX(-1.5%)' }, { transform: 'scale(1.12) translateX(1.5%)' }])
  an(d.querySelector('.ch .glow'), [{ opacity: .0 }, { opacity: .4, offset: .2 }, { opacity: .25 }])
  an(d.querySelector('.sweep'), [{ transform: 'translateX(-60%)' }, { transform: 'translateX(60%)' }], { duration: 1500, delay: 350, easing: 'ease-in-out' })
  an(d.querySelector('.flare'), [{ opacity: 0, transform: 'scaleX(.2)' }, { opacity: .9, transform: 'scaleX(1)', offset: .12 }, { opacity: 0, transform: 'scaleX(1.3)', offset: .45 }, { opacity: 0 }])
  const h1 = d.querySelectorAll('.ttl h1 span'); h1.forEach((e, i) => an(e, [{ opacity: 0, transform: 'translateY(40px) scale(1.6)', filter: 'blur(12px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 520, delay: 60 + i * 38, easing: 'cubic-bezier(.2,1.4,.3,1)' }))
  if (h1.length) { an(d.querySelector('.ttl'), [{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }]); an(d.querySelector('.ttl .ca'), [{ opacity: .45, transform: 'translate(-14px,0)' }, { opacity: 0, transform: 'none' }], { duration: 700, delay: 500 }); an(d.querySelector('.ttl .cb'), [{ opacity: .45, transform: 'translate(14px,0)' }, { opacity: 0, transform: 'none' }], { duration: 700, delay: 500 }); an(d.querySelector('.ttl p'), [{ opacity: 0, letterSpacing: '.9em' }, { opacity: 1, letterSpacing: '.42em' }], { duration: 1200, delay: 700 }); an(d.querySelector('.line'), [{ width: 0 }, { width: 'min(60vw,700px)' }], { duration: 900, delay: 500 }) }
  const pl = d.querySelector('.plc'); if (pl) { an(pl.querySelector('i'), [{ width: 0 }, { width: '220px' }], { duration: 700, delay: 300 }); an(pl.querySelector('h2'), [{ opacity: 0, transform: 'translateX(-60px)', filter: 'blur(10px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 900, delay: 400 }); an(pl.querySelector('p'), [{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 900 }) }
  const eye = d.querySelector('.eye'); if (eye) { an(eye, [{ height: '0vh' }, { height: '22vh' }], { duration: 650, easing: 'cubic-bezier(.7,0,.2,1)' }); an(eye.firstElementChild, [{ transform: 'scale(1.0) translateX(10px)' }, { transform: 'scale(1.08) translateX(-10px)' }]) }
  const w = d.querySelector('.word'); if (w) { an(w, [{ opacity: 0, transform: 'scale(2.6) rotate(-4deg)' }, { opacity: 1, transform: 'scale(1) rotate(-4deg)', offset: .14 }, { opacity: 1, transform: 'scale(1.06) rotate(-4deg)' }]); an(d, [{ transform: 'translate(0,0)' }, { transform: 'translate(-14px,9px)' }, { transform: 'translate(12px,-8px)' }, { transform: 'translate(-6px,4px)' }, { transform: 'none' }], { duration: 420, delay: 80, easing: 'linear' }) }
  if (d.querySelector('.half')) { an(d.querySelector('.half.a'), [{ transform: 'translateX(-30%)' }, { transform: 'none', offset: .12 }, { transform: 'translateX(-2%)' }]); an(d.querySelector('.half.b'), [{ transform: 'translateX(30%)' }, { transform: 'none', offset: .12 }, { transform: 'translateX(2%)' }]); an(d.querySelector('.vsx'), [{ opacity: 0, transform: 'translate(-50%,-50%) scale(3)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .1 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1.1)' }]); d.querySelectorAll('.nm').forEach((e, i) => an(e, [{ opacity: 0, transform: `translateX(${i ? 40 : -40}px)` }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 350 })) }
  const sh = d.querySelector('.silh .shape'); if (sh && !d.querySelector('.half')) { an(sh, [{ transform: 'translateX(-50%) scale(.92)', filter: 'brightness(0) drop-shadow(0 0 2px #000)' }, { transform: 'translateX(-50%) scale(1.02)' }]); an(d.querySelector('.silh .eyes'), [{ opacity: 0 }, { opacity: 0, offset: .25 }, { opacity: 1, offset: .3 }, { opacity: 1 }]); an(d.querySelector('.silh h2'), [{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 900 }) }
  return A }

// ---- play a film by id
export async function play(id) { const S = CINE[id]?.(); if (!S?.length) return; const calm = still()
  if (!styled) { styled = true; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st) }
  const o = document.createElement('div'); o.className = 'cn'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Cutscene')
  o.innerHTML = '<div class="st"></div><canvas class="fx"></canvas><canvas class="gr"></canvas><div class="vig"></div><div class="bar t"></div><div class="bar b"></div><p class="sub" aria-live="polite"></p><div class="flash"></div><button class="skip">Skip</button><span class="tap">Tap to continue</span>'
  document.body.append(o); const $ = q => o.querySelector(q), W = innerWidth, H = innerHeight, cv = $('canvas.fx'), gr = $('canvas.gr'); cv.width = W; cv.height = H; gr.width = W / 3 | 0; gr.height = H / 3 | 0
  const fit = () => { const st = $('.st'); st.style.cssText = `position:absolute;left:0;top:0;right:auto;bottom:auto;width:${W}px;height:${H}px;transform-origin:0 0;transform:translate(${(innerWidth - W * Math.max(innerWidth / W, innerHeight / H)) / 2}px,${(innerHeight - H * Math.max(innerWidth / W, innerHeight / H)) / 2}px) scale(${Math.max(innerWidth / W, innerHeight / H)})` }; fit(); addEventListener('resize', fit)
  let gone = false, next = null, raf, sim = null, t0 = performance.now(); const quit = () => { gone = true; next?.() }
  const key = e => { if (e.key === 'Escape') { e.preventDefault(); quit() } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); next?.() } }
  addEventListener('keydown', key, true); $('.skip').onclick = e => { e.stopPropagation(); quit() }; o.onclick = () => next?.(); $('.skip').focus()
  const gx = gr.getContext('2d'), noise = gx.createImageData(gr.width, gr.height)
  const loop = now => { if (gone) return; raf = requestAnimationFrame(loop); const dt = Math.min(.05, (now - t0) / 1000); t0 = now; sim?.(dt, now / 1000); if (!calm && (now | 0) % 2 === 0) { const b = noise.data; for (let i = 0; i < b.length; i += 4) { const v = Math.random() * 255; b[i] = b[i + 1] = b[i + 2] = v; b[i + 3] = 255 } gx.putImageData(noise, 0, 0) } }
  raf = requestAnimationFrame(loop)
  if (!calm) o.querySelectorAll('.bar').forEach((b, i) => b.animate([{ transform: `translateY(${i ? 100 : -100}%)` }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.7,0,.2,1)' }))
  try { const shots = await build(S, o, W, H), stg = $('.st'), sub = $('.sub')
    for (const [i, s] of S.entries()) { if (gone) break; const d = shots[i]; stg.append(d); d.style.opacity = 1
      const prev = shots[i - 1]; if (prev) { if (!calm && (s.t === 'hit' || s.t === 'vs')) { $('.flash').animate([{ opacity: .95 }, { opacity: 0 }], { duration: 380, easing: 'ease-out' }); prev.remove() } else if (!calm && s.t === 'title') { d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); setTimeout(() => prev.remove(), 280) } else { d.animate([{ opacity: 0, filter: calm ? 'none' : 'blur(14px)', transform: calm ? 'none' : 'scale(1.04)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: calm ? 300 : 520, easing: 'ease-out' }); setTimeout(() => prev.remove(), 560) } }
      o.style.setProperty('--c', s.c || '#fff'); sim = s.fx && !calm ? parts(cv, s.fx, s.c || '#fff') : (cv.getContext('2d').clearRect(0, 0, W, H), null)
      const [who, line] = s.say || []; sub.innerHTML = line ? `${who ? `<b>${who === 'you' ? cap() : em[who] ? em[who].n : card(who) ? nm(who) : who === 'pekoms' ? 'Pekoms' : who === 'jack' ? 'Jack' : who}</b>` : ''}${line}` : ''
      if (line && !calm) sub.animate([{ opacity: 0, transform: 'translate(-50%,8px)' }, { opacity: 1, transform: 'translate(-50%,0)' }], { duration: 420, delay: 250, fill: 'both' })
      const A = direct(d, s, s.len, calm)
      await new Promise(r => { const tm = setTimeout(r, s.len * 1000 * (window.__cnSlow || 1)); next = () => { clearTimeout(tm); r() } }); A.forEach(a => a.finish?.()) }
    if (!gone) { $('.sub').innerHTML = ''; await o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }).finished.catch(() => { }) } } catch (e) { console.warn('cine', e.message) }
  cancelAnimationFrame(raf); removeEventListener('keydown', key, true); removeEventListener('resize', fit); o.remove() }

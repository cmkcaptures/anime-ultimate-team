// Accounts + Player Grants: the same sign-in as the other games on the site (Seven Stars, AUT, Island Dweller).
// Progress is saved in users/{uid}.plusUltra. That document holds the other games' saves too, so every write MUST merge.
// Grants use the shared playerGrants queue as type 'item' with keys of our own (plus:gems:500, plus:card:deku);
// the other games skip keys they don't know, so each game only collects its own. Only the Aspext account can send.
import { KITS } from './kits.js'
import { RARITY } from './team.js'
const CFG = { apiKey: 'AIzaSyD2OippaOLK4UXtVO_1c3iTG4UERRBE8Yk', authDomain: 'animetcg-533c0.firebaseapp.com', projectId: 'animetcg-533c0', storageBucket: 'animetcg-533c0.firebasestorage.app', messagingSenderId: '937728200329', appId: '1:937728200329:web:41d901793aca433bec8058' } // public web config, same as the site's
const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/', ls = localStorage
let A, F, auth, db, user = null, name = '', boss = false, state = 'off', boot = null, box = null, running = null
const js = (s, d) => { try { return JSON.parse(s) ?? d } catch { return d } }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

// ---- save sync (the whole save is the one pu_save string)
const snap = () => ls.pu_save || '{}'
const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h }
const meta = () => js(ls.pu_sync, {}), note = (uid, at, s) => ls.pu_sync = JSON.stringify({ uid, at, h: hash(s) })
export const dirty = () => !!user && meta().h !== hash(snap())
const sum = s => { const o = js(s, {}); return { cards: Object.keys(o.owned || {}).length || 3, gems: o.gems ?? 3000, rank: o.rank || 99 } }
const fresh = s => { const o = js(s, {}); return !o.owned && !o.ch1done }
const ref = () => F.doc(db, 'users', user.uid)
async function push(base) { const s = snap(), at = Math.max(Date.now(), base + 1)
  await F.runTransaction(db, async tx => { const v = (await tx.get(ref())).data(); if ((v?.plusUltraSavedAt || 0) !== base) throw Object.assign(new Error('newer'), { code: 'newer' }); tx.set(ref(), { plusUltra: s, plusUltraSavedAt: at, ...(v ? {} : { playerGrantRevision: 0 }) }, { merge: true }) })
  note(user.uid, at, s) }
// 'saved' | 'loaded' (this device was replaced: reload)
async function sync() { const d = (await F.getDocFromServer(ref())).data(), cloud = d?.plusUltra ? { s: d.plusUltra, at: d.plusUltraSavedAt || 0 } : null, m = meta(), here = snap()
  const put = s => { ls['pu_bak_' + Date.now()] = here; ls.pu_save = s; note(user.uid, cloud.at, s); return 'loaded' }
  if (m.uid && m.uid !== user.uid) return cloud ? put(cloud.s) : (await push(0), 'saved')
  if (!cloud) { await push(0); return 'saved' }
  if (hash(here) === hash(cloud.s)) { note(user.uid, cloud.at, here); return 'saved' }
  if (m.uid && m.at === cloud.at) { await push(cloud.at); return 'saved' }
  if (!(m.uid ? m.h === hash(here) : fresh(here)) && await choose(sum(here), sum(cloud.s)) === 'here') { await push(cloud.at); return 'saved' }
  return put(cloud.s) }

// ---- grants
const MAX = { gems: 1000000, card: 5 }
const whole = (n, max) => Number.isSafeInteger(n) && n > 0 && n <= max
const pack = ({ what, key, n }) => !whole(n, MAX[what] || 0) ? null : what === 'gems' ? { type: 'item', key: `plus:gems:${n}`, amount: 1 } : KITS[key] && RARITY[key] ? { type: 'item', key: `plus:card:${key}`, amount: n } : null
const read = g => { const m = g?.type === 'item' && /^plus:(gems|card):([a-z0-9]+)$/.exec(g.key || ''); if (!m) return null; const [, what, v] = m, n = what === 'gems' ? +v * g.amount : g.amount; return whole(n, MAX[what]) && (what === 'gems' || RARITY[v]) ? { what, key: what === 'gems' ? '' : v, n } : null }
const label = r => r.what === 'gems' ? `${r.n.toLocaleString()} Gems` : `${KITS[r.key].name} (${RARITY[r.key]})${r.n > 1 ? ' ×' + r.n : ''}`
// a card you already own turns into stars (max 5), past that 100 gems each, same as a recruit
function give(s, r) { const o = js(s, {}); if (r.what === 'gems') o.gems = (o.gems ?? 3000) + r.n
  else { o.owned ||= { you: { lv: 1, xp: 0 }, mirko: { lv: 1, xp: 0 }, hawks: { lv: 1, xp: 0 } }; for (let i = 0; i < r.n; i++) { const c = o.owned[r.key]; if (!c) o.owned[r.key] = { lv: 1, xp: 0, st: 0 }; else if ((c.st || 0) < 5) c.st = (c.st || 0) + 1; else o.gems = (o.gems ?? 3000) + 100 } }
  return JSON.stringify(o) }
async function claim() { const got = [], rows = (await F.getDocs(F.query(F.collection(db, 'playerGrants'), F.where('to', '==', user.uid), F.where('pending', '==', true)))).docs
  for (const row of rows) { if (!read(row.data())) continue
    const r = await F.runTransaction(db, async tx => { const g = (await tx.get(row.ref)).data(), rw = read(g), owner = (await tx.get(F.doc(db, 'usernames', 'aspext'))).data(), v = (await tx.get(ref())).data()
      if (!g?.pending || g.to !== user.uid || !rw || owner?.uid !== g.from) return null
      if ((v?.plusUltraSavedAt || 0) !== (meta().at || 0)) throw Object.assign(new Error('newer'), { code: 'newer' })
      const s = give(snap(), rw), at = Math.max(Date.now(), (meta().at || 0) + 1)
      tx.set(ref(), { plusUltra: s, plusUltraSavedAt: at, playerGrantRevision: (v?.playerGrantRevision || 0) + 1 }, { merge: true }); tx.update(row.ref, { pending: false }); return { rw, s, at } })
    if (r) { ls.pu_save = r.s; note(user.uid, r.at, r.s); got.push(r.rw) } }
  return got }

// ---- firebase + the loop
const start = () => boot ||= (async () => { const [{ initializeApp }, a, f] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(`${SDK}firebase-${n}.js`))); A = a; F = f
  const app = initializeApp(CFG, 'plusultra'); auth = A.getAuth(app); db = F.getFirestore(app)
  await new Promise(r => { let first = true; A.onAuthStateChanged(auth, async u => { user = u; name = ''; boss = false
    if (u) { try { name = (await F.getDoc(F.doc(db, 'profiles', u.uid))).data()?.name || ''; boss = name.toLowerCase() === 'aspext' && (await F.getDoc(F.doc(db, 'usernames', 'aspext'))).data()?.uid === u.uid } catch { } } else state = 'off'
    paint(); if (first) { first = false; r() } }) }) })().catch(e => { boot = null; throw e })
let looked = 0
const go = () => running ||= (async () => { if (!user || box) return; state = 'busy'; paint()
  try { const r = await sync(); state = 'ok'; paint(); if (r === 'loaded') return location.reload()
    if (Date.now() - looked > 60000) { looked = Date.now(); const got = await claim().catch(e => (console.warn('grants', e.code || e.message), []))
      if (got.length) { const b = open('Delivery', `<p>Aspext sent you something.</p><ul class="pa-l">${got.map(r => `<li><b>${label(r)}</b></li>`).join('')}</ul><button class="pa-go" data-x>Take it</button>`); b.addEventListener('click', e => { if (e.target.closest('[data-x]') || e.target === b) location.reload() }) } } }
  catch (e) { console.warn('save', e.code || e.message); state = 'fail'; paint() } })().finally(() => { running = null })
export function watch() { start().then(() => user && go()).catch(() => { }); setInterval(() => dirty() && !document.hidden && go(), 12000)
  document.addEventListener('visibilitychange', () => user && (document.hidden ? dirty() && go() : go())) }

// ---- UI
const SAY = { ok: 'Your progress is saved to your account.', busy: 'Saving your progress…', fail: 'Could not reach your account. Progress is safe on this device and saves when it can.', off: '' }
function paint() { document.querySelectorAll('.h2-acc').forEach(b => { b.textContent = user ? (name || 'Account') : 'Sign in'; b.dataset.s = state }); if (box?.dataset.v === 'me') me() }
function open(title, html, v = '') { box?.remove(); box = document.createElement('div'); box.className = 'pa'; box.dataset.v = v; box.setAttribute('role', 'dialog')
  box.innerHTML = `<div class="pa-in"><h2>${title}</h2>${html}</div>`; document.body.append(box)
  box.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape' && v !== 'pick') shut() }, true)
  box.addEventListener('click', e => { if (e.target.closest('[data-x]') || (e.target === box && v !== 'pick')) shut() }); box.querySelector('input,button')?.focus(); return box }
const shut = () => { box?.remove(); box = null }
export const account = () => user ? me() : login()
function me() { const b = open('Your account', `<p class="pa-n">${esc(name || user.email || '')}</p><p>${SAY[state]}</p><p>Sign in on any device to carry on from here.</p>
  ${boss ? '<button class="pa-go gold" data-gr>Player grants</button>' : ''}<div class="pa-row"><button class="pa-go" data-x>Done</button><button class="pa-go alt" data-out>Sign out</button></div><p class="pa-e"></p>`, 'me')
  if (boss) b.querySelector('[data-gr]').onclick = page
  b.querySelector('[data-out]').onclick = async () => { const e = b.querySelector('.pa-e'); e.textContent = 'Saving first…'; await running; if (dirty()) await go(); if (dirty()) { e.textContent = 'Could not save, so you are still signed in.'; return } await A.signOut(auth); ls.removeItem('pu_sync'); ls.removeItem('pu_save'); location.reload() } }
const ERR = { 'auth/invalid-credential': 'Wrong email or password.', 'auth/email-already-in-use': 'That email already has an account. Sign in instead.', 'auth/weak-password': 'Password needs at least 6 characters.', 'auth/invalid-email': 'That email looks wrong.', 'auth/popup-closed-by-user': 'Google sign-in was closed.', 'auth/popup-blocked': 'Your browser blocked the Google window.', 'auth/too-many-requests': 'Too many tries. Wait a minute.', 'auth/network-request-failed': 'No connection.' }
function login() { let up = false; const b = open('Save your progress', `<p>Use your Seven Stars, Anime Ultimate Team or Island Dweller account, or make a new one.</p><form><label>Email<input name="email" type="email" autocomplete="email" required></label><label>Password<input name="pw" type="password" autocomplete="current-password" minlength="6" required></label><p class="pa-e"></p><button class="pa-go gold">Sign in</button></form><button class="pa-go" data-g>Continue with Google</button><div class="pa-s"><button data-up>Make a new account</button><button data-f>Forgot password</button><button data-x>Not now</button></div>`)
  const f = b.querySelector('form'), say = (t, ok) => { const e = b.querySelector('.pa-e'); e.textContent = t; e.classList.toggle('ok', !!ok) }
  const run = async (t, fn) => { say(t, 1); try { await start(); await fn(); shut(); go() } catch (e) { say(ERR[e.code] || 'That did not work. Try again.') } }
  f.onsubmit = e => { e.preventDefault(); const em = f.elements.email.value.trim(), pw = f.elements.pw.value; run('Signing in…', async () => { user = (await (up ? A.createUserWithEmailAndPassword : A.signInWithEmailAndPassword)(auth, em, pw)).user }) }
  b.querySelector('[data-g]').onclick = () => run('Waiting for Google…', async () => { user = (await A.signInWithPopup(auth, new A.GoogleAuthProvider())).user })
  b.querySelector('[data-up]').onclick = e => { up = !up; f.querySelector('button').textContent = up ? 'Make account' : 'Sign in'; e.target.textContent = up ? 'I have an account' : 'Make a new account' }
  b.querySelector('[data-f]').onclick = () => { const em = f.elements.email.value.trim(); if (!em) return say('Type your email first.'); start().then(() => A.sendPasswordResetEmail(auth, em)).then(() => say('Check your email for a reset link.', 1), () => say('That did not send.')) }
  start().catch(() => { }) }
const choose = (here, there) => new Promise(r => { const col = (t, s, k) => `<button data-k="${k}"><b>${t}</b><span>Rank #${s.rank}</span><span>${s.cards} heroes</span><span>◆ ${s.gems.toLocaleString()}</span><em>Keep this one</em></button>`
  const b = open('Which progress do you want?', `<p>This device and your account have different progress. The one you pick is used everywhere.</p><div class="pa-two">${col('This device', here, 'here')}${col('Your account', there, 'there')}</div>`, 'pick')
  b.addEventListener('click', e => { const k = e.target.closest('[data-k]'); if (k) { shut(); r(k.dataset.k) } }) })
// the sending page (Aspext only; the security rules enforce it too)
function page() { let sure = ''; const cards = Object.keys(RARITY).map(k => [k, `${KITS[k].name} · ${RARITY[k]}`])
  const b = open('Player grants', `<form class="pa-gr"><label>Player username<input name="who" required maxlength="16" pattern="[A-Za-z0-9_]{3,16}" autocomplete="off" spellcheck="false"></label><label>Reward<select name="what"><option value="gems">Gems</option><option value="card">Hero card</option></select></label><label data-key hidden>Which hero<select name="key">${cards.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label><label>Amount<input name="n" type="number" min="1" step="1" value="500" required></label><p class="pa-e"></p><button class="pa-go gold">Send</button></form><h3>Sent lately</h3><ul class="pa-l"><li>Loading…</li></ul><button class="pa-go alt" data-x>Close</button>`, 'give')
  const f = b.querySelector('form'), E = f.elements, say = (t, ok) => { const e = b.querySelector('.pa-e'); e.textContent = t; e.classList.toggle('ok', !!ok) }, reset = () => { sure = ''; f.querySelector('button').textContent = 'Send' }
  E.what.onchange = () => { const c = E.what.value === 'card'; b.querySelector('[data-key]').hidden = !c; E.n.value = c ? 1 : 500; E.n.max = MAX[E.what.value]; reset() }; f.oninput = reset
  const list = async () => { const u = b.querySelector('.pa-l'); try { const all = (await F.getDocs(F.query(F.collection(db, 'playerGrants'), F.where('from', '==', user.uid)))).docs.map(d => d.data()).filter(read).sort((x, y) => (y.createdAt?.toMillis?.() || 0) - (x.createdAt?.toMillis?.() || 0)).slice(0, 12), who = {}
    for (const id of new Set(all.map(g => g.to))) who[id] = (await F.getDoc(F.doc(db, 'profiles', id))).data()?.name || 'Unknown'
    u.innerHTML = all.map(g => `<li><b>${esc(who[g.to])}</b><span>${label(read(g))}</span><em>${g.pending ? 'Waiting' : 'Collected'}</em></li>`).join('') || '<li>Nothing sent yet.</li>' } catch { u.innerHTML = '<li>Could not load the list.</li>' } }
  f.onsubmit = async e => { e.preventDefault(); const g = pack({ what: E.what.value, key: E.key.value, n: Number(E.n.value) }); if (!g) return say('That amount does not work.')
    try { const u = (await F.getDoc(F.doc(db, 'usernames', E.who.value.trim().toLowerCase()))).data(), p = u && (await F.getDoc(F.doc(db, 'profiles', u.uid))).data()
      if (!p) { reset(); return say('No player has that username.') } const k = u.uid + g.key + g.amount
      if (sure !== k) { sure = k; say(`Send ${label(read(g))} to ${p.name}?`, 1); f.querySelector('button').textContent = 'Yes, send it'; return }
      reset(); await F.addDoc(F.collection(db, 'playerGrants'), { ...g, to: u.uid, from: user.uid, pending: true, createdAt: F.serverTimestamp() }); say(`Sent. ${p.name} gets it next time they open Plus Ultra.`, 1); list() }
    catch (x) { reset(); say(x.code === 'permission-denied' ? 'This account is not allowed to send grants.' : 'That did not send. Try again.') } }
  list() }

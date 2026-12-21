// Rules adapter for original AUT card-based PvE. Character and gear hooks stay in battle.js.
// SEVEN STARS (/next/, window.AUT_NEXT): Energy 4 start / 8 max / +3 per turn, multiple actions per turn, combo.
export const S7 = (typeof window !== 'undefined' && !!window.AUT_NEXT);
export const isTurnPve = stage => !stage.live && !stage.pvp;
export const S7_HP = 1.45, S7_HP_AI = 1.2 // your fighters / enemy fighters
export function installTurnSide(side, player = false, hpMul) {
  side.turnPve = true;
  side.pvePlayer = player;
  side.pveTurns = 0;
  side.pveActed = false;
  for (const f of side.team) {
    f.pveGauge = 0;
    f.pveIncomingGauge = 0;
    f.pveDodgeGauge = false;
    if (S7 && !f.s7hpUp) { f.s7hpUp = 1; f.max = f.hp = Math.round(f.max * (hpMul || (player ? S7_HP : S7_HP_AI))) } // Seven Stars: everyone has more HP so fights last longer
    f.pveBase = { max: f.max, pwr: f.pwr, ki: f.ki, def: f.def };
    f.pveReturnAt = 0;
  }
  let energy = S7 ? 4 : 3;
  Object.defineProperty(side, 'ki', { configurable: true, enumerable: true,
    get: () => energy,
    set: value => { energy = Math.max(0, Math.min(S7 ? 10 : 6, Number(value) || 0)); },
  });
  Object.defineProperty(side, 'gauge', { configurable: true, enumerable: true,
    get: () => side.team[side.active]?.pveGauge || 0,
    set: value => { const active = side.team[side.active]; if (active) active.pveGauge = Math.max(0, Math.min(100, Number(value) || 0)); },
  });
}
export function canTurnSwitch(side, index, forced = false) {
  const f = side.team[index];
  return !!f && !f.ko && index !== side.active && (forced || (!side.switched && (S7 || !side.pveActed) && (f.pveReturnAt || 0) <= side.pveTurns));
}
export function turnSwitchLeaving(side, leaving) {
  if (side.turnPve && !leaving.ko) leaving.pveReturnAt = side.pveTurns + 3;
}
export function beginTurnSide(side) {
  if (!side.turnPve) return;
  side.pveTurns++;
  side.pveActed = false;
  side.switched = false;
  side.pveCount = 0;
  side.pveUlt = false;
  if (S7) { s7TickCooldowns(side); side.seq = []; }
  for (const f of side.team) {
    f.pveIncomingGauge = 0;
    f.pveDodgeGauge = false;
  }
  // Seven Stars kits that tick at the start of your turn
  const on = side.team[side.active];
  side.team.forEach((f, i) => { f.s7on = i === side.active && !f.ko ? (f.s7on || 0) + 1 : 0; });
  for (const f of side.team) {
    const e = f.pe || {};
    // heals on the turn he tags in (s7on just became 1), at most 3 times a fight
    if (e.s7heal && f === on && f.s7on === 1 && !f.ko && (f.s7heals || 0) < 3) { f.s7heals = (f.s7heals || 0) + 1; for (const g of side.team) if (!g.ko) g.hp = Math.min(g.max, g.hp + Math.round(g.max * e.s7heal / 100)); }
    if (e.s7kiTurn && f === on && !f.ko) side.ki = Math.min(10, side.ki + e.s7kiTurn);
    if (e.fbLast && f === on && !f.ko && f.hp < f.max * .5) side.ki = Math.min(10, side.ki + 2); // Future Bond: Last Hope
    // timed full forms (Great Ape): change back when the form runs out
    if (f.s7pre && f.s7formEnd != null && side.pveTurns >= f.s7formEnd && !f.ko) { f.card = f.s7pre.card; f.pe = f.s7pre.pe; f.key = f.s7pre.key; f.s7teamOk = undefined; f.s7pre = null; f.s7formEnd = null }
    // Part 2 kits: timed buffs count down on your own turn; tagging in fires the entry burst
    if (f.s7b) f.s7b = f.s7b.filter(x => --x.t > 0);
    // Ultra Zone boss rules: TIDE heal unless a Special landed, ENRAGE at low HP, SOLAR SHIELD comes back once
    if (e.tide && !f.ko) { if (!f.tideHit && f.hp < f.max) f.hp = Math.min(f.max, f.hp + Math.round(f.max * e.tide / 100)); f.tideHit = 0; }
    if (e.enrage && !f.ko && !f.enraged && f.hp <= f.max * (e.enrage.at || .5)) { f.enraged = 1; (f.s7b = f.s7b || []).push({ dmg: e.enrage.dmg || 50, dr: e.enrage.dr || 20, t: 999 }); f.hp = Math.min(f.max, f.hp + Math.round(f.max * (e.enrage.heal || 0) / 100)); }
    if (e.shieldRegrow && !f.ko && !f.shRegrown && f.hp <= f.max * .5) { f.shRegrown = 1; f.shieldHp = Math.round(f.max * (e.shield || 25) / 100); }
    const k = e.s7k;
    // KAIOKEN TIMER (SSB Kaioken Goku): drains every turn on the field, never refills; Second Wind once at 50%, burned out at 0
    if (k?.timer && f === on && !f.ko) { const T = k.timer, slow = T.slowWith && side.team.some(g => g !== f && !g.ko && g.card.id === T.slowWith.id)
      const was = f.s7g ?? (k.gauge?.start ?? 100); f.s7g = Math.max(0, was - T.drain * (slow ? T.slowWith.mult : 1))
      if (T.wind && !f.s7wind && was > T.wind.at && f.s7g <= T.wind.at) { f.s7wind = 1; f.hp = Math.min(f.max, f.hp + Math.round(f.max * (T.wind.heal || 0) / 100)); (f.s7b = f.s7b || []).push({ dmg: T.wind.dmg || 0, t: (T.wind.t || 3) + 1 }); }
      if (T.out && !f.s7out && f.s7g <= 0) { f.s7out = 1; (f.s7b = f.s7b || []).push({ dmg: T.out.dmg || 0, dr: T.out.dr || 0, t: 999 }); } }
    // Support kits tick from the bench too: heal whoever is fighting, feed the team Ki
    if (k?.support && !f.ko) { const u = k.support; if (u.heal && on && !on.ko && on !== f) on.hp = Math.min(on.max, on.hp + Math.round(on.max * u.heal / 100)); if (u.ki) side.ki = Math.min(10, side.ki + u.ki) }
    if (k && f === on && !f.ko) { // every turn on the field: regeneration, and power that ramps while burning HP
      if (k.autoDodge && (!k.autoDodgeHp || f.hp / f.max > k.autoDodgeHp)) f.s7dodgeNext = k.autoDodge;
      if (k.turnHeal && (!k.turnHealAbove || f.hp / f.max > k.turnHealAbove)) f.hp = Math.min(f.max, f.hp + Math.round(f.max * k.turnHeal / 100));
      if (k.ramp) { f.s7ramp = Math.min(k.ramp.max || 20, (f.s7ramp || 0) + (k.ramp.dmg || 0)); if (k.ramp.hp) f.hp = Math.max(1, f.hp - Math.round(f.max * k.ramp.hp / 100)) }
    }
    // Part 2: rebuilding shield (every N turns on the field)
    if (k?.shield && f === on && !f.ko && (f.s7on - 1) % (k.shield.every || 3) === 0) f.shieldHp = Math.max(f.shieldHp || 0, Math.round(f.max * (k.shield.pct || 20) / 100));
    // Part 2: rescue (works from the bench) - once a fight, patch up the fighter on the field when they drop low
    if (k?.rescue && !f.ko && !f.s7rescued && on && !on.ko && on.hp / on.max < (k.rescue.at || .3)) { f.s7rescued = 1; on.hp = Math.min(on.max, on.hp + Math.round(on.max * (k.rescue.heal || 25) / 100)); if (on.s7b) on.s7b = on.s7b.filter(b => !((b.dmg || 0) < 0 || (b.dr || 0) < 0 || (b.taken || 0) > 0)); on.frozen = 0 }
    if (k && f === on && !f.ko && f.s7on === 1) {
      const t = k.team, teamOk = t && side.team.filter(g => g !== f && (g.card.cat || []).some(c => t.tags.includes(c))).length >= (t.n || 2);
      const en = k.entry || {};
      side.ki = Math.min(10, side.ki + (en.ki || 0) + (teamOk ? t.entryKi || 0 : 0));
      if (en.dmg || en.dr) (f.s7b = f.s7b || []).push({ dmg: en.dmg || 0, dr: en.dr || 0, t: en.t || 1 });
      if (en.dodgeNext) f.s7dodgeNext = 1;
      if (en.shield) f.shieldHp = Math.max(f.shieldHp || 0, Math.round(f.max * en.shield / 100));
      if (en.teamShield) for (const g of side.team) if (!g.ko) g.shieldHp = Math.max(g.shieldHp || 0, Math.round(g.max * en.teamShield / 100));
      if (en.teamTags) for (const g of side.team) if (!g.ko && (g.card.cat || []).some(c => en.teamTags.includes(c))) (g.s7b = g.s7b || []).push({ dmg: en.teamDmg || 0, dr: en.teamDr || 0, t: en.t || 2 });
      if (en.teamTag) for (const g of side.team) if (!g.ko && (g.card.cat || []).includes(en.teamTag)) (g.s7b = g.s7b || []).push({ dmg: en.teamDmg || 0, t: en.t || 2 });
    }
  }
}
export function damageTurnGauge(side, fighter, result) {
  if (!side?.turnPve || !fighter || fighter.ko) return;
  let gain = 0;
  if (result.dmg > 0 && fighter.pveIncomingGauge < 20) {
    gain = Math.min(10, 20 - fighter.pveIncomingGauge);
    if (fighter.pe?.s7gauge) gain = Math.round(gain * 1.5);
    if (!S7 && fighter.en) gain = Math.round(gain * (0.6 + fighter.en / 200));
    fighter.pveIncomingGauge += gain;
  }
  if (/DODG|ERASED/.test(result.miss || '') && !fighter.pveDodgeGauge && (fighter.pe?.uiEnergy || fighter.pe?.muiCounter)) {
    gain += 10;
    fighter.pveDodgeGauge = true;
  }
  fighter.pveGauge = Math.min(100, fighter.pveGauge + gain);
}
// SEVEN STARS arts deck (DBL-style): a 4-card hand drawn from 5 Strike / 4 Blast / 2 Special.
// Every card played is replaced at once; a Special that was used sits out S7_CD of your turns before it can be drawn again.
export const S7_DECK = { strike: 5, blast: 4, special: 2 }, S7_HAND = 4, S7_CD = 2;
function s7DrawOne(side, rand) {
  if (!side.s7pile || !side.s7pile.length) {
    const left = { ...S7_DECK };
    for (const c of side.s7hand) left[c]--;
    left.special -= (side.s7cd || []).length;
    side.s7pile = [];
    for (const [k, v] of Object.entries(left)) for (let i = 0; i < v; i++) side.s7pile.push(k);
    for (let i = side.s7pile.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [side.s7pile[i], side.s7pile[j]] = [side.s7pile[j], side.s7pile[i]]; }
    if (!side.s7pile.length) side.s7pile.push('strike');
  }
  // a Special still cooling down goes back under the pile
  let c = side.s7pile.shift(), tries = 0;
  while (c === 'special' && (side.s7cd || []).length >= S7_DECK.special && tries++ < 12) { side.s7pile.push(c); c = side.s7pile.shift(); }
  return c;
}
export function s7PlayedCard(side, art) {
  if (!side.s7hand) return;
  const i = side.s7hand.indexOf(art); if (i < 0) return;
  side.s7hand.splice(i, 1);
  if (art === 'special') (side.s7cd = side.s7cd || []).push(S7_CD);
}
export function s7TickCooldowns(side) { if (side.s7cd) side.s7cd = side.s7cd.map(t => t - 1).filter(t => t > 0); }
export function fixedTurnHand(side, arts, rememberGuard = false, rand = Math.random) {
  if (!side.pveItems) side.pveItems = { ...(side.deck || {}) };
  const items = Object.keys(side.pveItems).filter(key => side.pveItems[key] > 0 && arts[key]?.item && key !== 'deathnote');
  if (!S7) { side.hand = ['strike', 'blast', 'special', ...(rememberGuard ? ['guard'] : []), ...items]; return; }
  if (!side.s7hand) side.s7hand = [];
  while (side.s7hand.length < S7_HAND) side.s7hand.push(s7DrawOne(side, rand));
  side.hand = [...side.s7hand, ...(rememberGuard ? ['guard'] : []), ...items];
}
export function preserveRunHp(side, original) {
  if (!side.turnPve || !original) return side.team.map(f => f.ko ? 0 : Math.min(1, f.hp / f.max));
  const hp = original.slice();
  for (const f of side.team) hp[f.pveSourceIndex] = f.ko ? 0 : Math.min(1, f.hp / f.max);
  return hp;
}
export function baselineTurnEnemies(side, stage) {
  const chapter = Number(stage.transfer?.chapter || 1);
  const floor = Number(stage.pveFloor || stage.n || 1);
  const progress = Math.min(1, Math.max(0, (floor - 1) / 12));
  const solo = side.team.length === 1;
  const hpBoost = (solo ? 2 : 1.12) + progress * .35 + Math.min(.35, Math.max(0, chapter - 1) * .06);
  for (const f of side.team) {
    const base = f.pveBase;
    f.max = f.hp = Math.round(base.max * hpBoost);
    f.pwr = Math.round(base.pwr * (1 + progress * .10));
    f.ki = Math.round(base.ki * (1 + progress * .10));
    f.def = Math.round(base.def * (1 + progress * .06));
    f.newGenIncomingHitCap = null;
    f.ngEnrage = false;
    if (stage.rules?.dmg) f.pe.dmg -= stage.rules.dmg;
  }
  side.campaignDamage = 1;
  return { hp: 1, damage: 1, scoreBoss: !!stage.boss, phase: false };
}
export function choosePveLineup(cards, stage, context, proceed) {
  const { h, cardImg } = context;
  const overlay = h('div', 'pve-lineup-overlay');
  const box = h('section', 'pve-lineup-box');
  const title = h('h2', '', 'CHOOSE YOUR THREE');
  const text = h('p', '', 'Pick your lineup in order. The first fighter leads. Gear, levels and diamonds count for the selected three.');
  const grid = h('div', 'pve-lineup-grid');
  const status = h('p', 'pve-lineup-status');
  const actions = h('div', 'pve-lineup-actions');
  const start = h('button', 'btn gold', 'START BATTLE');
  const cancel = h('button', 'btn dark', 'CANCEL');
  const required = new Set();
  if (stage.storyTeam || stage.rival || stage.rivalry || stage.lockedKit) required.add(0);
  const carrier = stage.transfer?.data?.carrier;
  if (carrier) { const i = cards.findIndex(c => c.id === carrier); if (i >= 0) required.add(i); }
  const available = i => stage.crucible?.hp?.[i] !== 0 && stage.draft?.hp?.[i] !== 0;
  const selected = [...required].filter(available);
  for (let i = 0; i < cards.length && selected.length < 3; i++) if (available(i) && !selected.includes(i)) selected.push(i);
  const buttons = cards.map((card, i) => {
    const b = h('button', 'pve-lineup-card');
    b.type = 'button';
    b.append(cardImg(typeof window !== 'undefined' && window.AUT_NEXT ? { ...card, noGrade: true } : card, typeof window !== 'undefined' && window.AUT_NEXT ? 300 : 200));
    b.append(h('strong', '', card.name));
    b.append(h('small', '', card.ver || card.role));
    const badge = h('span', 'pve-lineup-order');
    b.append(badge);
    b.disabled = !available(i);
    b.onclick = () => {
      if (required.has(i)) return;
      const index = selected.indexOf(i);
      if (index >= 0) selected.splice(index, 1);
      else if (selected.length < 3) selected.push(i);
      else { status.textContent = 'Deselect a fighter before choosing another.'; return; }
      update();
    };
    grid.append(b);
    return { b, badge };
  });
  const count = Math.min(3, cards.filter((_, i) => available(i)).length);
  function update() {
    buttons.forEach(({ b, badge }, i) => {
      const index = selected.indexOf(i);
      b.classList.toggle('selected', index >= 0);
      b.setAttribute('aria-pressed', String(index >= 0));
      badge.textContent = index === 0 ? 'LEADER' : index >= 0 ? String(index + 1) : required.has(i) ? 'REQUIRED' : '';
    });
    status.textContent = selected.length + ' / ' + count + ' selected · only this lineup contributes team bonuses.';
    start.disabled = selected.length !== count || !count;
  }
  start.onclick = () => { if (start.disabled) return; overlay.remove(); proceed(selected.slice()); };
  cancel.onclick = () => overlay.remove();
  actions.append(cancel, start);box.append(title, text, grid, status, actions);overlay.append(box);document.body.append(overlay);update();
}

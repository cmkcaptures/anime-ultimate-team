// AUT Next has its own state, rules and roster. No imports from the original game.
export const ROSTER = [
  { id: "goku_ss", sheet: 12, approved: true, name: "Goku", form: "Saiyan Saga", series: "Dragon Ball", tags: ["Saiyan", "Earth"], hp: 4800, strike: 480, special: 880, ultimate: 1650, specialHits: 3, color: "#ff9a3a", role: "Burst · Kaioken", specialName: "Kaioken Rush", ultimateName: "Kamehameha", description: "KAIOKEN (free action): for 2 of your turns +25% damage and +10% dodge, but loses 6% max HP at the start of each of your turns. 2-turn recovery after. Ultimate during Kaioken becomes Kaioken ×4 Kamehameha (2,100) and ends Kaioken. Leader: Earth fighters +5% damage." },
  { id: "vegeta_ss", sheet: 12, approved: true, name: "Vegeta", form: "Saiyan Saga", series: "Dragon Ball", tags: ["Saiyan"], hp: 4700, strike: 500, special: 920, ultimate: 1700, specialHits: 5, color: "#9b6bff", role: "Pressure · Pride", specialName: "Rapid Ki Barrage", ultimateName: "Galick Gun", description: "PRIDE: every hit he takes gives +4% damage (max +20%), resets on switch-out. ELITE WARRIOR: below 35% HP Galick Gun costs 4 Energy. SCOUTER: reads the enemy gauge. Leader: Saiyans +5% damage." },
  { id: "piccolo_ss", sheet: 12, approved: true, name: "Piccolo", form: "Saiyan Saga", series: "Dragon Ball", tags: ["Earth"], hp: 5200, strike: 450, special: 850, ultimate: 1600, color: "#8fe36a", role: "Anchor · Mentor", specialName: "Masenko", ultimateName: "Special Beam Cannon", description: "REGENERATION: heals 5% max HP at the start of each of your turns while active. Special Beam Cannon can't be dodged. MENTOR: when switched out, the incoming fighter gains +15% gauge. Leader: all selected fighters +8% HP." },
  {
    id: "natsu",
    name: "Natsu",
    form: "Dragon Force",
    series: "Fairy Tail",
    hp: 5100,
    strike: 500,
    special: 900,
    ultimate: 1650,
    color: "#f1955a",
    role: "Burn & sustain",
    approved: true,
    specialName: "Fire Dragon’s Roar",
    ultimateName: "Crimson Lotus · Fire Dragon’s Fist",
    description:
      "Attacks burn for 125 damage over two enemy turns. Specials and Ultimates heal 5% HP. Transform after three attacking turns.",
  },
  {
    id: "goku",
    name: "Goku",
    form: "Ultra Instinct",
    series: "Dragon Ball",
    hp: 4500,
    strike: 450,
    special: 800,
    ultimate: 1700,
    color: "#b6d7f1",
    role: "Chance-based evasion",
    approved: true,
    specialName: "Instinct rush",
    ultimateName: "Supreme Kamehameha",
    description:
      "40% dodge per hit. First dodge each enemy turn gives 10% gauge. Special raises dodge to 60% for the next enemy turn.",
  },
  {
    id: "gogeta",
    name: "Gogeta",
    form: "Super Saiyan 4",
    series: "Dragon Ball",
    hp: 5000,
    strike: 500,
    special: 900,
    ultimate: 1700,
    color: "#e78f8b",
    role: "Practice fighter",
    specialName: "Rush attack",
    ultimateName: "Big Bang Kamehameha ×100",
    description:
      "Practice kit while this character is designed. Uses baseline attacks and the shared Energy and gauge rules.",
  },
  {
    id: "luffy",
    name: "Luffy",
    form: "Gear 5",
    series: "One Piece",
    hp: 5000,
    strike: 500,
    special: 900,
    ultimate: 1700,
    color: "#d8c8e5",
    role: "Practice fighter",
    specialName: "Rubber strike",
    ultimateName: "Giant fist",
    description:
      "Practice kit while this character is designed. Uses baseline attacks and the shared Energy and gauge rules.",
  },
  {
    id: "boruto",
    name: "Boruto",
    form: "Two Blue Vortex",
    series: "Boruto",
    hp: 5000,
    strike: 500,
    special: 900,
    ultimate: 1700,
    color: "#9ebcda",
    role: "Practice fighter",
    specialName: "Sword rush",
    ultimateName: "Rasengan",
    description:
      "Practice kit while this character is designed. Uses baseline attacks and the shared Energy and gauge rules.",
  },
  {
    id: "gon",
    name: "Gon",
    form: "Adult transformation",
    series: "Hunter × Hunter",
    hp: 5000,
    strike: 500,
    special: 900,
    ultimate: 1700,
    color: "#b2c28a",
    role: "Practice fighter",
    specialName: "Heavy strike",
    ultimateName: "Jajanken · Rock",
    description:
      "Practice kit while this character is designed. Uses baseline attacks and the shared Energy and gauge rules.",
  },
];
export const RULES = { energyStart: 4, energyMax: 8, energyPerTurn: 3, cost: { strike: 1, special: 3, ultimate: 5 }, gauge: { strike: 15, special: 25 }, comboStep: 0.05 }
export function createBattle(ids, random = Math.random) {
  if (
    ids.length !== 3 ||
    new Set(ids).size !== 3 ||
    ids.some((id) => !ROSTER.some((c) => c.id === id))
  )
    throw Error("Choose three different fighters.");
  const make = (id) => ({
    ...ROSTER.find((c) => c.id === id),
    max: ROSTER.find((c) => c.id === id).hp,
    hp: ROSTER.find((c) => c.id === id).hp,
    gauge: 0,
    burn: 0,
    burnTurns: 0,
    attacks: 0,
    transformed: false,
    dodgeBoost: false,
    returnAt: 0,
    kaioken: 0,
    kaiokenCD: 0,
    pride: 0,
    dmgMul: 1,
  });
  const state = {
    phase: "player",
    turn: 1,
    energy: RULES.energyStart,
    enemyEnergy: RULES.energyStart,
    combo: 0,
    enemyCombo: 0,
    ultUsed: false,
    enemyUltUsed: false,
    enemyTurns: 0,
    active: 0,
    enemyActive: 0,
    team: ids.map(make),
    enemies: (ids.some((i) => ["gogeta", "boruto", "gon"].includes(i)) ? ["goku_ss", "vegeta_ss", "piccolo_ss"].filter((i) => !ids.includes(i)).concat(["natsu", "luffy"]).slice(0, 3) : ["gogeta", "boruto", "gon"]).map(make),
    switched: false,
    events: [],
    winner: null,
  };
  if (ids[0] === "natsu")
    for (const f of state.team)
      if (f.series === "Fairy Tail") {
        f.max = Math.round(f.max * 1.05);
        f.hp = f.max;
      }
  const leader = (team) => {
    const L = team[0]?.id, has = (f, t) => (f.tags || []).includes(t);
    for (const f of team) {
      if (L === "goku_ss" && has(f, "Earth")) f.dmgMul *= 1.05;
      if (L === "vegeta_ss" && has(f, "Saiyan")) f.dmgMul *= 1.05;
      if (L === "piccolo_ss") { f.max = Math.round(f.max * 1.08); f.hp = f.max; }
    }
  };
  leader(state.team); leader(state.enemies);
  const add = (text) => {
    state.events.unshift(text);
    state.events.length = Math.min(30, state.events.length);
  };
  const living = (team) => team.some((f) => f.hp > 0);
  function endCheck() {
    if (!living(state.enemies)) {
      state.phase = "ended";
      state.winner = "player";
      add("VICTORY · All three opponents defeated.");
      return true;
    }
    if (!living(state.team)) {
      state.phase = "ended";
      state.winner = "enemy";
      add("DEFEAT · Your lineup has fallen.");
      return true;
    }
    return false;
  }
  function activeEnemy() {
    if (state.enemies[state.enemyActive].hp <= 0) {
      state.enemyActive = state.enemies.findIndex((f) => f.hp > 0);
      if (state.enemyActive >= 0)
        add(state.enemies[state.enemyActive].name + " enters the battle.");
    }
  }
  function turnStart(team, active) {
    for (const f of team) if (f.kaiokenCD > 0 && !f.kaioken) f.kaiokenCD--;
    const f = team[active];
    if (!f || f.hp <= 0) return;
    if (f.id === "piccolo_ss") { const h = Math.min(f.max - f.hp, Math.round(f.max * 0.05)); if (h > 0) { f.hp += h; f.regen = h; f.regenAt = Date.now(); add("Piccolo regenerates " + h + " HP."); } }
    if (f.kaioken > 0) { const cost = Math.min(f.hp - 1, Math.round(f.max * 0.06)); f.hp -= cost; f.kaioken--; add("Kaioken strains Goku · −" + cost + " HP."); if (!f.kaioken) { f.kaiokenCD = 2; add("Kaioken fades. Goku needs 2 turns to recover."); } }
  }
  state.turnStart = turnStart;
  function nextPlayer() {
    state.turn++;
    state.energy = Math.min(RULES.energyMax, state.energy + RULES.energyPerTurn);
    state.switched = false;
    state.combo = 0;
    state.ultUsed = false;
    turnStart(state.team, state.active);
    state.phase = state.team[state.active].hp > 0 ? "player" : "replace";
  }
  function strike(side, kind) {
    const player = side === "player",
      a = (player ? state.team : state.enemies)[
        player ? state.active : state.enemyActive
      ],
      d = (player ? state.enemies : state.team)[
        player ? state.enemyActive : state.active
      ];
    const key = player ? "energy" : "enemyEnergy",
      cost = RULES.cost[kind] - (kind === "ultimate" && a && a.id === "vegeta_ss" && a.hp / a.max < 0.35 ? 1 : 0), comboKey = player ? "combo" : "enemyCombo", ultKey = player ? "ultUsed" : "enemyUltUsed";
    if (
      !a ||
      a.hp <= 0 ||
      !d ||
      d.hp <= 0 ||
      state[key] < cost ||
      (kind === "ultimate" && (a.gauge < 100 || state[ultKey]))
    )
      return null;
    state[key] -= cost;
    if (kind === "ultimate") { a.gauge = 0; state[ultKey] = true; }
    else a.gauge = Math.min(100, a.gauge + RULES.gauge[kind]);
    const comboMult = 1 + RULES.comboStep * state[comboKey];
    state[comboKey]++;
    let potency = a[kind];
    if (a.id === "natsu" && a.transformed)
      potency = { strike: 550, special: 1000, ultimate: 1950 }[kind];
    let x4 = false;
    if (a.kaioken > 0) { if (kind === "ultimate") { potency = 2100; x4 = true; a.kaioken = 0; a.kaiokenCD = 2; } else potency *= 1.25; }
    potency *= (1 + (a.pride || 0) / 100) * (a.dmgMul || 1);
    const hits = kind === "ultimate" ? (a.id === "piccolo_ss" ? 1 : 3) : kind === "special" ? (a.specialHits || 1) : 1,
      total = Math.round(potency * comboMult),
      results = [];
    let gaugeEarned = 0,
      dodgeReward = false,
      landed = false;
    for (let i = 0; i < hits && d.hp > 0; i++) {
      let chance = d.id === "goku" ? (d.dodgeBoost ? 0.6 : 0.4) : 0;
      if (d.kaioken > 0) chance += 0.1;
      if (a.id === "piccolo_ss" && kind === "ultimate") chance = 0;
      const dodged = chance > 0 && random() < chance;
      if (dodged) {
        results.push({ dodged: true, damage: 0 });
        if (!dodgeReward) {
          d.gauge = Math.min(100, d.gauge + 10);
          dodgeReward = true;
        }
        continue;
      }
      const amount = Math.floor(total / hits) + (i < total % hits ? 1 : 0),
        taken = Math.min(d.hp, amount);
      d.hp -= taken;
      if (d.id === "vegeta_ss" && d.hp > 0 && d.pride < 20) d.pride += 4;
      results.push({ dodged: false, damage: taken });
      landed = true;
      if (gaugeEarned < 20) {
        d.gauge = Math.min(100, d.gauge + 10);
        gaugeEarned += 10;
      }
    }
    a.attacks++;
    if (a.id === "natsu" && landed && d.id !== "natsu") {
      d.burn = a.transformed ? 175 : 125;
      d.burnTurns = 2;
    }
    if (a.id === "natsu" && landed && kind !== "strike") {
      a.hp = Math.min(a.max, a.hp + Math.round(a.max * 0.05));
    }
    if (a.id === "goku" && kind === "special") a.dodgeBoost = true;
    d.dodgeBoost = false;
    const dealt = results.reduce((n, r) => n + r.damage, 0),
      dodges = results.filter((r) => r.dodged).length;
    add(
      a.name +
        " · " +
        (kind === "strike"
          ? "Strike"
          : kind === "special"
            ? a.specialName
            : a.id === "natsu" && a.transformed
              ? "Flames of Destruction"
              : a.ultimateName) +
        " · " +
        dealt.toLocaleString() +
        " damage" + (comboMult > 1 ? " · combo ×" + state[comboKey] : "") +
        (dodges ? " · " + dodges + " dodged" : ""),
    );
    if (d.hp <= 0) add(d.name + " was KO’d. Remaining hits stop.");
    return {
      side,
      kind,
      attacker: a.id,
      target: d.id,
      results,
      damage: dealt,
      combo: state[comboKey],
      x4,
      kaioken: a.kaioken > 0 || x4,
      ko: d.hp <= 0,
      transformed: a.transformed,
    };
  }
  return {
    state,
    attack(kind) {
      if (
        state.phase !== "player" ||
        !["strike", "special", "ultimate"].includes(kind)
      )
        return null;
      const result = strike("player", kind);
      if (!result) return null;
      state.phase = "resolving";
      return result;
    },
    canAct() {
      if (state.phase !== "player") return false;
      return state.energy >= RULES.cost.strike;
    },
    finishPlayer() {
      if (state.phase !== "resolving") return;
      if (endCheck()) return;
      activeEnemy();
      state.phase = "player";
    },
    endTurn() {
      if (state.phase !== "player") return;
      if (endCheck()) return;
      activeEnemy();
      // Burn expires on the affected side's turns, including while on the bench.
      for (const f of state.enemies)
        if (f.hp > 0 && f.burnTurns > 0) {
          f.hp = Math.max(0, f.hp - f.burn);
          f.burnTurns--;
          add(f.name + " takes " + f.burn + " Burn damage.");
        }
      if (endCheck()) return;
      activeEnemy();
      if (state.enemyTurns++ > 0)
        state.enemyEnergy = Math.min(RULES.energyMax, state.enemyEnergy + RULES.energyPerTurn);
      state.enemyCombo = 0;
      state.enemyUltUsed = false;
      turnStart(state.enemies, state.enemyActive);
      state.phase = "enemy";
    },
    enemyIntent() {
      const f = state.enemies[state.enemyActive];
      if (!f) return null;
      if (f.gauge >= 100 && !state.enemyUltUsed && state.enemyEnergy >= RULES.cost.ultimate) return "ultimate";
      if (f.gauge >= 75 && !state.enemyUltUsed && state.enemyEnergy < RULES.cost.ultimate + RULES.cost.strike) return state.enemyEnergy >= RULES.cost.strike && state.enemyEnergy - RULES.cost.strike >= RULES.cost.ultimate ? "strike" : null;
      if (state.enemyEnergy >= RULES.cost.special) return "special";
      if (state.enemyEnergy >= RULES.cost.strike) return "strike";
      return null;
    },
    enemyAttack() {
      if (state.phase !== "enemy") return null;
      const intent = this.enemyIntent();
      if (!intent) return null;
      const result = strike("enemy", intent);
      if (result) state.phase = "enemy-resolving";
      return result;
    },
    enemyContinue() {
      if (state.phase !== "enemy-resolving") return false;
      if (endCheck()) return false;
      state.phase = "enemy";
      return state.team[state.active].hp > 0 && !!this.enemyIntent();
    },
    finishEnemy() {
      if (state.phase !== "enemy-resolving" && state.phase !== "enemy") return;
      if (endCheck()) return;
      for (const f of state.team)
        if (f.hp > 0 && f.burnTurns > 0) {
          f.hp = Math.max(0, f.hp - f.burn);
          f.burnTurns--;
          add(f.name + " takes " + f.burn + " Burn damage.");
        }
      if (endCheck()) return;
      nextPlayer();
    },
    switchTo(index) {
      const forced = state.phase === "replace";
      if (!forced && (state.phase !== "player" || state.switched)) return false;
      const next = state.team[index];
      if (
        !next ||
        next.hp <= 0 ||
        index === state.active ||
        (!forced && next.returnAt > state.turn)
      )
        return false;
      const outgoing = state.team[state.active];
      if (!forced) outgoing.returnAt = state.turn + 3;
    if (outgoing.id === "vegeta_ss") outgoing.pride = 0;
    if (outgoing.id === "piccolo_ss" && outgoing.hp > 0) { next.gauge = Math.min(100, next.gauge + 15); next.mentored = Date.now(); add("Mentor · " + next.name + " gains 15% gauge."); }
      state.active = index;
      state.switched = true;
      state.phase = "player";
      add(next.name + " switches in" + (forced ? " after a KO." : "."));
      return true;
    },
    kaioken() {
      const f = state.team[state.active];
      if (state.phase !== "player" || f.id !== "goku_ss" || f.kaioken > 0 || f.kaiokenCD > 0) return false;
      f.kaioken = 2; f.kaiokenAt = Date.now();
      add("KAIOKEN! Goku's power surges · +25% damage, +10% dodge.");
      return true;
    },
    transform() {
      const f = state.team[state.active];
      if (
        state.phase !== "player" ||
        f.id !== "natsu" ||
        f.transformed ||
        f.attacks < 3
      )
        return false;
      f.transformed = true;
      add("Natsu awakens E.N.D. · attack still available.");
      return true;
    },
  };
}

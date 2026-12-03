import { ROSTER, RULES, createBattle } from "./engine.js?v=next3";
import { createRenderer } from "./renderer.js?v=next3";
const $ = (id) => document.getElementById(id);
let selected = ["goku_ss", "vegeta_ss", "piccolo_ss"],
  battle = null,
  busy = false,
  run = 0;
try {
  const saved = JSON.parse(localStorage.getItem("aut-next-lineup-v2"));
  if (
    Array.isArray(saved) &&
    saved.length === 3 &&
    new Set(saved).size === 3 &&
    saved.every((id) => ROSTER.some((c) => c.id === id))
  )
    selected = saved;
} catch {}
const art = (id) => "assets/" + id + (ROSTER.find((r) => r.id === id)?.sheet === 12 ? "-v2.webp" : "-v1.webp");
const renderer = createRenderer($("scene"), () => battle?.state);
function roster() {
  $("roster").innerHTML = ROSTER.map((c) => {
    const index = selected.indexOf(c.id);
    return `<button class="roster-card ${index >= 0 ? "selected" : ""}" data-id="${c.id}" aria-pressed="${index >= 0}" aria-label="${c.name}, ${c.form}, ${index >= 0 ? "selected" : "choose"}" style="--accent:${c.color}"><div class="portrait"><div class="sprite" style="background-image:url('${art(c.id)}')"></div>${index >= 0 ? '<span class="selection-order">' + (index === 0 ? "LEADER" : index + 1) + "</span>" : ""}<span class="kit-badge">${c.approved ? "" : "PRACTICE KIT"}</span></div><div class="card-info"><strong>${c.name}</strong><small>${c.form}</small><p>${c.role}</p></div></button>`;
  }).join("");
  $("selectionLabel").textContent = selected.length + " / 3 selected";
  $("start").disabled = selected.length !== 3;
  const leader = ROSTER.find((c) => c.id === selected[0]);
  $("leaderInfo").textContent =
    leader?.id === "natsu"
      ? "Natsu leads · Fairy Tail fighters gain 5% HP."
      : leader
        ? leader.name + " leads · Leader kit pending."
        : "Choose your first fighter to lead.";
}
$("roster").onclick = (e) => {
  const button = e.target.closest("[data-id]");
  if (!button) return;
  const id = button.dataset.id,
    index = selected.indexOf(id);
  if (index >= 0) selected.splice(index, 1);
  else if (selected.length < 3) selected.push(id);
  else {
    $("selectionLabel").textContent =
      "Deselect a fighter to change your three.";
    return;
  }
  roster();
};
function persist() {
  try {
    localStorage.setItem("aut-next-lineup-v2", JSON.stringify(selected));
  } catch {}
}
async function start() {
  if (selected.length !== 3) return;
  const generation = ++run;
  renderer.cancel();
  busy = true;
  $("lineup").hidden = true;
  $("battle").hidden = false;
  $("result").close();
  battle = createBattle(selected);
  persist();
  $("message").textContent = "Loading fighters…";
  try {
    await renderer.ready;
  } catch {
    $("message").textContent =
      "A fighter image failed to load. Reload to retry.";
    return;
  }
  if (generation !== run) return;
  busy = false;
  $("message").textContent = "Choose an attack, or switch before acting.";
  render();
}
function leave() {
  run++;
  renderer.cancel();
  battle = null;
  busy = false;
  $("battle").hidden = true;
  $("lineup").hidden = false;
  $("result").close();
  roster();
}
$("start").onclick = start;
$("leave").onclick = leave;
$("reselect").onclick = leave;
$("rematch").onclick = start;
function labels(f) {
  return [
    f.burnTurns > 0 ? "Burn · " + f.burnTurns + " turns" : "",
    f.id === "goku" ? "Dodge " + (f.dodgeBoost ? "60" : "40") + "%" : "",
    f.id === "natsu"
      ? f.transformed
        ? "E.N.D."
        : "Heat " + Math.min(3, f.attacks) + "/3"
      : "",
  ]
    .filter(Boolean)
    .join(" · ");
}
function info(f) {
  return `<div class="name">${f.name}<small>${f.transformed ? "E.N.D." : f.form}</small></div><div class="hpbar"><i style="width:${(f.hp / f.max) * 100}%"></i></div><div class="statsline"><span>${f.hp.toLocaleString()} / ${f.max.toLocaleString()} HP</span><span>${f.gauge}% ULT</span></div><div class="gauge"><i style="width:${f.gauge}%"></i></div><div class="status-labels">${labels(f)}</div>`;
}
function teamButton(f, index, enemy = false) {
  const s = battle.state,
    active = index === (enemy ? s.enemyActive : s.active),
    cooldown = Math.max(0, f.returnAt - s.turn),
    forced = s.phase === "replace";
  const disabled =
    enemy ||
    busy ||
    f.hp <= 0 ||
    active ||
    (!forced && (s.phase !== "player" || s.switched || cooldown > 0));
  return `<button class="team-unit ${active ? "active" : ""} ${f.hp <= 0 ? "ko" : ""}" ${disabled ? "disabled" : ""} data-switch="${index}" aria-label="${enemy ? "Enemy " : ""}${f.name}${active ? ", active" : f.hp <= 0 ? ", KO" : cooldown ? ", available on turn " + f.returnAt : ", switch in"}"><div class="mini" style="background-image:url('${art(f.id)}')"></div><div><strong>${f.name}</strong><small>${f.hp <= 0 ? "KO" : active ? "ACTIVE" : cooldown && !forced ? "Turn " + f.returnAt : Math.round((f.hp / f.max) * 100) + "% HP"}</small><div class="mini-bars"><i style="width:${(f.hp / f.max) * 100}%"></i><i style="width:${f.gauge}%"></i></div></div></button>`;
}
function render() {
  if (!battle) return;
  const s = battle.state,
    f = s.team[s.active],
    enemy = s.enemies[s.enemyActive];
  $("turnLabel").textContent = "TURN " + s.turn;
  $("phaseLabel").textContent =
    s.phase === "replace"
      ? "Choose your fighter"
      : s.phase === "ended"
        ? "Battle complete"
        : s.phase === "enemy" || s.phase === "enemy-resolving"
          ? "Enemy turn"
          : busy
            ? "Resolving…"
            : "Your move";
  $("energy").innerHTML = Array.from(
    { length: RULES.energyMax },
    (_, i) => `<i class="energy-pip ${i < s.energy ? "on" : ""}"></i>`,
  ).join("");
  $("energy").setAttribute("aria-label", s.energy + " of " + RULES.energyMax + " Energy");
  $("playerInfo").innerHTML = info(f);
  if (enemy) $("enemyInfo").innerHTML = info(enemy);
  $("team").innerHTML = s.team.map((f, i) => teamButton(f, i)).join("");
  $("enemyTeam").innerHTML = s.enemies
    .map((f, i) => teamButton(f, i, true))
    .join("");
  $("switchHint").textContent = s.switched
    ? "Switched this turn"
    : "Free · once per turn";
  const allowed = !busy && s.phase === "player";
  $("actions").innerHTML =
    s.phase === "replace"
      ? '<div class="forced">Your active fighter was KO’d. Select a surviving teammate above. Cooldowns are bypassed.</div>'
      : `<button data-move="strike" ${allowed && s.energy >= 1 ? "" : "disabled"}><strong>Strike</strong><small>1 Energy · +15% gauge</small></button><button data-move="special" ${allowed && s.energy >= 3 ? "" : "disabled"}><strong>Special</strong><small>3 Energy · +25% gauge</small></button><button class="ult" data-move="ultimate" ${allowed && s.energy >= 5 && f.gauge >= 100 && !s.ultUsed ? "" : "disabled"}><strong>Ultimate</strong><small>${s.ultUsed ? "Used this turn" : "5 Energy · 100% gauge"}</small></button><button class="endturn" id="endTurn" ${allowed ? "" : "disabled"}><strong>End turn</strong><small>${s.combo ? "Combo ×" + s.combo + " · " : ""}${s.energy} Energy carries over</small></button><button class="transform" id="transform" ${allowed && f.id === "natsu" && !f.transformed && f.attacks >= 3 ? "" : "disabled"}><strong>${f.transformed ? "E.N.D. active" : "Transform"}</strong><small>${f.id === "natsu" ? "3 attacking turns · free action" : "Character-specific mechanic"}</small></button>`;
  const intent = battle.enemyIntent();
  $("intent").textContent = enemy
    ? "Enemy Energy " +
      s.enemyEnergy +
      "/" + RULES.energyMax + " · " +
      (s.phase === "enemy"
        ? "Preparing " + intent
        : "Defeat all three opponents.")
    : "";
  $("log").innerHTML = s.events.map((t) => "<li>" + t + "</li>").join("");
  if (s.phase === "ended" && !$("result").open) {
    $("resultTitle").textContent = s.winner === "player" ? "Victory" : "Defeat";
    $("resultText").textContent =
      s.winner === "player"
        ? "All three opponents defeated in " +
          s.turn +
          " turns. Try another lineup to compare your options."
        : "All three fighters were KO’d. Try switching earlier or saving Energy for a Special.";
    $("result").showModal();
  }
}
$("team").onclick = (e) => {
  const btn = e.target.closest("[data-switch]");
  if (!btn || busy) return;
  if (battle.switchTo(Number(btn.dataset.switch))) {
    $("message").textContent =
      battle.state.team[battle.state.active].name +
      " is active. Choose an attack.";
    render();
  }
};
$("actions").onclick = async (e) => {
  const move = e.target.closest("[data-move]");
  if (move) await attack(move.dataset.move);
  else if (e.target.closest("#endTurn")) await endTurn();
  else if (e.target.closest("#transform") && battle?.transform()) {
    $("message").textContent = "E.N.D. awakened. You can still attack.";
    render();
  }
};
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function attack(kind) {
  if (!battle || busy) return;
  const event = battle.attack(kind);
  if (!event) return;
  busy = true;
  const generation = run;
  $("message").textContent =
    kind === "ultimate"
      ? battle.state.team[battle.state.active].id === "natsu" &&
        battle.state.team[battle.state.active].transformed
        ? "Flames of Destruction"
        : battle.state.team[battle.state.active].ultimateName
      : kind === "special"
        ? battle.state.team[battle.state.active].specialName
        : "Strike";
  render();
  await renderer.play(event);
  if (generation !== run) return;
  battle.finishPlayer();
  busy = false;
  render();
  if (battle.state.phase === "player") {
    if (!battle.canAct()) return endTurn();
    $("message").textContent = (event.combo > 1 ? "Combo ×" + event.combo + "! " : "") + "Keep attacking, or end your turn.";
  }
}
async function endTurn() {
  if (!battle || busy || battle.state.phase !== "player") return;
  busy = true;
  const generation = run;
  battle.endTurn();
  render();
  while (battle.state.phase === "enemy") {
    const enemy = battle.state.enemies[battle.state.enemyActive];
    const intent = battle.enemyIntent();
    if (!intent) break;
    $("message").textContent = enemy.name + " uses " + intent + ".";
    await wait(450);
    if (generation !== run) return;
    const response = battle.enemyAttack();
    if (!response) break;
    render();
    await renderer.play(response);
    if (generation !== run) return;
    if (!battle.enemyContinue()) break;
    render();
  }
  if (battle.state.phase === "enemy" || battle.state.phase === "enemy-resolving") battle.finishEnemy();
  busy = false;
  render();
  if (battle.state.phase !== "ended")
    $("message").textContent =
      battle.state.phase === "replace"
        ? "Choose a surviving fighter to enter."
        : "Your turn · " + battle.state.energy + " Energy. Attack as much as your Energy allows.";
}
$("kitButton").onclick = () => {
  if (!battle) return;
  const f = battle.state.team[battle.state.active];
  $("kitContent").innerHTML =
    `<p class="eyebrow">${f.approved ? "AGREED KIT" : "PRACTICE KIT"}</p><h2>${f.name}</h2><p>${f.description}</p><p>HP ${f.max.toLocaleString()} · Strike ${f.strike} · Special ${f.special} · Ultimate ${f.ultimate}</p>${f.id === "natsu" ? "<p>E.N.D. increases Strike to 550, Special to 1,000, Ultimate to 1,950 and Burn to 175. HP and gauge carry over.</p>" : ""}<p>Switching preserves HP, gauge and transformations.</p>`;
  $("kit").showModal();
};
$("closeKit").onclick = () => $("kit").close();
roster();

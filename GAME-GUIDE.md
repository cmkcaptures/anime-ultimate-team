# Anime Ultimate Team: how the old game works

Written 2026-12-11 after the roster cut, as the starting point for the full rework.
The old game is `index.html?old`. Seven Stars (`/next/`) shares the same engine files but runs its own rules behind `S7` / `NEXT` checks.

## 1. Where things live

| File | What it does |
|---|---|
| `js/engine.js` | Save data, packs, banners, shop, rewards, every progression action (`run({type})`), event data (Campaign, Dead Zones, Story Arcs, Boss, Pass), and the roster cut (`cutAnime`, `refundCut`) |
| `js/battle.js` | The whole fight: fighter stats, damage, arts, Ultimates, switching, kit effects, enemy AI, Auto, and every battle-mode page |
| `js/pve-turns.js` | Turn rules for PvE (energy, one action per turn, switch cooldown) |
| `js/gear.js` | Gear pieces, tiers, sub-stats, who can equip what |
| `js/app.js` | All the non-battle screens (home, cards, team, shop, gear, card detail) |
| `js/cardkit.js` | Draws the card faces |
| `cards-list.json` | Every card: stats, role, kit, leader skill, tags |
| Event files | `transfer-campaign.js`, `last-door.js`, `new-gen-zones.js`, `chronicle.js`, `crucible.js`, `deadzone-rewards.js` |

## 2. A card

Each card in `cards-list.json` has these fields:

- **`r` (rarity):** C, U, R, E, L, M, X. The old game is now L and below only.
- **`ovr`:** the card's overall rating.
- **`st`:** six stats: PWR, SPD, ENG (ki), TEC, DEF, IQ.
- **`role`:** FIGHTER, ASSASSIN, SUPPORT, SHOOTER or TANK.
- **`t` (type):** almost every old card has no type, so it counts as "Aura". That means **type matchups barely do anything in the old game.** The type ring code exists, with a 1.3× bonus and 0.8× penalty, but it isn't used.
- **`pas` (the kit):** has `n` (name), `d` (description) and `e` (the effects the engine reads). There are **216 different effect keys.** The most used:
  - `dmg` and `dr`: damage and damage reduction.
  - `endure`: survive lethal hits at 1 HP.
  - `dodge`.
  - `first`: act first.
  - `drain`: lifesteal.
  - `pierce`: ignore Guard.
  - `teamHeal`.
  - `firstNull`: block the first hit.
  - `crit`, `shield`, `regen`, `spec` (Special damage), `teamDmg`.
  - `nullPassive`: cancel the enemy's passive.
  - `ramp`: damage that grows every turn.
  - `burn`, `exec`: bonus damage on low-HP targets.
  - Plus about 170 one-off character keys (`shinobi`, `batch`, `crew`, `gtForm`, and so on). Many of these have their own hard-coded blocks inside `legacyHit`, which is 600 lines long.
- **`tx`:** the Special and Ultimate text. The engine also reads numbers out of this text with regexes, for things like "150% PWR", "Heal 20% max HP" and "Gain 2 Energy".
- **`mv`:** the Ultimate's name.
- **`lead`:** the leader skill, e.g. `{cats:['OP'], pct:20}`, which gives +20% HP and +10% stats to matching teammates.
- **`aura`, `cat`, `arch`, `faction`:** tags used by team bonuses and tag gear.
- **`tag`:** true for duo cards, which get +600 HP and +18% damage.

## 3. The fight

### Fighter stats (`fighter()`)

- **HP:** `OVR × 40 + DEF × 12`, plus 600 for duo cards, plus gear HP. Then it's multiplied by leader, link and bond bonuses.
- **Card upgrades:** card level, ◆ Limit Break and awakening add on top of these.

### Damage (`legacyHit`)

The core line is:

```
damage = base × (attacker stat / 80) × 100 / (60 + defender DEF × 0.5) × random(0.92–1.08) × crit × type
```

- **Crit chance:** 8% + TEC/1200 + bonuses. A crit is ×1.5.
- **Guard:** blocks 50–75% of the next hit.
- **After that:** hundreds of kit-specific modifiers stack on top.

### Turns (PvE, `pve-turns.js`)

- **Team setup:** pick 3 of your 6. One fighter is active and the other two are on the bench.
- **Energy:** start at 3, cap 6, and you get **one action per turn**.
- **Switching:** a fighter you switch out can't come back for 2 full turns.
- **Ultimate gauge:** each fighter has their own. It fills from dealing and taking damage, and costs 4 Energy to fire at 100%.
- **Live PvP:** uses the older rules, with multiple actions per turn.

### Arts: the hand of cards you play (`ARTS`)

- **Core arts:**

  | Art | What it does |
  |---|---|
  | Strike | PWR attack |
  | Blast | ENG attack |
  | Guard | Blocks 50–75% of the next hit |
  | Special | The fighter's signature move, using the card's % |
  | Burst | Spends all Energy on one big hit |

- **Tactics:** Power Charge, Energy Link, Recover and Cleanse.
- **Items:** Senzu, Magic Cylinder, Rumble Ball, Cursed Finger, Death Note, Hogyoku, Rainbow Wing, Sealing Scroll, Infinite Void, Toon Force, Izanagi and Time Magic Clock.
  - Several of these come from series we just cut: Death Note, Toon Force, Magic Cylinder, Rainbow Wing and Time Magic Clock.
- **Role and drawing:** a fighter's role changes which arts get drawn. Tanks and supports get more Guard, and shooters and supports get more Blast.

### Bench passives (`PASSIVE`)

Each benched fighter gives the active fighter a small bonus based on their role:

| Role | Bonus | Cap |
|---|---|---|
| Support | Heal 4% | 12% |
| Tank | 6% damage reduction | 18% |
| Assassin | +4% crit | 12% |
| Fighter | +3% damage | 12% |
| Shooter | +5% gauge | 15% |

### Team bonuses (`applySquadBond`, `applyMultiverse`, `applyAuras`, `applyLinks`, `applyLeader`)

- **Leader skill:** from the card in slot 1.
- **Links:** bonuses between neighbouring cards that share a link.
- **Auras:** bonuses from shared aura tags.
- **Squad Bond:** 4–6 cards sharing a tag give damage reduction, regen and a KO save for the leader.
- **Multiverse:** a bonus for having 3+ different series.
- **Same-series synergy.**

## 4. AI

### Enemy AI (`planTurn` by difficulty level, `planPveTurn` for PvE)

- **Level 1–2 (dumb):**
  - Fires the Ultimate when full (70% of the time at level 1).
  - Otherwise plays the strongest card it can afford.
- **Level 3+ (smart):**
  - Switches in a fighter with type advantage, or rescues a fighter below 22% HP.
- **Level 5 (`smartTurn`):**
  - Scores bench fighters on matchup, HP and stats before switching.
  - Fires the Ultimate only when it kills, the target isn't guarding, or the enemy Ultimate is close.
  - Estimates damage for each card (`estHit`, `estArt`) and plays the best one.
- **PvE planner (`planPveTurn`):**
  - Switches out below 25% HP.
  - Senzus below 35% HP.
  - Fires the Ultimate at full gauge with 4+ Energy.
  - Otherwise plays the best attack.
- **Weakness:** none of these levels plan ahead.

### Auto (the AUTO button)

- Runs the same AI on your side at level 5 (`planTurn(B, 5, 'you')`), so Auto plays as well as the hardest enemy.

## 5. Progression and economy

- **Currency:**
  - Coins.
  - ◆ Shards: you get them from duplicates and refunds, and spend them crafting cards at `SHARD_COST` by rarity.
  - Pack Points.
  - Tickets.
- **Packs:**
  - Bronze, Silver, Gold, Jumbo, Lightning and Premium Drop.
  - One pack per anime.
  - Odds: C 48%, U 30%, R 14%, E 5.6%, L 1.9%, M 0.42%, X 0.08%.
- **Other ways to earn:**
  - Limited banners.
  - A daily shop.
  - A gacha machine (1,000 coins a spin).
  - Squad-building challenges (SBCs) that trade cards for rewards.
  - Daily login and login streaks.
  - Missions.
  - Achievements.
  - A 50-tier Season Pass (300 XP per tier, 25,000-coin premium).
- **Card upgrades:**
  - **Level:** Training raises a card to Lv 100 using coins or tickets.
  - **Limit Break (◆ diamonds):** each duplicate adds one diamond, from 3 up to 7.
  - **Awaken (★1–5):** spends spare duplicates.
  - **Ascension:** a new kit for selected cards at 7◆.
  - **Evolve:** turns a card into a higher-rarity version of the same character, using spare copies plus shards.
  - **Fusion:** any "A & B" card, or Gogeta/Vegito from Goku + Vegeta, can be fused from a spare copy of each half plus shards. There's no hand-written recipe list; recipes are built automatically from card names.
  - **Mastery:** a card earns XP by being used, with rewards at each level.
- **Gear:**
  - **Tiers:** Bronze has 1 sub-stat, Silver 2, Gold 3, and Unique 3. Unique gear is locked to one card.
  - **Sub-stats:** damage, damage reduction, crit, Special damage, Strike damage, and duo-card damage and damage reduction.
  - **Upgrades:** coins upgrade gear to +10.
  - **Reforge and salvage:** reforge re-rolls the sub-stats, and salvage breaks a piece down for gear shards.
  - **Tag gear:** only works on fighters with a certain series, faction or aura tag.
  - **Rarity limits:** Gold needs a Legendary or higher fighter, and Silver needs Epic or higher.
  - **Where it drops:** Dead Zones, the Crucible and the Daily Boss.

## 6. Events and modes

**Enabled** (`MODES_ON`):

| Mode | What it is | Notes |
|---|---|---|
| Campaign | 6 story chapters across Naruto, Bleach, One Piece, JJK, Dragon Ball and MHA | Missions have goals like half HP, escort, survive, or advance the seal |
| Dead Zones | Hard boss gauntlets with briefings | Enemies never heal. Clearing one unlocks a reward card |
| Story Arcs | Play through key fights as the characters, with a reward card per arc | 4 arcs are now empty, showing "New chapters coming" |
| Chronicle Break | Branching "what if" moments with multiple endings | |
| The Crucible | One long run with HP and KOs carrying over; items only between stages | |
| Daily Boss | A boss with a damage-tier reward ladder | |
| Live PvP | Real-time PvP | Uses the older multi-action rules |
| Season Pass | | |

- **Paused:** Tower, Ranked, Raid, Rift, Villain Campaign, Clan War, Draft Gauntlet, and the weekly anime event.

## 7. Problems found while studying (not fixed yet)

1. **Weekly event rotation (`EVENT_ANIME`)** still includes cut anime: JoJo, Fairy Tail and Fire Force. Those weeks would have no cards.
2. **Anime packs:** the Boruto pack, and any pack for a cut anime, still exist and would contain nothing.
3. **Item arts and gear named after cut series:** Death Note, Toon Force, Magic Cylinder, Rainbow Wing, Time Magic Clock and the Poké-style items still exist.
4. **Kits live in two places:** the `pas.e` keys and regexes over the `tx` text. A rework should use one structured format.
5. **Hard-coded kit logic:** 216 effect keys, many with one-off code in `legacyHit`. That is the main thing to simplify in the rework.
6. **Types:** almost no old card has a type, so the type ring does nothing in the old game.

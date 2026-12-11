# Kit rework: research + proposal (draft for Mickel)

Written 2026-12-11. Nothing is built yet. This is the plan we agree on first.

## 1. What the big games do

### Dragon Ball Legends (studied: ULTRA SSGSS Gogeta)
- **Kit parts:**
  - Main Ability: a big one-time button, unlocked after 25 timer counts. It heals, restores Ki, and draws the Ultimate.
  - Ultra/Leader Ability: a bonus if he's leader, or smaller bonuses for each teammate with the same tag.
  - Unique Ability 1: always-on stats, plus more stats at 30 and 60 timer counts (it gets stronger as the fight goes on).
  - Unique Ability 2: a counter mechanic. He builds his own gauge when hit; when it's full he auto-counters Blasts up to 3 times.
  - Special Move, Special Skill, Ultimate: each deals damage plus 2–4 riders, like "+30% Special damage for 3 counts" or "cancel enemy buffs".
  - Z-Ability: a team buff for his tag, which improves with duplicates.
- **Takeaways:**
  1. Kits ramp over time ("from turn 3 / after 60 counts").
  2. Every unit has one signature gimmick (counters, gauge, revive).
  3. Tags drive team building.
  4. Kits are very long, and that length is the bad part.

### Dokkan Battle (studied: LR Super Saiyan Rosé Goku Black)
- **Kit parts:**
  - Leader Skill: category-based stats (+170%).
  - Passive: grouped by trigger headings. The structure is the good part:
    - Basic effects: always on.
    - On entry turn: guards all attacks.
    - Per ally of this category: 6% damage reduction, max 30%.
    - Before attacking.
    - For every attack performed: +30% Attack & Defence.
    - After receiving an attack: allies get Ki +2.
    - Every 5 attacks: an extra Super Attack.
  - Super Attack: damage plus one rider (+Attack & Defence for 1 turn).
  - Active Skill / Standby / Domain: a once-only big moment that unlocks on turn 4–6. A Domain changes the battlefield for 4 turns and buffs one category.
- **Takeaways:**
  1. Kit text is organised by **when** it triggers. That's very readable.
  2. A once-per-battle "big moment" that unlocks after a few turns.
  3. Stacking that rewards keeping a unit in.

### One Piece Treasure Cruise
- **Kit parts:**
  - Captain Ability: one team-wide rule, e.g. "4x Attack if you hit Good→Great→Perfect".
  - Special: one powerful button on a **cooldown** (turns), which you charge up over the fight.
  - Sailor Ability: a small always-on perk.
  - Limit Break potentials: small extras unlocked by investment (Critical Hit, Pinch Healing).
  - Newer units add: Super Type, Support (another unit lends its abilities), Super Swap / Switch effects.
- **Takeaways:**
  1. Specials work on cooldowns.
  2. Each unit has a clear **job** (damage, heal, delay, buff removal).
  3. Investment unlocks small, readable perks, not more kit text.

### Yu-Gi-Oh (Master Duel / Duel Links; studied: the Mysterune archetype)
- **How effects are written:**
  - "Once per turn" hard limits on almost every effect.
  - A **trigger → cost → effect** pattern: "If summoned: discard 1 → add a card".
  - Quick Effects that react on the opponent's turn: "when targeted, negate it".
  - Archetype support: cards only help their own family.
  - Floating: the card does something when it's destroyed.
- **Takeaways:**
  1. Short, exact wording.
  2. Hard limits stop abuse.
  3. Reactive effects make the opponent's turn matter.
  4. Family synergy.

## 2. What we take from them
1. **A kit is organised by trigger,** like Dokkan, not as a paragraph.
2. **One clear job per card,** like OPTC.
3. **One signature gimmick plus one big moment,** like DBL and Dokkan. Never ten of them.
4. **Short, exact wording with hard limits,** like Yu-Gi-Oh: "once per battle", "up to 3 times".
5. **One shared effect library** (about 25 effects) replaces the current 216 one-off effect keys. Every kit is built from it, so the engine has no per-character code.

## 3. The 4 stats (replacing PWR/SPD/ENG/TEC/DEF/IQ)

| Stat | What it does in battle |
|---|---|
| **Power** | All damage you deal: Strike, Blast, Special, Ultimate |
| **Speed** | Who acts first when both sides are fresh, plus your dodge chance and crit chance (Technique gets folded in here) |
| **Energy** | How fast your Ultimate gauge fills and how much Energy you get each turn: the resource stat |
| **Defence** | Damage you take, plus part of your max HP |

- **HP:** comes from the card's rating plus Defence.
- **Removed:** IQ (unused), and Technique, which merges into Speed.
- **Strike vs Blast:** we drop Strike = PWR and Blast = ENG. Both use Power, and Blast costs more but hits harder.

## 4. Grade S kit template (70 cards: rating 88–93)

Every S card gets exactly these parts:

| Part | Rule | Inspired by |
|---|---|---|
| **Role** | One job: Striker / Tank / Support / Disruptor / Finisher | OPTC |
| **Leader skill** | One line: "+X% stats to [tag/series]" | Dokkan / OPTC captain |
| **Passive** | 2–3 lines max, each with a trigger heading: Always · On entry · Every attack · When hit · From turn 3 · Below 50% HP | Dokkan |
| **Special** | Damage + 1 effect | DBL |
| **Ultimate** | Big damage + 1 effect | DBL |
| **Signature** | The one gimmick that makes the character feel like themselves, with a hard limit (once per battle / up to 3 times) | DBL unique / Dokkan active / YGO |

### Example: Zoro (Asura), Finisher
- **Leader:** One Piece allies +20% stats.
- **Passive:**
  - **Always:** +15% damage.
  - **Every attack:** +5% Power, stacking up to 5 times.
- **Special:** Heavy damage, and ignores Guard.
- **Ultimate:** Massive damage, +50% against enemies below 40% HP.
- **Signature (once per battle):** *Asura*. The first time he would be KO'd, he survives at 1 HP and his next attack is a guaranteed crit.

## 5. Questions before I build
1. Do the 4 stat meanings above work, or should Speed do something different (e.g. extra actions)?
2. Should the A/B/C cards be simplified too, with a shorter version (leader + one passive line + Special)?
3. Should the Signature be shown as its own section on the card, so it's easy to spot?
4. Build order: I'd do the stat engine + effect library first, then kits in batches of about 10 (by series), with a sim win-rate check after each batch.

## 6. Locked kits

Format: Leader · Passive · Special · Ultimate · Signature (only if it fits).

### Batch 1: Dragon Ball (locked 2026-12-11)

**Goten & Trunks: Super Saiyan Duo (S 92), Fighter**
- **Leader:** Dragon Ball allies +20% stats.
- **Passive:**
  - **Always:** +20% damage.
  - **Every landed Strike:** +1 Energy, up to 3 times.
- **Special:** Heavy damage, ignores Guard.
- **Ultimate:** Massive damage, then Guard for the next hit.
- **Signature, Fusion Dance (once per battle):** the first lethal hit leaves him at 25% HP.

**Dr. Arinsu: Demon Realm Scientist (S 92), Support**
- **Leader:** Majin and villain allies +20% stats.
- **Passive:**
  - **On entry:** the team gets +10% damage for 3 turns.
  - **Every hit:** enemy Defence -5%, stacking up to -25%.
- **Special:** Damage, and heals the team 10%.
- **Ultimate:** Big damage, and removes enemy buffs.

**Cell: Super Perfect (S 92), Shooter**
- **Leader:** Dragon Ball villains +20% stats.
- **Passive:**
  - **Always:** +25% damage.
  - **Every turn:** heals 4%.
  - **Below 50% HP:** +15% damage.
- **Special:** Heavy damage.
- **Ultimate:** Massive damage. A KO with it heals Cell 20%.

**Hit: Pure Progress (S 92), Assassin**
- **Leader:** Universe 6 and assassin allies +20% stats.
- **Passive:**
  - **Always:** +25% damage and 15% dodge.
  - **After a dodge:** his next attack is a guaranteed crit.
- **Special:** Heavy damage, can't be dodged.
- **Ultimate:** Massive damage, ignores Guard.
- **Signature, Time-Skip (up to 3 times):** takes 50% less damage from an enemy Special or Ultimate, then counters.

**Frieza: Third Form (A 86, moved down from S 91), Shooter**
- **Leader:** Frieza Force allies +15% stats.
- **Passive:**
  - **Always:** +15% damage.
  - **From turn 3:** +10% Special damage.
- **Special:** Heavy damage.
- **Ultimate:** Big damage, enemy -1 Energy.

### Batch 2: Dragon Ball (locked 2026-12-11)

**Caulifla & Kale: Universe 6 Saiyans (S 91), Fighter**
- **Leader:** Saiyan and Universe 6 allies +20% stats.
- **Passive:**
  - **Always:** +20% damage.
  - **Every turn:** +5% damage, up to +20%.
- **Special:** Heavy damage, then +10% crit for 2 turns.
- **Ultimate:** Massive damage, +5% for each turn they have been on the field.

**Android 16: Protector of Nature (S 89), Tank**
- **Leader:** Android allies +20% stats.
- **Passive:**
  - **Always:** takes 25% less damage.
  - **On entry:** a shield worth 20% of his max HP.
- **Special:** Damage, ignores Guard.
- **Ultimate:** Massive damage (Hell's Flash).
- **Signature, Self-Destruct (once per battle):** when KO'd, deals 30% of the enemy's max HP.

**Cell: Perfect Form (S 88), Fighter**
- **Leader:** Dragon Ball villains +20% stats.
- **Passive:**
  - **Always:** +15% damage.
  - **Every turn:** heals 5%.
- **Special:** Heavy damage.
- **Ultimate:** Big damage, then heals 15%.
- **Signature, Perfect Regeneration (once per battle):** survives his first KO at 1 HP.

**Gohan: Future · Last Hope (S 88), Fighter**
- **Leader:** Future-timeline and Z Fighter allies +20% stats.
- **Passive:**
  - **Always:** +15% damage.
  - **When an ally is KO'd:** +20% damage, up to 2 stacks.
- **Special:** Heavy damage.
- **Ultimate:** Massive damage, +30% when he is the last fighter standing.

**Vegeta: Super Saiyan (S 88), Fighter**
- **Leader:** Saiyan allies +20% stats.
- **Passive:**
  - **Always:** +15% damage.
  - **Against higher-rated enemies:** +20% damage.
- **Special:** Heavy damage, removes the enemy's shield.
- **Ultimate:** Massive damage (Final Flash).

### Batch 3: Naruto (locked 2026-12-11)

**Shisui: Body Flicker (S 93), Assassin (genjutsu)**
- **Leader:** Uchiha and Leaf allies +20% stats.
- **Passive:**
  - **Always:** +15% damage.
  - **On entry:** puts the enemy in genjutsu for 2 turns. Their attacks have a 25% chance to miss.
  - **Against an enemy in genjutsu:** his attacks always crit.
- **Special:** Heavy damage, then genjutsu for 1 turn.
- **Ultimate:** Massive damage, enemy -2 Energy.
- **Signature, Kotoamatsukami (once per battle):** the enemy's next action hits themselves.

**Jiraiya: Sage Mode · Final Stand (S 92), Support**
- **Leader:** Leaf and Sannin allies +20% stats.
- **Passive:**
  - **Always:** team +5% damage.
  - **Every turn:** team heals 3%.
- **Special:** Damage, then heals the team 10%.
- **Ultimate:** Big damage, then burns the enemy 5% a turn for 3 turns.

**Kakashi: Copy Ninja (S 92), Assassin**
- **Leader:** Leaf allies +20% stats.
- **Passive:**
  - **Always:** +15% damage.
  - **When the enemy repeats the same attack:** he takes 40% less damage from it.
- **Special:** Heavy damage (Lightning Blade), ignores Guard.
- **Ultimate:** Massive damage.
- **Signature, Copy (once per battle):** copies the enemy's last Special and fires it back.

**Shiori: Transfer Seal (S 92), Support**
- **Leader:** Sealing and Support allies +20% stats.
- **Passive:**
  - **When she switches out:** the incoming ally gets a 12% shield and +1 Energy.
- **Special:** Damage, then a 10% shield for the team.
- **Ultimate:** Big damage, removes enemy buffs.

**Rock Lee: Hidden Lotus (S 92), Fighter**
- **Leader:** Leaf and Taijutsu allies +20% stats.
- **Passive:**
  - **Always:** +20% damage.
  - **After 2 Strikes:** his next Special gets +50% and ignores Guard, but costs him 8% HP.
- **Special:** Heavy damage.
- **Ultimate:** Massive damage (Morning Peacock).
- **Signature, Eight Gates (once per battle):** below 30% HP, +40% damage for 3 turns.

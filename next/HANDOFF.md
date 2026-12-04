## 3 Dec 2026 · Codex · Seven Stars Buu Saga trio

Added Mythic SSJ3 Goku & SSJ2 Vegeta (95), Sparking Supreme Kai (87), and Extreme Dabura (79), using Micke’s three supplied portraits. The duo uses the existing two-hit tag Ultimate; it has no partner toggle or custom cutscene. Shin and Dabura use standard battle mechanics with category-based Leader Skills and Z Abilities. Dabura has no Ultimate.

# AUT Next handoff

## 3 Dec 2026 · Claude · Seven Stars UI (from Micke's ChatGPT mockups)
New js/seven-stars.js + seven-stars.css (body.s7, installed from app.js only in next mode). Landscape full-screen pages; AUT top bar/sidebar/fab hidden. HOME: logo (SEVEN STARS + CSS Dragon Ball), profile chip, News/Gifts/Missions hex buttons, leader hero = sprite idle pose (breathing), Continue Your Saga panel, STORY (placeholder toast) + BATTLE buttons, My Squad diamond portraits, Saiyan Invasion event tile. SQUAD FORMATION (PAGES.team): Team 1–6 tabs (only 1 live), 3 fighters on glowing platforms (sprites), Lineup Options = squad slots 4–6, leader panel (stars, Leader Skill, Z Ability, Squad Power, leader-boost count, Save), Fighter Collection (tap a slot then a fighter to place/swap via act('team')), filter chips (visual only). Bottom nav FIGHTERS/SQUAD/HOME(Dragon Ball)/BATTLES/MENU. Font Bangers. Backgrounds are CSS placeholders — ask Micke for clean background art (no UI) for Home (wasteland) and Squad (Capsule Corp plaza). Don't name classes generically: AUT already has .capsule etc.

## 3 Dec 2026 · Claude · Seven Stars team bonuses (Dokkan/Legends style)
Categories (battle.js S7_CATS): Saiyans, Hybrid Saiyans, God Ki, Namekians, Movie Bosses, Androids, Future Fighters, Daima, Dragon Ball, Fused Beings, Kids, Regeneration, Son Family, Vegeta Family, Universe Reps, GT, Otherworld Fighters, Girls, Frieza Force, Movie Made, Powerful Opponent, Frost Demons (Frieza's race). Cards list categories in card.cat. LEADER SKILL = card.lead {cats, pct, ki} (Dokkan-size, ~30–35% HP/ATK/DEF to matching categories). Z ABILITY = card.aura [tag] (Legends-style; uses the existing aura engine; in S7 AURA_PCT = 3★6/4★8/5★10/6★12/7★15%, cap 60). AUT-only Series multiverse + Squad Bond disabled in S7 (and hidden on the Team page). Links (Saiyan Rivals etc.) unchanged. Goku: lead Saiyans 35, Z Son Family. Vegeta: lead Saiyans+Powerful Opponent 30 +1 Energy, Z Saiyans. Piccolo: lead Namekians+Otherworld 32, Z Otherworld Fighters. Z Abilities currently count the 3 fighting cards (not the full 6).

## 3 Dec 2026 · Claude · Seven Stars card battles on the NEW rules
Seven Stars Battle page now starts a real AUT card battle (startBattle quick stage s7-saiyan, mirror vs the Saiyan Saga trio, pick-3 lineup). js/pve-turns.js exports S7 (= window.AUT_NEXT); in S7: Energy 4 start / 8 max / +3 per turn, Strike & Blast cost 1 (no refund), Special 3, Ultimate 5 + full gauge once per turn, multiple actions per turn (pveActed never set; hand refilled after each art), combo +5% per earlier action (chain), switching allowed after acting (once per turn), turn auto-ends only at 0 Energy, PASS button reads END TURN with combo/carry, AI planPveTurn chains up to 6 actions. Main AUT game unaffected (S7 false). Cards nx_* carry sprite atlases + sigKey so their Ultimates play the sprite signature cutscenes (battle.js allows S7 cards with a SIG below Mythic).

## 3 Dec 2026 · Claude · DIRECTION CHANGE: /next/ = SEVEN STARS (Dragon Ball only)
Micke decided: main site stays AUT (all anime). /next/ is a separate Dragon Ball-only CARD game named **Seven Stars**, same UI as AUT. Battles stay CARD battles (not sprite battles). Sprites are ONLY used in signature-move cutscenes (super-fx.js sprite mode). The sprite battle lab (lab.html) is shelved, kept for reference only. Renamed: title, boot screen and sidebar logo (#nav::before) say SEVEN STARS. Open question: battle rules for Seven Stars (new Energy 4/8/+3 rules vs current AUT card rules) — ask Micke.

## 3 Dec 2026 · Claude · Attack choreography + camera
renderer.js frame(): strikes (and Goku's Kaioken Rush) now wind up, dash all the way to the opponent (contactX = foe − 0.42·size), hit at defined contact moments (strike 0.42; Rush 0.45/0.58/0.71; Vegeta barrage 5 pops; Masenko 0.62), then dash back home. Projectile specials step in and fire. Defender: hurt pose + knockback per landed contact, settles home; dodge = sidestep. Camera: drifts toward the target, punches in on contact (zoom), shake on impact; whole-screen white flash and defender white-flash on contact; skid dust. Damage numbers bigger (Teko, outlined, pop then rise). Durations strike 1.25s, special 1.75s. Cache next5.

## 3 Dec 2026 · Claude · Saiyan Saga kits + effects + sprite cutscenes
Kits approved by Micke and implemented (engine: tags, dmgMul leaders, turnStart() for regen/Kaioken drain/cooldowns on both sides, kaioken() action, Pride stacks, Elite cost, undodgeable SBC, Mentor gauge on switch-out; results carry x4/kaioken/ko). UI: Kaioken button replaces Transform for goku_ss, status labels for Kaioken/Pride/Regen, Vegeta Elite ult cost. Renderer: 60fps (throttle removed), hand-built Strike/Special FX per fighter (speed lines, impact stars, Kaioken Rush triple impacts, Vegeta 5-orb ki barrage, Piccolo Masenko wave), Kaioken flame aura + activation burst, Pride max aura, regen/mentor sparkles, dash afterimages, hurt shake. ULTIMATES of sheet-12 fighters play full signature cutscenes via ../js/super-fx.js superCut() in SPRITE MODE (card.sprite {url, cols, rows, idle, charge, ult, hurt, ko}; poses swap charge→ult, foe idle→hurt→ko, foe mirrored). New SIGs: goku_ss (Kamehameha w/ KA-ME-HA-ME text), goku_ss_x4 (red Kaioken ×4), vegeta_ss (Galick Gun), piccolo_ss (Special Beam Cannon + UNDODGEABLE). Cache: super-fx sx24, lab next4.

## 3 Dec 2026 · Claude · Saiyan Saga sprites (12-pose)
Micke supplied 4x3 / 12-pose sheets (Downloads/ATG/Sprites/AUT-Final-Sprite-Sheets: saiyan saga goku / vegeta saiyan saga / piccolo saiyan saga). New slicer tools/sprites/slice.py → next/assets/<id>-v2.webp (1024x768, 256 cells, one scale per character, shared ground line, halo + edge specks trimmed). Pose order: idle, idle2, dash, windup / strike, blast, guard, charge / ult, hurt, ko, win. Roster gained goku_ss, vegeta_ss, piccolo_ss (sheet: 12, PRACTICE kits — not approved). Renderer: loads atlas per roster entry, 12-pose mapping (idle breathing alternates idle/idle2, strike = dash→windup→strike, special = windup→blast, ultimate = charge→ult, defender plays hurt on landed hits, KO pose on 0 HP, win pose for the winner). Old 6-pose sheets still work. Lineup defaults to the Saiyan trio (storage key aut-next-lineup-v2). Known: KO pose slightly clipped on the left in the atlas.

## 2 Dec 2026 · Codex
Created isolated /next/ PvE project on the original GitHub Pages site. Six-option lineup selection with three chosen fighters, sprite battlefield, shared Energy, individual gauge, automatic dodge, cooldown switching, forced replacements, Natsu E.N.D. and fixed baseline AI. Separate local-only lineup storage. Source sprites were taken from final approved sheets and packed into small transparent WebP atlases. Four practice character kits are marked provisional. Original AUT is available through the header link.

Validated mechanics in a pure-engine smoke check covering Energy, switch cooldowns, dodge/gauge, Burn, healing, transformation, multi-hit KO, forced replacement and victory. Browser verification covers lineup, complete turn resolution, healing/Burn, three-turn transformation unlock retaining the action and gauge, free switch with explicit return turn, Goku dodge boost and successful automatic dodge reward. Five deterministic full engine matches reached victory in 19–20 turns. Later work should design the remaining four character kits, tune PvE encounters and improve per-character cinematics. Rendering currently uses shared temporary effects for practice characters. Local prototype does not sync original player progression or inventory.

- Seven Stars UI polish: hand-drawn SVG icon set (news/gift/missions/gear/nav/edit) replacing emoji, metallic bevel sheens on panels, lightning accents, speed-line + sheen sweep on the big buttons, staged entrance animations (ssIn/ssDrop/ssPop/ssUp) with a reduced-motion guard. Cache s7ui5.

## Deep Space UI (2026-12-03)
Seven Stars moved off the bright painted-mockup direction (CSS could not reach that quality) onto a
dark DB-Legends-style treatment, which CSS *is* good at. Cards are shown as cards, never cutouts.

- `seven-stars.css` rewritten: navy radial base, `.ss-grid` streaks, `.ss-mote` particles, `.ss-vig`,
  `.ss-pool` glow pools, `.glass` + `.ch`/`.ch2` chamfers, `.sc` card component, Anton italic type.
- ALL horizontal metrics are in `vh`, not `vw`, so the layout holds at any aspect ratio. Keep it that way.
- `js/seven-stars.js`: Home (leader card hero + leader/aura chips, saga block, STORY/BATTLE, my-squad,
  event tile) and Squad Formation (3 front cards with the leader raised, 3 bench slots, right panel with
  leader skill / Z ability / GEAR RIG / squad power / boost / save, bottom collection tray).
- Gear rig: `.ss-rig` mirrors the main game's 3-slot `.rig` shape (Gold/Silver/Bronze) but is display-only —
  slots toast "Gear comes to Seven Stars next". Wire to `gearEquip` when gear lands here.
- `leaderInfo()` returns `{lead, leader, n}` with NO `pct` — read `LI.lead.pct`.
- Battle: NOT rewritten. The existing AUT battle DOM and arena backgrounds are kept; `body.s7 #arena`
  rules add vignette, per-side glow pools, angled actives, glass plates, chamfered hand cards and a
  gold END TURN. Safe visual props only, so battle.js logic is untouched.

## Sprites removed + Fighters screen (2026-12-03)
Sprites are gone from Seven Stars. The cards themselves perform the attacks.

- Deleted `sprite` from nx_goku/vegeta/piccolo in cards-list.json, and deleted the three
  `next/assets/*_ss-v2.webp` atlases. `superCut()` branches on `card.sprite`, so with no sprite data it
  falls back to card-art mode automatically — the signature effects (Kamehameha beam, Galick Gun, etc.)
  are canvas-drawn and were never sprite-dependent, so they all still play. Verified: the cutscene now
  shows Goku's CARD performing the move with the foe's card reacting.
- `sigKey` is kept on all three; that is what maps a card to its signature in `SIG`.
- The sprite-mode code path in super-fx.js is left in place (harmless, used by nothing now). If a
  character ever needs sprites again, re-adding a `sprite` object to the card is all it takes.
- `next/lab.html` (the old sprite battle lab) remains shelved and unused.

### Fighters screen
`ctx.PAGES.cards = fighters` in seven-stars.js. Card grid on the left (scrolls, auto-fill), category
filter chips built from the cards' own `cat` arrays, and a detail panel on the right.
- Stats come from `card.ovr` and `card.st` (a 6-array), labelled PWR / SPD / ENG / TEC / DEF / IQ —
  the same order the main game uses in cardkit.js and battle.js. There are no hp/atk/def fields.

## Card profile popup (2026-12-03)
Long-press (420ms) — or right-click on desktop — any card on any Seven Stars screen opens a full
profile. `openProfile(key)` / `closeProfile()` in seven-stars.js; `installLongPress()` is called once
from `installS7`, binds at document level in the capture phase, so it keeps working across rerenders
and on cards that did not exist when it was installed.

Shows: card art, name, stars, version, role, OVR, all six stats (PWR/SPD/ENG/TEC/DEF/IQ) with bars,
category chips, SIGNATURE (`card.mv` + `card.tx[0]`), leader skill, Z ability and the gear rig.
Close with the X, the backdrop, or Escape.

GOTCHA worth remembering: the long-press has to swallow the click its own pointerup produces, or the
card's normal tap fires too. The first version set a boolean flag that was only cleared by the next
click — which meant the click after a long-press (usually the popup's own close button) got eaten and
the popup looked frozen. It is now time-bounded (`LPAT` timestamp, 500ms window) and never suppresses
a click inside `.ss-prof`. If you add other press-and-hold gestures, do the same.

Verified: long-press opens from Home hero, Squad front row and the Fighters grid; close button works;
a short tap still swaps squad members as before.

## Rarities (2026-12-03)
Seven Stars ships THREE rarities for now. Rainbow (`X`) is deliberately held back.

`export const S7_RARITY = { R: 'RARE', L: 'LEGENDARY', M: 'MYTHIC' }` in seven-stars.js.
`rOf(card)` falls back to `R` for anything outside that set, so a stray E/C/X card still renders.

Frames (`.sc.r-R` / `.r-L` / `.r-M` in seven-stars.css):
- R — silver-blue ring, cool label.
- L — gold ring with a warm glow.
- M — magenta/violet ring, stronger glow, plus an animated foil sweep (`ssFoil`) over the card.
`.lead` and `.sel` rings are declared after the rarity rules so they still win on squad screens.
The profile popup carries `r-<R|L|M>` on its root and tints its big rarity chip and panel border to match.

When Rainbow lands: add `X: 'RAINBOW'` to S7_RARITY, add a `.sc.r-X` frame, and give it a stronger
prismatic treatment than `ssFoil`.

### Art hand-off convention for new cards
Put art in `atg/` named `<R>_nx_<id>.webp` (e.g. `M_nx_gohan_saiyan.webp`) and set `url` to that path.
Portrait, roughly 3:4, character centred with headroom — the card crops to `background-position: 50% 16%`.
Cards carry `next: true` so the main game filters them out, plus `cat` (categories), `lead`, `aura`,
`pas`, `mv` (signature name), `tx[0]` (its description), `ovr` and `st` (6 values: PWR/SPD/ENG/TEC/DEF/IQ).

## Rarity = Legends tier mapping (2026-12-03)
The three rarities are the Dragon Ball Legends tiers. This drives the power budget, not just the label:

| Rarity | Legends tier     | Role                                             | OVR    | Stats  |
|--------|------------------|--------------------------------------------------|--------|--------|
| R      | EXTREME          | support / filler, clearly weaker, simple kits     | 70–80  | 66–82  |
| L      | SPARKING         | the real roster, full kits, most cards live here  | 84–92  | 80–94  |
| M      | LEGENDS LIMITED  | rare, deliberately game-defining                  | 93–99  | 90–99  |

`S7_BAND` and `S7_TIER` in seven-stars.js hold these. Build every new card inside its band — an
Extreme that stats like a Sparking defeats the point of the tier.

Design intent per tier, mirroring Legends:
- EXTREME: one signature, no second ability, no revive/survive effects, modest leader skill or none.
- SPARKING: full kit — signature, leader skill, Z ability. The baseline for a playable unit.
- LEGENDS LIMITED: everything a Sparking has plus one genuinely unique mechanic. Keep these scarce;
  their value comes from rarity, so do not hand out more than a couple per saga.

Visually, Extremes are deliberately plainer (flatter ring, slightly desaturated art) and Limiteds get
the strongest ring, glow and the foil sweep. The profile popup prints the Legends tier under the name.

## Extremes are weak, like Legends EX
Rare (`r: 'R'`) = the EX tier: support/filler, simple kits, **no Ultimate at all**.
- `ultimate()` in js/battle.js returns null for `S7 && card.r === 'R'`, so the engine can never fire one.
- The HUD hides the `.ar-ult` button for an Extreme (`exNoUlt`). The `hidden` attribute alone is not
  enough here and **a stylesheet rule does not win the cascade on this button** (even
  `.ar-ult { display: none !important }` injected at the end of head loses), so the HUD sets
  `style="display:none!important"` inline and removes it again for non-Extremes. Don't "tidy" that
  back into CSS.
- Bands: R 70-80 OVR / 66-82 stats, L 84-92 / 80-94, M 92-95 / 88-96. Mythics sit just above
  Sparkings on paper - their edge is the kit and the Leader Skill, not a huge OVR gap.

## Roster wave 1 (2026-12-03) - 10 fighters
Added with art in `atg/<R>_nx_<id>.webp`:
- **Mythic** - Great Ape Vegeta (Moonlit Prince, OVR 96, lead Saiyans/Vegeta Family +50% +1 Energy)
- **Legendary** - Tien (Tri-Beam, 87), Gohan (Hidden Potential, 85), Nappa (Break Cannon, 88),
  plus the existing Goku / Vegeta / Piccolo
- **Rare** - Yamcha (76), Saibamen (72), Cui (74) - Extreme tier, no Ultimate

New category **Earthlings** added to `S7_CATS` in js/battle.js for Tien and Yamcha.
The Fighters chip row now sorts categories by how many owned cards carry them and shows 8, not the
first 5 it happened to find.

## Roster wave 2 (2026-12-03) - Namek saga, 16 fighters
- **Legendary** - Vegeta (Namek Saga, 92, Galick Gun, leads Saiyans & Vegeta Family +36% +1 Energy),
  Frieza (First Form, 91, Death Beam, leads Frieza Force & Frost Demons +38%),
  Ginyu Force (Full Squad, 89, Fighting Pose, leads Frieza Force +34%)
- **Rare** - Krillin (79), Zarbon (78), Dodoria (75)
Cui was already in from wave 1. Nappa's spread was out of the Legendary floor (SPD 76 / IQ 74) and
was pulled up to [93,80,85,81,92,80]; a band check runs in the wave scripts now.

## Fighters screen rework (16+ roster)
- Toolbar row: owned count, **rarity tabs** (ALL / MYTHIC / LEGENDARY / RARE, each with its owned
  count, greyed out at zero) and **sort** (OVR / RARITY / NAME). State lives in `FRAR` / `FSORT`.
- Category chips are one horizontally scrolling row now, not a wrapping block, and every category is
  listed rather than the busiest eight - so the grid starts at 18.6vh instead of 21vh.
- Grid columns dropped to `minmax(11.4vh, 1fr)`: 16 fighters fit on one screen at 16:9 with no scroll.
- `sCard(c, { ovr: true })` draws an **OVR badge** on the tile, tinted per rarity. The IN SQUAD strip
  moved up to 6.3vh so it clears that badge.

## Squad screen rework
- The fighter collection strip **scrolls horizontally** and holds the whole roster, sorted by OVR,
  instead of the first few cards running off under the panel. It also stops at `right: 50vh` so it
  clears the leader panel.
- Its rarity filter is real now (ALL / MYTHIC / LEGEND / RARE, state in `SRAR`); the old
  ALL / SAIYANS / NAMEKIANS buttons were decorative.
- A **FILLING <slot>** hint names the slot you are about to fill (`SLOTN`), and cards already in the
  squad are dimmed with an IN SQUAD strip.
- The 1-6 squad tabs now say saved squads come later rather than silently doing nothing.
- Gotcha: `.sc::after` is the full-card scrim at `inset: 0`. Any `.sc...::after` override must set
  `top: auto` or it covers the whole card and hides the art.

## Roster wave 3 (2026-12-03) - Cell & Buu sagas, 30 fighters
Adds the **Majin** category to `S7_CATS`.
- **Mythic (5 now)** - Kid Buu (95), Gohan SSJ2 (95), Goku Super Saiyan Awakened (94), Future Trunks (93)
- **Legendary** - Super Buu (92), Frieza Final Form (92), Android 17 & 18 (91), Gohan Super Saiyan (89),
  Majin Buu Innocent (88)
- **Rare** - Vegeta SSJ (80), Goku SSJ (80), Buuhan (80), Android 16 (79), Imperfect Cell (76)
Note the deliberate inversion: the *first* Super Saiyan transformations of Goku and Vegeta are
Extremes, while their later awakened forms are Mythic. Rarity tracks the moment, not the character.

## Balance pass (2026-12-04)
`node tools/s7-balance.cjs [runs]` runs whole 3v3 battles headlessly (both sides driven by the PvE
brain) and prints win rates, average turns and a diagnostics block. Run it after any kit or stat change.

What it found and what changed:
1. **Leader Skill Energy was an auto-win.** `lead.ki` granted +1 Energy *per turn* on a base of 3,
   compounding into a 100-0 win over the same three cards under a +0 leader. All nine S7 leaders had
   their `ki` removed and their `pct` raised by 4 in exchange, and the engine now zeroes `kiBonus` in
   S7. Don't put Energy back on a Leader Skill.
2. **The first mover won mirrors 63-70%.** The side moving second (always the AI in PvE) now starts
   with +1 Energy. Mirrors run 50/50 at 60 runs.
3. Cards carried 2-3 categories; they now carry 4.4 on average, so squad building has room.

Where it sits now (60 runs each):
- mirrors 50/50 · Rare vs Rare 47%
- a team **built around its leader beats an unbuilt team of a higher rarity** (built Legendary beats
  the mixed Mythic core 100%)
- with synergy equal, rarity wins (built Mythic beats built Legendary 100% both ways)
- built Rare vs mixed Legendary 2%, so rarity still floors out
- fights last 11-24 turns

## Story mode (Seven Stars) — 2026-12-04

Four sagas, 21 stages, in `js/s7-story.js` (data + progress) and `story()` in `js/seven-stars.js` (UI).

- **Sagas**: Saiyan (5), Frieza (6), Android & Cell (5), Buu (5). A saga unlocks when the one
  before it is fully cleared; a stage unlocks when the stage before it is cleared.
  Progress is `localStorage['aut-next-story-v1']`, keyed `<saga>-<n>`.
- **Difficulty**: `baselineTurnEnemies` only reaches about x1.47 HP, nowhere near enough of a
  curve across four sagas, so each stage carries its own `hp` / `atk` multipliers applied by
  `s7StageScale()` in battle.js. HP is the main dial — attack scaling compounds with HP and is
  far more lethal, so `atk` stays in 1.0–1.55.
- **Tuning**: `tools/s7-story-tune.cjs` binary-searches the HP multiplier where the intended
  squad stops winning, then stages sit at 0.72x of that threshold and bosses at 0.92x.
  `tools/s7-story-sim.cjs` prints win% per stage against four reference squads. Both sides run
  the same PvE brain, so win rates are near-binary — treat the sim as a threshold finder, not a
  probability model, and leave bosses near the line because a human aims and times better.
  Measured: starter squad clears Saiyan, fades through Frieza/Cell, loses Buu; a built Mythic
  squad clears everything. Fights run 11–25 turns.
- **No `atk` on a lone enemy**: a 1-card enemy only gets 2x HP from the baseline, so 3v1 duels
  are a stomp. Every boss is a full 3-card team.

### Gotchas
- `.ss-saga` was already taken by the home screen's big saga panel (absolute, right-aligned).
  The story rail's buttons are `.ss-sgb`, and its rules are written as `.ss-sagas .ss-sgb`
  because `.glass` / `.ch` live in a later stylesheet and win at equal specificity. Don't
  shorten those selectors.
- Story stages set `s7: true`. That flag does three things in battle.js: skips the
  `X.act('battle', ...)` record (which answered "Unknown stage." and, via `!r.error`, swallowed
  `afterWin`), writes its own result line, and routes CONTINUE back to `story` instead of
  `battle`. `close()` routes *before* `afterWin` runs, so `afterWin` re-renders the page itself
  to show the unlock.

## Mythic signature Ultimates — 2026-12-04

Extremes have no Ultimate and Sparkings use the generic ones, so the signature is what a Mythic
is actually for. Each of the six has its own branch in `ultimate()` in battle.js, keyed on
`card.pas.e.s7Ult`, written to the character rather than to a stat line.

| Card | Signature | What it does |
|---|---|---|
| Great Ape Vegeta | SUPER BREATH | Whole enemy team, ignores Guard. Widest hit in the game, no utility. |
| Kid Buu | PLANET BURST | Whole enemy team, then regenerates 20% max HP. |
| Gohan SSJ2 | FATHER-SON KAMEHAMEHA | Single, pierces. 1.3x at full HP rising to 2.0x as Gohan is worn down. |
| Goku SSJ Awakened | SUPER KAMEHAMEHA | Single, pierces, 1.4x. On a hit, +3 Energy. |
| Future Trunks | BURNING ATTACK | Single, pierces. Up to 2.0x against a badly hurt target; a KO refunds 40% gauge. |
| Goku & Vegeta | SAIYAN SHOWDOWN | Two hits at 0.72x. The second ignores Guard. |

Measured on a control target (3x Tien, 4,440 HP each) with `node tools/s7-ults.cjs [runs]`:
Great Ape 5,952 spread / Kid Buu 4,674 + 1,601 HP / Goku & Vegeta 3,253 / Goku 2,997 +3 energy /
Gohan 2,991 rising to 4,188 / Trunks 1,742 rising to 3,318. Every one has a clear best and worst
case, and nothing is strictly better than anything else.

### Gotchas
- **Crits swing a single firing by 40%+.** s7-ults means over 400 runs by default; that is still
  noisy enough to show a non-monotonic scaling curve. Use 2000+ before concluding anything is
  wrong, and sanity-check a suspicious ratio with a direct call before "fixing" it.
- **Totalling damage by HP delta silently drops overkill**, which makes an execution Ultimate look
  weaker the better it is doing. s7-ults totals `ev.hits` instead. Identical cards can also share a
  fighter object, so bucketing hits per team member over-counts.
- **"Pure Evil" went from 92% to 3% when these landed**, because all three Buus on that boss team
  are Mythics and buffed themselves. Its HP multiplier is now 0.94 — below 1.0 on purpose. Any
  future change to a Mythic's Ultimate needs that stage re-checked.
- `card.ultD` holds the rules text. It is NOT appended to `pas.d`: the detail panels parse that
  field by splitting on "Z Ability:", so anything appended there is swallowed. `sigBlock()` in
  seven-stars.js renders it as its own violet ULTIMATE panel in all three card views.

## Signature test page — 2026-12-04

`#sigtest` (no nav button: it is a workshop page, not part of the game). Lists every card with a
`ultD` and plays its Ultimate on click.

- `stage.sandbox` tops your gauge and Energy back up in `controls()`, not just on the turn roll,
  so ULT stays lit and a move can be replayed back to back. Battle setup also tops up, because
  turn 1 opens on 4 Energy and an Ultimate costs 5.
- Enemies are three Saibamen at `hp: 14, atk: .35` — thick enough to survive a dozen Mythic
  Ultimates, harmless enough to ignore.
- `playSignature()` polls for the ULT button and clicks it, because the arena mounts async.

### Gotcha
`stage.playerTeam` is a list of KEYS, not card objects — `startBattle` does `BYKEY[k]` on each,
and passing objects fails deep inside `eff()` with a confusing "reading 'key'".

Known, not fixed: in Seven Stars the ULT button still reads "4 ENERGY" when the real cost is 5.

## Ultimate cost label — 2026-12-04

`ULT_KI` (battle.js, next to KI_MAX) is what an Ultimate costs on a turn PvE board: 5 in Seven
Stars, 4 in the main game. It was hardcoded as 4 in two places — the HUD label, and the
"why can't I use this" check, which meant at 4 Energy the check passed and the button then did
nothing. `ultOf()` also names a signature card's own move now, so the button reads
"5 ENERGY · SUPER BREATH" rather than the generic "FORTRESS".

Still wrong, not fixed: the battle tutorial (`STEPS` in battle.js) and the help entry in app.js
describe the main game's rules — one action per turn, 3 Energy to start, Ultimate 4 Energy. All
of that is wrong in Seven Stars, which needs its own tutorial rather than a patched number.

## Signature cutscenes + FX lab — 2026-12-04

`next/sigfx.html` — standalone page, every entry in `SIG` (js/super-fx.js) with a PLAY button,
filtered by Seven Stars / everything else / no card yet. It calls `superCut()` directly, so no
battle is involved. This replaces the old `?supers` query-param list in app.js, which only showed
cutscenes whose SIG key matched a card id in the current POOL (so in Seven Stars it showed almost
nothing).

All six Mythics now have a cutscene:
- `nx_gohan_ssj2` and `nx_goku_ssj_rage` reuse the existing `gohan_father_son` and `goku_ss`
  scripts via `sigKey` — they were already written and matched the move exactly.
- `nx_great_ape_vegeta`, `nx_kid_buu`, `nx_trunks_ssj`, `nx_goku_vegeta_buu` are new SIG entries.

### Gotchas
- `sigFor()` matches on `card.sigKey` first, then `card.id`. A Mythic with neither falls through
  to the generic cut-in, which is why these looked like they had "no effects".
- Super Breath was originally `H * .46` wide with a solid white core, which buried the card art.
  Wide beams need a thin core — the card is the thing being looked at.
- super-fx.js is imported in four places (battle.js, app.js, next/next.js, next/sigfx.html). They
  must all carry the same `?v=` tag or check.js fails: two copies of the module load otherwise.

## Colour wheel — 2026-12-04

Seven Stars uses the Legends wheel: **Red > Green > Blue > Yellow > Purple > Red**. Advantage is
x1.3 damage, disadvantage x0.8 (the engine's existing numbers).

Almost none of this was new code. `battle.js` already had a type ring, `beats()`, `matchup()`
folded into the damage formula, the AI's switch scoring, and an ADVANTAGE/WEAKNESS tag in the
arena HUD. Seven Stars simply had every card typed `ki`, so the layer was switched off. The ring
is now `S7 ? S7_RING : AUT_RING`, and `beats()` is "the next one round the ring", so the order of
`S7_RING` literally is the wheel.

Colours are spread 6-7 per colour across the 33 cards, leaning on the character where it is
obvious — Piccolo, Cell, Zarbon, Android 16 and the Saibamen are green, every Buu is purple.

### The Buu saga finale is deliberate
All three Buus are purple, so bringing yellow counters the entire final boss. That is the one
fight where picking colours on purpose decides it. It also means the stage got much easier once
colours landed, and it was retuned from 0.94 to 1.02.

### Gotchas
- `app.js` built the card pool with `t: ANIME[c.anime].type`, overwriting any colour on the card
  (every DBZ card became `ki`). It now keeps `c.t` for `c.next` cards only, so the main game's
  ring is untouched.
- Re-run `tools/s7-story-sim.cjs` after any colour change. The four reference squads have fixed
  colours, so a stage can swing hard just from what the enemy team happens to be.

## Seven Stars · battle arena rebuild (s7-ar)
The whole battle UI was rebuilt to the approved mock (next/battle-mock2.html), scoped to
`#arena.s7-ar` so the main game's arena is completely untouched. battle.js now adds
`s7-ar s7-<saga>` to the arena element when `stage.s7` is set, and seven-stars.js passes
`s7arena: saga.id` from startStage.

Nothing new is rendered: every piece of the layout is an element the engine already builds,
moved and repainted.
  .env + .stage3  -> the saga stage (sky, two suns, ridge, 6 spires, perspective floor, grading).
                     Both layers are display:none under the stadium themes, so s7-ar forces them back.
  .bct-s          -> the full-width skewed name plate: display-type name, version in the
                     fighter's colour, segmented skewed HP with the number outside the bar,
                     and the Ultimate gauge as a thin underline.
  .bct-vs         -> the centre turn pill (T7 / YOUR TURN), which it already held.
  .ar-active      -> the fighter standing on the stage. In Seven Stars the slot gets the raw
                     illustration (card.url) instead of a rendered card.
  .ar-bench       -> a vertical side rail with the art cropped and a colour edge.
  .ar-ki          -> the skewed energy pip row + "N/8 ENERGY" + "+3 NEXT TURN".
  .ar-hand        -> chamfered arts; .ar-ult is a wider violet art at the end of the hand.
  .ar-end         -> the angled gold END TURN, bottom right.

Saga palettes are four CSS variable sets (--sk1/2/3 sky, --gl glow, --fl1/2 floor, --sp silhouettes)
on #arena.s7-saiyan / .s7-frieza / .s7-cell / .s7-buu.

Two real fixes came out of it:
  - the energy pip row was hardcoded to 6 pips; Seven Stars caps at 8, so it was two short.
  - bcHud now sets --g (ult %) and --cc (the fighter's colour) on the plate.

Known: the art feather is a tight ellipse because several Seven Stars illustrations have a
pale backdrop baked in - a looser mask leaves a visible light rectangle behind the fighter.
The spires sit behind the floor plane and read as faint silhouettes only.

## Patch notes, Seven Stars edition
patch-notes.js now carries two sets. `NOTES` / `PATCH_VERSION` are the main game's, untouched.
`S7_NOTES` / `S7_PATCH_VERSION` / `S7_META` are Seven Stars'. showPatchNotes() picks by
window.AUT_NEXT and takes a third `force` argument that ignores the seen check and swaps
GOT IT for CLOSE.

The two games track "seen" on separate profile keys - seenPatchVersion and
seenS7PatchVersion - because they ship separately: on one shared key, reading one game's
notes would silently mark the other's as read. engine.js's ackPatchNotes decides which key
to write by matching the version it is handed against the two constants.

To ship a Seven Stars patch: bump S7_PATCH_VERSION, put the new edition at the TOP of
S7_NOTES, and update S7_META (title + date). The notes auto-open once per version, and the
NEWS button on the Seven Stars top bar re-opens them any time.

## Battle rebuild: desktop + clicking fix
The first pass was only checked in an 800px pane. Three things broke at real desktop sizes:
  1. battle-v3.css has a full `@media (min-width:900px)` layer written as
     `body #arena.v3 ... !important` (full-width plates, fixed bench, grid .mat-in/.ar-ctrl).
     It outranked the rebuild, so the two plates stacked on each other, the bench sat on
     top of them and the Ultimate was pushed off the right edge. The stock narrow rules
     override the base layer too, it just happened to look right at exactly 800px.
     -> the geometry is re-asserted as `html body #arena#arena.v3.s7-ar ... !important`
        inside `@media all`, with a matching max-width:760px block.
  2. .mat is stretched over the whole arena so fighters can stand anywhere, and it sits
     at z-index 12, above the command bar. It swallowed EVERY mouse click on the hand,
     the Ultimate and END TURN. (JS .click() still worked, which is how it slipped past.)
     -> .mat/.mat-in are pointer-events:none; .ar-active/.ar-bench/.bslot turn it back on.
  3. .ar-side acted as the containing block for the fighter and bench, and on desktop it
     collapsed to 78px tall, so both flew off the top. -> .ar-side is display:contents.
Also: the Ultimate now sits in the hand's flex row (.ar-btns is display:contents) instead
of a fixed offset from centre; the ADVANTAGE/WEAKNESS tag had its bottom pinned by a stock
rule and stretched into a full-height red bar; and the arena class now keys on the S7 build
(not stage.s7), so the Battle page's fights get the new UI too, not just story.

Test at 1920x900, 1280x800 and the pane width, and test CLICKABILITY with elementFromPoint
or real clicks - never with element.click(), which skips hit-testing.

## Cards: colour frame, tutorial, saved squads
**Colour frame.** sCard now renders `.sc.cf.c-<colour>` and the colour owns the frame
(Legends-style): outer ring + faint inner edge glow in --col, a short colour bar over the
name. Rarity is read from the badge and the Mythic holo. Never tint over the art.
The colour gem moved INSIDE the rarity badge (`.rr > .cl`) - it used to sit at the same
top-left corner and covered the first letters of MYTHIC/LEGENDARY.
Leader / selected keep the colour frame and add their own ring outside it.

**Canvas card emblem.** cardkit's emblem() had no branch for the five colours, so they
fell through to the generic spiral (read as the old ki/aura mark). They now draw a
Dragon Ball: dark ring, colour-tinted fill, five-point star.

**Tutorial.** battle.js has S7_STEPS (7 pages: goal, energy, actions, ultimate, colours,
tagging, tips) picked when S7. Keep its numbers in step with S7 in pve-turns.js and ULT_KI.
The "seen" flag is per game: 'aut-tut' vs 's7-tut'. Both games share one origin, so with
one flag anyone who'd seen AUT's tutorial never got Seven Stars'. It also never showed at
all in Seven Stars, because story stages call startBattle directly - startStage now shows
it on the first fight. HOW TO PLAY sits beside NEWS in the top bar on every page.

**Saved squads.** The six tabs on Squad Formation are live, using the engine's existing
teamPreset / teamPresetLoad (Seven Stars has its own save, so no clash with AUT).
P.team is always the squad in play; switching tabs saves it into the tab you leave and
loads the one you pick. The active tab is remembered in localStorage 's7-squadTab'.
An empty tab loads an empty squad (story then asks for three fighters).

## Fighters screen rebuild, IN SQUAD tag, music
**IN SQUAD.** Was a `::before` on the card - but Mythic cards already use `::before` for their
full-card holo (inset:0), so on Mythics the label inherited that and painted the whole card
gold. It's now a real element: sCard takes `tag: 'IN SQUAD'` and renders `.tg`, a small
skewed pill top-right. Both the Fighters grid and the Squad collection use it.

**Fighters screen** (`.ssf`, fighters() + showcase() + liven() in seven-stars.js):
- Left: a showcase of the picked fighter on a stage in their colour - slow-spinning rays,
  pulsing aura, their name drifting huge in outline behind them, rising particles, a light
  sweep across the art, the art floating. Info column over it: tier + colour + in-squad tags,
  name, version, OVR that counts up, six stat bars that fill in, leader / Z ability / colour
  matchup / special / ultimate lines, categories, and EDIT SQUAD / ADD TO SQUAD.
- Right: the roster at 19vh-wide cards (about double the old size), staggered entrance,
  lift on hover, the selected card pulses in its colour.
- Picking a card ONLY swaps the showcase (no X.rerender), so the grid doesn't replay its
  entrance or lose its scroll position on every click.
- The roster is flex-wrap with a fixed card width, NOT a CSS grid: the cards have no in-flow
  content, and grid sized its rows from that (~90px) instead of the aspect ratio, so the
  cards overlapped into strips.

**Sound / music / Anime Radio.** app.js builds these three buttons for the main header,
which Seven Stars' full-screen pages cover. They're kept in `SND` and handed over as
`X.soundButtons()`; wire() moves (not clones) them into `.ss-snd` in every page's top bar,
so they keep their state, handlers and the radio panel.

## 2026-12-04 Leaving a finished battle
- Result screen in S7 now has CONTINUE + MAIN MENU (MAIN MENU -> close({route:false}) then X.go('home')).
- close() routes S7 non-story fights to 'home' instead of the AUT-only 'battle' page (which didn't exist in S7, so you got stuck).
- battle.js s7b2, app.js s7f2.

## 2026-12-04 Living screens
- layers(word, accent) now builds .ss-amb (rays, 26 embers, 6 streaks, drifting outline word, sweep) + .ss-tick tips ticker on every page. All pointer-events none; reduced-motion off.
- Home: breathing rings behind leader, floating cards, STORY button pulse, ss-event is now a real NEXT FIGHT panel (nextFight() = first uncleared stage).
- Story: rows stagger in, current stage = .am-cur (NOT .cur - app.css has a global .cur rule), bosses smoulder, foe cards bob.
- Squad: SQUAD POWER count-up, leader glow, empty slots pulse; .ss-panel capped + scrolls (was 64px taller than the screen and scrolled the page).
- seven-stars.js s7f3, app.js s7f4, css s7f8.

## 2026-12-04 Painted scenes
- scene(sagaId, arts) adds .ss-scene (z0): saga-tinted sky, 1-2 faded masked fighter arts (screen blend, slow pan), drifting fog, two clip-path hill layers, horizon glow. Palettes .sn-saiyan/frieza/cell/buu.
- Home + Story use the saga boss art (bossArt), Squad uses leader + 2nd fighter.
- Home saga header was hardcoded SAIYAN SAGA / 8 segs / stage 1 - now from nextFight().
- seven-stars.js s7f4, app.js s7f5, css s7f9.

## 2026-12-04 Performance pass
- atg/t/<file> thumbnails (300x534 webp q80) for all 33 nx cards; sCard + scene use turl(). Showcase/battle still use full art. New S7 cards need a thumb: PIL thumbnail((300,534)) -> atg/t/.
- Ambient: rays static, embers 14 (gradient glow, no box-shadow), streaks 4 (no filter), fog/art no blur/blend, will-change on moving layers; small-card idle bobbing removed; content-visibility on strips.
- s7-lite class auto-added on <=4 cores or <=4GB: hides ambient/fog/art and card animations. perf-lite does the same.
- seven-stars.js s7f5, app.js s7f6, css s7p1.

## 2026-12-04 Perf pass 2 (PC lagging on open)
- Cause: looping animations on background-position / box-shadow / filter repaint every frame; the full-screen am-sweep repainted 1920x900 at 60fps, plus button/foil/stage sweeps and glow pulses.
- Now: amSlide (transform strip) for every sweep incl. .ss-btn::after and Mythic foil; glow pulses -> static glows; .ssf-sweep off; contain:strict on .ss-amb/.ss-scene.
- body:has(#arena) pauses all menu animation and hides the ambient layers during battles.
- FX button (data-ss=fx) on top bar: localStorage s7-fx on/off, unset=auto (weak device -> s7-lite).
- RULE: new looping S7 effects must animate transform/opacity only.
- seven-stars.js s7f6, app.js s7f7, css s7p2.

## 2026-12-04 Phase 1: economy loop
- Engine (NEXT only): s7Rewards() replaces rewards() (daily/weekly/collection); bump('s7win') on wins, bump('s7train') on train; s7result {won,first,boss,team} pays coins + fighter XP for story; s7buy {key} buys a fighter (R 3k / L 12k / M 30k); claimAll skips login/ach/pass in NEXT.
- Pages: summon (BANNERS standard/premium, rollKeys client-side then buyPack+openPack per key; reveal() overlay), shop (shopToday() date-seeded 1M/2L/3R), missions, openMenu(). Home quick tiles SUMMON/MISSIONS/SHOP, MENU badge.
- Stars = engine dupes (giveCard bumps dia to 7, +4%/star in effSig). Profile .ss-up shows stars + TRAIN (act train).
- ctx gets ST: () => ST. Patch notes S7 2026120401.
- tags: engine s7m3, app s7m3, seven-stars.js s7m2, battle s7m1, patch-notes s7m1, css s7m4.

## 2026-12-04 Colour pass
- Each page sets --pa/--pb (home orange/pink, squad cyan, story orange, fighters purple, summon pink, shop teal, missions blue). .glass panels, .ss-kick, ticker, grid and an .ss-amb::after corner wash use them.
- Nav tabs coloured by data-ss (--nc). Scene sky/art/fog stronger, vignette lighter. Layout unchanged (user wants to keep this UI).
- css s7c1.

## 2026-12-04 Modes: Daily Boss, Dead Zone, Chronicle shell
- PAGES.battle in S7 = battles() hub (4 tiles). PAGES.boss / deadzone / chronicle.
- Daily Boss: engine bossToday() already picks from S7 Mythics; page launches mode 'boss' (hpMult 45, bossAb) - battle reports dmg via act('battle').
- Dead Zone: engine S7_DEADZONES (id s7dz1 'Nightmare Sagas', 5 stages, S7 villains, coins-only rewards); dzList() = NEXT ? S7_DEADZONES : DEADZONES. Boosts 2.6-3.1 are a FIRST PASS - not simmed yet; tune like AUT DZ (x3.2 method).
- Gear/gear-shard rewards from boss/DZ skipped when NEXT (S7 has no gear yet).
- Chronicle Break: empty COMING SOON shell on purpose - Micke is designing it.
- byId() helper: some S7 keys aren't Next/<id>.webp (goku is .jpg), so modes look enemies up by id.
- tags: engine s7d2, app s7d1, seven-stars.js s7d1, css s7d1.

## 2026-12-04 Dead Zone tuning
- Bug: in turn-PvE, `baselineTurnEnemies` resets hp/pwr from pveBase AFTER stage.boost / boss multiplier, so S7 Dead Zone boost and boss 45x HP were silently wiped. S7 modes now pass `hp`/`atk`, applied by `s7StageScale` after baseline.
- S7_DEADZONES hp/atk: DZ-1 1.5/1.3, DZ-2 3.0/1.4, DZ-3 3.9/1.5, DZ-4 1.3/1.6, DZ-5 1.5/1.75; resist 30. Set to ~85% (final ~94%) of the best squad's sim threshold.
- tools/s7-dz-tune.cjs mirrors the live setup order and binary-searches the HP each squad (starter / meta / counter) can beat. Re-run after any kit or stage change.
- Boss launch now hp: hpMult/2, atk .9 - not playtested yet.

## 2026-12-04 Daily Boss tuning
- Sim (8 runs, boss cannot die, fight ends when your squad falls): at atk .9 starters dealt ~24k vs a top tier of 8k, so every reward went on try one.
- Now atk 1.5: starter squad ~13k (3 of 5 tiers), meta squad ~28k (all 5). S7_BOSS_RW in engine.js is coins only (old-game packs were wrong for S7).
- Boss specials (stun/aoe/etc.) only fire in non-turn PvE, so they do not apply in S7 fights.

## 2026-12-04 Old-game shell, Dragon Ball theme
- seven-stars.css no longer hides #top/#nav/#fab/#sideProfile; #pages sits in the shell content area. In-page .ss-logo/.ss-cur/.ss-nav/.ss-title are hidden (shell provides them). wire() no longer moves the sound buttons.
- PAGES.home = hub(): old-game tile grid (featured Mythic -> summon, Battle w/ next fight, Squad, Fighters) + LIVE ticker. Old home() kept in file, unused.
- shellNav() adds Summon + Missions to #nav and a Dragon Ball brand (replaces the #nav::before logo). Home/Shop nav buttons un-hidden.
- Theme vars on body.s7: --db-or/--db-or2/--db-bl/--db-gold. Fights (#arena) still cover the full screen.
- _mock/home.html is a local mockup, not committed.

## 2026-12-04 Inner pages Dragon Ball pass
- seven-stars.css: cyan chrome swapped to orange outside #arena rules (#2fb8ff->#ff8a1f, #42e5ff->#ffb347, #9fe9ff->#ffd9a8, #cfe6ff->#ffe6c8, squad #2fd8ff->#2f7bff). Battle arena untouched.
- New block "DRAGON BALL PASS: inner pages": ink+orange/blue glow bg, .glass = flat dark panel, 1px warm line, 2px left edge in the page colour (--pa), no blur. Headings Sofia italic 900.
- 2026-12-04: .sc frame ring = var(--col) (fighter colour) for every rarity + lead; rarity only on the badge.
- 2026-12-04: squad tray overlap - the fixed-layout .ss-page was getting scrollTop 88 (overflow hidden but scrollable), sliding rows under the tray. wire() now pins scrollTop to 0; squad rows re-positioned for the shell (teams 2vh, front 8.5vh, bench 41vh, tray bottom 4.2vh).
- 2026-12-04: nx_goku_ssj / nx_vegeta_ssj R->L (ovr 86, lead 30%). nx_buuhan id kept (saves) but the card is now GOHAN · SUPER SAIYAN 2 (BUU SAGA), purple, Son Family/Hybrid Saiyans, Legendary 87, MASENKO. Art moved R_->L_ in atg and atg/t. Story Buu stage 4 = super/fat/dabura, Pure Evil + DZ-5 = kid/super/fat. Tuner after swap: DZ-5 meta/counter threshold 1.41 -> hp set 1.3. tools/s7-balance.cjs still names nx_buuhan in a Majin test team (now not a Majin).
- 2026-12-04: colour wheel changed (Micke): Red>Yellow>Purple>Green>Blue>Red. S7_RING (battle.js) + S7_WHEEL (seven-stars.js) are both "beats the next one"; tips + patch notes updated. Card type = new field cls on S7 cards (ATTACK / DEFENSE / SUPPORT / ALL AROUND), first pass mapped from role (FIGHTER->ALL AROUND, SHOOTER/STRIKER/ASSASSIN->ATTACK, TANK->DEFENSE, SUPPORT). role is untouched because battle.js uses it for passives/ult defaults. Kits should reflect cls.
- 2026-12-04: 9 new cards (anime DBS). Field src:"story" = never in summon/shop pool (seven-stars pool(), engine openPack + s7buy also refuse). New saga id super (arena buu) in s7-story.js, 6 stages each with reward:"nx_…"; launch passes s7reward, s7result gives the card on won+first (engine checks card has src story). Stage HP from tools/s7-story-tune.cjs super (new optional saga arg). Kits are starter placeholders - to be designed with Micke; Golden Frieza + Beerus have no signature s7Ult yet. showArrivals skipped in S7 (renders blank). Source art in _incoming/ (untracked).
- 2026-12-04 kits: new pas.e keys handled in battle.js legacyHit/hit + pve-turns beginTurnSide: s7ramp/s7rampMax, s7exec/s7execAt, s7hiKi, s7avenge, s7low, s7golden, s7spDR, s7store, s7koKi, s7kiTurn, s7heal (on tag-in, max 3), s7gauge; s7Ult beerus (team, pierce, +2 Energy) and golden (1.45x pierce, KO = +30% gauge +2 Energy). Beerus trueDmg. card.kit = passive text shown as PASSIVE in profiles/squad. Sim (40 seeds, deterministic brain, vs SSJ2 Gohan/Goku&Vegeta/Rage Goku; mirror = 43%): Gods team 35%, Beerus/Whis/Kid Buu 63%, Whis per-turn heal at 2-6% was 88-100% so it became tag-in burst. New kitted Legendaries beat old kit-less Legendaries 100% - old Ls need kits. DBS stages retuned (0.95/0.72/0.82/0.83/1.12/0.75).

## 2026-12-04 · S7 cards use the old TCG renderer
- seven-stars.js sCard now draws every card with cardkit thumbURL (canvas TCG face). The role line shows cls, the text box shows the kit passive, and the lead card glows in its fighter colour. The old version is kept as sCardOld.
- seven-stars.css: .sc.tcg block. Tags: seven-stars.js s7d10, app.js s7d11, css s7d7.
- cards-list.json: the new DBS cards use anime DBZ (cardkit has no DBS tag).
- S7 card faces no longer show the grade letter (C/B/A/S/Z): face() sets noGrade, and cardkit skips the letter and adds it to the thumbnail cache key. Tags: cardkit s7b2, battle s7w4, seven-stars.js s7d11, app.js s7d12.
- S7 Fighters page: OWNED / ALL CARDS toggle. ALL shows unowned cards greyed out with a NOT OWNED tag, and the showcase says where they come from instead of ADD TO SQUAD. Tags: seven-stars.js s7d12, app.js s7d13, css s7d8.

## 2026-12-04 · S7 Chronicle Break: Planet Vegeta
- chronicle.js: new s7 entry planet_vegeta (3 paths, ally choice on path A, SUPERNOVA = deathball renamed via abName, turn limits, fury, 3 endings + true ending). Old hub (chronicle-ui) skips s7 entries.
- seven-stars.js: chronicle() hub + chMoment() + chChoice(). Uses the old scene player (X.storyScene, exported from battle.js) and the .chr-choice overlay. Fights: mode chronicle, hp/atk scaling, s7arena saiyan; battle routes back to chronicle after.
- Cards: nx_bardock (L red ATTACK, ending THE LAST POD) and nx_bardock_whatif (M blue ALL AROUND, TRUE ENDING), src chronicle. Art atg/L_nx_bardock, atg/M_nx_bardock_whatif.
- Tuning: tools/s7-chron-tune.cjs (top/mid/early squads, guarded Supernova 12% every 3rd turn, turn limits). Finals set about 0.9x the best squad threshold.

## 2026-12-04 · S7 Mythic presence + full cards in battle
- Mythic card face (.sc.tcg.r-M): spinning conic rainbow ring (::before), foil sweep on the frame edge (::after), glow, MYTHIC LIMITED crest (sCard adds span.myth-crest).
- Battle (S7): the active fighter is the full TCG card (s7Face + thumbURL in field()), wrapped in .s7-cw; the oval masked cut-out is gone. Mythics get .myth: rainbow aura, card ring, crest, and a flash slam-in on tag-in.
- Tags: seven-stars.js s7d14, battle s7w7, app s7d17, css s7d14.

## 2026-12-04 · S7 signatures for every Mythic + Signature Moves page
- super-fx.js: new SIG cutscenes nx_golden_frieza (gold comet), nx_beerus (Hakai sphere + erase), nx_bardock_whatif (spirit ball). Tag s7sig8.
- battle.js: s7Ult bardock = FINAL SPIRIT CANNON (1.3x through Guard, +25% per KO ally, heals 15% on hit). nx_bardock_whatif gets s7Ult + ultD.
- seven-stars.js: sigtest page is now SIGNATURE MOVES (Battle hub tile). WATCH plays only the cutscene (superCut vs Saibamen stand-in); FIGHT keeps the old sandbox fight. Lists every card with s7Ult.

## 2026-12-04 · S7 squad swap picker + Fighters layout A
- Squad: tapping a slot opens swapPicker(slot), a full-screen box of every owned fighter (rarity filter, OVR/colour/name sort, REMOVE for non-leader slots). It swaps if the fighter is already in the squad.
- Fighters: layout A. Grid on the left, a slim detail panel on the right (card face + name/OVR, stats, kit, button). The big art scene is hidden.
- Tags: seven-stars.js s7d17, app s7d20, css s7d18.
- Fix: the vertical line across Mythic card art came from the masked ::before ring and ::after sweep (the masks did not hold). The sweep is off; the ring is now an unmasked rainbow plate behind the card (z-index -1, isolation). css s7d20.

## 2026-12-04 - Seven Stars: Universe 6, missions, QoL pass, shop unlocks
- **Battle hub**: 5 tiles (2 big + 3), Chronicle Break was falling off the old 2x2 grid.
- **Dead Zone - Universe 6** (`engine.js` `S7_DEADZONES` id `s7dz2`, `after: 's7dz1'`): Frost's Trap / Pride of Sadala / The Legendary Assassin. Reward `nx_goku_ssjb_kk` (deadzone-rewards `REWARD_IDS`). Redzone handler refuses stage 1 until the `after` zone is cleared. Tuned with `tools/s7-dz-tune.cjs [runs] x [zoneIndex]` (final stage hp 0.9 not re-simmed).
- **Dead Zone UI**: zone tabs (`DZSEL`), reward card panel (`REWARDS_DZ`), opens on the first uncleared zone; hub tile tracks it.
- **Shop unlocks**: zone field `shop: [...]` - after clearing the zone those cards are always buyable (`dzShop()` in seven-stars.js; `s7buy` allows `src:'deadzone'` cards only when their zone is cleared). Frost / SSJ Cabba / Hit unlock from Universe 6.
- **Missions** (`s7Rewards`): weekly Dead Zone wins (`W.s7dz`) and Chronicle wins (`W.s7chron`), bumped in the `battle` action; milestones per Dead Zone and per s7 Chronicle (all endings).
- **QoL**: S7 results get RETRY (current squad) + CHANGE SQUAD; COUNTER SQUAD (`counterSquad()` - OVR + colour edge + WEAK TO); last squad per mode (`s7-lastsq-*` localStorage); fighters search + colour/type/source filters + GET IT routing; squad RENAME (preset name); S7 nav dots via `window.__s7dots` (app `navDots` defers to it); mission-ready toast in `wire()`; Settings panel (gear) - `s7-vol`, `s7-mvol` (sfx.js `setVolume`), `s7-shake` (html.s7-noshake, battle `shake()`), `s7-motion` (html.s7-calm), `s7-cutshort` + `s7-cutseen` (super-fx auto-finish), `s7-fx`.
- **Patch notes**: S7 edition "Break the Timeline", `S7_PATCH_VERSION = 2026120402`.
- Next: S7 Gear (Mickel has a plan).

## 2026-12-04 - Seven Stars gear v1
- Reuses the main game gear system (gear.js, armory, gear picker, loadout rig). `S7_GEAR` in gear.js = Dragon Ball-only bases; engine `giveGear` + `gearBuy` and the armory catalog are limited to it when NEXT / AUT_NEXT.
- Drops in S7: Story wins give shards (+ gear on first clears, Gold/Silver from first boss clears, 15% on replays); Daily Boss and Dead Zone now drop gear + shards in S7 too.
- Squad screen: 3 rarity-framed gear sockets under every fighter (`gstrip` in squad(), opens `X.gearPicker`), and the main game `loadoutRig` in the side panel (AUTO-EQUIP, ARMORY). app.js `afterGear` refreshes the S7 page instead of opening the card sheet.
- Gear tags (S7 only): `S7_TAGS` in gear.js re-tags 18 Dragon Ball pieces to S7 categories (Saiyans, Son Family, Vegeta Family, Frieza Force, God Ki, Androids, Majin...), applied at load when window.AUT_NEXT.

## 2026-12-04 - End of Part 1: Movie Villains + Ki
- New cards: nx_turles (R red ATTACK), nx_cooler (L purple ALL AROUND), nx_janemba (L yellow DEFENSE), nx_broly_ssj (L green ATTACK), all src deadzone, Movie Bosses + Powerful Opponent.
- Dead Zone `s7dz3` Movie Villains (after s7dz2): 8 stages, 2 per villain in release order. `st.part` labels a part; `st.reward.card` grants that card in the redzone handler (partCard). UI shows PART UNLOCKS panel (`partCards`).
- Tuned with s7-dz-tune.cjs 5 x 2: hp set at 75%->92% of the META squad threshold, rising per stage.
- Energy renamed Ki in S7 (battle.js `EN()`), S7 cap 8 -> 10 (pve-turns + battle UI + s7koKi/destroyer/golden caps).
- This is the last wave of PART 1. After it, power creep starts: new cards get bigger kits.

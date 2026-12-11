## 11 Dec 2026 · Claude · One Piece Island Dweller (new game, own link)
- New separate game at `/island-dweller/`. Screens only so far: 3D Home and Voyage, Crew, Cards, Battle menu, Shop. No battle engine, accounts or saves yet; numbers, rarities and pulls are placeholders.
- Source lives outside this repo, in the `GrandBounty` folder on Micke's PC. Edit there, then run `python publish.py`: it copies into `island-dweller/` and stamps `?v=` tags. Don't edit `island-dweller/` directly, the next publish overwrites it.
- Cards are still images baked by `bake.html` (local only): pirates are wanted posters, Marines and Revolutionaries have their own frames. Micke wants no effects or motion on them (lag).

## 11 Dec 2026 · Claude · Old game roster cut + fixes
- Old game (`?old`) roster cut is done at runtime in `engine.js` `cutAnime()`/`refundCut()` (nothing deleted from cards-list.json): 19 anime gone (`CUT_ANIME`), all Mythic/UR cards gone, plus top-end forms and Micke's picks (`CUT_FORMS`). ~217 fighters left. Owned cut cards refund shards; cut gear (`CUT_GEAR`, ~95 pieces) refunds 150 gear shards each. Seven Stars is untouched.
- Events stay; only battles/stages that use cut cards are pruned. Empty Story Arcs show NEW CHAPTERS COMING. Dead Zones of cut anime are dropped. A cut reward card pays 2,000 shards instead (`giveCardTo`). Campaign unlock now follows the previous remaining chapter.
- Service worker retired (it stalled loads until a hard refresh): `sw.js` unregisters itself; both index files clear registrations. Page-level load watchdog in both index heads; engine boot watchdog skips while signing in.
- Classic button in the Seven Stars sidebar opens `../?old`. One-time Legacy Reward for old players (by old card count). Fixed `?old` redirect (stray control char) and the old-game reload loop (cross-mode grant counter, `account.js storeSave`).
- Seven Stars summon page is layout B (banner tabs, card spotlight, pull column). 5 S7 cards had anime 'DBS'/'DB' and never drew; set to 'DBZ'.
- GAME-GUIDE.md: how the old game works, for the coming rework. Its section 7 lists loose ends (weekly event and packs for cut anime, item arts from cut series).

## 3 Dec 2026 · Codex · Seven Stars Buu Saga trio

Added Mythic SSJ3 Goku & SSJ2 Vegeta (95), Sparking Supreme Kai (87), and Extreme Dabura (79), using Micke’s three supplied portraits. The duo uses the existing two-hit tag Ultimate; it has no partner toggle or custom cutscene. Shin and Dabura use standard battle mechanics with category-based Leader Skills and Z Abilities. Dabura has no Ultimate.

## 3 Dec 2026 · Claude · Sukuna, Madara, Gojo signatures v2

Sukuna: domain flood (red-black sky, blood sea ripples, 伏魔御廚子), detailed shrine (3 roofs, horns, skull row, toothed mouth gate, burning eyes), Dismantle/Cleave cuts that stay open + 解/捌 stamps, World-Cutting Slash tears a black seam across the screen. Madara: chakra flames, skeleton → armour (4 arms) → wings → tengu head w/ crescent horns + red eyes, twin katana cross-cut, ground fissure. Gojo: Six Eyes iris close-up, 術式順転「蒼」 gravity well pulling debris, 術式反転「赫」 repulsion, collision → 虚式「茈」 sphere erasing a black channel with disintegrating edges. All three use clearTitle so the move name fades once the attack starts. Cache sx23.

## 3 Dec 2026 · Claude · Rebuilt the 8 Codex/ChatGPT signatures

Rebuilt gohan_beast (violet charge + gold lightning, drilling helix SBC with spin rings that pierces through), gogeta_ssj4 (giant blue sphere w/ crimson SSJ4 bolts, ×100 slam, screen-filling beam), ulquiorra_segunda (green javelin forms, thrown, towering green explosion dome), grimmjow_sexta (blood drop ignites cero, crimson-ringed sphere, beam with red double helix), ichigo_vasto_lorde (horns cero: black core, red edges, black lightning, darkened screen), sukuna_final (shrine rises from blood sea, unseen slashes shred the screen, World-Cutting Slash splits it diagonally), gojo_is_back (赫 Red + 蒼 Blue orbit in and fuse into 虚式「茈」, erasing a black line through the world), madara_susanoo (Susanoo forms in layers: ribs, armour, eyes, wings, then a giant blade sweep). All now use the shared engine look (no quiet/timeline overrides), long timeline. Old Codex assets (gogeta-plasma.webp etc.) are no longer referenced by these. Cache chain sx22. Preview: ?supers.

## 2 Dec 2026 · Codex · Original card PvE turn-system migration

Reworked original AUT PvE to choose three fighters from the existing six-card squad, first chosen leads, one active and one action per turn. Kept all 739 current cards, current kit definitions, gear, levels, diamonds, Limit Breaks, unlocks and saves. `/next/` and its new sprite kits are separate and untouched. Live PvP keeps its synchronized legacy combat rules.

Added `js/pve-turns.js` and `pve-turns.css`. Shared Energy starts 3/caps 6, gains 1 per subsequent own turn; Strike/Blast are fixed basic commands generating 1 Energy and 20 gauge, Special costs 2/builds 30, Ultimate costs 4 and full personal gauge. Kit-specific discounts/refunds still apply. Each fighter retains gauge on the bench; damage grants 10 per hit capped 20 per enemy turn. Switching is free before attacking once per turn, outgoing unavailable next TWO FULL own turns (return turn +3); forced KO entry bypasses it and allows choosing the next fighter. Removed universal Guard, clashes, generic chain bonuses and generic team/tag attacks in PvE. Explicit kit Guard/counters/tag assists remain. Great Ape keeps its explicit Remember Pan action. Special-draw effects grant a free next Special. Blast remains for existing ranged/absorption kit compatibility.

Only selected three contribute team effects. Existing Arts Deck battle items become fixed commands with loadout quantities and consume the action. Selected lineup HP is mapped back to original six slots for paused Crucible/Draft modes. Bosses use fixed baseline HP/stats without player-team scaling, old giant stage multipliers, damage caps, scripted bonus boss skills or retreat timer; stage objectives and existing character mechanics remain. Current kit power is intentionally preserved pending later character reworks. Rebased Daily Boss damage rewards to 1,000/2,500/4,000/6,000/8,000 and its achievement to 8,000 damage, preserving reward amounts, IDs and prior claims. Gear shard gain uses the new damage scale. Updated guide/tutorial and in-battle cooldown/gauge readouts. Cache chain `pve-turns1`.

Validation: `node tools/check.js`; `node tools/test-pve-turns.cjs` exercises all 739 cards across 2,956 actual-engine attack cases, one-action limits, AI, personal gauge, cooldowns, forced entry, item quantities, Energy/damage-gauge caps, saved-HP mapping, unchanged stored kits and fixed boss baseline. Browser checks use actual `startBattle` with an isolated local context so no account save is modified: three-card selection, full card rendering, automatic enemy response, Natsu signature, free switch, retained gauge, baseline boss HP and a complete Natsu auto victory in five turns (three enemy KOs). Broader encounter balancing and staged kits remain future work; no claim that all kit combinations are balance-tested.

## 2 Dec 2026 · Codex · AUT Next PvE rebuild

Added a separate project under /next/ on the same site, with its own modules, sprite assets and aut-next-lineup-v1 storage. See next/AGENTS.md and next/HANDOFF.md for agreed combat rules, approved Natsu/UI Goku kits and remaining work. Features include choose-three-from-six, one active fighter, shared Energy, per-character gauge, automatic chance dodge, free switching with cooldown, forced KO replacements and Natsu E.N.D. Four other kits are explicitly practice placeholders.

## 1 Dec 2026 · Codex · Beast Gohan

Added a hand-built Special Beam Cannon to the solo Beast Gohan card, with a violet charge, gold spiral and a piercing exit. Cache chain sx21.

## 1 Dec 2026 · Codex · Gogeta beam scale

Doubled the thickness of SSJ4 Gogeta’s discharge and the diameter of its contact flare. Cache chain sx20.

## 1 Dec 2026 · Codex · Gogeta plasma rendering

Replaced Gogeta’s charge rings and beam geometry with a custom procedurally drawn 20-frame plasma atlas. Palm ignition, discharge and contact share the same material. Cache chain sx19.

## 1 Dec 2026 · Codex · Gogeta sustained ultimate

Gogeta now gets a dedicated timeline with a collapsing charge field, traveling pressure fronts and a sustained, target-tracked impact. Cache chain sx18.

## 1 Dec 2026 · Codex · SSJ4 Gogeta

Added a hand-built Big Bang Kamehameha ×100 signature for gogeta_ssj4. The charge compresses before an expanding blue-white discharge. Cache chain sx17.

## 1 Dec 2026 · Codex · Battle effects preference

Recorded Micke’s preference for hand-built effects in AGENTS.md.

## 1 Dec 2026 · Codex · Remaining four battle animations

Ulquiorra throws a lightning lance, Grimmjow fires a blood-charged Gran Rey Cero, Sukuna summons an illustrated shrine before World Cut, and Gojo merges Red and Blue into a rotating Hollow Purple. Added four transparent WebP assets and bumped the module chain to sx16. Tested the game cutscene player at 896×504 and 390×844 through attack, impact and overlay dismissal. Move titles fade before the attack so they clear the artwork.

## 1 Dec 2026 · ChatGPT · Animation preview

Rebuilt Perfect Susanoo with a dedicated illustrated armor sprite and a descending sword cut. Retimed Hollow Ichigo’s Cero to release in the final 110 ms. Review local previews before publishing.

# Handoff log — newest first
Every AI adds an entry here at the end of a session (see AGENTS.md).

---
## 2026-12-01 · Codex · Cero Oscuras readability
- Rebuilt the dark beam with a wider black interior, red luminous boundaries, edge filaments and a rounded energy front. Restored the original beam renderer for all pre-existing signatures including Father–Son Gohan. New six use shorter attack timelines and no pre-impact slowdown. Cache chain sx14.

---
## 2026-12-01 · Codex · Beam rendering and impact timing
- Replaced flat layered beam ribbons with transparent falloff, a slender core and bounded energy filaments. Added contact hold, lasting recoil and character-dependent finishing residue for the recent six signatures. Cache chain sx12.

---
## 2026-12-01 · Codex · Signature choreography revision
- Compared original signature staging with the six additions. Rebuilt Ulquiorra detonation, Gran Rey Cero helix and Sukuna shrine/cut choreography. Removed shared rocks/dust from these six. Cache chain sx11.
- Remaining visual review covers desktop playback.

---
## 2026-12-01 · Codex · Signature playback follow-up
- Replaced the beam and impact orb with a pointed lance that follows an arc to the target. Charge lightning fades on release. Aligned Grimmjow and Ichigo with their catalog moves, Gran Rey Cero and Cero Oscuras. Suppressed shared background speed rays for these six signatures. Cache chain sx10.

---
## 2026-12-01 · Codex · Signature effects detail
- Added wing silhouettes, staggered claw scars, a mask glare, shrine roof tiers, paired Red/Blue trails, and a target-tracked meteor to the six recent cutscenes. Cache chain sx9.

---
## 2026-12-01 · Codex · Signature effect alignment
- Removed foreground scene fills from the six new signatures so card art stays visible. Signature effects track the moving target, Ulquiorra's lance ends at the target, and Hollow Purple travels on the line between both fighters.
- Bumped the cutscene import chain to sx8.

---
## 2026-12-01 · Codex · Six signature Super animations and repository recovery
- Restored the full 1,933-file tree after the prior push accidentally reduced it to five files. Preserved the performance changes.
- Added bespoke 5.5-second Ultimates for Ulquiorra Segunda Etapa, Grimmjow Sexta Espada, Ichigo Hollow Awakening, Sukuna Final Arc, Gojo The Strongest Is Back and Madara Perfect Susanoo. Existing preview via ?supers includes them.
- Bumped the super-fx cache chain to sx7. Check visual feel on actual devices.

---
## 2026-12-01 · Codex · Super animation performance
- Reduced super cutscene canvas resolution to 1×, capped live particles at 240, reduced radial dragon/orbit rays and hit burst counts, removed the costly full-screen chromatic drop shadows, and capped rendering to roughly 30 fps while preserving real-time cutscene duration. Gear 5 and Boruto signatures remain scripted.
- Bumped super-fx import through battle.js/app.js/index.html to sx6. CSS unchanged.
- Unfinished: Verify subjective smoothness on Micke’s PC and tune further if needed.

---
## 2026-11-28 · Claude · gear: open slots + team strip
- Any gear fits any of the 3 slots (SLOT_TIER is now just a legacy label). Requirements live in gear.js GEAR_REQ: Gold needs a Legendary+ card, Silver Epic+, Bronze none. gearReqOk() is checked in engine gearEquip and shown in the picker.
- Team page: gearStrip(key) shows a 3-slot mini gear row under every card. Tapping opens gearPicker and the page re-renders in place.

---
## 2026-11-27 · Claude · GEAR v1
- js/gear.js: GEAR_BASES (8 items, icons in items/gear/*.webp), TIERS, rollGear/rollSub, mainStats (big-number scale), applyGear (folds gear into card st, gearHp, pas.e). 3 slots per fighter: 0 Gold, 1 Silver, 2 Bronze. Signature gear goes in Gold later.
- Engine: P.gear {items, eq{cardKey:[g,s,b]}, shards}, starter kit of 4 pieces. Actions gearEquip/Upgrade/Reforge/Salvage/Buy. Drops on Dead Zone clears and replays, Daily Boss and Crucible clears.
- Battle: fighter() HP += gearHp/100. senzuGear heals 25% once at turn start below 30% HP.
- App: effSig applies gear from ST.gear. loadoutRig on card pages, gearPicker, PAGES.armory with Gear Exchange, gearDetail (upgrade ring, reforge, salvage). Rarity frames in qol.css (.g-B/.g-S/.g-G).
- TODO: Signature gear, a better turtle_shell crop, more items.

---
## 2026-11-27 · Claude · stats beyond 99 + big-number Battle Stats
- Real card stats are no longer capped at 99 (effSig, ascendCard, awakening in app.js), so levels, diamonds and Ascension keep adding. OVR is still capped at 99. The card FACE still shows min(99) (cardkit). Battle uses the real uncapped stats.
- Card page shows battleStatsPanel(): HP = battle HP formula x100, STRIKE/BLAST ATK and DEFENSE = stat x420, SPEED/TECHNIQUE/IQ = stat x100 (STAT_SCALE). Gear (next, DBL-style) should add bonuses on this scale.

---
## 2026-11-27 · Claude · Crucible balance pass (best-team auto run, no items)
- Breather: +12% per stage. Boss stages fully heal and revive KO at 30% (engine crucibleResult). Stage boosts retuned in crucible.js: 4-12 up, 21-29 up, AoE-heavy late stages down, walls 42/44/48/50 down, easy 38/41/46/47 up.
- Result: best team on auto with no items and no saves dies around stage 23, with pressure from stage 6. Clearing 50 needs items, saves and counters, by design.

---
## 2026-11-27 · Claude · Dead Zone balance pass (best-team autoplay sims)
- Team used: boruto X, shanks, kokushibo_moon_eyes, goku_jiren, gogeta blue, gohan ultimate. Target: later zones win but cost fighters, and each zone is a bit harder than the last.
- Late single-target New Gen bosses (ngEnrage 2, not AoE) get a 70% per-turn per-target budget (was 45%), so they can finish fighters.
- Uchiha/Zeref zones (AoE bosses) use the AFO recipe (low pow, low dmg, low cap). Dio and Ankhseram have less HP and more damage. Onigashima stages get extra boost (last-door.js, stage 4 untouched). Pokemon League: resist 35 (was 60/65), boosts x0.8 then x0.82 on stages 2-5. Still hard without Pokemon cards, by design.
- Results after tuning: classic zones and Court are wins with 0-5 lost. Onigashima 0-2 lost. Dio 0/0/2 lost. Uchiha 0/0/1. Dragon 5/3/1. Pokemon mostly losses without PKM cards.

---
## 2026-11-27 · Claude · New Arrivals cinematic + first Ascension
- js/arrivals.js showArrivals(): runs after the patch notes. It shows cards with added > P.seenCardsAt plus cards whose ascension.added > P.seenCardsAt, then act seenCards. Players with no seenCardsAt start from the first batch that shipped with this feature (hardcoded timestamp in arrivals.js). ALWAYS set added: Date.now() on new cards and ascension.added on new kits so they show up.
- Ascensions so far: shigaraki_final (CATASTROPHE: shred, burn, nullPassive, energyBurn, dmg 40, dr 20, endure 1, 300% AoE). First was jotaro_starplatinum (timeStop 25, dmg 40, doubleStrike 35, pierce, +30% vs JJBA, endure, dodge, new Special).
- New: jonathan_hamon_overdrive, bucciarati_sticky_fingers, kakyoin_hierophant_green (pairs with Jotaros).

---
## 2026-11-27 · Claude · ASCENSION system
- Micke picks 1-2 veteran cards each week and we hand-design each kit. To make a card ascendable, add card.ascension = { ver, n, d, e, replace?, mv?, tx?, url?, fy? } in cards-list.json. e adds to (or, with replace:true, replaces) the passive. d is the full new description shown when ascended.
- Requirements (engine act ascend): 7 diamonds, 2 extra copies (e.n>=3), shards (L 8000, M/X 15000). Sets club entry asc=1. app effSig then applies ascendCard(): +2 OVR, +4% stats, kit swap. This uses the old asc field (was a placeholder).
- UI: ascensionPanel (NOW vs ASCENDED compare, requirement chips, gold ASCEND button), ascendFX cinematic, and a cardkit gold frame (ornate border, corner crests, top crest, sparkles, ASCENDED mark), drawn LAST in the render so the rarity frame does not cover it. img[data-asc] gets a pulsing gold aura (qol.css). If the frame design changes, bump the thumbnail key (now t16).
- tools/check.js: diff now only covers js/css/html with a big maxBuffer (the giant cards-list diff crashed it).
- No card has an ascension kit yet. Waiting on Micke's first picks.

---
## 2026-11-27 · Claude · Veteran wave three (40 cards)
- 40 older M/L kits got role-based additions (Giorno and Gogeta SSJ4 reverted after a quick sim: 4/4 vs the top new Mythics, so 38 remain) (only keys they lacked, so existing numbers and text stay true) plus a "Veteran refresh:" line in pas.d and c.vet=1. Skipped Dead Zone bosses, rewards and today's new cards. FIGHTER: drain/endure/pierceSpec/firstNull. ASSASSIN: first/exec/firstNull. TANK: shield/reflect/endure/regen. SUPPORT: teamDmg/teamHeal/endure. SHOOTER: spec/pierceSpec/gaugeBoost. Mythics also get ultDodge. Legendary numbers are x0.8.

---
## 2026-11-27 · Claude · card art tint
- cardkit.js: the type-colour hard-light glow over non-cutout art (alpha .55, radius 560-620) was tinting art, e.g. orange on One Piece cards. Now soft-light alpha .18, radius 220-260 (edges only). Thumbnail cache key bumped to t14 so cards re-render. Micke rule: never cover the art.

---
## 2026-11-27 · Claude · Luffy Gear 5 + flash duo
- luffy_joyboy_dawn (transforms to Gear 5 for 35% gauge from turn 2), kisuke_yoruichi_shunko, soifon_yoruichi_onmitsukido (L). Both duos pair with every SOI FON / YORUICHI card id (list built when they were added, so new Soi Fon or Yoruichi cards need adding to their pair.ids).

---
## 2026-11-27 · Claude · 2 Dead Zones + 3 Story Arcs
- New Gen zones ng-uchiha (stages 15-17: obito_ten_tails, obito_six_paths, madara_ten_tails) and ng-dragon (18-20: zeref_black_wizard, acnologia_dragon_king, zeref_ankhseram). Tuned above the Dio zone, and enrage applies. Full-clear rewards: obito_six_paths and acnologia_dragon_king (now Dead Zone exclusives).
- Story arcs (engine ARCS, existingReward): shibuya (JJK, reward gojo_is_back), infinity-castle (DS, reward ds_trio), blood-war (BLE, reward toshiro_daiguren_frozen_field). Not sim-tuned. Boosts follow the older arcs.

---
## 2026-11-27 · Claude · Demon Slayer wave
- pair can now be an array, and {all:true} requires every listed id on the team. Kamaboko trio: tanjiro_sun_breathing, inosuke_beast_breathing and zenitsu_thunder_god (added).
- New: gojo_infinity_red (L), goku_jiren_mui_clash, kokushibo_moon_eyes, rui_spider_threads (tank).

---
## 2026-11-27 · Claude · bench splash fix
- Sukuna Final (ultAoe) was KO-ing benched cards in the Dead Zone. In the H() hit helper, splash on non-active targets from deadZoneEnemy or ngEnrage attackers is now x0.3. The active target still takes the full hit.

---
## 2026-11-27 · Claude · Zeref/Mavis/Joker/Charon/Shinra Aegis + new kit keys
- New generic passive keys (battle.js startBattle): allyAnime {anime, dmg, dr} boosts every teammate from that series. pair {ids:[...], dmg, dr} gives the card a bonus when a listed card is on its team.
- zerefRevive (kitEffects): Special or Ultimate revives a KO'd ally at 50%, twice per battle. The player taps a KO'd bench slot to mark who (side.reviveMark), otherwise the highest OVR is revived.
- Cards: zeref_ankhseram (zeref_black_wizard already existed), mavis_fairy_heart, joker_trump_card (L), charon_great_wall (L), shinra_bansho_aegis (uses batch piccolo cover, revive 60). shinra_bansho got a pair back to Aegis.

---
## 2026-11-27 · Claude · THE CRUCIBLE (new signature mode)
- js/crucible.js: CRUCIBLE_STAGES (30 rows: enemy names/ids, boost, rules, weak, tip, boss), items, rewards. To add a stage, append a row. To make one harder, raise its boost.
- One continuous run: 6 fighters from My Team. HP, KOs and gauge carry over (stage.crucible to startBattle). Fighters heal 8% after each stage and fully after bosses. Healing in fights is halved (f.crucibleHalf). Items (senzu, revive, team heal) only work between stages, +1 per boss (cap 5).
- Engine actions: crucibleStart, crucibleEnter (leaving mid-fight counts as a loss and reverts to the save), crucibleResult (first clear gives the full reward, replays give 20% coins), crucibleSave, crucibleItem, crucibleAbandon. State is in P.crucible.
- Battle: cruciblePage, crucibleStageObj, crucibleEnd (CONTINUE chains straight into the next stage). Mode tab crucible is in MODES_ON.
- Micke: only stages 1-3 should be easy. The mode must be very strategic and hard but beatable, and very rewarding.
- Tested: a top all-Mythic team on auto, with no items and no saves, falls at stage 8. Bosses at 10, 20 and 30.
- Now 50 stages (bosses at 10, 20, 30, 40 and 50). Enemy HP is x0.62 and attack x1.08 in the Crucible block of startBattle, because fights took too long. Enemies enrage when low from stage 4 (ngEnrage). TODO: exclusive card for the final stage (needs art).

---
## 2026-11-27 · Claude · Story Arcs fix
- Story Arc fights never started. Arc chapters pass chapter.enemy as one id string, and enemyTeam() (changed in cb4bedf) did campTeam(stage.enemy), which looped over the letters and gave an empty enemy team, then crashed in syncReworkMatchup. Fixed with campTeam([stage.enemy].flat()). Also guarded next?.ver?.startsWith in the form button label.

---
## 2026-11-27 · Claude · dual banner + 10 cards
- DUAL BANNER: engine bannerList() returns every live limited banner. Fusion Reborn (DB) and Emperors & Warlords (OP: Shanks, Mihawk & Crocodile, Lucci, Crocodile) both run now until 4 Dec (SAIYAN_START/END). Players pick with act bannerSelect (P.bannerSel). Pending packs stay tied via P.bannerBoughtSel. ST.banners powers the .bnr-switch tabs. The Espada code is still there but unreachable while these run.
- New cards: boruto_two_blue_vortex (X99), minato_reaper_death_seal (L), lucci_cp0_leopard, sasuke_the_last_rinnegan (support), crocodile_sand_king (L), mihawk_crocodile_cross_guild, shanks_divine_departure, naruto_the_last (L), naruto_six_paths_truth and zabuza_demon_of_the_mist.
- All 19 other BOR cards got +10% dmg and +8% dr, noted as "Boruto bonus" in their pas.d.
- Minato art (atg/L_minato_reaper_death_seal.webp) has a phone-number ad at the bottom, so the card is cropped to the top. Re-crop the art file if possible.

---
## 2026-11-27 · Claude · Fusion Reborn banner
- 5 new DBZ Mythics: vegito_potara (transforms: SSJ for 25% gauge from turn 2, then Blue for 40% gauge after one full turn), gogeta_blue_soul_punisher, vegeta_majin_pride, gohan_future_final_stand and gohan_ultimate_awakened (support).
- Limited banner "FUSION REBORN" (engine.js SAIYAN_START/END) runs 28 Nov to 4 Dec and starts right after Resurrección. Featured cards are not exclusive.
- battle.js kitEffects now parses "Heal the whole team X% max HP" in Specials. It was silently ignored before, e.g. Doppo.
- Quick 1v1 sim vs the top 8 Mythics: Gogeta 8/8, both Gohans 7/8, Vegito 6/8, Majin Vegeta 5/8 (then buffed).

---
## 2026-11-27 · Claude · Baki series
- New anime code BAKI (registered in cardkit ANIME, engine ANIME_NAMES + Baki Pack, app pack theme + cinematic). 14 cards from Downloads/ATG, art in atg/*_baki-*.jpg. Ignored Mythic/canvas.png (blank).
- Micke wants the Bakis and Yujiros extremely good: Mythic Baki, Yujiro and Baki & Yujiro at 97 with heavy kits, Legendary Baki and Yujiro at 92. Doppo Epic (doppo_martial_god) is the support: team +15% damage, 6% team heal, 20% shield.
- Not sim-tested yet, and art crops are default (fy .2). Check them on device.

---
## 2026-11-27 · Claude · Mythic Dio
- New card dio_za_warudo (Mythic 96 Assassin, art atg/M_dio_za_warudo.webp). Built to match giorno_gold: in 1v1 autoplay sims it went 4-4 head-to-head with Giorno, and 21/28 vs the top Mythics (Giorno 25/28).

---
## 2026-11-27 · Claude · 2 new Dead Zones
- js/new-gen-zones.js: ng-afo "Symbol of Evil" (stages 9-11: all_for_one_symbol_of_evil read, dabi_final rush, all_for_one_quirk_overload mix) and ng-dio "The World" (12-14: dio_vampire read, dio_the_world break, dio_the_world illusion).
- RULE from Micke: every new Dead Zone must be slightly harder than the last ones. Bosses from index 9 up enrage when low (ngEnrage: +30% damage under 50% HP, +60% under 25%; from index 12 (Dio) ngEnrage=2: +45% and +90%, and their dmg was raised another 25% on 2026-11-27), because Micke wants them still killing late in the fight. Index >= 9 uses Aizen-final strength x (1 + 5% per stage), then a per-stage ngAdj tune: pow = boss stat boost, hp, dmg, cap = biggest share of boss HP one hit can take.
- Tuned with simulated fights (6 Mythics at 94 OVR or lower, autoplay): Aizen final wins every time. New stages were roughly 50/50 for autoplay. RAISED again 2026-11-27 after a friend auto-cleared Road Roller with no losses (Dio stages: dmg 2-2.4, cap .26-.34). Real players who answer the warnings do better.
- AoE bosses (AFO Epic, Dabi) hit the whole bench every turn, so they need low dmg plus low pow, or they wipe 6 fighters in 4-6 turns.
- Full-clear rewards (deadzone-rewards.js): ng-afo gives all_for_one_quirk_overload and ng-dio gives dio_za_warudo (Diavolo is back in packs). Reward cards are removed from packs and evolutions automatically.
- Patch notes 2026112702.

---
## 2026-11-27 · Claude · save backups + error reporting
- Backups (engine.js snapshot() inside save): one snapshot per day on the device (last 7, localStorage key <save>-backups) and in the cloud (users/{uid}/backups/{YYYY-MM-DD}, last 14). Players restore from Players → SAVE BACKUPS. A restore keeps a "before-restore" copy and keeps playerGrantRevision so grants don't loop.
- Errors: window error and unhandledrejection go to the Firestore errors collection (max 10/session, deduped). If that fails, the last 20 stay in localStorage aut-errors.
- Firestore rules for backups + errors were PUBLISHED by Micke on 2026-11-27, so cloud backups and the errors collection are live. When changing rules, start from the live rules in the console, not the old firestore.rules file.
- tools/check.js now also fails if one module is imported with two different ?v= tags (that loads 2 copies). It caught rivalry.js (fixed). account.js must keep the same tag in app.js and engine.js.

---
## 2026-11-27 · Claude · passive text audit
- 47 Epic+ passive descriptions now show their real numbers: a "Base: ..." sentence lists stats from pas.e the text didn't mention (dmg, dr, burn, shield, etc). Outdated "Awakened: +N% damage" lines now read "Total: +X% damage". Netero skipped (2.5× already matches). Check: every numeric pas.e value for those keys appears in pas.d. Keep this true when editing kits.
- Echo Hollow and Unstable Seal are campaign-only enemies with no passive. Left as is on purpose.

---
## 2026-11-27 · Claude · QoL pack
- New engine actions: sellDupes (sells spare copies for coins, keeps 1, skips locked/favourite) and claimAll (login, missions, achievements, Pass free/premium tiers; skips pick tiers; repeats up to 3 sweeps). Shred all now skips locked cards.
- Home: todoStrip() + claimableCount() in app.js, a TO DO box with a Claim All button above the quick strip. Banner countdown on the home featured tile and Summon button.
- My Cards: .dupe-bar with SELL ALL DUPES / SHRED ALL (confirm prompts).
- Patch notes 2026112701 (Quality of Life). Tested locally with the stubbed-login QA copy: claim all, sell dupes (locked kept) and the to-do strip all worked.

---
## 2026-11-27 · Claude
- How It Works (kitBreakdown in js/app.js) is a SHORT plain-words summary. Micke wants it simplified, not the full kit text. It shows a role line, a simplified Special (specialSimple), a simplified passive (passiveSimple + KIT_WORDS numbers), then a tip (kitTip). New passive effect keys need a plain-words entry in KIT_WORDS.

---
## 2026-11-26 · Codex
- Veteran wave two updated 24 existing kits: 12 Legendaries, 9 Mythics and 3 Rainbows. Retained card identities and OVRs, excluded Dead Zone enemy cards, and reused combat effects. Full roster in patch notes 2026112605.

---
## 2026-11-26 · Codex
- How It Works now gives one short play tip based on the kit, including a dedicated Mahoraga tip, across cards and form previews. Full kit text stays in its original panels.
- Legendary, Mythic and Rainbow pack walkouts reveal the framed card with rarity-colored effects in both single and multiple pulls. Reduced motion skips the cinematic.

---
## 2026-11-26 · Codex
- How It Works now renders for every card detail, including unowned cards, kit previews and transformation forms. It includes the Special and falls back to the card’s passive description when its effect keys are custom. Uses text nodes for the bullets.
- No kit changes. The separate audit for inaccurate passive descriptions remains open. Patch notes version 2026112604.

---
## 2026-11-26 · Codex
- Refreshed 30 older cards (20 Legendary, 10 Mythic) with existing kit effects: cover on tag-out, shield stripping, Guard piercing, reflection counters, team healing, bench pressure, Energy drain and targeted Special upgrades. Full roster list is in the version 2026112603 patch notes.
- Kept card IDs, OVRs and rarities intact and excluded every card resolved in current Dead Zone enemy lineups. No battle engine or Dead Zone rule changes. This is a kit pass; the wider passive-description audit is still open.

---
## 2026-11-26 · Codex
- Added two Epic roster alternatives: Armored Titan Reiner gives an incoming ally a 25% shield on his first live tag-out, and Double Mangekyo Kakashi strips the active enemy’s shield with a 245% PWR Special. Reused the existing cover and shield-strip mechanics.
- No changes to Dead Zone rules, top cards, card IDs, rarities or OVRs. Patch note version 2026112602 announces the two buffs. Test more roster slots before expanding this pass.

---
## 2026-11-26 · Codex
- Added the mandatory Balance & Team Building patch notes at startup. Got It records the current numeric version in the signed-in player’s normal local and cloud save. The popup blocks navigation and Escape until dismissed.
- For the next player-facing patch, update the notes and increase PATCH_VERSION in js/patch-notes.js. Bump its importer and entry-point cache tags. Today’s notes include Fast Training, Dead Zone briefings, the rarity audit and the seven-card balance pass.

---
## 2026-11-26 · Codex
- Added exact target-level training and a level-100 shortcut on owned cards. The preview shows costs and balances for coin, ticket, and mixed payment, with a confirmation before spending. Coin training uses the existing 8 coins per XP rate. Tickets-only training warns about unused XP from rounding, and mixed payment uses whole tickets plus the exact coin remainder. The engine rejects stale quotes.
- Existing single-train engine actions and battle XP still work. No card or balance edits.

---
## 2026-11-26 · Codex
- First card balance pass. Reduced Gear 5 Luffy’s Special refunds, Flash Goddess Yoruichi’s counter and mark returns, Full Hollow Ichigo’s Ultimate refund, and Samehada Kisame’s baseline Water Dome shield. Removed Kisame’s generic Energy burn while keeping the Blast absorption and steal.
- Buffed Light-Speed Admiral Kizaru’s shield removal, Ice Age Aokiji’s frontline shield and damage reduction, and Strength of a Hundred Tsunade’s bench healing and team shielding. Card IDs, rarities and OVR are intact. Retest these seven in PvP and dedicated New Gen lineups before broader changes.

---
## 2026-11-26 · Codex
- Added a full-screen pre-fight briefing to every Dead Zone stage. It shows boss kit and stage rules, warning responses, recommended team tools, damage bonus tags and entry requirements. Stage launches still go through the original battle entry point. Locked stages can be scouted.
- No balance changes. The briefing uses the current stage rules and the nine New Gen encounter mechanics.

---
## 2026-11-26 · Codex
- Ranked all 612 playable cards for the first balance pass using 93 headless fights per card, split between solo, 3v3 lead and 3v3 bench scenarios. Three campaign-only NPC cards were excluded. Gear 5 Luffy, Flash Goddess Yoruichi, Gojo & Sukuna, Samehada Kisame and SSJ4 Gogeta led the benchmark.
- Use the results as a baseline for manual testing. Initiative was alternated, gear and player upgrades were excluded, and the benchmark does not simulate live PvP choices or mode-specific boss rules. Hollow Mask Ichigo was #12, Ulquiorra #43, Nel #49 and Grimmjow #56. Test Nel with an all-Espada team before adjusting her. No gameplay edits were made.

---
## 2026-11-26 · Codex
- Completed the OVR portion of the rarity audit. Adjusted 83 cards to their current rarity bands: 7 Epics, 45 Legendaries and 31 Mythics. Kept card IDs, rarities, stats and kits intact.
- The passive-description audit and the later backlog are still open. Card data is fetched without cache, so this change needs no cache-tag bump.

---
## 2026-11-26 · Claude
**Done (all live):**
- Balance: enemies scale 55% with your team in Campaign, Dead Zone and Boss (`TEAM_SCALING`). Dead Zone enemies can't heal
  (heal guard plus an HP ratchet). Sukuna's World Cut is floored at 70% max HP. New Gen signature hits are capped per turn. Aizen New Gen is softened.
- Paused every battle mode except Campaign, Dead Zone, Live PvP, Story Arcs, Daily Boss and Season Pass (`MODES_ON`).
- Team building: Squad Bond (4/5/6 sharing a tag gives damage reduction, regen and a leader KO save), Multiverse bonus (3+ series),
  11 archetype tags (`arch` in cards-list.json, e.g. Protagonist, Rival, Speedster) usable in filters and bonds.
- Cards show "How it works" and "Level & Diamonds" panels. The Limit Break label is explained.
- Battles show passive icons under each fighter. Transformations now animate on the card itself (transform-fx.css).
- Resurrección banner ends 28 Nov 00:00 UTC (`ESPADA_END`).
- Same-name cards got distinct version names. Removed the Epic and Rare Makima (only the Legendary is left). 615 cards.
- Added AGENTS.md, this file and `tools/check.js`.

**Not done / next up:**
- Card audit: 83 cards rated outside their rarity band (Epic 80–87, Legendary 86–92, Mythic 92–97, Rainbow 96–99).
  35 passive descriptions don't show their real +damage number. Micke wants to do this soon.
- Later: Christmas event (mid-Dec), What-If Arcs (needs art), re-enable the paused modes.

- 2026-11-28 (Claude): Gear frames v3 — canvas-drawn tier frames in js/gear-frame.js (gearFrameURL, GEAR_CLIP), used by gearTile in app.js; CSS block "gear frames v3" in qol.css.

- 2026-11-28 (Claude): Team-page gear strip (.tg-slot) uses drawn frames too.

- 2026-11-28 (Claude): Home life — js/home-life.js: LIVE news ticker (banner, new cards, ascensions, top player), auto-rotating featured carousel (banner/ascensions/new arrivals/Dead Zone/Crucible), leader card tilt + breathing + aura motes. CSS "home life" in qol.css.

- 2026-11-28 (Claude): Team Bonuses panel on the Team page (6 tiles: Leader, Series, Auras, Links, Squad Bond, Multiverse; on/off + how to activate) replaces the old .tm-bond/.tm-links text boxes (hidden via CSS). Glowing animated SVG lines between linked fighters (drawTeamLinks in app.js, drawn via ResizeObserver).

- 2026-11-28 (Claude): Mythic GUTS (guts_black_swordsman, new series BERSERK) = Crucible stage-50 first-clear exclusive. Field crucibleReward:50 on the card; deadZoneReward() returns "crucible" for it so it is locked out of packs/exchange; engine crucibleResult gives it on first stage-50 clear; crucibleReward(50) shows it; arrivals says "Earn it by clearing The Crucible". BERSERK registered in app.js ANIME, cardkit.js, engine ANIME_NAMES, pull FX.

- 2026-11-28 (Claude): +40 gear bases in js/gear.js (14 B, 14 S, 12 G; Gold have fx: first, drain, dodge, pierce+crit, regen, nullPassive, firstNull, endure, ramp, teamHeal, shield, vsHigh). Icons items/gear/<id>.webp (256px squares from fandom stills). Drops pick randomly within tier, so all 48 can drop.

- 2026-11-28 (Claude): +40 more gear (total 88: 31 B, 31 S, 26 G). New Gold fx use dmg, pierce, drain, dr, crit, firstNull, revive, regen, spec, dodge.

- 2026-11-28 (Claude): Gear Catalog (Armory > PICK EXACT GEAR): buy any specific gear base for 4x its tier box price in gear shards. engine gearBuy accepts {base}; app gearCatalog().

- 2026-11-28 (Claude): +40 more gear (total 128: 45 B, 45 S, 38 G). New Gold fx include pierceSpec, reflect, shield, revive, teamHeal.

- 2026-11-28 (Claude): Too many Devil Fruits: 8 fruit gear renamed + new icons, SAME ids kept so owned items survive: ito_fruit=Lostvayne, goro_fruit=Herritt, hana_fruit=Sharingan, mochi_fruit=Aldan, suna_fruit=Chastiefol, nikyu_fruit=Gideon, hobi_fruit=Rhitta, bomu_fruit=Nidai Kitetsu. gearIcon now adds ?v=2 (bump it when icons change).

- 2026-11-28 (Claude): UNIQUE gear tier (t:"U") = DBL-style exclusive gear for ONE exact card (base.only = card id, onlyName). gearReqOk checks id; never drops (giveGear excludes U); buy in Armory catalog UNIQUE tab for 6000 shards. New fx typeNeutral (battle.js matchup: no 0.8x when attacking, no 1.3x taken when defending). First 3: u_gojo_sukuna, u_gojo_geto, u_deku_ofa. Prismatic frame METAL.U in gear-frame.js. Icons cropped from card art.

- 2026-11-28 (Claude): Gear shards can be bought with coins in the Armory exchange (engine gearShardBuy {i}): 100=2,500c, 500=11,000c, 2000=40,000c.

- 2026-11-28 (Claude): ANIME RADIO (js/radio.js): 📻 button next to music toggle; streams YouTube playlists/videos via the official IFrame API (no audio hosted). Stations saved in localStorage aut-radio; users paste links to add. While radio plays, generated music is ducked (sfx.js musicDuck).

- 2026-11-28 (Claude): New original anime-style music in sfx.js: menu (D major OP-style 118bpm), battle (D minor 150bpm), boss (E minor 160bpm, taiko; used in redzone/crucible/boss/raid). Tracks have mel/melB hooks, gtr stabs, arps, sections. ANIME_LAYER adds swish/shing/boom layers to bhit, bblast, bimpact, crit, bko, bcharge.

- 2026-11-28 (Claude): Gear shard income: Crucible (crucibleReward.gearShards = 60+6n, +400 every 10th; replays 30%), Dead Zone first clear 200+25n (+300 final), replays +60, Daily Boss 60-300 by damage. Patch notes PATCH_VERSION 2026112818 cover all of 28 Nov.

- 2026-11-28 (Claude): js/ult-fx.js + ult-fx.css: ultraCut() full-screen cut-in for M/X Ultimates (battle.js ult branch, skipped in __SIM), victoryPose(mvp) after wins (not in war). QUOTES map by first name, ROLEQ fallback.

- 2026-11-28 (Claude): NEW MODE CHRONICLE BREAK (Battle tab "chronicle"). Data js/chronicle.js (CHRONICLES: nodes choice/fight/ending + trueEnding), UI js/chronicle-ui.js + chronicle.css, engine actions chronChoose/chronResult/chronReset (P.chron[id] = {node, rules, endings}). battle.js: stage.chronicle, turnLimit+limitText (HUD .chr-hud), bossAb deathball (30% team dmg, 12% if Guarded), fury (+25% dmg + typeNeutral after first KO), youRules (ally buffs), bg (arena wall). First moment NAMEK, tuned with sims. New cards (chronicleReward, locked from packs): goku_ssj_namek M98, frieza_full_power_namek M96, frieza_third_form_namek L91. Ending "krillin" reward card krillin_namek NOT YET ADDED (needs art file).

- 2026-11-28 (Claude): Krillin (Namek) Epic E85 added = "Krillin Lives" ending reward (krillin_namek).

- 2026-11-28 (Claude): FIX: id goku_ssj_namek was already an old Uncommon; Mythic Namek Goku is goku_ssj_namek_legend (chronicle.js refs updated). Always check id collisions before adding cards.

- 2026-11-28 (Claude): Chronicle Break moment 2 "ninetails" (Nine-Tails Night). Cards minato_kushina_night M97 (tag), kurama_unleashed_night M97, obito_masked_night L92. New bossAb tbb (bench 35%/18% guarded) and kamui (skip turn unless guarded); BOSS_AB map in chronicle.js with warn banners. Not simmed: values mirror Namek tuning.

- 2026-11-28 (Claude): Nine-Tails simmed (top team auto): m1 win t12 lost 2, s2 win t11/12 lost 3, h1 retuned to boost 5.4 -> win t14/14 lost 4.

- 2026-11-28 (Claude): BATTLE v3 skin: battle-v3.css (scoped #arena.v3 / .bc.v3), class v3 added to arena in battle.js + pointer tilt + ult gauge gradient. Restyles HP bars (.bct-s .bh), buttons (.ar-end/.ar-ult/.ar-trans/top), hides stadium clutter, and all popups (.tban, .mvban, .cut2, .dmg, .ftag, .chainpop, .ar-result). Teko font loaded in index.html.

- 2026-11-28 (Claude): Battle v3 LAYOUT (desktop >=900px): plates spread full width, fight area = 2 equal columns (mat-in grid, tilt removed), fighter cards full size (contain), benches = vertical rosters on screen edges, dock = 3 glass panels. Mobile keeps stacked layout with tighter plates.

- 2026-11-28 (Claude): GEAR RULE: non-Unique gear must NOT grant endure/revive/first/nullPassive/firstNull (character identity). 10 Gold bases re-perked; Gold MAIN +25%, Silver +15%.

- 2026-11-28 (Claude): TEAM ATTACKS in battle.js: TEAM_COMBOS pairs + TEAM_MOMENTS (per-pair moment text + effect: dmg/splash/stun/heal/buff/shred/exec/gauge/ki). Button .ar-team in dock, +25% charge per player turn (chronTurn), once per pair per battle, player only (not PvP). Dual cut-in teamCut() in ult-fx.js.

- 2026-11-28 (Claude): Chronicle Break +4 moments (sokyoku, temple, kamino, baki), sim-tuned. 11 new chronicle cards; baki_strongest now chronicleReward (locked from packs). New bossAb: illusion, beastrage, quirksteal, demonback.

- 2026-11-28 (Claude): +50 gear (181 total). Top-tier Gold marked with a star in fxText. gearIcon ?v=3.

- 2026-11-28 (Claude): Ascension added: naruto_sasuke_momoshiki -> THE FINAL BOND.

- 2026-11-29 (Claude): Dual banner HUNTERS & GHOULS (engine bannerList HXTG_START 29 Nov 00:00 UTC -> 6 Dec). 13 new cards: gon_jajanken (transforms to Adult), zoldyck_family, phantom_troupe, kurapika_emperor_time, silva_zoldyck, zeno_zoldyck, kaneki_white_reaper, arima_reaper, eto_owl, touka_rabbit, juuzou_suzuya, amon_doujima, tsukiyama_gourmet. Not simmed.

- 2026-11-29 (Claude): +3 Dead Zones (ng-ant, ng-tc, ng-buu; ng-buu final = hardest) and +4 Chronicle (rose, uchiha, shibuya, deathnote; last 2 very hard). New bossAb deathnote. 12 cards. Not simmed.

- 2026-11-29 (Claude): PERF: atg art >1300px or >450KB recompressed in place (same urls); atg/t/<name>.webp 140px thumbs (used by Card Storm deco); perf.css: content-visibility on grids + html.perf-lite (auto when deviceMemory<=4 or cores<=4, or localStorage aut-perf=lite/full) disables decorative infinite animations, backdrop blur.
- Transform fix: HP-gated forms now trigger AT 50% (was strictly below); Baryon 'one full Kurama turn' no longer needs 2 turns.
- Battle: '⚙ Gear ×N' status chip lists each equipped piece's effects + subs mid-match.
- Battle overhaul pt1: hit-reason line under damage numbers (ADVANTAGE/RESISTED/-X% DR), screen shake on crits/big hits/ults, turn number in VS badge.
- Battle overhaul pt2: colour-coded status chips (gear gold/buff green/debuff red/info blue), press burst on art cards, low-HP pulse.
- Chronicle: wci (Katakuri, bossAb futuresight), alvarez (Irene/Zeref/Acnologia, enchant/dragonroar), masters (Cynthia/Leon, gmax). 7 new cards locked via chronicleReward. Tag gear t_op1/2, t_ft1/2, t_pk1/2 (icons cropped from art). NOT simmed yet; bg = card art.
- All sideways menu rails (.mtabs, .chips, hotstrip, pass-reel, ptrack, recent, evo-line, tb-targets) now wrap; tab arrows hidden. (battle-tabs.css)
- Chronicle tune from sims: w2b/a1b 4.7, a2 4.8, a2b 5.3, Pokemon 5.0-5.2.
- Fix: gear effects were wiped when chain-transform cards (formCard) transformed; applyGear now stores gearFx and formCard re-adds it.
- ToP chronicle (id top, 5 paths, bossAb powerimpact) + ng-monarch DZ (stages 30-32, reward antares). Jinwoo True Shadow Monarch in packs. Not simmed.
- Team presets: 6 slots, preset deck cards (lead art bg, 6 mini faces, power, rename ✎, ACTIVE sheen). CSS in battle-tabs.css.
- QoL: auto-equip best (rig), bulkSell + gearSalvageMany engine actions w/ bulkPicker modal (Cards + Armory), nav red dots (shop free pack, home login/ach, team missing gear), long-press Art cards for info. Compare already existed.

## Session summary — 29–30 Nov 2026 (Claude)
- **HP bars (DBL-style)**: bar drops instantly, red damage chunk (`.gh`) holds 750ms (timer resets each hit, so combos stack), then drains .6s; heals snap the chunk. HP number counts down (520ms ease). Bar colour green >50%, yellow ≤50%, red ≤20% (`.bh.hp-mid/.hp-crit`). Code: battle.js hud update near `.bnum`; CSS end of battle-v3.css.
- **Battle overhaul**: hit-reason line under damage numbers, arena shake on crits/big hits, turn number in VS badge, colour-coded status chips (k-gear/k-good/k-bad/k-info), Art card press burst, long-press Art card = info.
- **Transform fixes**: HP-gate is now `<= 50%` inclusive; Baryon fullTurns uses `>=`. Gear effects now survive chain transforms (`gearFx` stored by applyGear, re-added in formCard).
- **Gear**: ⚙ Gear status chip in battle (gearList on card); tag gear t_op/t_ft/t_pk; 7 busted Gold `bz_*` (no first/endure/firstNull/nullPassive on regular gear — rule).
- **Content**: Chronicles `wci`, `alvarez`, `masters`, `top` (5 paths, bossAb powerimpact); new bossAbs futuresight/enchant/dragonroar/gmax/powerimpact. Dead Zone `ng-monarch` (stages 30–32, reward antares). ~20 new cards. Sim-tuned (see commits).
- **Menus**: all sideways rails wrap (battle-tabs.css). Team presets = 6-slot deck UI. QoL: auto-equip, bulk sell/salvage (`bulkSell`, `gearSalvageMany`), nav red dots (`navDots()` in app.js).
- **Card art**: thumb cache key (`sig` in cardkit.js) now includes `nocut`, so nocut fixes actually show.
- **Sim harness** (scratchpad, not in repo): `simqa.js` builds qa.html/qajs (gitignored); append `window.__campTeam = campTeam` to qajs/battle.js; chsim.js runs Chronicle nodes. Serve via launch config `aut-site` (port 5520).
- **Commit identity**: repo has no git user; commit with `-c user.name=Micke -c user.email=noreply@users.noreply.github.com`.
- Game intro (js/intro.js, intro.css): tap gate -> cold open -> Chronicle-bg shatter -> 7 Mythic OP cuts -> rival clash freeze -> player's team assembles (leader flips, tint=leader rarity) -> title + name/LV. Once per day (localStorage aut-intro-day); ?intro forces it. Hooked after bootDone() in app.js.
- Intro: no full-screen art (low-res looks bad) — cuts/clash/shards are card-sized panels on a tinted bg. Intro classes prefixed in- (generic .art collided).
- SUPER ATTACKS: js/super-fx.js + super-fx.css. superCut(card, move, col, foe, foeCard, dmg) plays a Dokkan-style signature cutscene; SIG table keyed by card id (all 10 Rainbows done). Hooked in battle.js where ultraCut was (Mythic/Rainbow ultimates) — falls back to ultraCut if no SIG. Next: signatures for Mythics + generic style classifier (scratchpad super-classify.js).

## SUPER ATTACK CUTSCENES — how it works & how to add more (Dec 2026)
**Files:** `js/super-fx.js` (engine + signatures), `super-fx.css` (all classes prefixed `sx-` — never use generic names like `.art`, they collide with game CSS).

**Flow:** battle.js, where an Ultimate fires for a Mythic/Rainbow: `if (hasSuper(A.card)) await superCut(card, move, col, isEnemy, foeCard, damage) else await ultraCut(...)`. No signature = old cut-in.

**Timeline (ms):** `TL0` normal / `TLL` long (`long: 1` in the sig). Phases: 0 必殺 flash + energy implosion → `cut` card flies in (aura, rays, name slam) → `atk` signature `draw()` runs every frame → `hit` impact (invert/grey/RGB-split freeze, sparks, debris, smoke, rings, real damage count-up) → `out`/`end` fade.

**Adding a signature** — add an entry to `SIG` keyed by the card's exact `id`:
```js
some_card_id: { col: '#hex', long: 1, quote: '"Line"', spirit: 'atg/…jpg' /*optional ghost behind the card*/,
  draw(E, t, p, a, C, { cx, cy, tx, ty, W, H }) { /* p = 0..1 attack progress, a = fade alpha */ } }
```
Engine helpers on `E`: `orb(x,y,r,C,a)`, `beam(sx,sy,len,base,t,a,layers,dir)`, `crescent(cx,cy,R,a0,a1,prog,C,a,thick)`, `dragon(pathFn,head,C,a,t,H)`, `bolt(x1,y1,x2,y2,C,a)`, `ring(x,y,r,v,C,lw,a)`, `burst(x,y,C,n)`, `rays`, `aura`, `text(str,x,y,size,C,a,rot)`, `add({k:'spark'|'glow'|'smoke'|'rock'|'petal',…})`, and raw canvas `E.g`.
(cx,cy) = attacker, (tx,ty) = target. Colours are `[r,g,b]` arrays (`WHITE`, `GOLD`, `FIRE[]`).

**Card id matching:** `sigFor` tries the exact id first, then strips `_phase#`/`_form` (for transformed forms). Gon's id ends in `_form` — that's why exact match comes first.

**Testing:** open the site with `?supers` → test panel with a button per signature (plays vs Kira, no battle needed). Locally: serve site (launch config `aut-site`, port 5520) and import `/js/super-fx.js`.

**Done:** all 10 Rainbows (gohan_father_son beam struggle + Goku spirit, goku_mui silver dragon, natsu_dragon_force fire dragon + lotus, luffy_nika giant fist + DON/DOKO, ash team multi-type volley + thunderbolt, naruto_sasuke rasengan×chidori fuse, ichigo getsuga X, gon jajanken chant, shinra adolla eye + black flame kick, boruto uzuhiko vortex).

**Next:** Mythic signatures, then a generic style for everything else. 13 generic styles were prototyped (beam, slash, punch, fire, lightning, ice, void, bomb, rush, roar, volley, bind, smash) — the demo page was wiped; style code saved in `tools/super/generic-styles.txt`; port them as `STY` functions with the same draw signature. Move-name classifier: `tools/super/classify.js` (run: node tools/super/classify.js) (regex per style, ~71% of top cards match; fallback by role: FIGHTER→smash, SHOOTER→beam, ASSASSIN→slash, TANK→smash, SUPPORT→bomb).
**Rules from the user:** never full-screen low-res art (card-sized panels only); effects must look studio quality; iconic moves get bespoke scripts (e.g. different Goku kamehamehas/rushes); use the right character art (Father-Son spirit = base Goku, not a random Goku).
- Supers v2 (alive): enemy card reacts (trembles while charging, "!?" pop, braces + pushed back during attack, blown away on hit with cracks SVG + red hurt vignette, tilted/greyed aftermath; spins + giant "K.O." stamp if the hit kills — `ko` param). Living background: drifting storm clouds lit by the aura, lightning flickers, ground plane + perspective lines, glowing ground cracks spreading from the attacker/target, rocks floating up while charging, dust blown during the attack, heartbeat vignette. Attacker breathes/sways, lunges on release. Slow-mo (0.3x) for the 260ms before impact, then snap. Sounds via `sfx` param (bcharge, bblast, bko, crit). Signature: superCut(card, move, col, isEnemy, foeCard, dmg, sfx, ko).
- Supers: Luffy Nika rebuilt (toon white sun-burst world, Drums of Liberation beat rings + bouncy DON, inflating cartoon fist w/ ink outline, Armament Haki coating + red Conqueror lightning, stretching rubber arm, squash/stretch, SHISHISHI). Boruto rebuilt (Jōgan eye opens, near-invisible tiny rasengan w/ ripple, staged pop-pop-POP expansions into a 5-arm spiral galaxy with wind shells + debris sucked in). Debug: set window.__SX_T = ms to freeze a cutscene at an exact time.

- Seven Stars: Deep Space UI (dark Legends-style). Home + Squad Formation rebuilt around cards, gear rig added (display-only), battle restyled over the real arena art. See next/HANDOFF.md.
- Seven Stars: sprites removed (cards perform attacks), Fighters screen redesigned. See next/HANDOFF.md.
- Seven Stars: long-press any card for a full profile popup (stats, kit, leader skill, Z ability, gear).
- Seven Stars: three rarities (Rare/Legendary/Mythic) with distinct card frames; Rainbow deferred.
- Seven Stars: rarities map to Legends tiers (Rare=Extreme, Legendary=Sparking, Mythic=Legends Limited) with power bands.
- Seven Stars: Extremes (Rare) have no Ultimate - engine gate + HUD hides the button.
- Seven Stars roster wave 1: Tien, Gohan, Nappa, Great Ape Vegeta, Yamcha, Saibamen, Cui (10 fighters).
- Seven Stars roster wave 2: Vegeta (Namek), Frieza, Ginyu Force, Krillin, Zarbon, Dodoria (16 fighters).
- Seven Stars Fighters screen reworked: rarity tabs, sort, denser grid, OVR badges.
- Seven Stars Squad screen reworked: scrolling collection strip, real rarity filter, slot hint.
- Seven Stars roster wave 3: Buu and Cell sagas, 14 cards, 30 fighters total.
- Seven Stars balance pass: leader Energy removed, second-mover compensation, sim tool added.
- Seven Stars: story mode - 4 sagas / 21 stages, tuned difficulty curve, unlock progression
- Seven Stars: signature Ultimates for all six Mythics, one mechanic each, sim-tuned
- Seven Stars: #sigtest page to watch each signature Ultimate on demand
- Seven Stars: Ultimate costs 5, not 4 - fixed the HUD label and the unavailable-check
- Seven Stars: signature cutscenes for all 6 Mythics + next/sigfx.html FX lab
- Seven Stars: Legends colour wheel (Red>Green>Blue>Yellow>Purple), all 33 cards typed
- Seven Stars battle UI rebuilt (s7-ar): per-saga stages, skewed name plates, standing fighters, bench rail, pip energy, chamfered hand. AUT arena untouched.
- Seven Stars gets its own patch notes (S7_PATCH_VERSION + S7_NOTES in patch-notes.js), tracked separately from AUT's, with a NEWS button on the top bar to re-read them.
- Seven Stars battle fix: on desktop widths the rebuild was overridden by battle-v3.css (overlapping plates, off-screen Ultimate) and a full-screen .mat-in layer swallowed every click on the hand/ULT/END. Hardened at all widths; every battle in /next/ now gets the new arena.
- Seven Stars: colour frames on cards (colour gem moved inside the rarity badge), colour emblem on canvas cards, its own HOW TO PLAY with S7 rules + own seen-flag, and 6 saved squads.
- Seven Stars: Fighters screen rebuilt (animated colour showcase + big-card roster), IN SQUAD is a small tag instead of a gold cover, and the sound / music / Anime Radio buttons now sit in the Seven Stars top bar.
- 2026-12-04 S7: finished fights can always leave - MAIN MENU button on result screen; non-story fights no longer route to AUT 'battle' page
- 2026-12-04 S7: living screens - shared ambient layer (rays, embers, streaks, drifting word, sweep, tips ticker), home NEXT FIGHT panel, story current-stage highlight, squad power count-up + panel scroll fix
- 2026-12-04 S7: faint painted scenes behind Home/Squad/Story (saga sky, faded boss art, fog, hills); home saga panel now shows real saga/stage
- 2026-12-04 S7 perf: 300px card thumbnails (atg/t/*nx_*, 5.6MB->0.9MB), static rays, no per-particle shadows/filters/blend, fewer embers, s7-lite auto mode
- 2026-12-04 S7 perf 2: all looping effects transform/opacity only (no bg-position/box-shadow/filter loops), menu paused behind battles, FX ON/OFF top-bar switch
- 2026-12-04 S7 Phase 1: Summon (2 banners, free pull, reveal), Shop (daily fighters), Missions (s7Rewards), Menu, profile TRAIN + stars, story pays coins/XP (s7result)
- 2026-12-04 S7 colour pass: per-page accent (--pa/--pb) on panels, labels, ticker, scene wash; coloured nav tabs + home tiles; richer scene sky/art
- 2026-12-04 S7 modes: Battles hub (Story/Daily Boss/Dead Zone/Chronicle shell), S7 Daily Boss page, S7 Dead Zone 'Nightmare Sagas' (s7dz1, 5 stages, untuned), no gear rewards in S7
- 2026-12-04 S7 Dead Zone tuned: stages scale via hp/atk (boost was wiped by baselineTurnEnemies); boss uses hp/atk too. Tuner: tools/s7-dz-tune.cjs
- 2026-12-04 S7 Daily Boss tuned: atk x1.5, own coin-only reward tiers 3k/7k/12k/18k/25k
- 2026-12-04 S7 switched to the old game's shell (sidebar/top bar/profile/missions) with a Dragon Ball theme; new tile hub replaces the S7 home
- 2026-12-04 S7 inner pages rethemed to Dragon Ball orange (cyan chrome swapped, flat dark panels w/ page-colour edge, italic condensed headings)
- 2026-12-04 S7 card frames now use the fighter's colour (--col), not rarity
- 2026-12-04 S7 squad: collection tray no longer covers the bench (page scroll locked, rows pulled up for the shell)
- 2026-12-04 S7: Goku SSJ, Vegeta SSJ promoted to Legendary (86); nx_buuhan card is really adult SSJ2 Gohan (Buu saga) - renamed + rekitted, Legendary 87; Buu enemy teams swap it for Fat Buu/Dabura; DZ-5 hp 1.5->1.3
- 2026-12-04 S7 new colour wheel Red>Yellow>Purple>Green>Blue>Red; new card type field cls (ATTACK/DEFENSE/SUPPORT/ALL AROUND) shown in profiles
- 2026-12-04 S7 Powerful Opponent tag trimmed to arc/movie top villains only (Vegeta Saiyan + Great Ape, both Friezas, Cell, 3 Buus); Nappa/Dodoria/Saibamen/Dabura links re-pointed
- 2026-12-04 S7 +9 cards (DBS/GT). Story-only (src:'story'): SSJB Vegeta, SSJB Goku, Whis, Golden Frieza (M), SSJG Goku, Beerus (M) via new DRAGON BALL SUPER saga first clears. Banner: SSJ4 Vegeta, Baby Vegeta, SSJ4 Goku. Old arrivals reel off in S7.
- 2026-12-04 S7 kits for the 9 DBS/GT cards (s7* keys in pas.e, card.kit text = PASSIVE row); Beerus/Golden Frieza signature ults + energy gain; Whis = 10% team heal on tag-in x3; DBS story retuned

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

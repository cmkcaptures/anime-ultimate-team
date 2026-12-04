// Increase this number and update the notes for each player-facing patch.
export const PATCH_VERSION = 2026113030

// Seven Stars keeps its own notes and its own version. The two games ship separately,
// so they also track "seen" separately (seenPatchVersion vs seenS7PatchVersion) - otherwise
// reading one game's notes would silently mark the other's as read.
export const S7_PATCH_VERSION = 2026120403
const S7_META = { kicker: 'Seven Stars', title: 'End of Part 1', date: '4 Dec 2026', iso: '2026-12-04' }
const S7_NOTES = [
  ['NEW: Chronicle Break', [
    'Take your own squad into a turning point of Dragon Ball history and rewrite it. First up: PLANET VEGETA, the night Frieza destroys the Saiyans.',
    'Story scenes, choices that change the next fight, and four endings - three canon-ish, one True Ending. Free to play and replayable.',
    'Rewards: Legendary BARDOCK for the canon ending, and the Mythic BARDOCK (What-If) for the True Ending.',
  ]],
  ['NEW: Dead Zone - Universe 6', [
    'A second Dead Zone, harder than Nightmare Sagas, which you must clear first. Three stages: Frost’s Trap, Pride of Sadala and The Legendary Assassin.',
    'Clear it to win Legendary SSJB KAIOKEN X20 GOKU.',
    'Once cleared, FROST, SSJ CABBA and HIT go on permanent sale in the Shop.',
    'The Dead Zone screen now has zone tabs, shows the clear reward, and opens on the zone you are working on.',
  ]],
  ['Mythics feel like Mythics', [
    'Mythic cards now have their own face: a MYTHIC LIMITED crest, a prismatic plate and a moving glint.',
    'In battle, Mythics stand out with their own aura. Battles now show full cards instead of oval cut-outs.',
    'Every Mythic now has a signature Ultimate. New: GOLDEN FRIEZA, BEERUS and BARDOCK (What-If).',
    'NEW: SIGNATURE MOVES on the Battle screen - watch every Mythic Ultimate on its own, or fight with it in a sandbox.',
  ]],
  ['NEW: Dead Zone - Movie Villains', [
    'The last wave of Part 1. Four movie villains in release order: TURLES, COOLER, BROLY and JANEMBA. Each is a two-stage part.',
    'Beat a part to unlock that villain: Rare TURLES, and Legendary COOLER, SSJ BROLY and JANEMBA.',
    'Opens after Universe 6, and every stage is harder than the last. Hell Itself is the hardest fight in Part 1.',
  ]],
  ['Energy is now Ki', [
    'The battle resource is now called KI, and the cap is raised from 8 to 10. You still start on 4 and gain 3 a turn.',
  ]],
  ['Gear', [
    'Gear comes to Seven Stars: three sockets under every fighter, Bronze / Silver / Gold rarities, upgrades, rerolls and the Armory.',
    'Dragon Ball gear only. Many pieces are locked to a family: Saiyans, Frieza Force, God Ki, Androids, Majin and more.',
    'Gear drops from Story, the Daily Boss and Dead Zones.',
  ]],
  ['Quality of Life', [
    'RETRY on every Story, Dead Zone and Chronicle result, plus CHANGE SQUAD after a loss.',
    'COUNTER SQUAD: one tap builds your best squad for a Dead Zone stage or the Daily Boss, from colours and weaknesses.',
    'Story, Dead Zone and Boss each remember the last squad you used there.',
    'Fighters: search box, colour / type / source filters, view cards you do not own, and a GET IT button that takes you to where a card comes from.',
    'Squad: big swap picker when you tap a slot, and you can rename your six saved squads.',
    'New Settings (gear icon): master and music volume, screen shake, reduced motion, quick cutscenes and background FX.',
    'Sidebar dots only light up when there is something to do. A toast tells you when missions are ready to claim.',
    'New missions: weekly Dead Zone and Chronicle wins, and milestones for clearing each Dead Zone and finding every Chronicle ending.',
    'Fix: a vertical line across Mythic card art. Grade letters removed from card faces.',
  ]],
  ['NEW: Summon', [
    'Two banners. DRAGON SUMMON (1,500 coins) has every fighter. SHENRON SUMMON (7,500) has boosted Legendary and Mythic rates, and a x10 guarantees at least one Legendary or better.',
    'x10 pulls are 10% off. A free Dragon Summon recharges every 12 hours.',
    'Pull a fighter you already own and it gains a star, up to 7 stars. Each star is +4% to every stat.',
  ]],
  ['NEW: Shop, Missions & Training', [
    'SHOP: six fighters a day, bought outright for coins. Buying one you own adds a star.',
    'MISSIONS: daily, weekly and collection rewards. CLAIM ALL collects everything at once.',
    'TRAIN: open any fighter (long-press) to spend 2,000 coins for +250 XP. Fights also give XP now.',
    'Story now pays coins: 1,500 for a first clear, 6,000 for a first boss clear, 400 for a replay.',
    'MENU now works and holds every screen.',
  ]],
  ['NEW: Story Mode', [
    'Four sagas, 21 stages: the Saiyan Saga, the Frieza Saga, the Android & Cell Saga and the Buu Saga.',
    'Stages get harder across a saga and the last fight of each one is the wall. Clear a stage to open the next; clear a saga to open the next saga.',
    'Every stage was tuned against real test runs, not guesswork. Ordinary stages sit well inside what a built squad can do; the four bosses do not.',
    'PURE EVIL (Buu Saga, final) is the hardest fight in the game. All three Buus are Mythics, so their signature Ultimates carry it - but the whole boss team is purple, so a yellow fighter counters all of it. That counter is deliberate.',
  ]],
  ['NEW: Colour Advantage', [
    'Every fighter now has a colour: RED, GREEN, BLUE, YELLOW or PURPLE.',
    'Red beats Yellow, Yellow beats Purple, Purple beats Green, Green beats Blue, Blue beats Red.',
    'Attacking into your advantage deals 30% more. Attacking into your disadvantage deals 20% less. The tag over your fighter tells you which way it is going.',
    'Tagging in the right colour mid-fight is now the main way to turn a losing fight around.',
  ]],
  ['Signature Ultimates', [
    'All six Mythics now have a hand-drawn Ultimate cutscene and a kit built around it, instead of sharing a generic one.',
    'GREAT APE VEGETA · SUPER BREATH: hits the whole team, pierces Guard. The widest damage spread in the game.',
    'KID BUU · PLANET BURST: hits the whole team, then heals Buu 20%.',
    'GOHAN · FATHER-SON KAMEHAMEHA: the lower Gohan\u2019s HP, the harder it lands.',
    'GOKU · SUPER KAMEHAMEHA: huge single hit, pierces Guard, and gives back 3 Energy when it connects.',
    'TRUNKS · BURNING ATTACK: an execution - the lower the target, the bigger it hits, and a KO refunds 40% of the gauge.',
    'GOKU & VEGETA · SAIYAN SHOWDOWN: two hits, the second one pierces Guard.',
  ]],
  ['Battle Rebuild', [
    'The whole battle screen was rebuilt. Each saga fights on its own stage: the Saiyan wasteland at dusk, Namek, the Cell Games ring and Buu\u2019s crater world.',
    'New name plates: segmented HP with the number outside the bar, and the Ultimate gauge as a thin gold underline instead of a second competing bar.',
    'Fighters now stand on the stage as full illustrations instead of sitting in card frames.',
    'Your bench is a rail down the side, with each fighter\u2019s colour on the edge so you can see your tag options at a glance.',
    'New command bar: a skewed Energy pip row, a chamfered hand and an angled END TURN.',
  ]],
  ['Battle Rules', [
    'Energy: you start on 4, cap at 8, and gain 3 at the start of every turn.',
    'Strike and Blast cost 1, Special costs 3, Ultimate costs 5 and can only be fired once a turn.',
    'You can keep acting until you press END TURN. Each extra action in a turn adds +5% to the combo.',
    'Fix: the Energy pip row only ever drew 6 pips, so it was two short of the real cap of 8.',
    'Fix: the Ultimate button said it cost 4 Energy when it actually costs 5, and at 4 Energy it would light up and then do nothing.',
  ]],
]

const NOTES = [
  ['7 Busted Gold Gear', ['Ultra Instinct Sign: 22% dodge, +15% crit, +18% damage.', 'Hakai Orb: +25% damage, ignores Guard, executes below 20% HP.', 'Dragon Monarch’s Crown: +20% damage, 15% less damage taken, +22% Specials.', 'Ice Age Shard: team +10% damage, 14% less damage taken, heals 3% a turn.', 'Gigantamax Core: +22% damage, 22% shield, +8% crit.', 'Dragon Force Scale: +7% damage each turn up to +35%, 12% lifesteal.', 'Future Sight Mochi: 30% double Strike, +14% crit, 10% dodge.']],
  ['Tournament of Power + The Monarchs’ War', ['NEW CHRONICLE BREAK: The Tournament of Power, with 5 paths: the Pride Troopers, Universe 6’s Saiyans, Hit the assassin, Vegeta’s Pride (Blue Evolved), and the Last Three Standing vs Limit Breaker Jiren. POWER IMPACT hits your active fighter every 3rd turn unless you Guard.', 'Rewards: Mythic Goku & Frieza, Mythic Jiren Limit Breaker, Mythic SSBE Vegeta, Legendary Hit, Legendary Caulifla & Kale, Epic Dyspo.', 'NEW DEAD ZONE: The Monarchs’ War (Solo Leveling). Frost Monarch, Beast Monarch, then Antares, the new hardest fight in the game. Full clear: Mythic Antares.', 'NEW: Mythic Sung Jinwoo, The True Shadow Monarch, in packs.']],
  ['3 New Chronicle Breaks (Very Hard)', ['THE MIRROR WORLD (One Piece): Awakened Katakuri sees the future. FUTURE SIGHT steals your turn unless you Guard. Rewards: Mythic Luffy vs Katakuri, Epic Awakened Katakuri.', 'THE FINAL WAR (Fairy Tail): Irene, Zeref, then Acnologia, the hardest fight in Chronicle Break. Rewards: Mythic Erza vs Irene, Mythic Natsu E.N.D., Legendary Irene.', 'THE MASTERS EIGHT FINAL (Pokémon): Cynthia, then Leon and Gigantamax Charizard. Rewards: Mythic Ash & Pikachu, Epic Leon & Charizard.', 'New themed gear: Mochi Armour and Observation Haki Eye (One Piece), Book of E.N.D. and Fairy Glitter Crest (Fairy Tail), Dynamax Band and Champion’s Cape (Pokémon).']],
  ['12 New Tag-Locked Gear', ['Dragon Ball only: Potara Fusion Core, Saiyan Zenkai.', 'Villains only: Tyrant’s Crown, Mark of Malice.', 'Demon Slayer only: Hashira Haori, Total Concentration.', 'Jujutsu Kaisen only: Cursed Energy Reserve, Reverse Cursed Technique.', 'Transforming fighters only: Limit Breaker, Awakening Catalyst.', 'JoJo only: Requiem Arrow, Stand Rush.', 'Use the Tag-locked filter in the Armory to find them.']],
  ['Gear & Item Update', ['NEW: Tag-locked gear. Some gear can only be worn by a faction or series.', 'Espada only: Throne of Las Noches, Resurrección Seal, Hollow Hole.', 'Bleach only: Kyōka Suigetsu (+22% damage, 20% dodge), Tensa Zangetsu (+28% damage, +15% crit, ignores Guard), Sōkyoku Phoenix (22% less damage taken, heals 5% a turn).', 'New Uniques: Arrogante (Barragan), Pantera (Grimmjow), Gamuza (Nel).', 'Gear filters: search box and type chips in the Armory, gear picker and catalog. The gear picker is now a grid like DBL.', 'Card details now show total Crit Rate, Damage, Damage Taken, Dodge and more, including gear.', 'Transforming now gives +2 Energy. Espada also heal 15% HP when they release.', 'Rainbow Wing now works once per battle (in every mode, including Dead Zones).']],
  ['3 New Battle Items', ['Everyone gets 1 of each. Add them to your Arts Deck (max 1 each).', 'INFINITE VOID (4 Energy): the enemy loses its next turn, all its Energy and half its Ultimate gauge. Off in PvP.', 'TOON FORCE (3 Energy): your fighter dodges everything and reflects 50% for 2 turns, then is exhausted and loses a turn.', 'IZANAGI (3 Energy): undo the last enemy turn. HP and KOs go back to before they attacked, but the user is blinded: -30% damage for the rest of the battle. Off in PvP.']],
  ['NEW: Card Storm Pulls', ['Pulling a Legendary, Mythic or Rainbow now triggers the Card Storm: a vortex of cards spins around you in 3D, speeds up, collapses into a blinding core, then your card flies out of the void spinning and flips to reveal itself.', 'The rarer the card, the bigger it gets: Mythics add screen shake and a faster vortex, Rainbows cycle through every colour.']],
  ['40 New Gear', ['Seven new TOP TIER Gold pieces: Six Eyes, One For All, Shadow Monarch’s Authority, Nine-Tails Chakra, Sun Breathing, Star Platinum and Hōgyoku Core.', 'Plus Igris, Beru, Rinne Sharingan, The World, Demon Slayer Mark and more.']],
  ['3 New Dead Zones', ['The Ant King (HxH): Pitou, Pouf, then Meruem, who evolves every turn. Full clear: Mythic Meruem.', 'The Ten Commandments (Seven Deadly Sins): Estarossa, Demon King Meliodas, then Zeldris, where switching on Piety rounds is punished. Full clear: Mythic Zeldris.', 'The Absorption (Dragon Ball): Kid Buu, then Super Buu absorbing your fighters. The final stage is the hardest fight in the game. Full clear: Mythic Super Buu.']],
  ['4 New Chronicle Breaks', ['The Poor Man’s Rose (HxH): fight beside Netero or stop the Royal Guard.', 'The Night of the Massacre (Naruto): save Shisui or stop Itachi. Tsukuyomi steals your turn unless you Guard.', 'Shibuya: The Eight-Handled Sword (JJK, very hard): protect Megumi or destroy Mahoraga.', 'The Yellow Box Warehouse (Death Note, very hard): save L or expose Kira. Write the Name KOs your weakest fighter unless you Guard.', 'New Mythics: Netero, Itachi, Itachi & Sasuke, Mahoraga, Megumi, Light (Kira), L and Rem. Legendary Shisui.']],
  ['5 New Unique Gear', ['Nika’s Drum (Luffy Gear 5): +45% damage, +15% crit, builds to +30% more damage.', 'Tensa Zangetsu’s Edge (Ichigo, False True Bankai): +55% damage, 22% less damage taken, +25% Specials, +12% crit, ignores Guard.', 'Heroes Rising Gauntlets (Bakugo & Deku), Hanafuda Earrings (Kamaboko Squad), Spirit Detective Badge (Yusuke).', 'All in Armory > Pick Exact Gear > UNIQUE. One per player.']],
  ['Chronicle Break: Fire Force & Jujutsu Kaisen', ['THE GREAT CATACLYSM: bring Sho home, stop the Pillars, or fight with Company 7. Adolla Link drains Energy unless you Guard.', 'THE SHINJUKU SHOWDOWN: save Gojo from the World-Cutting Slash, face the King of Curses, or fight with the successors. Malevolent Shrine cuts your whole team unless you Guard.', 'No turn limits. Big fights have a second phase.', 'Rewards: Mythic Shinra & Sho, Mythic Benimaru (Hellfire), Legendary Haumea, Mythic Gojo (Unsealed · Shinjuku), Mythic Yuji (Black Flash). Sukuna (Final Arc) got a kit upgrade and is now earned here.']],
  ['Chronicle Break: Cell Games & Baby Saga', ['THE CELL GAMES: hold off the Cell Juniors until Gohan snaps, save Android 16, or break Super Perfect Cell. Solar Kamehameha hits your whole team unless you Guard.', 'REVENGE OF THE TUFFLES: break Super Baby 2, topple the Golden Great Ape, or help Goku awaken Super Saiyan 4. Possession drains Energy unless you Guard.', 'No turn limits in these two, but the big fights have a second phase: the boss comes back at 35% HP with a full Ultimate.', 'Rewards: Mythic Gohan (Super Saiyan 2) for the true ending, Epic Android 16, Mythic Baby Vegeta (regenerates 9% a turn), Mythic Goku (Super Saiyan 4), Legendary Super Perfect Cell and Great Ape Baby.']],
  ['NEW DUAL BANNER: Hunters & Ghouls', ['Two limited banners from 00:00 UK 29 Nov to the end of 5 Dec. Switch between them at the top of the banner.', 'HUNTERS · The House of Zoldyck: Mythic Gon (Jajanken) transforms into his Adult Form from turn 3 (+90% damage, always moves first). Mythic Zoldyck Family, Mythic Phantom Troupe, Mythic Kurapika (Emperor Time), Legendary Silva and Zeno.', 'GHOULS · The Reaper’s Hunt: Mythic Kaneki (White Hair), Mythic Kishou Arima (undefeated), Mythic Eto (One-Eyed Owl), Legendary Touka, Juuzou and Amon, plus Epic Tsukiyama.']],
  ['Chronicle Break: Marineford', ['New moment: the Summit War. Shield Ace from the magma fist, take on all three Admirals, or stop the Blackbeard ambush beside Whitebeard.', 'New boss skill: Magma Fist burns your whole team unless you Guard.', 'Rewards: Mythic Ace (Fire Fist), Legendary Akainu (Magma Fist), and Mythic Whitebeard (The Last Stand) for the true ending.']],
  ['New Unique Gear', ['Sasuke’s Sword · Wanderer (Boruto, Two Blue Vortex only): +30% damage, always moves first, ignores Guard, +12% crit, no type disadvantage.', 'Divine Tree Seed (Shibai Ōtsutsuki only): 10% less damage taken, team heal 3% a turn, no type disadvantage.', 'Find them in Armory > Pick Exact Gear > UNIQUE.']],
  ['Ascension: Naruto & Sasuke', ['Mythic Naruto & Sasuke (vs Fused Momoshiki) can now Ascend into THE FINAL BOND.', 'Amenotejikara: the first 2 hits on them never land. The Rinnegan seals the enemy passive. +55% damage, every attack ignores Guard, +20% Special damage, +20% against higher-rated cards, 18% less damage taken, and Shinobi allies hit harder.', 'New Ultimate: Rasengan × Amenotejikara (350%, ignores Guard).']],
  ['50 New Gear', ['Solo Leveling weapons, the Death Note, Shenron and Porunga, Going Merry and Thousand Sunny, Berserk’s Dragon Slayer and Behelit, Pokémon stones and berries, and more.', 'Six new TOP TIER Gold pieces: Demon King’s Daggers, Demon King’s Longsword, Kamish’s Wrath, Orb of Avarice, Black Heart and Super Shenron.', 'The Armory now has 181 pieces. Buy any of them exactly in Pick Exact Gear.']],
  ['Chronicle Break: 4 New Moments', ['BLEACH · The Sōkyoku Hill: save Rukia, stop Aizen before he takes the Hōgyoku, or hold the hill. New boss skill Kyōka Suigetsu drains your Energy unless you Guard.', 'BLACK CLOVER · The Underwater Temple: protect Asta’s arms from Vetto. Beast Rage makes Vetto stronger every 3 turns, so end it fast.', 'MY HERO ACADEMIA · Kamino Ward: save All Might’s last ember or take All For One head-on. Stolen Quirk steals your Ultimate unless you Guard.', 'BAKI · The Greatest Father-Son Fight: train Baki through Jack, Oliva and Pickle, break the Ogre, or share the Imaginary Meal. Demon Back makes Yujiro ignore Guard.', 'New cards: Rukia (Saved), Aizen (The Betrayal), Gin, Asta (Unbroken), Asta & Noelle, Vetto, All Might (The Last Ember), All Might & Deku, All For One (Kamino), Yujiro (Demon Face), Baki & Yujiro (A Father’s Pride). Baki (Strongest) is now earned here.']],
  ['NEW: Team Attacks', ['Put a famous pair on the same team (Naruto + Sasuke, Goku + Vegeta, Luffy + Zoro, Gojo + Geto and 14 more) and a TEAM ATTACK charges up in battle while one of them is active.', 'It charges 25% each turn. Fire it for a split-screen cut-in of both fighters recreating one moment from their story.', 'Every pair has its own effect: Valley of the End finishes off a weakened enemy, Unison Raid blasts the whole enemy team, Strongest Duo and Za Warudo stun, the Kusakabe Brothers heal, and more.', 'Once per pair per battle.']],
  ['Gear Rework', ['Gear no longer gives out character-defining powers. Survive a KO, revive, always move first, seal passives and first-hit-nullify now belong to the characters (and their Unique gear) only.', '10 Gold pieces got new, equally strong perks instead: Potara, Pika Pika and more now give big damage and crit, Prison Realm and Truth-Seeking Ball give heavy damage reduction, the Dragon Balls and Angel Halo give strong healing.', 'Gear is stronger than ever: Gold main stats +25%, Silver +15%. Gear you already own updates automatically.']],
  ['Battle Redesign', ['Battles have a cleaner, sharper look: dark arena, glass panels, and the stadium clutter is gone.', 'New HP bars: glossy segmented bars with a fading damage chunk so you can see every hit land.', 'New buttons: angled END TURN with a light sweep, glowing Ultimate ring, sharper top controls.', 'Fighter cards are shown in full, float gently, and tilt in 3D when you hover them. Bench cards lift when you can swap in.', 'Every in-battle popup is redone: turn banners, move names, damage numbers, crit numbers, status tags, combos and the victory screen.', 'Ultimate cut-ins on PC now show the full character in a big panel instead of cropped strips.']],
  ['Chronicle Break: The Nine-Tails Night', ['New moment: October 10th, the night the masked man unleashed the Nine-Tails on the Hidden Leaf.', 'Stop the masked man (Kamui phases your fighter out of the fight), protect Minato and Kushina while they seal it, or hunt the Nine-Tails as a raid boss before Konoha falls.', 'New boss skill: Tailed Beast Bomb hits your BENCH, so keep your backline healthy.', 'Rewards: Mythic Minato & Kushina, Mythic Kurama (Nine-Tails Unleashed) for the true ending, and Legendary Obito (Masked Man).', 'Battle backgrounds for Chronicle Break are now much clearer.']],
  ['NEW MODE: Chronicle Break', ['Battle > ⏳ CHRONICLE BREAK. Your team drops into the decisive moments of anime history and rewrites how they end.', 'First moment: NAMEK. Save Krillin, fight beside the Legendary Super Saiyan, or ambush Frieza before he transforms. Every choice opens different fights.', 'Hard by design: Namek explodes on a countdown, Frieza charges a DEATH BALL every 3rd turn (Guard to halve it), and losing a fighter can trigger Super Saiyan Fury.', 'Collect 4 endings, including a hidden TRUE ENDING for winning a final battle without losing a fighter. Rewards: Mythic Goku (Super Saiyan · Namek), Mythic Frieza (100% Full Power), Legendary Frieza (Third Form), gear shards and Premium Drops.', 'Marineford, Shibuya, the Uchiha and Planet Vegeta are coming next.']],
  ['Battle Cinematics', ['Mythic and Rainbow Ultimates now play a full-screen anime cut-in: split art panels, speed lines, screen shake and a giant kanji. Tap to skip.', 'Win a battle and your MVP strikes a Victory Pose: full art, their damage, KOs and HP left, and a signature quote.']],
  ['NEW: Unique Gear', ['A new prismatic tier above Gold. Each Unique fits ONE exact card and brings an older unit back to the meta.', 'First three: Six Eyes Blindfold (Gojo & Sukuna), Blue Spring Bond (Gojo & Geto) and Ninth Vestige Gauntlets (Deku · One For All Unleashed). Damage, always-first, damage reduction and more.', 'New effect, Type Neutral: no penalty when attacking or defending at a type disadvantage.', 'Buy them in Armory > Pick Exact Gear > UNIQUE for 6,000 gear shards.']],
  ['120 New Gear', ['The Armory now has 128 pieces with real icons: Kunai, Poké Balls, Wado Ichimonji, Samehada, Potara, Devil Fruits, Sacred Treasures, Zanpakutō and more.', 'Gold gear has special effects: always move first, lifesteal, dodge, revive, team heal, reflect, seal passives and more.', 'Any gear fits any slot if your fighter meets the rarity: Silver needs Epic+, Gold needs Legendary+.', 'New drawn frames for each tier, and your gear now shows under each card on the Team page.']],
  ['Gear Shards', ['NEW: Pick Exact Gear. Buy the exact piece you want instead of a random box (4x the box price).', 'Buy gear shards with coins in the Armory: 100 for 2,500, 500 for 11,000, 2,000 for 40,000.', 'Gear shards now drop from the Crucible (more every 10 stages), Dead Zone clears and replays, and the Daily Boss.']],
  ['NEW: Guts', ['Mythic Guts (Black Swordsman · The Struggler) starts the Berserk series. Only one way to get him: clear Crucible stage 50.', 'He grows +6% damage every turn, ignores Guard, and Berserker Armor survives 2 lethal hits with a rage boost each time.']],
  ['Music + Anime Radio', ['NEW: Anime Radio (📻 at the top). Stream anime openings and OSTs from YouTube. Paste any YouTube playlist or video link to add your own stations.', 'Brand-new game music: an anime opening-style menu theme, a hype battle theme and a dark boss theme for Dead Zones and the Crucible.', 'Punchier anime sound effects: slashes, shings and booms on hits, crits and KOs.']],
  ['Home + Team', ['Home: a LIVE news ticker, a rotating featured carousel and an animated leader card.', 'Team page: a new Team Bonuses panel shows all 6 synergy bonuses at a glance, with glowing lines between linked fighters.']],
  ['NEW: Gear', ['Every fighter has 3 gear sockets: Gold, Silver and Bronze. Open any card and use the Loadout Rig to equip gear.', 'Gear adds big stats (Strike ATK, Blast ATK, Defense, HP) plus random substats. Some substats only work on certain tags, like Saiyans or Swordsmen.', 'Gold gear: Senzu Pouch (heals you once when low) and Stand Arrow (bonus damage vs stronger enemies).', 'Earn gear in the Crucible, Dead Zones and Daily Boss. Upgrade to +10, reforge substats or salvage spares in the new ARMORY (on Home). Everyone starts with 4 pieces.']],
  ['Ascension: Shigaraki', ['Mythic Shigaraki (All For One Awakened) can now Ascend into ALL FOR ONE · CATASTROPHE: Decay shreds defence and burns, Stolen Quirk seals passives and drains Energy, and Decay Wave hits all enemies for 300%.']],
  ['Balance: Dead Zones + Crucible', ['Dead Zones were retuned with test runs: Onigashima is harder, Dio is deadlier but shorter, Eye of the Moon and Dragon King Festival are beatable now (still the hardest), and Pokémon League is fairer to non-Pokémon teams.', 'The Crucible: the real fights start at stage 4, area-attack walls were smoothed out, standing fighters now recover 12% after each stage, and boss stages also revive knocked-out fighters at 30%.']],
  ['Ascension + New Arrivals', ['NEW: Ascension. Hand-picked veteran cards get a brand-new kit, +2 OVR, +4% stats and a gold Ascended frame. Needs Limit Break (7◆), 2 extra copies and shards. First up: Legendary Jotaro (Star Platinum · The World).', 'NEW: whenever new cards or Ascensions arrive, a New Arrivals cinematic plays when you load in.', 'Mythic Jonathan Joestar (Sunlight Yellow Overdrive), Mythic Bucciarati (Sticky Fingers) and Mythic Kakyoin (Hierophant Green).']],
  ['Veteran Roster · Wave Three', ['38 older cards gained new tools, shown as a Veteran refresh line on each card. Fighters gain lifesteal, a KO save and Guard-piercing Specials. Assassins move first and execute. Tanks get shields and reflect. Supports boost and heal the team. Mythics also erase the first Ultimate fired at them.', 'Mythic: GOKU · SUPER SAIYAN 4 · DAIMA, GENOS · ARMOR UPGRADE, ERWIN · DEDICATE YOUR HEARTS, KAGUYA · PROGENITOR, IMU · TRUE FORM · EMPTY THRONE, WHIS · ANGEL ATTENDANT, MELIODAS · DEMON KING FORM, YUSUKE · MAZOKU AWAKENING, GOKU · SUPER SAIYAN 4 · DAIMA PRIMAL RUSH, GOMAH · SUPREME DEMON KING · THIRD EYE, CELL MAX · SUPER HERO, BAKUGO · VS ALL FOR ONE, DEKU · ONE FOR ALL · UNLEASHED.', 'Legendary: JIRAIYA · SAGE MODE · FINAL STAND, NATSU · FIRE DRAGON KING, MAHORAGA · ADAPTATION, YORIICHI · THE FIRST BREATH, OKARUN · TRANSFORMATION, SHINRA · ADOLLA BURST · FULL SPEED, NEFERPITOU · ROYAL GUARD, YORUICHI · BLACK CAT, MAGNA · SOUL CHAIN DEATHMATCH, MEREOLEONA · MANA ZONE: CALIDOS BROTZ, AKAINU · FLEET ADMIRAL, HAGOROMO · SAGE OF SIX PATHS, EREN · MARLEY RAID, LEVI · HUMANITY’S STRONGEST, ESTAROSSA · COMMANDMENT OF LOVE, MAKIMA · CONTROL DEVIL, GOKU · SUPER SAIYAN GOD · GOD BIND, MAJIN DUU · SUPER SAIYAN 3 · MIMIC, GOKU · BLUE KAIOKEN X20, VEGITO · SUPER SAIYAN BLUE, BAKUGO · FINAL WAR, GOL D. ROGER · KING OF THE PIRATES, DEKU · VIGILANTE, KURAPIKA · SCARLET EYES, HISOKA · BUNGEE GUM.']],
  ['New Cards: Bleach & One Piece', ['Mythic Luffy (Dawn of Joyboy) transforms into Gear 5 · Sun God Nika: his first 3 hits taken never land, 35% damage reduction, and huge damage.', 'Mythic Kisuke & Yoruichi (Shunkō · Raijū Senki) and Legendary Soi Fon & Yoruichi (Onmitsukidō). Both get stronger with any other Soi Fon or Yoruichi card on the team.']],
  ['New Dead Zones + Story Arcs', ['Dead Zone: Eye of the Moon (Obito and Madara). Full clear: Obito (Six Paths).', 'Dead Zone: Dragon King Festival (Zeref and Acnologia), the hardest yet. Full clear: Acnologia (Dragon King).', 'Story Arc: Shibuya Incident (Jujutsu Kaisen). Story Arc: Infinity Castle (Demon Slayer). Story Arc: Thousand-Year Blood War (Bleach).']],
  ['New Cards: Demon Slayer, Gojo, Goku vs Jiren', ['Mythic Kokushibo (Six Eyes): 62% damage, Strikes hit twice, moves first, regenerates and survives 2 KOs.', 'Mythic Rui (Blood Threads): a defensive wall with 42% damage reduction, 30% reflect and a 35% shield.', 'Mythic Tanjiro (Sun Breathing) and Inosuke (King of the Mountain): stronger together, and strongest with the full Kamaboko Squad.', 'Legendary Gojo (Infinity · Reversal Red): 35% dodge, ignores his first 3 hits, and huge damage.', 'Mythic Goku vs Jiren (Mastered Ultra Instinct · Full Power).']],
  ['New Cards: Fairy Tail & Fire Force', ['Mythic Zeref (Black Wizard): his Special revives a knocked-out ally (twice per battle). Tap a KO’d ally on your bench to choose who. Huge team damage and defences.', 'Mythic Mavis (Fairy Heart): support who boosts every Fairy Tail ally and heals the team. Zeref and Mavis power each other up.', 'Legendary Joker (Trump Card): every Fire Force ally deals +20% damage and takes 10% less damage.', 'Legendary Charon (Great Wall): a reflecting tank.', 'Mythic Shinra (Bansho Man · Aegis): takes hits for allies, comes back after a KO, and pairs with the Rainbow Bansho Man.']],
  ['The Crucible: Stages 31-50', ['20 new stages, with bosses at 40 (Gojo) and 50 (Aizen and Yhwach together).', 'From stage 4, enemies enrage when low: +30% damage under half HP, +60% under a quarter.', 'Clearing all 50 now pays the 100,000 coin grand prize.']],
  ['NEW MODE: The Crucible', ['Our own endurance mode: 30 handmade stages in one continuous run (more coming). Find it in Battle.', 'Your 6 fighters keep their HP, knockouts and Ultimate gauge from stage to stage. Healing items only work between stages, and healing in fights is halved.', 'Every stage has rules and a weakness, so the right units matter. Save after a stage to keep your progress. If your team falls, you go back to your last save.', 'Big first-clear rewards: Premium Drops every 5 stages, a boss bundle every 10, and a huge prize for clearing all 30.']],
  ['Dual Banners + New Cards', ['Two limited banners are live at once until 4 Dec: Fusion Reborn (Dragon Ball) and Emperors & Warlords (One Piece). Switch between them at the top of the banner.', 'Emperors & Warlords: Shanks (Divine Departure), Mihawk & Crocodile (Cross Guild), Rob Lucci (CP0) and Crocodile (Sand King).', 'New: Rainbow Boruto (Two Blue Vortex), Mythic Naruto (Six Paths), Mythic Sasuke (The Last, support), Mythic Zabuza, Legendary Minato (Reaper Death Seal) and Legendary Naruto (The Last).', 'Every other Boruto card: +10% damage and 8% less damage taken.']],
  ['Limited Banner: Fusion Reborn', ['Live now until 4 Dec. Five new Dragon Ball Mythics.', 'Vegito transforms mid-battle: Base, then Super Saiyan, then Super Saiyan Blue.', 'Gogeta (Blue · Soul Punisher), Majin Vegeta (huge damage), Future Gohan (last stand that boosts the team) and Ultimate Gohan (top-tier support).', 'Fix: Specials that heal the whole team now work.']],
  ['New Series: Baki', ['14 new cards and a Baki Pack in the Shop.', 'Mythics: Baki (Strongest), Yujiro (The Ogre), Baki & Yujiro (Father vs Son) and Pickle (Primeval). Legendaries: Baki, Yujiro, Jack, Oliva, Hanayama and Retsu.', 'Doppo Orochi (Epic) is a full support: whole-team damage boost, team healing and a shield.']],
  ['New Dead Zones', ['Symbol of Evil (All For One): Stolen Quirks, Hellflame Heir and Quirk Overload. All For One and Dabi hit your whole team, so bring healing and damage reduction.', 'The World (Dio): Space Ripper, Road Roller and ZA WARUDO. The hardest Dead Zone yet. Each stage is a step up from the last.', 'Both use New Gen warnings: read the warning every round and answer it.', 'Full-clear rewards: Symbol of Evil gives All For One (Quirk Overload) and The World gives the new Mythic Dio (ZA WARUDO). Both are Dead Zone exclusives and no longer drop from packs.']],
  ['Quality of Life', ['Home now has a To Do list: Daily Boss tries, Pass rewards, achievements, finished missions, free packs and spare duplicates. Tap any item to go straight there.', 'Claim All collects your daily login, missions, achievements and Season Pass rewards in one tap. Pick rewards still need to be chosen on the Pass page.', 'My Cards has Sell All Dupes (coins) and Shred All (shards). One copy of every card is always kept, and locked or favourite cards are skipped.', 'The banner countdown now shows on Home.', 'How It Works is now a short, simple summary of each card.']],
  ['Veteran Roster · Wave Two', ["24 older cards gained new roles or stronger specialties, including tag-out cover, shield removal, Defense shred and reflection counters.","Legendary: WHITEBEARD (WORLD'S STRONGEST MAN), LEVI (HUMANITY'S STRONGEST), EREN (MARLEY RAID), KARS (ULTIMATE THING), LUFFY (EMPEROR OF THE SEA), GOHAN (FUTURE · LAST HOPE), KING (FAIRY KING), KIRA (A QUIET LIFE), MELIODAS (ASSAULT MODE), JOTARO (STONE OCEAN), VEGETA (SUPER SAIYAN), YAMATO (GUARDIAN OF WANO).","Mythic: BOROS (METEORIC BURST), YUTA (RIKA MANIFESTED), DEKU (ONE FOR ALL · UNLEASHED), SUPER GOGETA (SUPER SAIYAN), RENGOKU (VS AKAZA), ESCANOR (THE ONE), EREN (THE RUMBLING), YAMAMOTO (ZANKA NO TACHI), KANEKI (CENTIPEDE KAKUJA).","Rainbow: NATSU (DRAGON FORCE), NARUTO & SASUKE (TEAM 7 · BONDS), ICHIGO (FALSE TRUE BANKAI · VS YHWACH)."]],
  ['Card Clarity', ['Every card now has a How It Works panel with a Special summary and an explanation of its passive, including unique kits.']],
  ['Veteran Roster Update', [
    '30 older cards have new tools or stronger specialties: 20 Legendaries and 10 Mythics.',
    'Legendaries: Hisoka, Itachi, Geto, Maki, Hagoromo, Sanji, Jiren, Mikasa, Jiraiya, Lara Tybur, Tatsumaki, Neferpitou, Black Cat Yoruichi, Armin, Kishibe, Momo, Final War Bakugo, Reze, Zeldris and Vigilante Deku.',
    'Mythics: Arthur (vs Dragon), Serious Saitama, Super Saiyan 4 Goku, Diavolo, Prime All Might, Blackbeard, Genos (Armor Upgrade), The Evangelist, Final Explosion Vegeta and Super Saiyan Blue Gogeta.',
    'Highlights: Maki, Kishibe, Arthur and Saitama now strip shields with Specials. Jiren, Lara, Momo and All Might protect an incoming ally on their first live tag-out. Hagoromo, Geto, Jiraiya, Momo and The Evangelist offer more team healing. Itachi, Vigilante Deku and Blue Gogeta bypass damage reflection with Specials and Ultimates.',
  ]],
  ['Roster Update', [
    'Epic Reiner (Armored Titan) gives the incoming ally a 25% max-HP shield the first time he tags out alive.',
    'Epic Kakashi (Double Mangekyo) strips the active enemy’s shield with his Special. Its power rises from 220% to 245%.',
  ]],
  ['Battle Balance', [
    'Enemies in Campaign, Dead Zone and Daily Boss scale only partly with your team, so upgrades make a bigger difference. Campaign difficulty now comes mainly from the chapter.',
    'Dead Zone enemies can no longer recover lost HP. Sukuna’s World Cut cannot drop your maximum HP below 70% of its starting value.',
    'New Gen boss attacks share a per-target damage cap each turn, and the Aizen New Gen zone is easier.',
  ]],
  ['Team Building', [
    'Squad Bond: sharing a series, faction or archetype tag gives 10% damage reduction at 4 fighters. At 5, it gives 15% damage reduction and 2% regen. At 6, it gives 20% damage reduction, 3% regen and a one-time KO save for the leader.',
    'Multiverse Bonus: 3 series gives +5% stats, 4 gives +8%, and 5 or more gives +12% and +1 Energy per turn.',
    'Filter and build around 11 archetypes: Protagonist, Rival, Mentor, Sovereign, Monster, Blademaster, Tactician, Berserker, Guardian, Heroine and Speedster.',
  ]],
  ['Dead Zone Briefings & Fast Training', [
    'Choose View Briefing before any Dead Zone fight to see the boss’s kit, how to answer its warnings, what to bring, and bonus-damage tags where they apply. You can scout locked stages.',
    'On an owned card, Train to Level lets you pick an exact target. Train to Max opens the Level 100 preview. Choose coins, Training Tickets or a mix, then review the total and confirm before spending.',
  ]],
  ['Card Balance', [
    '83 base OVRs now fit their existing rarity bands.',
    'Gear 5 Luffy’s Special restores 25% Ultimate gauge and 1 Energy. Flash Goddess Yoruichi’s counter is softer, grants 10% gauge, and her mark detonation refunds 15% gauge without an Energy refund.',
    'Full Hollow Ichigo refunds 15% Ultimate gauge on a damaging Ultimate. Samehada Kisame still absorbs Blasts and steals Energy from them. His regular hits no longer drain Energy, and Water Dome shields allies for 12–30% max HP depending on charges.',
    'Light-Speed Admiral Kizaru’s Special strips the active enemy’s shield. Ice Age Aokiji starts with a 30% shield and takes 20% less damage. Strength of a Hundred Tsunade heals the active ally for 10% from the bench each turn. Her Special heals and shields all living allies for 15% max HP each.',
  ]],
  ['Clarity & Visuals', [
    'Card pages now have How It Works and Level & Diamonds panels. At 7◆, Limit Break boosts the passive by 25% and unlocks the Awakened Ultimate.',
    'Passive icons show under fighters during battle. Transformations charge, flip and burst on the card itself.',
  ]],
  ['Cards', [
    'Same-name cards now have distinct versions, including Muzan (Progenitor / Final Form), Ichigo (Hollow Awakening), Chrollo (Phantom Troupe Head), Luffy (Gear 4 · King Cobra), Hisoka (Elastic Trap), Sanji (Bœuf Burst), Mahoraga (Adaptation) and Natsu (Fire Dragon King).',
    'Removed duplicate Epic and Rare Makima cards and fixed cases where cards showed the wrong art.',
  ]],
  ['Modes & Banner', [
    'Campaign, Dead Zone, Live PvP, Story Arcs, Daily Boss and Season Pass are open. Other modes are paused during balance tuning.',
    'The Resurrección banner ends at midnight UK time as 27 November turns into 28 November.',
  ]],
]

const isS7 = () => typeof window !== 'undefined' && !!window.AUT_NEXT

export function showPatchNotes(profile, acknowledge, force) {
  const s7 = isS7(), ver = s7 ? S7_PATCH_VERSION : PATCH_VERSION
  const seen = s7 ? (profile.seenS7PatchVersion || 0) : (profile.seenPatchVersion || 0)
  if (!force && seen >= ver) return Promise.resolve()
  return new Promise(resolve => {
    const make = (tag, text, className = '') => {
      const el = document.createElement(tag)
      el.className = className
      el.textContent = text
      return el
    }
    const dialog = make('dialog', '', 'patch-notes' + (s7 ? ' s7-patch' : ''))
    const header = make('header', '')
    const title = make('h2', s7 ? S7_META.title : 'Balance & Team Building')
    title.id = 'patch-notes-title'
    const date = make('time', s7 ? S7_META.date : '26 Nov 2026', 'patch-date')
    date.dateTime = s7 ? S7_META.iso : '2026-11-26'
    header.append(make('p', s7 ? S7_META.kicker : 'Patch notes', 'patch-kicker'), title, date)
    dialog.setAttribute('aria-labelledby', title.id)
    const body = make('div', '', 'patch-body')
    body.tabIndex = 0
    body.setAttribute('aria-label', 'Patch changes')
    for (const [name, points] of (s7 ? S7_NOTES : NOTES)) {
      const section = make('section', '')
      const list = make('ul', '')
      list.append(...points.map(point => make('li', point)))
      section.append(make('h3', name), list)
      body.append(section)
    }
    const footer = make('footer', '')
    const status = make('span', '', 'patch-status')
    status.setAttribute('role', 'status')
    const close = make('button', 'GOT IT', 'btn gold big')
    close.type = 'button'
    close.onclick = async () => {
      if (close.disabled) return
      close.disabled = true
      status.textContent = 'Saving…'
      try {
        if (await acknowledge(ver)) {
          dialog.close()
          dialog.remove()
          resolve()
          return
        }
      } catch { /* Leave the dialog open so the player can retry. */ }
      status.textContent = 'Couldn’t save. Try again.'
      close.disabled = false
    }
    footer.append(status, close)
    dialog.append(header, body, footer)
    if (force) { close.textContent = 'CLOSE'; close.onclick = () => { dialog.close(); dialog.remove(); resolve() } }
    dialog.addEventListener('cancel', event => event.preventDefault())
    document.body.append(dialog)
    dialog.showModal()
    body.focus()
  })
}

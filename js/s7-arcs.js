// Seven Stars STORY ARCS: short story chapters with dialogue before and after each fight
// (the old game's Story Arcs, rebuilt for S7). Empty until arcs are written.
//
// Template:
// { id: 'cell_games', name: 'THE CELL GAMES', sub: 'One line teaser', arena: 'cell', col: '#5ad1ff',
//   cover: 'nx_cell_perfect',            // card id used for the arc's art
//   reward: 'nx_some_card',              // optional card for clearing every chapter
//   chapters: [
//     { name: 'Chapter title', hp: 1.2, atk: 1.1, floor: 10, ult: 30,
//       team: ['nx_cell_perfect', 'nx_cell_jr', 'nx_cell_jr'],   // enemy team
//       scene: [['nx_cell_perfect', 'Line before the fight'], ['Narrator', 'Narration']],
//       outro: [['nx_gohan_ssj2', 'Line after you win', 'GOHAN']] },   // optional 3rd item = speaker name
//   ] },
export const S7_ARCS = [
{"id": "ev_fusion", "name": "FUSION FRENZY", "sub": "Story Event · Fuse or fall", "arena": "buu", "col": "#b07cff", "cover": "nx_gogeta_base", "event": {"ends": "2026-12-13T18:00:00Z", "banner": "p2k", "coins": 150000}, "chapters": [{"name": "Fusion Gone Wrong", "hp": 0.8, "atk": 1.1, "floor": 8, "team": ["nx_super_buu"], "scene": [["Narrator", "Super Buu is loose, and the Hyperbolic Time Chamber is the only place left to train."], ["nx_gotenks_fat", "Fu... sion... HA! ...Wait, why am I so round?!", "GOTENKS"], ["nx_super_buu", "Ha! The little fat one wants to play.", "SUPER BUU"]], "outro": [["nx_gotenks_fat", "Okay, okay, the pose was wrong. Again, from the top!", "GOTENKS"]]}, {"name": "Grim Reaper of Justice", "hp": 0.95, "atk": 1.2, "floor": 9, "team": ["nx_super_buu", "nx_fat_buu"], "scene": [["nx_gotenks_base", "Gotenks, the Grim Reaper of Justice, has arrived! Prepare to be beaten!", "GOTENKS"], ["nx_super_buu", "You talk a lot for a child.", "SUPER BUU"]], "outro": [["nx_super_buu", "Grr... this isn't over. I'll find someone stronger to eat.", "SUPER BUU"]]}, {"name": "Fusion Reborn", "hp": 1.1, "atk": 1.3, "floor": 10, "ult": 20, "team": ["nx_janemba"], "scene": [["Narrator", "The dead walk the Earth. Something in Hell has torn the worlds open."], ["nx_janemba", "...", "JANEMBA"], ["nx_gogeta_base", "I am neither Goku nor Vegeta. I am the one who will defeat you!", "GOGETA"]], "outro": [["nx_gogeta_base", "That's what a real fusion looks like.", "GOGETA"], ["Narrator", "Event cleared! A featured Fusion Frenzy fighter joins your club."]]}]},
{"id": "ev_undying", "name": "UNDYING", "sub": "Story Event · They keep coming back", "arena": "frieza", "col": "#ff6fa8", "cover": "nx_buuhan_absorbed", "event": {"ends": "2026-12-20T18:00:00Z", "banner": "p2l", "coins": 150000}, "chapters": [{"name": "The Demon King Returns", "hp": 0.85, "atk": 1.15, "floor": 8, "team": ["nx_king_piccolo"], "scene": [["nx_king_piccolo", "The world was mine once. It will be mine again.", "KING PICCOLO"], ["Narrator", "An old evil climbs back out of the past."]], "outro": [["nx_king_piccolo", "You think this is the end? I always come back.", "KING PICCOLO"]]}, {"name": "Big Gete Star", "hp": 1.0, "atk": 1.25, "floor": 9, "team": ["nx_metal_cooler", "nx_cooler"], "scene": [["nx_metal_cooler", "Every time you strike me, I come back stronger.", "METAL COOLER"], ["Narrator", "An army of machines - and every one of them has Cooler's face."]], "outro": [["Narrator", "The Big Gete Star goes dark. For now."]]}, {"name": "Absorbed Potential", "hp": 1.15, "atk": 1.35, "floor": 10, "ult": 20, "team": ["nx_buuhan_absorbed", "nx_super_buu"], "scene": [["nx_buuhan_absorbed", "All that power... and now it's mine.", "SUPER BUU"], ["Narrator", "Buu has absorbed Gohan. He is the strongest he has ever been."]], "outro": [["Narrator", "Event cleared! A featured Undying fighter joins your club."]]}]},
{
 "id": "top1",
 "name": "TOURNAMENT OF POWER · PART 1",
 "sub": "Eight universes. One survives.",
 "arena": "cw",
 "col": "#9fc8ff",
 "cover": "nx_goku_ui_sign",
 "chapters": [
  {
   "name": "The Pride Troopers",
   "hp": 0.82,
   "atk": 1.15,
   "floor": 8,
   "team": [
    "nx_toppo",
    "nx_dyspo"
   ],
   "scene": [
    [
     "Narrator",
     "The Tournament of Power has begun. Every universe that loses is erased by Zeno."
    ],
    [
     "nx_toppo",
     "Universe 7. Your Goku is the reason this tournament exists. Justice demands we stop you first.",
     "TOPPO"
    ],
    [
     "nx_goku_top",
     "Hey, I just wanted a good fight! But if you’re coming at us - bring it.",
     "GOKU"
    ],
    [
     "nx_dyspo",
     "You won’t even see me coming.",
     "DYSPO"
    ]
   ],
   "outro": [
    [
     "nx_toppo",
     "This is not over. Jiren will finish what we started.",
     "TOPPO"
    ],
    [
     "nx_goku_top",
     "Jiren, huh? That guy’s been standing still the whole time...",
     "GOKU"
    ]
   ]
  },
  {
   "name": "Frieza’s Return",
   "hp": 0.85,
   "atk": 1.2,
   "floor": 9,
   "team": [
    "nx_dyspo",
    "nx_hit_top"
   ],
   "scene": [
    [
     "nx_frieza_golden_top",
     "Don’t look so worried, Goku. I’m only here because Hell was boring.",
     "FRIEZA"
    ],
    [
     "nx_vegeta_ssb_top",
     "If you even think about betraying us, I’ll erase you myself.",
     "VEGETA"
    ],
    [
     "nx_frieza_golden_top",
     "Betray you? Please. I intend to win - and winning means keeping your universe alive. For now.",
     "FRIEZA"
    ],
    [
     "Narrator",
     "Dyspo and Hit move in on the new arrival."
    ]
   ],
   "outro": [
    [
     "nx_frieza_golden_top",
     "Ho ho. Fast, but not fast enough. Remember who saved you, Universe 7.",
     "FRIEZA"
    ]
   ]
  },
  {
   "name": "The Saiyan Sisters",
   "hp": 0.89,
   "atk": 1.25,
   "floor": 10,
   "team": [
    "nx_kale_berserk",
    "nx_caulifla",
    "nx_hit_top"
   ],
   "scene": [
    [
     "nx_caulifla",
     "You’re the Goku guy Cabba talked about? Teach me that blue form. Then I’ll beat you with it.",
     "CAULIFLA"
    ],
    [
     "nx_goku_top",
     "Ha! Sure, if you can keep up!",
     "GOKU"
    ],
    [
     "nx_kale_berserk",
     "Sis... don’t leave me behind. I’ll... I’ll protect you!",
     "KALE"
    ],
    [
     "Narrator",
     "Kale’s power explodes. The arena shakes."
    ]
   ],
   "outro": [
    [
     "nx_caulifla",
     "Next time, Goku. Next time I’m taking you down.",
     "CAULIFLA"
    ],
    [
     "nx_gohan_top",
     "Their power is unreal. We need to stay together.",
     "GOHAN"
    ]
   ]
  },
  {
   "name": "Hit’s Gambit",
   "hp": 0.93,
   "atk": 1.3,
   "floor": 11,
   "team": [
    "nx_jiren_fp",
    "nx_hit_top"
   ],
   "scene": [
    [
     "nx_hit_top",
     "Jiren. I’ve built a cage of time for you. Stay inside it.",
     "HIT"
    ],
    [
     "nx_jiren_fp",
     "Your technique is sharp. But it is not enough.",
     "JIREN"
    ],
    [
     "nx_android17_top",
     "Hit is buying us time. Don’t waste it.",
     "ANDROID 17"
    ],
    [
     "Narrator",
     "The cage cracks."
    ]
   ],
   "outro": [
    [
     "nx_hit_top",
     "Goku... his power is not of this world. Be careful.",
     "HIT"
    ],
    [
     "nx_goku_top",
     "Thanks, Hit. I’ll take it from here.",
     "GOKU"
    ]
   ]
  },
  {
   "name": "Spirit Bomb",
   "hp": 1,
   "atk": 1.35,
   "floor": 12,
   "team": [
    "nx_jiren_fp",
    "nx_toppo"
   ],
   "scene": [
    [
     "nx_goku_top",
     "Everyone - lend me your energy! This is for all of Universe 7!",
     "GOKU"
    ],
    [
     "nx_vegeta_ssb_top",
     "Hmph. Take it, Kakarot. And don’t you dare lose.",
     "VEGETA"
    ],
    [
     "nx_jiren_fp",
     "Power that relies on others is weakness.",
     "JIREN"
    ],
    [
     "Narrator",
     "The Spirit Bomb meets Jiren’s fists... and stops."
    ]
   ],
   "outro": [
    [
     "Narrator",
     "The Spirit Bomb collapses. Goku vanishes inside it."
    ],
    [
     "nx_gohan_top",
     "Dad?! DAD!",
     "GOHAN"
    ]
   ]
  },
  {
   "name": "Ultra Instinct -Sign-",
   "hp": 1.12,
   "atk": 1.4,
   "floor": 12,
   "ult": 40,
   "team": [
    "nx_jiren_fp"
   ],
   "scene": [
    [
     "Narrator",
     "The light breaks open. Goku floats out of it - silver eyes, perfectly calm."
    ],
    [
     "nx_goku_ui_sign",
     "...",
     "GOKU"
    ],
    [
     "nx_jiren_fp",
     "This power... what are you?",
     "JIREN"
    ],
    [
     "Narrator",
     "The Gods of Destruction stand up. Whis smiles. \"Ultra Instinct.\""
    ]
   ],
   "outro": [
    [
     "nx_jiren_fp",
     "You are strong. But it is not over.",
     "JIREN"
    ],
    [
     "nx_goku_ui_sign",
     "I know. I’m just getting started.",
     "GOKU"
    ],
    [
     "Narrator",
     "To be continued - Tournament of Power, Part 2."
    ]
   ]
  }
 ]
},
{
 "id": "top2",
 "name": "TOURNAMENT OF POWER · PART 2",
 "sub": "The last ones standing.",
 "arena": "cw",
 "col": "#c9b8ff",
 "cover": "nx_goku_mui",
 "chapters": [
  {
   "name": "The Fused Warrior",
   "hp": 0.9,
   "atk": 1.2,
   "floor": 9,
   "team": [
    "nx_kefla"
   ],
   "scene": [
    [
     "Narrator",
     "Ultra Instinct fades. Goku is exhausted - and Universe 6 smells blood."
    ],
    [
     "nx_caulifla",
     "Kale, the earrings Champa gave us. If we can’t beat him apart...",
     "CAULIFLA"
    ],
    [
     "nx_kale_berserk",
     "...then we beat him together, sis.",
     "KALE"
    ],
    [
     "nx_kefla",
     "Kefla. Remember the name, because it’s the last thing you’ll hear in this universe.",
     "KEFLA"
    ],
    [
     "nx_goku_top",
     "Heh... you two fused? Now THIS is getting fun!",
     "GOKU"
    ]
   ],
   "outro": [
    [
     "Narrator",
     "Goku’s body moves on its own one more time. Kefla is knocked out of the ring and splits apart."
    ],
    [
     "nx_caulifla",
     "Next time we’ll be stronger. Promise.",
     "CAULIFLA"
    ],
    [
     "nx_goku_top",
     "I’m counting on it!",
     "GOKU"
    ]
   ]
  },
  {
   "name": "Universe 7’s Last Stand",
   "hp": 0.95,
   "atk": 1.25,
   "floor": 10,
   "team": [
    "nx_dyspo",
    "nx_toppo"
   ],
   "scene": [
    [
     "nx_roshi_top",
     "The young ones are running on fumes. Time for an old man to earn his place.",
     "MASTER ROSHI"
    ],
    [
     "nx_krillin_top",
     "Strongest Earthling, coming through! ...Probably.",
     "KRILLIN"
    ],
    [
     "nx_android18_top",
     "Just stay behind me, Krillin. 17 and I have this.",
     "ANDROID 18"
    ],
    [
     "nx_dyspo",
     "You can’t hit what you can’t see!",
     "DYSPO"
    ],
    [
     "Narrator",
     "One by one, Universe 7’s fighters spend everything they have to keep the others in the ring."
    ]
   ],
   "outro": [
    [
     "nx_android18_top",
     "I’m out. Don’t you dare lose, little brother.",
     "ANDROID 18"
    ],
    [
     "nx_roshi_top",
     "Hoho... not bad for my last fight. The rest is up to you.",
     "MASTER ROSHI"
    ],
    [
     "Narrator",
     "Only the strongest remain."
    ]
   ]
  },
  {
   "name": "God of Destruction Toppo",
   "hp": 1,
   "atk": 1.3,
   "floor": 10,
   "team": [
    "nx_toppo_god"
   ],
   "scene": [
    [
     "nx_toppo_god",
     "I cast aside justice. I cast aside everything. What remains is destruction.",
     "TOPPO"
    ],
    [
     "nx_vegeta_ssbe",
     "You think throwing away your pride makes you strong? Let me show you what pride really does.",
     "VEGETA"
    ],
    [
     "Narrator",
     "Vegeta’s blue aura darkens and deepens. Beerus leans forward. “He’s pushing past it...”"
    ]
   ],
   "outro": [
    [
     "nx_toppo_god",
     "To fall... to a mortal...",
     "TOPPO"
    ],
    [
     "nx_vegeta_ssbe",
     "Remember this. The prince of all Saiyans doesn’t need to become a god to beat one.",
     "VEGETA"
    ]
   ]
  },
  {
   "name": "Pride of the Strongest",
   "hp": 1.05,
   "atk": 1.35,
   "floor": 11,
   "team": [
    "nx_jiren_fp"
   ],
   "scene": [
    [
     "nx_jiren_fp",
     "You fought well, Saiyan. Now step aside.",
     "JIREN"
    ],
    [
     "nx_vegeta_ssbe",
     "I promised Cabba I’d bring his universe back. I don’t break promises.",
     "VEGETA"
    ],
    [
     "Narrator",
     "Vegeta pours every last drop of energy into one blast."
    ]
   ],
   "outro": [
    [
     "nx_vegeta_ssbe",
     "Kakarot... I’m giving you my power. If you lose after this, I’ll never forgive you.",
     "VEGETA"
    ],
    [
     "Narrator",
     "Vegeta is knocked off the stage. His energy flows into Goku."
    ]
   ]
  },
  {
   "name": "Mastered Ultra Instinct",
   "hp": 1.12,
   "atk": 1.4,
   "floor": 12,
   "team": [
    "nx_jiren_lb"
   ],
   "scene": [
    [
     "Narrator",
     "Goku’s heart is pounding. His body is breaking. Then - silence. His hair turns silver."
    ],
    [
     "nx_goku_mui",
     "...",
     "GOKU"
    ],
    [
     "nx_jiren_lb",
     "Your eyes... they are different now.",
     "JIREN"
    ],
    [
     "Narrator",
     "Whis whispers it. “Mastered.”"
    ]
   ],
   "outro": [
    [
     "nx_jiren_lb",
     "I... will not lose! Strength is all I have!",
     "JIREN"
    ],
    [
     "nx_goku_mui",
     "Then why are you so alone?",
     "GOKU"
    ],
    [
     "Narrator",
     "Goku’s body gives out. Ultra Instinct shatters - and Jiren is still standing."
    ]
   ]
  },
  {
   "name": "The Final Three",
   "hp": 1.2,
   "atk": 1.5,
   "floor": 12,
   "ult": 40,
   "team": [
    "nx_jiren_lb"
   ],
   "scene": [
    [
     "nx_frieza_golden_top",
     "Look at you, Goku. Lying there like a monkey. Get up. I didn’t come back from Hell to lose.",
     "FRIEZA"
    ],
    [
     "nx_android17_top",
     "Three of us against one. Not fair odds... for him.",
     "ANDROID 17"
    ],
    [
     "nx_final_three",
     "Universe 7 - together!",
     "THE FINAL THREE"
    ],
    [
     "nx_jiren_lb",
     "Why do you still stand? Why do you keep trusting each other?",
     "JIREN"
    ],
    [
     "Narrator",
     "For the first time, Jiren looks afraid."
    ]
   ],
   "outro": [
    [
     "Narrator",
     "Goku and Frieza drag Jiren off the stage with them. 17 alone is left standing."
    ],
    [
     "nx_android17_top",
     "My wish is simple. Bring back every universe that was erased.",
     "ANDROID 17"
    ],
    [
     "nx_jiren_lb",
     "Trust... so that is what I was missing.",
     "JIREN"
    ],
    [
     "nx_goku_top",
     "Hey Jiren! Let’s fight again sometime - for fun!",
     "GOKU"
    ],
    [
     "Narrator",
     "The Tournament of Power is over. Universe 7 survives."
    ]
   ]
  }
 ]
},
{"id": "ev_broly", "name": "BROLY · THE LEGENDARY", "sub": "Story Event · Part 3 · A Saiyan the universe forgot", "arena": "frieza", "col": "#4fe08a", "cover": "nx_broly_fp", "event": {"ends": "2027-01-01T18:00:00Z", "banner": "p3a", "coins": 200000}, "chapters": [{"name": "Exiled to Vampa", "hp": 0.85, "atk": 1.18, "floor": 9, "team": ["nx_frieza_final", "nx_zarbon", "nx_dodoria"], "scene": [["Narrator", "Forty years ago, King Vegeta sent a baby to a dead planet because his power level was too high. The baby lived."], ["nx_frieza_final", "A Saiyan who grew up alone on a wasteland, with a grudge against Vegeta's bloodline? Find him. I want him on my side.", "FRIEZA"], ["Narrator", "Frieza's soldiers stand between you and the ship heading for Vampa."]], "outro": [["nx_frieza_final", "Fine. Go ahead and chase the ship. You'll be meeting him anyway.", "FRIEZA"]]}, {"name": "The Collar", "hp": 0.85, "atk": 1.2, "floor": 10, "team": ["nx_broly_fp"], "scene": [["Narrator", "On the glacier, Broly waits. His father Paragus holds a remote, and the collar on Broly's neck shocks him whenever he gets too angry."], ["nx_broly_fp", "...Kakarot? No. Vegeta. Father says Vegeta.", "BROLY"], ["Narrator", "Paragus points at your team. Broly does not want to fight. He does it anyway."]], "outro": [["Narrator", "Mid-fight, the remote cracks. The collar falls off. Paragus goes pale."], ["nx_broly_fp", "...Nothing is holding me back now.", "BROLY"]]}, {"name": "Wrath", "hp": 0.8, "atk": 1.24, "floor": 11, "team": ["nx_broly_fp"], "scene": [["Narrator", "Twist: Frieza had Paragus shot, just to make Broly angry. It worked."], ["nx_frieza_final", "Look at that. Grief is the best fuel there is.", "FRIEZA"], ["nx_broly_fp", "RAAAAAAGH!", "BROLY"], ["Narrator", "He is not fighting for Frieza now. He is not fighting for anyone."]], "outro": [["Narrator", "The glacier is cracking. Every hit only makes him stronger. Nobody on your team can keep up."]]}, {"name": "Twenty Minutes", "hp": 0.78, "atk": 1.28, "floor": 12, "ult": 40, "boss": true, "team": ["nx_broly_fp"], "scene": [["nx_goku_ssjb", "Vegeta! We've got one shot. Fusion. Now!", "GOKU"], ["nx_vegeta_ssjb", "...Fine. But only this once.", "VEGETA"], ["Narrator", "A fusion lasts thirty minutes. Broly gives you twenty. Make them count."]], "outro": [["Narrator", "Cheelai and Lemo wish him home before the final blow lands. Broly lands back on Vampa, alive."], ["nx_goku_ssjb", "He's not a bad guy. He just never had a chance. I'll go visit him.", "GOKU"]]}]},
{"id": "ev_superhero", "name": "SUPER HERO", "sub": "Story Event · Part 3 · The Red Ribbon Army is back", "arena": "cell", "col": "#b07cff", "cover": "nx_gohan_beast", "event": {"ends": "2027-01-01T18:00:00Z", "banner": "p3b", "coins": 200000}, "chapters": [{"name": "Superheroes", "hp": 0.85, "atk": 1.2, "floor": 10, "team": ["nx_gamma"], "scene": [["Narrator", "The Red Ribbon Army is back with new androids, and a new story. To Gamma 1 and 2, they are the heroes, and Capsule Corp is the enemy."], ["nx_gamma", "Evil aliens attacking Earth? Not on our watch.", "GAMMA 2"], ["Narrator", "They genuinely believe it. That makes them dangerous."]], "outro": [["nx_gamma", "...You fought like people with something to protect. Villains don't usually do that.", "GAMMA 1"]]}, {"name": "Piccolo's Trap", "hp": 0.85, "atk": 1.22, "floor": 11, "team": ["nx_gamma", "nx_android17_18"], "scene": [["Narrator", "Piccolo snuck into the base and asked Shenron for a power-up. Now he needs Gohan angry enough to fight, so he fakes Pan's kidnapping."], ["nx_gohan_ultimate", "Pan's been taken? Where is she?!", "GOHAN"], ["Narrator", "The Gammas are waiting at the gate, with security droids behind them."]], "outro": [["Narrator", "Twist: Gamma 1 has realised Magenta lied to them. He hesitates. Gamma 2 doesn't, not yet."]]}, {"name": "Wake Up, Gohan", "hp": 0.8, "atk": 1.25, "floor": 12, "team": ["nx_cell_max"], "scene": [["Narrator", "Magenta panics and wakes Cell Max early. It does not know friend from enemy. It stomps on Red Ribbon too."], ["nx_gamma", "We were built to protect people. Gamma 2, go!", "GAMMA 1"], ["Narrator", "Gamma 2 throws himself at Cell Max. He does not come back."]], "outro": [["Narrator", "Cell Max swats Piccolo aside and turns towards Pan."]]}, {"name": "Beast", "hp": 0.78, "atk": 1.3, "floor": 13, "ult": 50, "boss": true, "team": ["nx_cell_max"], "scene": [["nx_piccolo_orange", "GOHAN! Wake up and protect your daughter!", "PICCOLO"], ["Narrator", "Something in Gohan breaks open. His hair turns silver. It is not Super Saiyan. It is something new."], ["nx_gohan_beast", "Nobody hurts Pan.", "GOHAN"]], "outro": [["nx_gohan_beast", "...Mr. Piccolo? Did I... win?", "GOHAN"], ["nx_piccolo_orange", "You did, kid. Now go hug your daughter.", "PICCOLO"]]}]},
{"id":"wi_earthstand", "name":"WHAT IF · THE EARTHLINGS' STAND", "sub":"No Saiyans. No gods. Just the ones who stayed behind.", "arena":"saiyan", "col":"#ffb43a", "cover":"nx_krillin_es", "chapters":[{"name":"The Broken Box", "hp":0.9,"atk":1.3,"floor":10,"team":["nx_hirudegarn_super"],"card":"nx_yamcha_es", "scene":[["Narrator", "Goku and Vegeta are lost somewhere in the Demon Realm. Gohan is training with Piccolo on the other side of the world. And in a field outside West City, a music box lies smashed in the grass."],["nx_yamcha_es", "Tien, look at this. It's Tapion's box. Someone broke it clean in half.", "YAMCHA"],["nx_tien_es", "The seal is gone. Whatever was inside it is already awake.", "TIEN"],["nx_hirudegarn_super", "...", "HIRUDEGARN"],["nx_yamcha_es", "Okay. Okay. That is a very big monster. Tien, you got a plan?"],["nx_tien_es", "Hit it until it stops moving. Wolf Fang Fist first, I'll cover you."]],"outro":[["nx_hirudegarn_super", "GRAAAAHH!", "HIRUDEGARN"],["nx_yamcha_es", "It's running?! We actually drove it off!", "YAMCHA"],["nx_tien_es", "It's not running. It's heading for the city.", "TIEN"],["Narrator", "Yamcha joins your roster."]]},{"name":"Evacuate West City", "hp":1.1,"atk":1.4,"floor":12,"team":["nx_hirudegarn_super"],"card":"nx_krillin_es", "scene":[["Narrator", "West City. Sirens everywhere. Buildings coming down one after another."],["nx_krillin_es", "Everybody this way! Kids first! Eighteen, take the north side!", "KRILLIN"],["nx_yamcha_es", "Krillin! It's the demon from Tapion's story, it got out!", "YAMCHA"],["nx_krillin_es", "Then we hold it here. Every second we buy is another street that gets out.", "KRILLIN"],["nx_tien_es", "You're not even close to its level, Krillin.", "TIEN"],["nx_krillin_es", "I never am. Didn't stop me on Namek."]],"outro":[["nx_krillin_es", "That's the last bus out. We did it.", "KRILLIN"],["nx_hirudegarn_super", "...", "HIRUDEGARN"],["nx_krillin_es", "Uh, guys? Why is it smiling?"],["Narrator", "Krillin joins your roster."]]},{"name":"The Last Senzu", "hp":1.25,"atk":1.5,"floor":14,"team":["nx_hirudegarn_super"],"card":"nx_yajirobe_es", "scene":[["Narrator", "The three of them are bleeding, out of Ki and out of ideas. Then a tiny figure walks out of the smoke with a cloth bag."],["nx_yajirobe_es", "Korin made me come. For the record, I said no. Twice.", "YAJIROBE"],["nx_krillin_es", "Yajirobe! Is that... are those Senzu Beans?!", "KRILLIN"],["nx_yajirobe_es", "Last bag on Earth. There were more. There was a long walk.", "YAJIROBE"],["nx_yamcha_es", "You ATE them?!", "YAMCHA"],["nx_yajirobe_es", "I was HUNGRY. Now shut up and get behind me before I change my mind.", "YAJIROBE"]],"outro":[["nx_yajirobe_es", "Huh. I actually hit it. Don't tell anybody.", "YAJIROBE"],["nx_tien_es", "Something's wrong. It's not fighting to win. It's stalling us.", "TIEN"],["Narrator", "Yajirobe joins your roster."]]},{"name":"The Hero's Shadow", "hp":1.4,"atk":1.6,"floor":16,"team":["nx_tapion"],"card":"nx_tien_es", "scene":[["Narrator", "A cloaked figure lands between the Earthlings and the demon. It's Tapion, but his eyes are wrong."],["nx_krillin_es", "Tapion! You came back! We need you to seal it again!", "KRILLIN"],["nx_tapion", "...Run. All of you. I can't hold it back.", "TAPION"],["nx_tien_es", "Hold WHAT back?", "TIEN"],["Narrator", "Half of Hirudegarn was never in the box. It was sealed inside Tapion himself. And someone who knew that broke the box to set both halves free: Hoi, the little wizard who lied to everyone the first time."],["nx_tapion", "Hoi... wants the demon whole again. Stop me. Please. Before the two halves meet.", "TAPION"],["nx_tien_es", "Then I'm sorry, Tapion. Tri-Beam!"]],"outro":[["nx_tapion", "Thank you... it's quiet in my head again.", "TAPION"],["nx_tien_es", "Rest. We'll finish it.", "TIEN"],["Narrator", "Tien joins your roster."]]},{"name":"The Earthlings' Stand", "hp":1.6,"atk":1.75,"floor":18,"team":["nx_hirudegarn_super"],"scene":[["Narrator", "The demon is whole. The sky over West City turns black. Goku isn't coming. Vegeta isn't coming. Nobody is coming."],["nx_hirudegarn_super", "GRRRAAAAAHHHH!", "HIRUDEGARN"],["nx_yamcha_es", "Well. It was nice knowing you guys.", "YAMCHA"],["nx_krillin_es", "Stop that. Look at us. Four guys who were 'too weak' for every fight since the Saiyans showed up.", "KRILLIN"],["nx_yajirobe_es", "Three guys and a guy with snacks.", "YAJIROBE"],["nx_tien_es", "Then let's show the gods what Earth's own fighters can do. All of us. Together.", "TIEN"],["nx_krillin_es", "For everyone we got out of that city. GO!"]],"outro":[["nx_hirudegarn_super", "...", "HIRUDEGARN"],["Narrator", "Hirudegarn falls, and this time it doesn't get up. Tapion plays the melody one more time and the demon is sealed for good."],["nx_krillin_es", "We did it. We actually did it.", "KRILLIN"],["nx_yamcha_es", "Somebody take a picture. Nobody's going to believe this.", "YAMCHA"],["nx_yajirobe_es", "I want it noted I saved all of you.", "YAJIROBE"],["nx_tien_es", "Noted.", "TIEN"]]}]}, {"id": "wi_ssjparty", "name": "WHAT IF · THE SUPER SAIYAN PARTY", "sub": "Three generations of Super Saiyans, one timeline", "arena": "saiyan", "col": "#ffd84a", "cover": "nx_bardock_wi_ssj", "chapters": [{"name": "A Saiyan Out of Time", "hp": 0.9, "atk": 1.3, "floor": 10, "team": ["nx_android13"], "scene": [["Narrator", "Planet Vegeta burns. Frieza's Supernova swallows everything... and Bardock wakes up somewhere else entirely."], ["nx_bardock_wi_ssj", "Blue sky. Green grass. This isn't the afterlife. Where am I?", "BARDOCK"], ["nx_android13", "Target acquired. Spiky hair. Saiyan Ki. You must be Goku.", "ANDROID 13"], ["nx_bardock_wi_ssj", "Goku? ...Kakarot. So my boy made a name for himself. Fine. I'll answer for him."]], "outro": [["nx_android13", "Damage... minor. Retreating to recalibrate.", "ANDROID 13"], ["nx_bardock_wi_ssj", "Run, then. Something tells me you're not the only problem on this planet."]]}, {"name": "Sword of the Future", "hp": 1.1, "atk": 1.4, "floor": 12, "team": ["nx_android13"], "card": "nx_trunks_ssj13", "scene": [["nx_trunks_ssj13", "Stand back! That's Dr. Gero's last Android. I've seen what his kind do to the world.", "TRUNKS"], ["nx_bardock_wi_ssj", "Golden hair, green eyes. You're a Super Saiyan. A real one.", "BARDOCK"], ["nx_trunks_ssj13", "You talk like you've never seen one. Who are you?"], ["nx_bardock_wi_ssj", "Someone who's late. Let's finish the machine first."], ["nx_android13", "Two Saiyans. Twice the data. Your deaths are scheduled.", "ANDROID 13"]], "outro": [["nx_trunks_ssj13", "You fight like Goku. Exactly like him.", "TRUNKS"], ["nx_bardock_wi_ssj", "I'll take that as a compliment, kid. Take me to him."], ["Narrator", "SSJ Trunks joins your roster."]]}, {"name": "The Legendary Return", "hp": 1.2, "atk": 1.5, "floor": 14, "team": ["nx_broly_ssj"], "scene": [["Narrator", "A pod crashes into a quiet village. The ground shakes before anyone climbs out."], ["nx_broly_ssj", "Kakarot... KAKAROT!", "BROLY"], ["nx_goten_gohan_ssj", "Goten, get behind me. Dad's not here, so it's on us.", "GOHAN"], ["nx_goten_gohan_ssj", "No way! I'm fighting too, big brother!", "GOTEN"], ["nx_bardock_wi_ssj", "Paragus's boy. Still screaming my son's name after all these years. Let's shut him up."]], "outro": [["nx_broly_ssj", "...KAKAROT!", "BROLY"], ["nx_goten_gohan_ssj", "He's still standing?! What is he?", "GOHAN"], ["nx_bardock_wi_ssj", "The Legendary Super Saiyan. Don't stop now."]]}, {"name": "Brothers", "hp": 1.35, "atk": 1.6, "floor": 16, "team": ["nx_broly_ssj"], "card": "nx_goten_gohan_ssj", "scene": [["nx_broly_ssj", "Kakarot's children. I'll crush you first.", "BROLY"], ["nx_goten_gohan_ssj", "Goten, together! Just like Dad taught us!", "GOHAN"], ["nx_goten_gohan_ssj", "KA... ME... HA... ME...", "GOTEN"], ["Narrator", "For a moment, standing behind the two brothers, there is a third figure in an orange gi."], ["nx_bardock_wi_ssj", "...Kakarot?", "BARDOCK"]], "outro": [["nx_goten_gohan_ssj", "We did it, Dad! Did you see?!", "GOTEN"], ["nx_bardock_wi_ssj", "Dad. Hm. So that's what they call him.", "BARDOCK"], ["Narrator", "Goten & Gohan join your roster."]]}, {"name": "The Super Saiyan Party", "hp": 1.15, "atk": 1.7, "floor": 18, "team": ["nx_android13", "nx_broly_ssj"], "card": "nx_bardock_wi_ssj", "scene": [["nx_android13", "Absorbing cores 14 and 15. Upgrade complete. And the Legendary Saiyan is on our side now.", "SUPER ANDROID 13"], ["nx_broly_ssj", "KAKAROT!!", "BROLY"], ["nx_trunks_ssj13", "Everyone, power up! Now!", "TRUNKS"], ["nx_bardock_wi_ssj", "On Planet Vegeta, the Super Saiyan was a legend. Here it's a family. I've been fighting alone for too long."], ["Narrator", "Gold light floods Bardock's hair. Three generations of Super Saiyans stand in one line."], ["nx_bardock_wi_ssj", "Let's give Frieza's ghost something to remember. TOGETHER!", "BARDOCK"]], "outro": [["nx_goten_gohan_ssj", "Who ARE you, mister? You look just like our dad!", "GOTEN"], ["nx_bardock_wi_ssj", "Tell Kakarot... tell him his father says he did good.", "BARDOCK"], ["Narrator", "TRUE ENDING. Super Saiyan Bardock joins your roster."]]}]}
]

export const S7_ARCS_KEY = 'aut-next-arcs-v1'
// progress lives in the account save (profile.s7arcs) so it follows you across devices; localStorage is a fallback/mirror
const prof = () => window.AUT_ENGINE && window.AUT_ENGINE.save && window.AUT_ENGINE.save.profile
export function arcProgress() {
  let l = {}; try { l = JSON.parse(localStorage.getItem(S7_ARCS_KEY)) || {} } catch { }
  const P = prof(), c = (P && P.s7arcs) || {}, p = { ...c }; let grew = false
  for (const [k, v] of Object.entries(l)) if (v > (p[k] || 0)) { p[k] = v; grew = true }
  if (P && grew) { P.s7arcs = p; window.AUT_ENGINE.persist && window.AUT_ENGINE.persist() }
  return p
}
export function clearChapter(arcId, i) {
  const p = arcProgress(); p[arcId] = Math.max(p[arcId] || 0, i + 1)
  try { localStorage.setItem(S7_ARCS_KEY, JSON.stringify(p)) } catch { }
  const P = prof(); if (P) { P.s7arcs = p; window.AUT_ENGINE.persist && window.AUT_ENGINE.persist(true) }
  return p
}

// STORY EVENTS are arcs with event: { ends, banner, coins } - shown while live, hidden after they end
export const evLive = a => !a.event || Date.now() < Date.parse(a.event.ends)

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
}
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

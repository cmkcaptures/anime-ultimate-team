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
   "hp": 0.61,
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
   "hp": 0.63,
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
   "hp": 0.66,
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
   "hp": 0.69,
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
   "hp": 0.74,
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
   "hp": 0.83,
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
}
]

export const S7_ARCS_KEY = 'aut-next-arcs-v1'
export function arcProgress() { try { return JSON.parse(localStorage.getItem(S7_ARCS_KEY)) || {} } catch { return {} } }
export function clearChapter(arcId, i) {
  const p = arcProgress(); p[arcId] = Math.max(p[arcId] || 0, i + 1)
  try { localStorage.setItem(S7_ARCS_KEY, JSON.stringify(p)) } catch { }
  return p
}

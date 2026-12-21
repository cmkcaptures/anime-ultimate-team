// CHRONICLE BREAK: your team drops into a decisive moment of a story and rewrites it.
// Node types: choice (scene + 2-3 options), fight (your own team vs the story's villains), ending (rewards).
// Fights: boost/rules scale enemies; turnLimit = hard countdown; bossAb deathball = telegraphed team nuke (Guard halves it);
// fury = your team gains +25% damage + type neutral after your first KO; youRules = buffs for your team (from ally choices).
export const CHRONICLES = [
  {
    id: 'namek', anime: 'DBZ', era: 'FRIEZA SAGA', name: 'NAMEK', title: 'THE LEGENDARY SUPER SAIYAN', bg: 'assets/chronicle/namek.jpg', hero: 'goku_ssj_namek_legend', villain: 'frieza_full_power_namek', col: '#ffb020', col2: '#b46bff',
    canon: 'Frieza kills Krillin in front of Goku. Rage awakens the Legendary Super Saiyan as Namek begins to tear itself apart.',
    nodes: {
      start: { type: 'choice', title: 'THE MOMENT BEFORE',
        scene: [
          ['Narrator', 'Planet Namek. The Dragon Balls are spent, the sky is black, and the strongest beings in the universe are about to collide.'],
          ['frieza_full_power_namek', 'You Saiyans are so very stubborn. Let me show you what happens to those who defy me.'],
          ['goku_ssj_namek_legend', 'Krillin, stay back. He’s not like anyone we’ve ever fought.'],
          ['Narrator', 'In seconds, Krillin dies and a legend is born. A rift tears open above the battlefield. Your team steps through.'],
          ['frieza_full_power_namek', 'More insects? Where did you come from?'],
        ],
        choices: [
          { id: 'save', tag: 'HARDEST', label: 'SAVE KRILLIN', desc: 'Intercept Frieza’s attack. Krillin lives, but Goku’s rage never awakens. You face Frieza at full power with no legend to save you.', next: 'a1', art: 'frieza_full_power_namek' },
          { id: 'legend', tag: 'CANON+', label: 'FIGHT BESIDE THE LEGEND', desc: 'Let history happen. Hold Frieza back while Goku awakens, then finish it together before Namek explodes.', next: 'b1', art: 'goku_ssj_namek_legend' },
          { id: 'ambush', tag: 'GAUNTLET', label: 'STRIKE BEFORE HE TRANSFORMS', desc: 'Hit Frieza before he reaches his final form and break him one form at a time.', next: 'c1', art: 'frieza_third_form_namek' },
        ] },
      // ---- PATH A: Save Krillin ----
      a1: { type: 'fight', name: 'NO LEGEND NEEDED', enemy: ['frieza_full_power_namek', 'frieza_third_form_namek', 'frieza_emperor_of_the_universe'], boost: 2.95, rules: { dmg: 28, dr: 10 }, bossAb: 'deathball', turnLimit: 18, limitText: 'NAMEK EXPLODES', encounter: 'second-phase', final: 1,
        brief: ['Frieza at 100% with no Super Saiyan to stop him.', 'Every 3rd turn: DEATH BALL. Guard that turn or eat 30% of your team’s HP.', 'Namek explodes after 18 turns.'],
        scene: [['frieza_full_power_namek', 'You saved the little one. How noble. Now you can die in his place.'], ['Narrator', 'Krillin is safe. Goku stays as he is. Everything now rests on you.']],
        next: 'end_krillin' },
      // ---- PATH B: Fight beside the Legend ----
      b1: { type: 'fight', name: 'BUY GOKU TIME', enemy: ['frieza_third_form_namek', 'frieza_emperor_of_the_universe'], boost: 3.6, rules: { dmg: 45 }, encounter: 'hold-out',
        brief: ['Survive three enemy turns while Goku’s rage builds, or KO Frieza outright.'],
        scene: [['Narrator', 'Krillin falls. Goku’s scream shakes the planet. His power is still climbing.'], ['frieza_full_power_namek', 'What... what is this power?!'], ['Narrator', 'Hold Frieza off until the transformation is complete.']],
        next: 'b_ally' },
      b_ally: { type: 'choice', title: 'THE LEGEND AWAKENS',
        scene: [['goku_ssj_namek_legend', 'I am the hope of the universe. I am the answer to all living things that cry out for peace.'], ['goku_ssj_namek_legend', 'Whoever you are, you fought for my friend. Stand with me.'], ['Narrator', 'Choose how the Legendary Super Saiyan fights beside you.']],
        choices: [
          { id: 'fury', tag: 'OFFENSE', label: 'SUPER SAIYAN FURY', desc: 'Goku leads the charge. Your whole team deals +20% damage.', next: 'b2', youRules: { dmg: 20 }, art: 'goku_ssj_namek_legend' },
          { id: 'guard', tag: 'DEFENSE', label: 'SAIYAN PRIDE', desc: 'Goku takes the hits meant for you. Your team takes 18% less damage.', next: 'b2', youRules: { dr: 18 }, art: 'goku_ssj_namek_legend' },
          { id: 'kamehameha', tag: 'BURST', label: 'FATHER’S KAMEHAMEHA', desc: 'Goku charges your Ultimates. Start with 60% Ultimate gauge and +15% Special damage.', next: 'b2', youRules: { spec: 15, ultStart: 60 }, art: 'goku_ssj_namek_legend' },
        ] },
      b2: { type: 'fight', name: 'FIVE MINUTES TO DOOM', enemy: ['frieza_full_power_namek', 'frieza_third_form_namek'], boost: 3.4, rules: { dmg: 32, dr: 12 }, bossAb: 'deathball', turnLimit: 12, limitText: 'NAMEK EXPLODES', fury: 1, final: 1,
        brief: ['Frieza goes 100%. Namek explodes after 12 turns.', 'Every 3rd turn: DEATH BALL. Guard or lose 30% of your team’s HP.', 'When your first fighter falls, your team gets Super Saiyan Fury: +25% damage and no type disadvantage.'],
        scene: [['frieza_full_power_namek', 'Fine! I’ll destroy this whole planet. Let’s see you survive THAT!'], ['goku_ssj_namek_legend', 'Then we’ll finish this before it ends!']],
        next: 'end_legend' },
      // ---- PATH C: Ambush ----
      c1: { type: 'fight', name: 'SECOND FORM', enemy: ['frieza_emperor_of_the_universe'], boost: 4.2, rules: { dmg: 36, dr: 15 }, encounter: 'second-phase',
        brief: ['Frieza returns at 35% HP with a full Ultimate gauge when you first beat him.'],
        scene: [['Narrator', 'You strike before the final transformation. Frieza is caught off guard.'], ['frieza_full_power_namek', 'You dare lay hands on me?!']],
        next: 'c2' },
      c2: { type: 'fight', name: 'THIRD FORM', enemy: ['frieza_third_form_namek', 'frieza_emperor_of_the_universe'], boost: 3.6, rules: { dmg: 32, spec: 15 }, encounter: 'pressure',
        brief: ['The enemy gains 40% Ultimate gauge every even round.'],
        scene: [['frieza_third_form_namek', 'You forced this form out of me. You will regret it.']],
        next: 'c3' },
      c3: { type: 'fight', name: 'FINAL FORM', enemy: ['frieza_full_power_namek'], boost: 4.6, rules: { dmg: 45, dr: 18 }, bossAb: 'deathball', turnLimit: 14, limitText: 'FRIEZA ESCAPES', final: 1,
        brief: ['Break his final form before he reaches full power: 14 turns.', 'Every 3rd turn: DEATH BALL.'],
        scene: [['frieza_full_power_namek', 'Enough! This is my final form, and you will never see the next one!']],
        next: 'end_early' },
      // ---- ENDINGS ----
      end_krillin: { type: 'ending', id: 'krillin', name: 'KRILLIN LIVES', text: 'Krillin survives. Goku never needed the rage, because someone else stood between Frieza and his friends. This timeline remembers you.', reward: { coins: 40000, gearShards: 2500, premium: 2, card: 'krillin_namek' } },
      end_legend: { type: 'ending', id: 'legend', name: 'THE LEGEND RISES', text: 'The Legendary Super Saiyan and an unknown team stand together as Namek burns. Frieza falls before the planet does.', reward: { coins: 30000, gearShards: 2000, card: 'goku_ssj_namek_legend' } },
      end_early: { type: 'ending', id: 'early', name: 'NIPPED IN THE BUD', text: 'Frieza never reaches 100%. The tyrant is broken form by form, and Namek is never destroyed.', reward: { coins: 30000, gearShards: 2000, card: 'frieza_third_form_namek' } },
    },
    // clear any FINAL fight without losing a fighter
    trueEnding: { id: 'true', name: 'FRIEZA HAS NO FUTURE', text: 'Not one fighter fell. In this timeline, the Emperor of the Universe was erased without a single loss.', reward: { premium: 3, gearShards: 3000, card: 'frieza_full_power_namek' } },
  },
]
CHRONICLES.push({
  id: 'ninetails', anime: 'NAR', era: 'THE FOURTH HOKAGE', name: 'THE NINE-TAILS NIGHT', title: 'A FATHER’S LAST SEAL', bg: 'assets/chronicle/ninetails.jpg', hero: 'minato_kushina_night', villain: 'kurama_unleashed_night', col: '#ff7a1a', col2: '#c21a2a',
  canon: 'A masked man rips the Nine-Tails out of Kushina and sets it on the Hidden Leaf. Minato and Kushina die sealing it into their newborn son.',
  nodes: {
    start: { type: 'choice', title: 'THE NIGHT IT ALL ENDED',
      scene: [
        ['Narrator', 'October 10th. Kushina has just given birth. The seal holding the Nine-Tails is at its weakest.'],
        ['obito_masked_night', 'Step away from the Jinchūriki, Fourth Hokage. Or your son goes first.'],
        ['minato_kushina_night', 'Kushina, hold on. I’ll get Naruto somewhere safe.'],
        ['kurama_unleashed_night', 'FREE. After all these years of darkness... I will crush this village into dust!'],
        ['Narrator', 'A rift splits the red sky over the Hidden Leaf. Your team steps through into the worst night in its history.'],
      ],
      choices: [
        { id: 'mask', tag: 'DUEL', label: 'STOP THE MASKED MAN', desc: 'Catch him before Kurama is pulled free. Nothing touches him, and every few turns he phases your fighter out of the fight.', next: 'm1', art: 'obito_masked_night' },
        { id: 'seal', tag: 'CANON+', label: 'PROTECT THE SEALING', desc: 'Let the beast loose, but guard Minato and Kushina while they seal it. If they survive, Naruto grows up with his parents.', next: 's1', art: 'minato_kushina_night' },
        { id: 'hunt', tag: 'RAID BOSS', label: 'HUNT THE BEAST', desc: 'Go straight for the Nine-Tails before it levels the village. A giant boss and a countdown.', next: 'h1', art: 'kurama_unleashed_night' },
      ] },
    m1: { type: 'fight', name: 'THE MAN BEHIND THE MASK', enemy: ['obito_masked_night'], boost: 4.0, rules: { dmg: 40, dr: 15 }, bossAb: 'kamui', encounter: 'second-phase', final: 1,
      brief: ['The first 3 hits on him pass straight through.', 'Every 3rd turn: KAMUI. Your active fighter loses its next turn unless you Guard.', 'When you first beat him, he returns at 35% HP with a full Ultimate gauge.'],
      scene: [['obito_masked_night', 'Who are you people? You aren’t from this time.'], ['Narrator', 'He hasn’t touched the seal yet. Break him first.']], next: 'end_mask' },
    s1: { type: 'fight', name: 'HOLD THE BARRIER', enemy: ['kurama_unleashed_night'], boost: 3.6, rules: { dmg: 45 }, bossAb: 'tbb', encounter: 'hold-out',
      brief: ['Survive three enemy turns while Minato prepares the seal, or knock the beast down.', 'Every 3rd turn: TAILED BEAST BOMB hits your BENCH, not your active fighter.'],
      scene: [['minato_kushina_night', 'Kushina, can you still hold it?'], ['minato_kushina_night', 'Leave it to me! Just buy us a few seconds!']], next: 's_ally' },
    s_ally: { type: 'choice', title: 'THE FOURTH HOKAGE’S PLAN',
      scene: [['minato_kushina_night', 'Whoever you are, you’ve given us a chance. Let’s finish this together.'], ['Narrator', 'Choose how the Hidden Leaf fights beside you.']],
      choices: [
        { id: 'ftg', tag: 'SPEED', label: 'FLYING THUNDER GOD', desc: 'Minato teleports your team out of harm’s way. 15% dodge for every fighter.', next: 's2', youRules: { dodge: 15 }, art: 'minato_kushina_night' },
        { id: 'chains', tag: 'DEFENSE', label: 'ADAMANTINE CHAINS', desc: 'Kushina binds the beast. Your team takes 18% less damage.', next: 's2', youRules: { dr: 18 }, art: 'minato_kushina_night' },
        { id: 'leaf', tag: 'OFFENSE', label: 'WILL OF FIRE', desc: 'The Third Hokage leads every shinobi in. Your team deals +20% damage.', next: 's2', youRules: { dmg: 20 }, art: 'minato_kushina_night' },
      ] },
    s2: { type: 'fight', name: 'THE EIGHT TRIGRAMS SEAL', enemy: ['kurama_unleashed_night', 'obito_masked_night'], boost: 3.4, rules: { dmg: 32, dr: 12 }, bossAb: 'tbb', turnLimit: 12, limitText: 'THE SEAL FAILS', fury: 1, final: 1,
      brief: ['The seal completes in 12 turns. Defeat them before it fails.', 'Every 3rd turn: TAILED BEAST BOMB hits your bench for 35%. Guard to cut it.', 'When your first fighter falls, your team gets the Will of Fire: +25% damage and no type disadvantage.'],
      scene: [['obito_masked_night', 'I won’t let you rewrite this night.'], ['kurama_unleashed_night', 'You insects will not seal me again!']], next: 'end_parents' },
    h1: { type: 'fight', name: 'NINE-TAILS RAMPAGE', enemy: ['kurama_unleashed_night'], boost: 5.4, rules: { dmg: 55, dr: 22 }, bossAb: 'tbb', turnLimit: 14, limitText: 'KONOHA FALLS', final: 1,
      brief: ['A raid boss with huge HP. The village falls after 14 turns.', 'Every 3rd turn: TAILED BEAST BOMB smashes your bench.'],
      scene: [['kurama_unleashed_night', 'Small creatures. You will burn with the rest of them.'], ['Narrator', 'Ten thousand shinobi couldn’t stop it. You have to.']], next: 'end_beast' },
    end_mask: { type: 'ending', id: 'mask', name: 'THE MASK BREAKS', text: 'The masked man never reaches Kushina. The Nine-Tails stays sealed, and the night of October 10th becomes just another birthday.', reward: { coins: 30000, gearShards: 2000, card: 'obito_masked_night' } },
    end_parents: { type: 'ending', id: 'parents', name: 'NARUTO’S PARENTS LIVE', text: 'The seal holds, and nobody has to die for it. Naruto grows up with two parents who never stop bragging about him.', reward: { coins: 30000, gearShards: 2000, card: 'minato_kushina_night' } },
    end_beast: { type: 'ending', id: 'beast', name: 'THE BEAST IS FELLED', text: 'The Nine-Tails falls before it reaches the village. The Hidden Leaf never burns, and the shinobi remember the strangers who fought beside them.', reward: { coins: 40000, gearShards: 2500, premium: 2 } },
  },
  trueEnding: { id: 'true', name: 'A NIGHT WITHOUT LOSS', text: 'Not one fighter fell. Even the Nine-Tails, sealed and calm, admits it was beaten fair.', reward: { premium: 3, gearShards: 3000, card: 'kurama_unleashed_night' } },
})

CHRONICLES.push({
  id: 'sokyoku', anime: 'BLE', era: 'SOUL SOCIETY ARC', name: 'THE SŌKYOKU HILL', title: 'AN EXECUTION INTERRUPTED', bg: 'assets/chronicle/sokyoku.jpg', hero: 'rukia_rescued', villain: 'aizen_betrayal', col: '#c9a7ff', col2: '#5a2bd6',
  canon: 'Rukia is led to the Sōkyoku for execution. Moments later, Aizen reveals he planned it all, cuts down Ichigo and takes the Hōgyoku from her soul.',
  nodes: {
    start: { type: 'choice', title: 'THE DAY OF THE EXECUTION', scene: [
      ['Narrator', 'The Sōkyoku hill. The execution device burns like a phoenix. Rukia Kuchiki stands at its edge, calm.'],
      ['rukia_rescued', 'It’s fine. I’ve made my peace with it.'],
      ['gin_snake', 'Such a sad little ceremony. Ah, but it ain’t really about her, is it, Captain?'],
      ['aizen_betrayal', 'Everything is proceeding exactly as I planned.'],
      ['Narrator', 'A rift splits the sky over Soul Society. Your team lands on the hill.'] ],
      choices: [
        { id: 'break', tag: 'RESCUE', label: 'BREAK THE EXECUTION', desc: 'Smash the Sōkyoku and fight off the captains guarding it. Rukia lives, but the hill turns on you.', next: 'k1', art: 'rukia_rescued' },
        { id: 'aizen', tag: 'HARDEST', label: 'STOP AIZEN FIRST', desc: 'He hasn’t revealed himself yet. Strike before he takes the Hōgyoku. Illusions everywhere.', next: 'k2', art: 'aizen_betrayal' },
        { id: 'hold', tag: 'HOLD-OUT', label: 'HOLD THE HILL', desc: 'Keep everyone off the hill until Ichigo arrives. Survive the captains and the snake.', next: 'k3', art: 'gin_snake' } ] },
    k1: { type: 'fight', name: 'SHATTER THE SŌKYOKU', enemy: ['byakuya_senbonzakura_senkei', 'TŌSHIRŌ', 'SOI FON'], boost: 2.6, rules: { dmg: 24, dr: 10 }, bossAb: 'illusion', final: 1,
      brief: ['Three captains guard the execution.', 'Every 3rd turn: KYŌKA SUIGETSU. Without Guard you lose 3 Energy to the illusion.'],
      scene: [['byakuya_senbonzakura_senkei', 'Interfere with the law of Soul Society and you will be cut down.']], next: 'end_rukia' },
    k2: { type: 'fight', name: 'THE MAN IN THE ILLUSION', enemy: ['aizen_betrayal', 'gin_snake'], boost: 3.2, rules: { dmg: 32, dr: 12 }, bossAb: 'illusion', turnLimit: 16, limitText: 'AIZEN TAKES THE HŌGYOKU', encounter: 'second-phase', final: 1,
      brief: ['Beat Aizen and Gin before Aizen takes the Hōgyoku: 16 turns.', 'Every 3rd turn: KYŌKA SUIGETSU. Guard or lose 3 Energy.', 'Aizen returns once at 35% HP with a full Ultimate.'],
      scene: [['aizen_betrayal', 'When did you believe you weren’t already under my spell?']], next: 'end_gin' },
    k3: { type: 'fight', name: 'NOBODY TOUCHES HER', enemy: ['gin_snake', 'byakuya_senbonzakura_senkei'], boost: 3.6, rules: { dmg: 45 }, encounter: 'hold-out',
      brief: ['Survive three enemy turns, or KO them.'], scene: [['gin_snake', 'Ooh, scary. Shoot to kill, Shinsō.']], next: 'end_hold' },
    end_rukia: { type: 'ending', id: 'rukia', name: 'RUKIA IS SAVED', text: 'The Sōkyoku shatters and Rukia walks off the hill alive. Soul Society will be talking about the strangers for centuries.', reward: { coins: 30000, gearShards: 2000, card: 'rukia_rescued' } },
    end_gin: { type: 'ending', id: 'gin', name: 'THE SNAKE SHEDS ITS SKIN', text: 'Aizen never takes the Hōgyoku. In the chaos, Gin reveals he was waiting for this exact moment to turn on him.', reward: { coins: 30000, gearShards: 2000, card: 'gin_snake' } },
    end_hold: { type: 'ending', id: 'hold', name: 'THE HILL HOLDS', text: 'You hold the hill until Ichigo arrives. History bends: everyone who was meant to fall that day walks away.', reward: { coins: 40000, gearShards: 2500, premium: 2 } },
  },
  trueEnding: { id: 'true', name: 'NOTHING WAS AN ILLUSION', text: 'Not one fighter fell. For the first time, Aizen admits something happened that he did not plan.', reward: { premium: 3, gearShards: 3000, card: 'aizen_betrayal' } },
})
CHRONICLES.push({
  id: 'temple', anime: 'BC', era: 'UNDERWATER TEMPLE', name: 'THE UNDERWATER TEMPLE', title: 'HIS ARMS WERE NEVER BROKEN', bg: 'assets/chronicle/temple.jpg', hero: 'asta_unbroken', villain: 'vetto_despair', col: '#ff3b3b', col2: '#1d1d1d',
  canon: 'Vetto of the Eye of the Midnight Sun breaks Asta’s arms and curses them, nearly ending his dream of becoming Wizard King.',
  nodes: {
    start: { type: 'choice', title: 'THE BEAST IN THE TEMPLE', scene: [
      ['Narrator', 'The Underwater Temple. The Black Bulls are down. Vetto stands over Asta.'],
      ['vetto_despair', 'Hope is just a lie you tell yourself before you break. Let me show you despair.'],
      ['asta_unbroken', 'I don’t care how strong you are. I’m not giving up!'],
      ['Narrator', 'A rift opens in the water above the temple. Your team crashes through.'] ],
      choices: [
        { id: 'shield', tag: 'PROTECT', label: 'PROTECT ASTA', desc: 'Stand between Asta and Vetto. Keep him standing until his arms are safe.', next: 't1', art: 'asta_unbroken' },
        { id: 'beast', tag: 'HARDEST', label: 'OVERWHELM THE BEAST', desc: 'Go straight for Vetto. Every hit he takes makes him angrier and stronger.', next: 't2', art: 'vetto_despair' },
        { id: 'bond', tag: 'DUO', label: 'FIGHT WITH NOELLE', desc: 'Noelle finds her magic. Fight beside the Black Bulls with her shield over you.', next: 't3', art: 'asta_noelle_bond' } ] },
    t1: { type: 'fight', name: 'HE STAYS STANDING', enemy: ['vetto_despair', 'LICHT'], boost: 3.6, rules: { dmg: 45 }, encounter: 'hold-out', bossAb: 'beastrage',
      brief: ['Survive three enemy turns, or KO them.', 'Every 3rd turn: BEAST RAGE. Vetto gains +15% damage.'], scene: [['vetto_despair', 'You’re protecting the brat? Then you can break first.']], next: 'end_asta' },
    t2: { type: 'fight', name: 'DESPAIR UNLEASHED', enemy: ['vetto_despair'], boost: 6.2, rules: { dmg: 56, dr: 24 }, bossAb: 'beastrage', turnLimit: 14, limitText: 'THE TEMPLE COLLAPSES', final: 1,
      brief: ['A raid boss. Beat Vetto before the temple collapses: 14 turns.', 'Every 3rd turn: BEAST RAGE stacks +15% damage. End it fast.'], scene: [['vetto_despair', 'MORE! Show me more despair!']], next: 'end_vetto' },
    t3: { type: 'fight', name: 'THE SEA DRAGON’S CRADLE', enemy: ['vetto_despair', 'DANTE ZOGRATIS'], boost: 3.4, rules: { dmg: 32, dr: 12 }, bossAb: 'beastrage', fury: 1, youRules: { dr: 12 }, final: 1,
      brief: ['Noelle’s water gives your team 12% damage reduction.', 'When your first fighter falls, the Black Bulls rage: +25% damage, no type disadvantage.'], scene: [['asta_noelle_bond', 'Noelle, cover me! I’m going straight in!']], next: 'end_bond' },
    end_asta: { type: 'ending', id: 'asta', name: 'HIS ARMS ARE SAFE', text: 'Vetto’s curse never lands. Asta keeps both arms, and his dream never even wobbles.', reward: { coins: 30000, gearShards: 2000, card: 'asta_unbroken' } },
    end_vetto: { type: 'ending', id: 'vetto', name: 'DESPAIR BROKEN', text: 'Vetto falls before he ever touches Asta. The Eye of the Midnight Sun loses its strongest fist.', reward: { coins: 30000, gearShards: 2000, card: 'vetto_despair' } },
    end_bond: { type: 'ending', id: 'bond', name: 'THE BLACK BULLS STAND', text: 'Noelle’s water and Asta’s swords break the beast together. The Black Bulls go home loud.', reward: { coins: 40000, gearShards: 2500, premium: 2 } },
  },
  trueEnding: { id: 'true', name: 'NEVER GIVING UP', text: 'Not one fighter fell. Asta and Noelle watched the whole thing and refused to be left behind next time.', reward: { premium: 3, gearShards: 3000, card: 'asta_noelle_bond' } },
})
CHRONICLES.push({
  id: 'kamino', anime: 'MHA', era: 'KAMINO WARD', name: 'KAMINO WARD', title: 'THE SYMBOL OF PEACE', bg: 'assets/chronicle/kamino.jpg', hero: 'all_might_last_ember', villain: 'afo_kamino', col: '#ffd23a', col2: '#1f4bff',
  canon: 'All Might uses the last ember of One For All to defeat All For One. He wins, but the Symbol of Peace is gone forever.',
  nodes: {
    start: { type: 'choice', title: 'THE LAST EMBER', scene: [
      ['Narrator', 'Kamino Ward lies in ruins. All Might’s power is flickering out. All For One smiles.'],
      ['afo_kamino', 'Look at you, All Might. A husk. Shall I tell the boy what you really are?'],
      ['all_might_last_ember', 'I am here. As long as I’m standing, I am still here.'],
      ['Narrator', 'A rift tears open above the ward. Your team lands in the rubble.'] ],
      choices: [
        { id: 'ember', tag: 'ENDURE', label: 'SAVE THE EMBER', desc: 'Fight for All Might so he never has to burn his last power. Endure the villains’ assault.', next: 'w1', art: 'all_might_last_ember' },
        { id: 'boss', tag: 'HARDEST', label: 'TAKE ALL FOR ONE HEAD-ON', desc: 'Go straight for All For One. He steals your Ultimate every few turns.', next: 'w2', art: 'afo_kamino' },
        { id: 'torch', tag: 'DUO', label: 'PASS THE TORCH EARLY', desc: 'Deku and All Might fight together, now. The League of Villains stands in the way.', next: 'w3', art: 'all_might_deku_torch' } ] },
    w1: { type: 'fight', name: 'HOLD THE SYMBOL', enemy: ['afo_kamino', 'SHIGARAKI'], boost: 3.6, rules: { dmg: 45 }, encounter: 'hold-out', bossAb: 'quirksteal',
      brief: ['Survive three enemy turns, or KO them.', 'Every 3rd turn: STOLEN QUIRK takes 40% of your Ultimate gauge unless you Guard.'], scene: [['afo_kamino', 'Heroes protecting a hero. How quaint.']], next: 'end_ember' },
    w2: { type: 'fight', name: 'THE DEMON LORD', enemy: ['afo_kamino'], boost: 4.6, rules: { dmg: 44, dr: 20 }, bossAb: 'quirksteal', turnLimit: 14, limitText: 'ALL MIGHT BURNS OUT', encounter: 'second-phase', final: 1,
      brief: ['A raid boss. Beat All For One before All Might’s ember burns out: 14 turns.', 'Every 3rd turn: STOLEN QUIRK. Guard or lose 40% Ultimate.', 'He comes back once at 35% HP.'], scene: [['afo_kamino', 'Come, then. I have quirks I’ve been saving for you.']], next: 'end_afo' },
    w3: { type: 'fight', name: 'THE NEXT SYMBOL', enemy: ['SHIGARAKI', 'DABI', 'HIMIKO TOGA'], boost: 2.9, rules: { dmg: 28, dr: 10 }, fury: 1, youRules: { dmg: 15 }, final: 1,
      brief: ['Deku and All Might fight with you: your team deals +15% damage.', 'When your first fighter falls, your team gets Plus Ultra: +25% damage, no type disadvantage.'], scene: [['all_might_deku_torch', 'Young Midoriya. It’s your turn now. We go together.']], next: 'end_torch' },
    end_ember: { type: 'ending', id: 'ember', name: 'THE SYMBOL STANDS', text: 'All Might never has to burn his last ember. The Symbol of Peace keeps standing.', reward: { coins: 30000, gearShards: 2000, card: 'all_might_last_ember' } },
    end_afo: { type: 'ending', id: 'afo', name: 'THE DEMON LORD FALLS', text: 'All For One is beaten before he can steal anything else. Kamino is the end of him, not of All Might.', reward: { coins: 30000, gearShards: 2000, card: 'afo_kamino' } },
    end_torch: { type: 'ending', id: 'torch', name: 'THE LEAGUE SCATTERS', text: 'The League of Villains breaks before Kamino ever happens. Deku learns from All Might in the open, side by side.', reward: { coins: 40000, gearShards: 2500, premium: 2 } },
  },
  trueEnding: { id: 'true', name: 'YOU ARE NEXT', text: 'Not one fighter fell. All Might passes the torch on his own terms, smiling.', reward: { premium: 3, gearShards: 3000, card: 'all_might_deku_torch' } },
})
CHRONICLES.push({
  id: 'baki', anime: 'BAKI', era: 'FATHER VS SON', name: 'THE GREATEST FATHER-SON FIGHT', title: 'SURPASS THE OGRE', bg: 'assets/chronicle/baki.jpg', hero: 'baki_strongest', villain: 'yujiro_awakened', col: '#ff5a2a', col2: '#6b0d0d',
  canon: 'Baki and Yujiro’s fight ends without a winner. Yujiro calls his son the strongest, but Baki never truly beats him.',
  nodes: {
    start: { type: 'choice', title: 'THE CITY STOPS TO WATCH', scene: [
      ['Narrator', 'The whole city has come to watch. The strongest father and son in history face each other in the street.'],
      ['yujiro_awakened', 'Show me, Baki. Show me whether my blood was worth it.'],
      ['baki_strongest', 'I’m not here to make you proud. I’m here to win.'],
      ['Narrator', 'A rift opens in the sky. Your team drops into the street between them.'] ],
      choices: [
        { id: 'train', tag: 'GAUNTLET', label: 'TRAIN BAKI FOR IT', desc: 'Fight through the strongest grapplers alive so Baki reaches his peak first.', next: 'b1', art: 'baki_strongest' },
        { id: 'ogre', tag: 'HARDEST', label: 'BREAK THE OGRE', desc: 'Face Yujiro yourself. The demon face on his back ignores your Guard.', next: 'b2', art: 'yujiro_awakened' },
        { id: 'meal', tag: 'STRANGE', label: 'THE IMAGINARY MEAL', desc: 'Help Baki fight the way he fought his father: with imagination. Your team gets stronger, but so does the Ogre.', next: 'b3', art: 'baki_yujiro_pride' } ] },
    b1: { type: 'fight', name: 'THE GRAPPLERS', enemy: ['jack_gouha', 'oliva_unchained'], boost: 3.6, rules: { dmg: 32, dr: 15 }, next: 'b1b',
      brief: ['Jack and Oliva stand in your way.'], scene: [['Narrator', 'The strongest fighters alive line up to test you.']] },
    b1b: { type: 'fight', name: 'THE PRIMEVAL', enemy: ['PICKLE'], boost: 4.2, rules: { dmg: 40, dr: 18 }, encounter: 'second-phase', final: 1,
      brief: ['Pickle, the primeval man. He comes back once at 35% HP with a full Ultimate.'], scene: [['Narrator', 'A man from the age of dinosaurs. Survive him and Baki is ready.']], next: 'end_train' },
    b2: { type: 'fight', name: 'THE OGRE AWAKENS', enemy: ['yujiro_awakened', 'YUJIRO HANMA'], boost: 3.6, rules: { dmg: 36, dr: 15 }, bossAb: 'demonback', turnLimit: 14, limitText: 'THE OGRE WINS', final: 1,
      brief: ['Beat the Ogre in 14 turns.', 'Every 3rd turn: DEMON BACK. Yujiro gains +20% damage and his hits ignore your Guard.'], scene: [['yujiro_awakened', 'You want my son’s fight? Then earn it.']], next: 'end_ogre' },
    b3: { type: 'fight', name: 'A MEAL WITH FATHER', enemy: ['YUJIRO HANMA'], boost: 5.4, rules: { dmg: 50, dr: 22 }, youRules: { dmg: 25 }, bossAb: 'demonback', final: 1,
      brief: ['Your team deals +25% damage from the Imaginary Meal.', 'Every 3rd turn: DEMON BACK. Yujiro grows stronger and ignores Guard.'], scene: [['baki_strongest', 'Dad. Let’s eat together, just once.']], next: 'end_meal' },
    end_train: { type: 'ending', id: 'train', name: 'BAKI SURPASSES THE OGRE', text: 'Baki reaches his peak and finally beats his father cleanly. The whole city saw it.', reward: { coins: 30000, gearShards: 2000, card: 'baki_strongest' } },
    end_ogre: { type: 'ending', id: 'ogre', name: 'THE OGRE KNEELS', text: 'Yujiro goes down to a team nobody has ever heard of. He laughs harder than anyone has ever seen.', reward: { coins: 30000, gearShards: 2000, card: 'yujiro_awakened' } },
    end_meal: { type: 'ending', id: 'meal', name: 'DINNER WITH THE OGRE', text: 'The fight ends at a dinner table. Father and son, finally even.', reward: { coins: 40000, gearShards: 2500, premium: 2 } },
  },
  trueEnding: { id: 'true', name: 'A FATHER’S PRIDE', text: 'Not one fighter fell. Yujiro looks at his son and says it out loud: the strongest on Earth.', reward: { premium: 3, gearShards: 3000, card: 'baki_yujiro_pride' } },
})
CHRONICLES.push({
  id: 'marineford', anime: 'OP', era: 'SUMMIT WAR', name: 'MARINEFORD', title: 'FIST OF FIRE', bg: 'assets/chronicle/marineford.jpg', hero: 'ace_fist_of_fire', villain: 'akainu_magma_fist', col: '#ff7a1a', col2: '#b3121f',
  canon: 'Akainu’s magma fist goes through Ace as he shields Luffy. Whitebeard dies standing, and the war ends in tragedy.',
  nodes: {
    start: { type: 'choice', title: 'THE SUMMIT WAR', scene: [
      ['Narrator', 'Marineford. Ace is free, but Akainu has just insulted Whitebeard, and Ace has turned back.'],
      ['akainu_magma_fist', 'Whitebeard is a relic of a dead era. Just like you, Fire Fist.'],
      ['ace_fist_of_fire', 'Take that back!'],
      ['whitebeard_last_stand', 'Ace! Don’t stop! Run!'],
      ['Narrator', 'A rift opens over the plaza. Your team lands between the magma and the brothers.'] ],
      choices: [
        { id: 'shield', tag: 'HOLD-OUT', label: 'SHIELD ACE', desc: 'Stand in front of the magma fist. Survive Akainu and the Admirals.', next: 'm1', art: 'ace_fist_of_fire' },
        { id: 'admirals', tag: 'HARDEST', label: 'TAKE THE ADMIRALS HEAD-ON', desc: 'Akainu, Kizaru and Aokiji together. End the war before it ends Whitebeard.', next: 'm2', art: 'akainu_magma_fist' },
        { id: 'beard', tag: 'RAID', label: 'STOP THE BLACKBEARD AMBUSH', desc: 'Fight beside Whitebeard as Blackbeard and Garp close in.', next: 'm3', art: 'whitebeard_last_stand' } ] },
    m1: { type: 'fight', name: 'THE MAGMA FIST', enemy: ['akainu_magma_fist', 'kizaru_light_speed_admiral'], boost: 3.6, rules: { dmg: 45 }, bossAb: 'magma', encounter: 'hold-out',
      brief: ['Survive three enemy turns, or KO them.', 'Every 3rd turn: MAGMA FIST burns your whole team unless you Guard.'], scene: [['akainu_magma_fist', 'Then you die in his place.']], next: 'end_ace' },
    m2: { type: 'fight', name: 'THREE ADMIRALS', enemy: ['akainu_magma_fist', 'kizaru_light_speed_admiral', 'aokiji_ice_age'], boost: 2.75, rules: { dmg: 25, dr: 10 }, bossAb: 'magma', turnLimit: 15, limitText: 'THE WAR IS LOST', final: 1,
      brief: ['Beat all three Admirals in 15 turns.', 'Every 3rd turn: MAGMA FIST burns your team unless you Guard.'], scene: [['aokiji_ice_age', 'Sorry. Orders are orders.']], next: 'end_akainu' },
    m3: { type: 'fight', name: 'THE AMBUSH', enemy: ['blackbeard_darkness', 'garp_galaxy_impact'], boost: 4.1, rules: { dmg: 40, dr: 16 }, fury: 1, youRules: { dmg: 15 }, final: 1,
      brief: ['Whitebeard fights with you: your team deals +15% damage.', 'When your first fighter falls, the Whitebeard Pirates rage: +25% damage, no type disadvantage.'], scene: [['whitebeard_last_stand', 'Teach. You picked the wrong war.']], next: 'end_beard' },
    end_ace: { type: 'ending', id: 'ace', name: 'FIRE FIST LIVES', text: 'The magma never reaches Ace. Luffy and his brother walk off Marineford together.', reward: { coins: 30000, gearShards: 2000, card: 'ace_fist_of_fire' } },
    end_akainu: { type: 'ending', id: 'akainu', name: 'THE ADMIRALS FALL', text: 'Three Admirals beaten in one war. Absolute Justice never recovers.', reward: { coins: 30000, gearShards: 2000, card: 'akainu_magma_fist' } },
    end_beard: { type: 'ending', id: 'beard', name: 'THE AMBUSH FAILS', text: 'Blackbeard never steals the quake. The Whitebeard Pirates sail home with their father.', reward: { coins: 40000, gearShards: 2500, premium: 2 } },
  },
  trueEnding: { id: 'true', name: 'ONE PIECE IS REAL', text: 'Not one fighter fell. Whitebeard lives to see his sons free, and laughs louder than the sea.', reward: { premium: 3, gearShards: 3000, card: 'whitebeard_last_stand' } },
})
CHRONICLES.push({
  id: 'cellgames', anime: 'DBZ', era: 'CELL SAGA', name: 'THE CELL GAMES', title: 'THE FATHER-SON KAMEHAMEHA', bg: 'atg/L_cell_super_perfect.webp', hero: 'gohan_ssj2_cell_games', villain: 'cell_super_perfect', col: '#ffd23a', col2: '#2fbf4a',
  canon: 'Cell swells up to self-destruct. Goku teleports him away and dies. Android 16 is crushed. Only then does Gohan snap.',
  nodes: {
    start: { type: 'choice', title: 'THE CELL GAMES', scene: [
      ['Narrator', 'The Cell Games ring lies in ruins. Gohan holds back. Cell is enjoying himself.'],
      ['cell_super_perfect', 'Show me that hidden power, boy. Or watch your friends die one by one.'],
      ['android_16_cell_games', 'Gohan. It is not a sin to fight for the right reasons.'],
      ['Narrator', 'A rift splits the sky over the ring. Your team lands in front of the Cell Juniors.'] ],
      choices: [
        { id: 'juniors', tag: 'HOLD-OUT', label: 'HOLD OFF THE CELL JUNIORS', desc: 'Keep the Juniors off the Z Fighters while Gohan’s rage builds.', next: 'c1', art: 'gohan_ssj2_cell_games' },
        { id: 'save16', tag: 'PROTECT', label: 'SAVE ANDROID 16', desc: 'Stop Cell before he crushes 16. Cell is at full strength.', next: 'c3', art: 'android_16_cell_games' },
        { id: 'perfect', tag: 'HARDEST', label: 'BREAK SUPER PERFECT CELL', desc: 'Go straight for Cell. He comes back stronger, twice.', next: 'c2', art: 'cell_super_perfect' } ] },
    c1: { type: 'fight', name: 'THE CELL JUNIORS', enemy: ['cell_perfect_form', 'cell_super_perfect'], boost: 3.9, rules: { dmg: 48 }, encounter: 'hold-out', bossAb: 'solarkame',
      brief: ['Survive three enemy turns, or KO them.', 'Every 3rd turn: SOLAR KAMEHAMEHA hits your whole team. Guard to cut it.'], scene: [['cell_super_perfect', 'Play with my children for a while.']], next: 'c1b' },
    c1b: { type: 'fight', name: 'GOHAN SNAPS', enemy: ['cell_super_perfect'], boost: 4.8, rules: { dmg: 46, dr: 20 }, bossAb: 'solarkame', encounter: 'second-phase', fury: 1, final: 1,
      brief: ['PHASE 2: when you first beat him, Cell returns at 35% HP with a full Ultimate.', 'When your first fighter falls, your team gets Super Saiyan 2 fury: +25% damage, no type disadvantage.'], scene: [['gohan_ssj2_cell_games', 'Stop it. Stop hurting them.']], next: 'end_gohan' },
    c2: { type: 'fight', name: 'SUPER PERFECT', enemy: ['cell_super_perfect', 'cell_perfect_form'], boost: 3.3, rules: { dmg: 36, dr: 15, regen: 3 }, bossAb: 'solarkame', encounter: 'second-phase', final: 1,
      brief: ['PHASE 2: Cell returns once at 35% HP with a full Ultimate.', 'He regenerates every turn. Every 3rd turn: SOLAR KAMEHAMEHA.'], scene: [['cell_super_perfect', 'I came back from a single cell. Did you really think that would work?']], next: 'end_cell' },
    c3: { type: 'fight', name: 'PROTECT 16', enemy: ['cell_super_perfect'], boost: 4.3, rules: { dmg: 42, dr: 17 }, bossAb: 'solarkame', youRules: { dr: 12 }, encounter: 'second-phase',
      brief: ['16 stands with you: your team takes 12% less damage.', 'PHASE 2: Cell returns once at 35% HP.'], scene: [['android_16_cell_games', 'I will protect the birds, and the people who love them.']], next: 'end_16' },
    end_gohan: { type: 'ending', id: 'gohan', name: 'GOHAN SURPASSES HIS FATHER', text: 'Nobody had to die for Gohan to unleash it. Goku watches his son end Cell, and grins.', reward: { coins: 40000, gearShards: 2500, premium: 2 } },
    end_cell: { type: 'ending', id: 'cell', name: 'NOT ONE CELL LEFT', text: 'Super Perfect Cell is erased before he can self-destruct. Goku lives.', reward: { coins: 30000, gearShards: 2000, card: 'cell_super_perfect' } },
    end_16: { type: 'ending', id: 'sixteen', name: 'THE BIRDS ARE SAFE', text: 'Android 16 survives the Cell Games and goes back to watching the birds.', reward: { coins: 30000, gearShards: 2000, card: 'android_16_cell_games' } },
  },
  trueEnding: { id: 'true', name: 'THE STRONGEST SON', text: 'Not one fighter fell. Gohan finishes it with his father beside him, both alive.', reward: { premium: 3, gearShards: 3000, card: 'gohan_ssj2_cell_games' } },
})
CHRONICLES.push({
  id: 'babysaga', anime: 'DBZ', era: 'BABY SAGA', name: 'REVENGE OF THE TUFFLES', title: 'THE PARASITE KING', bg: 'atg/L_great_ape_baby.webp', hero: 'goku_ssj4_awakening', villain: 'baby_vegeta_super2', col: '#c86bff', col2: '#ff3a8a',
  canon: 'Baby takes over Vegeta and the whole Earth. Goku only wins after awakening Super Saiyan 4 against Great Ape Baby.',
  nodes: {
    start: { type: 'choice', title: 'PLANET TUFFLE', scene: [
      ['Narrator', 'Earth has been renamed Planet Tuffle. Everyone on it obeys Baby.'],
      ['baby_vegeta_super2', 'The Saiyans wiped out my people. Now I will wear their prince like a coat.'],
      ['goku_ssj4_awakening', 'Get out of Vegeta’s body.'],
      ['Narrator', 'A rift tears open over Planet Tuffle. Your team drops into the parasite’s kingdom.'] ],
      choices: [
        { id: 'baby', tag: 'HARDEST', label: 'BREAK SUPER BABY 2', desc: 'Face Baby Vegeta directly. He regenerates fast and comes back twice.', next: 'b1', art: 'baby_vegeta_super2' },
        { id: 'ape', tag: 'RAID', label: 'TOPPLE THE GOLDEN APE', desc: 'Baby goes Great Ape. Take down the giant before Earth is crushed.', next: 'b2', art: 'great_ape_baby' },
        { id: 'ssj4', tag: 'DUO', label: 'AWAKEN SUPER SAIYAN 4', desc: 'Buy Goku time to reach Super Saiyan 4, then fight beside him.', next: 'b3', art: 'goku_ssj4_awakening' } ] },
    b1: { type: 'fight', name: 'SUPER BABY 2', enemy: ['baby_vegeta_super2', 'great_ape_baby'], boost: 4.0, rules: { dmg: 42, dr: 17, regen: 4 }, bossAb: 'possess', encounter: 'second-phase', final: 1,
      brief: ['Baby regenerates every turn, so keep the pressure on.', 'PHASE 2: he returns once at 35% HP with a full Ultimate.', 'Every 3rd turn: POSSESSION drains 3 Energy unless you Guard.'], scene: [['baby_vegeta_super2', 'Every hit you land, I simply grow back.']], next: 'end_baby' },
    b2: { type: 'fight', name: 'THE GOLDEN APE', enemy: ['great_ape_baby'], boost: 5.2, rules: { dmg: 46, dr: 20, regen: 3 }, bossAb: 'possess', encounter: 'second-phase', final: 1,
      brief: ['A raid boss that regenerates.', 'PHASE 2: it returns once at 35% HP with a full Ultimate.'], scene: [['great_ape_baby', 'ROOOAAARRR!']], next: 'end_ape' },
    b3: { type: 'fight', name: 'BUY GOKU TIME', enemy: ['great_ape_baby', 'baby_vegeta_super2'], boost: 3.9, rules: { dmg: 48 }, encounter: 'hold-out', next: 'b3b',
      brief: ['Survive three enemy turns while Goku awakens, or KO them.'], scene: [['Narrator', 'Goku’s tail grows back. Something ancient wakes up inside him.']] },
    b3b: { type: 'fight', name: 'SUPER SAIYAN 4', enemy: ['baby_vegeta_super2'], boost: 5.6, rules: { dmg: 52, dr: 22, regen: 6 }, bossAb: 'possess', youRules: { dmg: 20 }, encounter: 'second-phase', final: 1,
      brief: ['Super Saiyan 4 Goku fights with you: your team deals +20% damage.', 'PHASE 2: Baby returns once at 35% HP.'], scene: [['goku_ssj4_awakening', 'Let’s finish this. Together.']], next: 'end_ssj4' },
    end_baby: { type: 'ending', id: 'baby', name: 'THE PARASITE IS PURGED', text: 'Baby is torn out of Vegeta before he ever reaches Great Ape form.', reward: { coins: 30000, gearShards: 2000, card: 'great_ape_baby' } },
    end_ape: { type: 'ending', id: 'ape', name: 'THE GIANT FALLS', text: 'The Golden Great Ape crashes into the ocean. Planet Tuffle becomes Earth again.', reward: { coins: 30000, gearShards: 2000, card: 'goku_ssj4_awakening' } },
    end_ssj4: { type: 'ending', id: 'ssj4', name: 'THE PRIMAL AWAKENING', text: 'Goku reaches Super Saiyan 4 with your team at his side, and Baby never stands a chance.', reward: { coins: 40000, gearShards: 2500, premium: 2 } },
  },
  trueEnding: { id: 'true', name: 'THE LAST TUFFLE', text: 'Not one fighter fell. The last Tuffle’s revenge ends quietly, forever.', reward: { premium: 3, gearShards: 3000, card: 'baby_vegeta_super2' } },
})
CHRONICLES.push({
  id: 'cataclysm', anime: 'FF', era: 'THE GREAT CATACLYSM', name: 'THE GREAT CATACLYSM', title: 'BROTHERS IN FLAME', bg: 'atg/M_benimaru_hellfire.webp', hero: 'shinra_sho_brothers', villain: 'haumea_crown', col: '#ff9a1f', col2: '#4ad7ff',
  canon: 'The Evangelist’s Adolla Burst nearly burns the world. Sho stands on the wrong side until the very end.',
  nodes: {
    start: { type: 'choice', title: 'THE SKY IS ON FIRE', scene: [
      ['Narrator', 'Tokyo burns under a black sun. The Pillars have gathered. Sho stands with the White Clad.'],
      ['haumea_crown', 'Hahaha! It’s finally happening! The whole world becomes a Pillar!'],
      ['shinra_sho_brothers', 'Sho. Come home. I’m not leaving without you.'],
      ['Narrator', 'A rift opens in the burning sky. Your team drops into the Cataclysm.'] ],
      choices: [
        { id: 'sho', tag: 'DUO', label: 'BRING SHO HOME', desc: 'Fight beside Shinra to break Sho free from the White Clad.', next: 'f1', art: 'shinra_sho_brothers' },
        { id: 'pillars', tag: 'HARDEST', label: 'STOP THE PILLARS', desc: 'Haumea, Charon and the Evangelist. They come back stronger.', next: 'f2', art: 'haumea_crown' },
        { id: 'beni', tag: 'RAID', label: 'FIGHT WITH COMPANY 7', desc: 'Benimaru leads the charge against the White Clad army.', next: 'f3', art: 'benimaru_hellfire' } ] },
    f1: { type: 'fight', name: 'THE ANGEL OF THE EVANGELIST', enemy: ['sho_angel_of_the_evang', 'haumea_white_clad_pillar'], boost: 3.9, rules: { dmg: 48 }, encounter: 'hold-out', bossAb: 'adolla', next: 'f1b',
      brief: ['Survive three enemy turns, or KO them.', 'Every 3rd turn: ADOLLA LINK drains 3 Energy unless you Guard.'], scene: [['Narrator', 'Sho’s time stops. Shinra’s feet ignite.']] },
    f1b: { type: 'fight', name: 'THE CROWN', enemy: ['haumea_crown', 'charon_great_wall'], boost: 3.3, rules: { dmg: 36, dr: 12 }, bossAb: 'adolla', encounter: 'second-phase', youRules: { dmg: 15 }, final: 1,
      brief: ['The brothers fight with you: your team deals +15% damage.', 'PHASE 2: Haumea returns at 35% HP with a full Ultimate.'], scene: [['haumea_crown', 'Brothers? How sweet. I’ll fry both your brains.']], next: 'end_sho' },
    f2: { type: 'fight', name: 'THE PILLARS', enemy: ['the_evangelist_pillar_of_adolla', 'haumea_crown', 'charon_great_wall'], boost: 3.6, rules: { dmg: 40, dr: 16 }, bossAb: 'adolla', encounter: 'second-phase', final: 1,
      brief: ['Three Pillars at once.', 'PHASE 2: the lead returns at 35% HP with a full Ultimate.', 'Every 3rd turn: ADOLLA LINK.'], scene: [['the_evangelist_pillar_of_adolla', 'The world was always meant to burn.']], next: 'end_pillars' },
    f3: { type: 'fight', name: 'ASAKUSA STANDS', enemy: ['the_evangelist_pillar_of_adolla'], boost: 5.4, rules: { dmg: 48, dr: 22 }, bossAb: 'adolla', encounter: 'second-phase', youRules: { dmg: 15 }, fury: 1, final: 1,
      brief: ['A raid boss. Company 7 gives your team +15% damage.', 'PHASE 2: the Evangelist returns once at 35% HP.'], scene: [['benimaru_hellfire', 'Asakusa doesn’t burn for anyone. Let’s go.']], next: 'end_beni' },
    end_sho: { type: 'ending', id: 'sho', name: 'THE BROTHERS COME HOME', text: 'Sho walks away from the White Clad beside his brother. Their mother would be proud.', reward: { coins: 30000, gearShards: 2000, card: 'shinra_sho_brothers' } },
    end_pillars: { type: 'ending', id: 'pillars', name: 'THE PILLARS FALL', text: 'The Pillars are broken before the Cataclysm can begin.', reward: { coins: 30000, gearShards: 2000, card: 'haumea_crown' } },
    end_beni: { type: 'ending', id: 'beni', name: 'ASAKUSA’S FIRE', text: 'Company 7 burns brighter than the Evangelist ever could.', reward: { coins: 40000, gearShards: 2500, premium: 2 } },
  },
  trueEnding: { id: 'true', name: 'THE WORLD DOESN’T BURN', text: 'Not one fighter fell. The sun rises over a Tokyo that’s still standing.', reward: { premium: 3, gearShards: 3000, card: 'benimaru_hellfire' } },
})
CHRONICLES.push({
  id: 'shinjuku', anime: 'JJK', era: 'SHINJUKU SHOWDOWN', name: 'THE SHINJUKU SHOWDOWN', title: 'THE STRONGEST VS THE KING', bg: 'atg/M_gojo_shinjuku.webp', hero: 'gojo_shinjuku', villain: 'sukuna_final', col: '#4ac8ff', col2: '#ff2a5a',
  canon: 'Sukuna’s World-Cutting Slash cuts Gojo in half, and the successors have to finish the fight without him.',
  nodes: {
    start: { type: 'choice', title: 'THE WORLD-CUTTING SLASH', scene: [
      ['Narrator', 'Shinjuku is a crater. Gojo and Sukuna have been fighting for hours.'],
      ['sukuna_final', 'You were magnificent, Satoru Gojo. I will remember you.'],
      ['gojo_shinjuku', 'Throughout heaven and earth, I alone am the honored one.'],
      ['Narrator', 'A rift tears through the domain. Your team lands between the slash and the strongest.'] ],
      choices: [
        { id: 'save', tag: 'HOLD-OUT', label: 'SAVE GOJO', desc: 'Stand in front of the World-Cutting Slash. Survive Malevolent Shrine.', next: 'j1', art: 'gojo_shinjuku' },
        { id: 'king', tag: 'HARDEST', label: 'FACE THE KING OF CURSES', desc: 'Sukuna at full power. He comes back stronger.', next: 'j2', art: 'sukuna_final' },
        { id: 'heirs', tag: 'DUO', label: 'FIGHT WITH THE SUCCESSORS', desc: 'Yuji and the next generation take Sukuna on.', next: 'j3', art: 'yuji_successor' } ] },
    j1: { type: 'fight', name: 'MALEVOLENT SHRINE', enemy: ['sukuna_final'], boost: 3.9, rules: { dmg: 48 }, encounter: 'hold-out', bossAb: 'shrine', next: 'j1b',
      brief: ['Survive three enemy turns, or KO him.', 'Every 3rd turn: MALEVOLENT SHRINE shreds your whole team unless you Guard.'], scene: [['sukuna_final', 'Domain Expansion.']] },
    j1b: { type: 'fight', name: 'GOJO LIVES', enemy: ['sukuna_final'], boost: 4.8, rules: { dmg: 46, dr: 20 }, bossAb: 'shrine', encounter: 'second-phase', youRules: { spec: 20 }, final: 1,
      brief: ['Gojo fights with you: your team gets +20% Special damage.', 'PHASE 2: Sukuna returns at 35% HP with a full Ultimate.'], scene: [['gojo_shinjuku', 'Nah. I’d win.']], next: 'end_gojo' },
    j2: { type: 'fight', name: 'THE KING OF CURSES', enemy: ['sukuna_final', 'gojo_vs_sukuna'], boost: 4.2, rules: { dmg: 44, dr: 18 }, bossAb: 'shrine', encounter: 'second-phase', final: 1,
      brief: ['PHASE 2: Sukuna returns at 35% HP with a full Ultimate.', 'Every 3rd turn: MALEVOLENT SHRINE.'], scene: [['sukuna_final', 'Know your place.']], next: 'end_sukuna' },
    j3: { type: 'fight', name: 'THE SUCCESSORS', enemy: ['sukuna_final'], boost: 5.4, rules: { dmg: 48, dr: 22 }, bossAb: 'shrine', encounter: 'second-phase', youRules: { dmg: 15 }, fury: 1, final: 1,
      brief: ['A raid boss. The successors give your team +15% damage.', 'PHASE 2: Sukuna returns once at 35% HP.'], scene: [['yuji_successor', 'I’m not a cog anymore. I’m the one who ends you.']], next: 'end_yuji' },
    end_gojo: { type: 'ending', id: 'gojo', name: 'THE STRONGEST LIVES', text: 'The World-Cutting Slash never lands. Gojo walks out of Shinjuku grinning.', reward: { coins: 30000, gearShards: 2000, card: 'gojo_shinjuku' } },
    end_sukuna: { type: 'ending', id: 'sukuna', name: 'THE KING KNEELS', text: 'The King of Curses is beaten by people he never bothered to remember.', reward: { coins: 30000, gearShards: 2000, card: 'sukuna_final' } },
    end_yuji: { type: 'ending', id: 'yuji', name: 'THE NEXT GENERATION', text: 'Yuji and the successors finish what Gojo started.', reward: { coins: 40000, gearShards: 2500, premium: 2 } },
  },
  trueEnding: { id: 'true', name: 'NAH, WE’D WIN', text: 'Not one fighter fell. Gojo and Yuji walk out of Shinjuku together.', reward: { premium: 3, gearShards: 3000, card: 'yuji_successor' } },
})
CHRONICLES.push({
  id: 'rose', anime: 'HXH', era: 'CHIMERA ANT ARC', name: 'THE POOR MAN’S ROSE', title: 'NETERO’S LAST PRAYER', bg: 'atg/M_netero_hundred_hands.webp', hero: 'netero_hundred_hands', villain: 'meruem_ant_king', col: '#ffd36a', col2: '#6b3cff',
  canon: 'Netero cannot beat the King, so he detonates the Poor Man’s Rose inside himself.',
  nodes: {
    start: { type: 'choice', title: 'THE KING AND THE CHAIRMAN', scene: [['Narrator', 'East Gorteau. Netero’s 100-Type Guanyin has hit Meruem a thousand times. The King is still standing.'], ['meruem_ant_king', 'Your prayers have run out, old man.'], ['netero_hundred_hands', 'Then I’ll show you the bottomless malice of humanity.'], ['Narrator', 'A rift opens in the desert. Your team lands before the bomb goes off.']],
      choices: [
        { id: 'pray', tag: 'DUO', label: 'FIGHT BESIDE NETERO', desc: 'One more Zero Hand, with your team behind it.', next: 'r1', art: 'netero_hundred_hands' },
        { id: 'guards', tag: 'GAUNTLET', label: 'STOP THE ROYAL GUARD', desc: 'Pitou and Pouf are coming for the King. Cut them off.', next: 'r2', art: 'neferpitou_royal_guard' } ] },
    r1: { type: 'fight', name: 'ZERO HAND', enemy: ['meruem_ant_king'], boost: 5.0, rules: { dmg: 46, dr: 20 }, encounter: 'second-phase', youRules: { dmg: 15 }, final: 1, brief: ['Netero gives your team +15% damage.', 'PHASE 2: Meruem returns at 35% HP with a full Ultimate.'], scene: [['meruem_ant_king', 'Tell me your name before you die.']], next: 'end_netero' },
    r2: { type: 'fight', name: 'THE ROYAL GUARD', enemy: ['neferpitou_royal_guard', 'shaiapouf_royal_guard'], boost: 3.8, rules: { dmg: 36, dr: 14 }, encounter: 'second-phase', final: 1, brief: ['PHASE 2: the lead Guard returns at 35% HP.'], scene: [['neferpitou_royal_guard', 'Nobody reaches the King.']], next: 'end_guard' },
    end_netero: { type: 'ending', id: 'netero', name: 'THE CHAIRMAN LIVES', text: 'The Rose never goes off. Netero walks out of the desert with the King beaten.', reward: { coins: 30000, gearShards: 2000, card: 'netero_hundred_hands' } },
    end_guard: { type: 'ending', id: 'guard', name: 'THE GUARD FALLS', text: 'The Royal Guard never reaches the King. Netero finishes it alone.', reward: { coins: 40000, gearShards: 2500, premium: 2 } },
  },
  trueEnding: { id: 'true', name: 'THE KING AND THE GIRL', text: 'Not one fighter fell. Meruem lives long enough to finish his last game of Gungi.', reward: { premium: 3, gearShards: 3000, card: 'netero_vs_meruem' } },
})
CHRONICLES.push({
  id: 'uchiha', anime: 'NAR', era: 'THE UCHIHA MASSACRE', name: 'THE NIGHT OF THE MASSACRE', title: 'A BROTHER’S CHOICE', bg: 'atg/M_itachi_sasuke_bond.webp', hero: 'itachi_sasuke_bond', villain: 'itachi_massacre_night', col: '#ff2a3a', col2: '#1a1a2a',
  canon: 'Ordered by Danzo, Itachi wipes out his own clan and leaves only Sasuke alive.',
  nodes: {
    start: { type: 'choice', title: 'THE BLOOD MOON', scene: [['Narrator', 'The Uchiha district is silent. Itachi stands in the road. Shisui is already gone.'], ['itachi_massacre_night', 'Foolish little brother. Hate me. Survive.'], ['Narrator', 'A rift splits the red moon. Your team lands in the district.']],
      choices: [
        { id: 'shisui', tag: 'HARDEST', label: 'SAVE SHISUI FIRST', desc: 'Stop Danzo’s Root before they take Shisui’s eye. Then face Itachi.', next: 'u1', art: 'shisui_mirror' },
        { id: 'itachi', tag: 'DUEL', label: 'STOP ITACHI', desc: 'Face Itachi before the order is carried out. Tsukuyomi steals your turn.', next: 'u2', art: 'itachi_massacre_night' } ] },
    u1: { type: 'fight', name: 'ROOT', enemy: ['obito_masked', 'shisui_kotoamatsukami'], boost: 3.7, rules: { dmg: 36, dr: 14 }, next: 'u1b', brief: ['Root’s agents and the masked man stand in the way.'], scene: [['shisui_mirror', 'Itachi. Protect the village. And the Uchiha name.']] },
    u1b: { type: 'fight', name: 'TSUKUYOMI', enemy: ['itachi_massacre_night'], boost: 3.9, rules: { dmg: 38, dr: 14 }, bossAb: 'kamui', encounter: 'second-phase', youRules: { dmg: 12 }, final: 1, brief: ['Shisui fights with you: +12% damage.', 'Every 3rd turn: TSUKUYOMI. Guard or lose a turn.', 'PHASE 2: Itachi returns at 35% HP.'], scene: [['itachi_massacre_night', 'You’re too late.']], next: 'end_shisui' },
    u2: { type: 'fight', name: 'THE MASSACRE', enemy: ['itachi_massacre_night', 'itachi_izanami'], boost: 3.4, rules: { dmg: 36, dr: 13 }, bossAb: 'kamui', encounter: 'second-phase', final: 1, brief: ['Every 3rd turn: TSUKUYOMI. Guard or lose a turn.', 'PHASE 2: Itachi returns at 35% HP.'], scene: [['itachi_massacre_night', 'Then you will see it with your own eyes.']], next: 'end_itachi' },
    end_shisui: { type: 'ending', id: 'shisui', name: 'SHISUI’S EYE', text: 'Shisui keeps both eyes. Kotoamatsukami stops the coup without a single death.', reward: { coins: 30000, gearShards: 2000, card: 'shisui_mirror' } },
    end_itachi: { type: 'ending', id: 'itachi', name: 'THE ORDER IS NEVER CARRIED OUT', text: 'Itachi lays down his sword. The Uchiha district wakes up the next morning.', reward: { coins: 30000, gearShards: 2000, card: 'itachi_massacre_night' } },
  },
  trueEnding: { id: 'true', name: 'BROTHERS OF THE LEAF', text: 'Not one fighter fell. Itachi and Sasuke grow up side by side.', reward: { premium: 3, gearShards: 3000, card: 'itachi_sasuke_bond' } },
})
CHRONICLES.push({
  id: 'shibuya', anime: 'JJK', era: 'SHIBUYA INCIDENT', name: 'SHIBUYA: THE EIGHT-HANDLED SWORD', title: 'WITH THIS TREASURE I SUMMON', bg: 'atg/M_mahoraga_adapted.webp', hero: 'megumi_shibuya', villain: 'mahoraga_adapted', col: '#9ad0ff', col2: '#3a2a6a',
  canon: 'Dying, Megumi summons Mahoraga to take his enemy down with him. Sukuna steps in, and Shibuya is erased.',
  nodes: {
    start: { type: 'choice', title: 'THE SUMMONING', scene: [['Narrator', 'Shibuya. Megumi is bleeding out. He raises his hands.'], ['megumi_shibuya', 'With this treasure I summon: Eight-Handled Sword Divergent Sila Divine General Mahoraga.'], ['Narrator', 'A rift opens as the wheel turns. Your team lands in front of the Shikigami.']],
      choices: [
        { id: 'save', tag: 'PROTECT', label: 'PROTECT MEGUMI', desc: 'Keep Megumi alive while Mahoraga rampages.', next: 's1', art: 'megumi_shibuya' },
        { id: 'adapt', tag: 'HARDEST', label: 'DESTROY MAHORAGA', desc: 'It adapts to everything. Three phases. End it before it learns you.', next: 's2', art: 'mahoraga_adapted' } ] },
    s1: { type: 'fight', name: 'THE WHEEL TURNS', enemy: ['mahoraga_adapted'], boost: 4.0, rules: { dmg: 50 }, encounter: 'hold-out', bossAb: 'shrine', next: 's1b', brief: ['Survive three enemy turns, or KO it.', 'Every 3rd turn: the wheel slashes your whole team unless you Guard.'] },
    s1b: { type: 'fight', name: 'SUKUNA AWAKENS', enemy: ['sukuna_vessel_heian_shrine', 'mahoraga_adapted'], boost: 3.9, rules: { dmg: 40, dr: 16, regen: 2 }, bossAb: 'shrine', encounter: 'second-phase', youRules: { dr: 12 }, final: 1, brief: ['Megumi’s shadows give your team 12% damage reduction.', 'PHASE 2: the lead returns at 35% HP with a full Ultimate.'], scene: [['sukuna_vessel_heian_shrine', 'Interesting. Let me play with it too.']], next: 'end_megumi' },
    s2: { type: 'fight', name: 'ADAPTATION', enemy: ['mahoraga_adapted', 'mahoraga_eight_handled'], boost: 4.0, rules: { dmg: 42, dr: 18, regen: 3 }, bossAb: 'shrine', encounter: 'second-phase', final: 1, brief: ['VERY HARD. It regenerates and adapts every turn.', 'PHASE 2: returns at 35% HP with a full Ultimate.', 'Every 3rd turn: the wheel slashes your whole team unless you Guard.'], scene: [['Narrator', 'The wheel turns. It has learned you.']], next: 'end_mahoraga' },
    end_megumi: { type: 'ending', id: 'megumi', name: 'MEGUMI LIVES', text: 'Megumi survives Shibuya. Nobody ever has to see what Mahoraga can do.', reward: { coins: 30000, gearShards: 2000, card: 'megumi_shibuya' } },
    end_mahoraga: { type: 'ending', id: 'mahoraga', name: 'THE WHEEL STOPS', text: 'Mahoraga is destroyed before it adapts. The Ten Shadows are safe.', reward: { coins: 30000, gearShards: 2000, card: 'mahoraga_adapted' } },
  },
  trueEnding: { id: 'true', name: 'SHIBUYA STANDS', text: 'Not one fighter fell. Shibuya is never erased.', reward: { premium: 4, gearShards: 4000 } },
})
CHRONICLES.push({
  id: 'deathnote', anime: 'DN', era: 'DEATH NOTE', name: 'THE YELLOW BOX WAREHOUSE', title: 'THE GOD OF THE NEW WORLD', bg: 'atg/M_kira_light.webp', hero: 'l_lawliet', villain: 'kira_light', col: '#ff2a2a', col2: '#e8e8f0',
  canon: 'L dies when Rem writes his name. Years later, Light is exposed in the Yellow Box Warehouse.',
  nodes: {
    start: { type: 'choice', title: 'THE NAME IN THE NOTEBOOK', scene: [['Narrator', 'Rem holds her pen over the Death Note. L is watching the rain.'], ['kira_light', 'I win.'], ['l_lawliet', 'I’d say there’s a 5% chance you’re Kira. Maybe more.'], ['Narrator', 'A rift opens in the task force headquarters. Your team arrives before the name is written.']],
      choices: [
        { id: 'save', tag: 'HARDEST', label: 'SAVE L', desc: 'Stop Rem before she writes the name. Every 3rd turn the Death Note KOs your weakest fighter unless you Guard.', next: 'd1', art: 'l_lawliet' },
        { id: 'kira', tag: 'HARDEST', label: 'EXPOSE KIRA', desc: 'Corner Light in the warehouse. He has one last scrap of the Death Note.', next: 'd2', art: 'kira_light' } ] },
    d1: { type: 'fight', name: 'THE SHINIGAMI', enemy: ['rem_shinigami', 'ryuk_shinigami'], boost: 3.9, rules: { dmg: 40, dr: 15 }, bossAb: 'deathnote', encounter: 'second-phase', final: 1, brief: ['VERY HARD. Every 3rd turn: WRITE THE NAME. Your lowest-HP fighter is KO’d unless you Guard.', 'PHASE 2: Rem returns at 35% HP with a full Ultimate.'], scene: [['rem_shinigami', 'For Misa, I will write it.']], next: 'end_l' },
    d2: { type: 'fight', name: 'THE WAREHOUSE', enemy: ['kira_light', 'light_kira'], boost: 3.8, rules: { dmg: 40, dr: 15 }, bossAb: 'deathnote', encounter: 'second-phase', final: 1, brief: ['VERY HARD. Every 3rd turn: WRITE THE NAME. Your lowest-HP fighter is KO’d unless you Guard.', 'PHASE 2: Kira returns at 35% HP with a full Ultimate.'], scene: [['kira_light', 'I am justice! I am the god of the new world!']], next: 'end_kira' },
    end_l: { type: 'ending', id: 'l', name: 'L LIVES', text: 'The name is never written. L catches Kira himself, and eats cake to celebrate.', reward: { coins: 30000, gearShards: 2000, card: 'l_lawliet' } },
    end_kira: { type: 'ending', id: 'kira', name: 'KIRA FALLS', text: 'The last scrap of the Death Note burns. Light Yagami is just a man again.', reward: { coins: 30000, gearShards: 2000, card: 'kira_light' } },
  },
  trueEnding: { id: 'true', name: 'THE SHINIGAMI LAUGHS', text: 'Not one fighter fell. Rem watches it all, and keeps her pen.', reward: { premium: 4, gearShards: 4000, card: 'rem_shinigami' } },
})
CHRONICLES.push({
  id: 'wci', anime: 'OP', era: 'WHOLE CAKE ISLAND', name: 'THE MIRROR WORLD', title: 'THE MAN WHO SEES TOMORROW', bg: 'atg/M_luffy_katakuri_mirror.webp', hero: 'luffy_katakuri_mirror', villain: 'katakuri_awakened', col: '#ff4fa8', col2: '#3a1a4a',
  canon: 'Trapped in the Mirror World, Luffy learns Future Sight mid-fight and outlasts Katakuri.',
  nodes: {
    start: { type: 'choice', title: 'THE TEA PARTY ENDS', scene: [['Narrator', 'Whole Cake Chateau is collapsing. Big Mom is screaming for wedding cake. Luffy is trapped in the Mirror World.'], ['katakuri_awakened', 'I can see what you will do. You cannot win.'], ['luffy_katakuri_mirror', 'Then I’ll just have to see further than you!'], ['Narrator', 'A rift cracks open a mirror. Your team steps through.']],
      choices: [
        { id: 'mirror', tag: 'HARDEST', label: 'JOIN THE MIRROR WORLD', desc: 'Katakuri sees your moves. Every 3rd turn FUTURE SIGHT steals your turn unless you Guard.', next: 'w1', art: 'luffy_katakuri_mirror' },
        { id: 'mom', tag: 'GAUNTLET', label: 'HOLD OFF BIG MOM', desc: 'The Emperor is coming for the Sunny. Survive her rampage, then face Katakuri.', next: 'w2', art: 'big_mom_emperor' } ] },
    w1: { type: 'fight', name: 'SWEET COMMANDER', enemy: ['katakuri_sweet_commander', 'katakuri_awakened'], boost: 4.8, rules: { dmg: 48, dr: 20 }, bossAb: 'futuresight', next: 'w1b', brief: ['Every 3rd turn: FUTURE SIGHT. Guard or lose your turn.'], scene: [['katakuri_awakened', 'Your future is already decided.']] },
    w1b: { type: 'fight', name: 'AWAKENED', enemy: ['katakuri_awakened'], boost: 5.6, rules: { dmg: 54, dr: 24, regen: 3 }, bossAb: 'futuresight', encounter: 'second-phase', youRules: { dmg: 12 }, final: 1, brief: ['VERY HARD. Luffy fights beside you: +12% damage.', 'PHASE 2: Katakuri returns at 35% HP with a full Ultimate.'], scene: [['katakuri_awakened', 'Nobody has ever seen me fall. Not once.']], next: 'end_luffy' },
    w2: { type: 'fight', name: 'THE EMPEROR’S RAMPAGE', enemy: ['big_mom_emperor'], boost: 5.4, rules: { dmg: 52, dr: 22, regen: 3 }, bossAb: 'futuresight', next: 'w2b', brief: ['Big Mom’s Homies heal her every turn.'], scene: [['big_mom_emperor', 'LIFE... OR DEATH?']] },
    w2b: { type: 'fight', name: 'MOCHI WALL', enemy: ['katakuri_awakened', 'katakuri_sweet_commander'], boost: 4.7, rules: { dmg: 52, dr: 22 }, bossAb: 'futuresight', encounter: 'second-phase', final: 1, brief: ['VERY HARD. Every 3rd turn: FUTURE SIGHT.', 'PHASE 2: Katakuri returns at 35% HP.'], next: 'end_katakuri' },
    end_luffy: { type: 'ending', id: 'luffy', name: 'THE FUTURE CHANGES', text: 'Luffy sees one second further. Katakuri falls, and sits down with dignity.', reward: { coins: 40000, gearShards: 2500, card: 'katakuri_awakened' } },
    end_katakuri: { type: 'ending', id: 'katakuri', name: 'ESCAPE FROM TOTTO LAND', text: 'The Sunny sails out past the Big Mom fleet. Katakuri smiles under his scarf.', reward: { coins: 45000, gearShards: 3000, premium: 2 } },
  },
  trueEnding: { id: 'true', name: 'THE NEXT KING', text: 'Not one fighter fell. Katakuri tells his crew to remember the man who beat him.', reward: { premium: 4, gearShards: 4000, card: 'luffy_katakuri_mirror' } },
})
CHRONICLES.push({
  id: 'alvarez', anime: 'FT', era: 'ALVAREZ EMPIRE ARC', name: 'THE FINAL WAR', title: 'THE KING OF DRAGONS', bg: 'atg/M_natsu_end_etherious.webp', hero: 'natsu_end_etherious', villain: 'acnologia_dragon_king', col: '#ff5a3a', col2: '#1a1030',
  canon: 'Irene rewrites the world, Zeref’s book decides Natsu’s fate, and Acnologia nearly ends time itself.',
  nodes: {
    start: { type: 'choice', title: 'MAGNOLIA BURNS', scene: [['Narrator', 'The Alvarez army has reached Magnolia. Natsu has opened the Book of E.N.D.'], ['zeref_ankhseram', 'This is where it ends, Natsu. One of us has to die.'], ['erza_vs_irene', 'I don’t care whose blood I carry. I’m Erza Scarlet of Fairy Tail.'], ['Narrator', 'A rift tears the sky over the guild hall.']],
      choices: [
        { id: 'irene', tag: 'HARDEST', label: 'FIGHT THE SCARLET DESPAIR', desc: 'Irene enchants the battlefield. Every 3rd turn UNIVERSE ONE drains your team unless you Guard.', next: 'a1', art: 'irene_belserion' },
        { id: 'dragon', tag: 'HARDEST', label: 'FACE THE DRAGON KING', desc: 'Zeref, then Acnologia. The hardest fight in Chronicle Break.', next: 'a2', art: 'acnologia_dragon_king' } ] },
    a1: { type: 'fight', name: 'SCARLET DESPAIR', enemy: ['irene_belserion'], boost: 5.6, rules: { dmg: 52, dr: 22, regen: 3 }, bossAb: 'enchant', encounter: 'second-phase', youRules: { dmg: 12 }, next: 'a1b', brief: ['Erza fights beside you: +12% damage.', 'Every 3rd turn: UNIVERSE ONE. Guard or your team loses HP and Energy.', 'PHASE 2: Irene returns at 35% HP.'], scene: [['irene_belserion', 'So the daughter I threw away comes to kill me.']] },
    a1b: { type: 'fight', name: 'THE BLACK WIZARD', enemy: ['zeref_ankhseram', 'zeref_black_wizard'], boost: 4.7, rules: { dmg: 52, dr: 22 }, bossAb: 'enchant', encounter: 'second-phase', final: 1, brief: ['VERY HARD. PHASE 2: Zeref returns at 35% HP with a full Ultimate.'], scene: [['zeref_ankhseram', 'Ankhseram’s curse takes everything I love.']], next: 'end_erza' },
    a2: { type: 'fight', name: 'THE BOOK OF E.N.D.', enemy: ['zeref_ankhseram'], boost: 4.8, rules: { dmg: 52, dr: 22 }, bossAb: 'enchant', next: 'a2b', brief: ['Zeref’s curse drains you every 3rd turn unless you Guard.'], scene: [['zeref_ankhseram', 'Natsu. Come home.']] },
    a2b: { type: 'fight', name: 'DRAGON KING', enemy: ['acnologia_dragon_king'], boost: 5.3, rules: { dmg: 54, dr: 24, regen: 3 }, bossAb: 'dragonroar', encounter: 'second-phase', youRules: { dmg: 15 }, final: 1, brief: ['EXTREME. Natsu’s fire is with you: +15% damage.', 'Every 3rd turn: DRAGON ROAR hits your whole team. Guard to cut it.', 'PHASE 2: Acnologia returns at 35% HP with a full Ultimate.'], scene: [['acnologia_dragon_king', 'Dragons, humans, wizards. I will erase them all.']], next: 'end_natsu' },
    end_erza: { type: 'ending', id: 'erza', name: 'THE SCARLET BLOOD ENDS', text: 'Irene falls by her own blade. Erza closes her mother’s eyes.', reward: { coins: 40000, gearShards: 3000, card: 'irene_belserion' } },
    end_natsu: { type: 'ending', id: 'natsu', name: 'THE LAST DRAGON SLAYER', text: 'Acnologia’s body breaks apart over Magnolia. Natsu stays human.', reward: { coins: 45000, gearShards: 3000, card: 'natsu_end_etherious' } },
  },
  trueEnding: { id: 'true', name: 'FAIRY TAIL NEVER DIES', text: 'Not one fighter fell. The guild drinks until sunrise.', reward: { premium: 4, gearShards: 4000, card: 'erza_vs_irene' } },
})
CHRONICLES.push({
  id: 'masters', anime: 'PKM', era: 'POKÉMON JOURNEYS', name: 'THE MASTERS EIGHT FINAL', title: 'THE VERY BEST', bg: 'atg/M_ash_pikachu_masters.webp', hero: 'ash_pikachu_masters', villain: 'leon_gmax_charizard', col: '#ffd23a', col2: '#c8202a',
  canon: 'Twenty-five years later, Ash and Pikachu beat Leon and become World Champion.',
  nodes: {
    start: { type: 'choice', title: 'WYNDON STADIUM', scene: [['Narrator', 'The Masters Eight final. The stadium is shaking. Leon has never lost.'], ['leon_gmax_charizard', 'Let’s have a champion time!'], ['ash_pikachu_masters', 'Pikachu, this is it. Everything we’ve got!'], ['Narrator', 'A rift opens above the pitch. Your team lands in the trainer box.']],
      choices: [
        { id: 'semi', tag: 'GAUNTLET', label: 'THE SEMI-FINAL', desc: 'Beat Cynthia and Garchomp first, then take on Leon.', next: 'p1', art: 'cynthia_garchomp_sinnoh_champi' },
        { id: 'final', tag: 'HARDEST', label: 'STRAIGHT TO THE FINAL', desc: 'Leon at full power. Every 3rd turn G-MAX WILDFIRE burns your team unless you Guard.', next: 'p2', art: 'leon_gmax_charizard' } ] },
    p1: { type: 'fight', name: 'THE SINNOH CHAMPION', enemy: ['cynthia_garchomp_sinnoh_champi', 'leon_charizard_undefeated_cham'], boost: 5.0, rules: { dmg: 48, dr: 20 }, bossAb: 'gmax', next: 'p1b', brief: ['Cynthia and Leon’s first team.'], scene: [['cynthia_garchomp_sinnoh_champi', 'Show me how far you’ve come.']] },
    p1b: { type: 'fight', name: 'G-MAX WILDFIRE', enemy: ['leon_gmax_charizard', 'leon_charizard_undefeated_cham'], boost: 5.2, rules: { dmg: 52, dr: 22, regen: 3 }, bossAb: 'gmax', encounter: 'second-phase', youRules: { dmg: 12 }, final: 1, brief: ['VERY HARD. Ash cheers you on: +12% damage.', 'Every 3rd turn: G-MAX WILDFIRE. Guard or your team burns.', 'PHASE 2: Leon returns at 35% HP with a full Ultimate.'], scene: [['leon_gmax_charizard', 'Charizard, Gigantamax!']], next: 'end_ash' },
    p2: { type: 'fight', name: 'THE UNDEFEATED', enemy: ['leon_gmax_charizard', 'leon_charizard_undefeated_cham', 'cynthia_garchomp_sinnoh_champi'], boost: 5.0, rules: { dmg: 52, dr: 22, regen: 3 }, bossAb: 'gmax', encounter: 'second-phase', final: 1, brief: ['EXTREME. Leon’s full team.', 'PHASE 2: the lead returns at 35% HP.'], scene: [['leon_gmax_charizard', 'Nobody has beaten me. Nobody!']], next: 'end_leon' },
    end_ash: { type: 'ending', id: 'ash', name: 'WORLD CHAMPION', text: 'Pikachu’s Volt Crash lands. Twenty-five years of dreams, finally.', reward: { coins: 40000, gearShards: 3000, card: 'leon_gmax_charizard' } },
    end_leon: { type: 'ending', id: 'leon', name: 'THE STREAK ENDS', text: 'Leon laughs as Charizard falls. He had a champion time.', reward: { coins: 45000, gearShards: 3000, premium: 2 } },
  },
  trueEnding: { id: 'true', name: 'THE VERY BEST', text: 'Not one fighter fell. Ash and Pikachu lift the trophy together.', reward: { premium: 4, gearShards: 4000, card: 'ash_pikachu_masters' } },
})
CHRONICLES.push({
  id: 'top', anime: 'DBZ', era: 'TOURNAMENT OF POWER', name: 'THE TOURNAMENT OF POWER', title: 'THE ARENA OF THE VOID', bg: 'atg/M_goku_frieza_vs_jiren.webp', hero: 'goku_frieza_vs_jiren', villain: 'jiren_limit_breaker', col: '#ff6a3a', col2: '#2a3a8a',
  canon: 'Universe 7 wins with seconds to spare when Goku, Frieza and Android 17 push Jiren off the stage.',
  nodes: {
    start: { type: 'choice', title: '48 MINUTES', scene: [['Narrator', 'Eight universes. One arena. Lose, and your universe is erased.'], ['jiren_limit_breaker', 'Power is all that matters.'], ['goku_frieza_vs_jiren', 'Then we’ll show you what Universe 7’s got!'], ['Narrator', 'A rift opens over the arena of the void. Pick where your team drops in.']],
      choices: [
        { id: 'pride', tag: 'GAUNTLET', label: 'THE PRIDE TROOPERS', desc: 'Toppo, then Dyspo and Toppo, then Jiren.', next: 't1', art: 'toppo_god_of_destruction' },
        { id: 'u6', tag: 'SAIYANS', label: 'UNIVERSE 6’S SAIYANS', desc: 'Caulifla and Kale, then Kefla.', next: 't2', art: 'caulifla_kale_u6' },
        { id: 'hit', tag: 'ASSASSIN', label: 'THE ASSASSIN', desc: 'Hit’s Time-Skip ambush, then Jiren.', next: 't3', art: 'hit_pure_progress' },
        { id: 'vegeta', tag: 'PRIDE', label: 'VEGETA’S PRIDE', desc: 'Stand with Blue Evolved Vegeta against Toppo’s Hakai, then Jiren.', next: 't4', art: 'vegeta_ssbe_top' },
        { id: 'last', tag: 'HARDEST', label: 'THE LAST THREE STANDING', desc: 'Straight to Jiren past his limits. Three phases.', next: 't5', art: 'jiren_limit_breaker' } ] },
    t1: { type: 'fight', name: 'GOD OF DESTRUCTION TOPPO', enemy: ['toppo_god_of_destruction'], boost: 4.6, rules: { dmg: 46, dr: 18 }, bossAb: 'powerimpact', next: 't1b', brief: ['Every 3rd turn: POWER IMPACT. Guard or your active fighter takes a huge hit.'], scene: [['toppo_god_of_destruction', 'Justice demands I erase you.']] },
    t1b: { type: 'fight', name: 'THE PRIDE TROOPERS', enemy: ['dyspo_justice', 'toppo_god_of_destruction'], boost: 4.4, rules: { dmg: 46, dr: 18 }, bossAb: 'powerimpact', next: 't1c', brief: ['Dyspo always moves first.'], scene: [['dyspo_justice', 'Too slow!']] },
    t1c: { type: 'fight', name: 'JIREN', enemy: ['jiren_full_power', 'jiren_limit_breaker'], boost: 4.9, rules: { dmg: 50, dr: 22 }, bossAb: 'powerimpact', encounter: 'second-phase', final: 1, brief: ['VERY HARD. PHASE 2: Jiren returns at 35% HP with a full Ultimate.'], scene: [['jiren_limit_breaker', 'You fight for others. That is weakness.']], next: 'end_pride' },
    t2: { type: 'fight', name: 'UNIVERSE 6’S SAIYANS', enemy: ['caulifla_kale_u6'], boost: 4.6, rules: { dmg: 46, dr: 16 }, bossAb: 'powerimpact', next: 't2b', brief: ['They grow stronger every turn.'], scene: [['caulifla_kale_u6', 'Teach us that Super Saiyan thing, then we’ll beat you with it!']] },
    t2b: { type: 'fight', name: 'KEFLA', enemy: ['kefla_super_saiyan_2'], boost: 5.0, rules: { dmg: 50, dr: 20, regen: 3 }, bossAb: 'powerimpact', encounter: 'second-phase', final: 1, brief: ['VERY HARD. PHASE 2: Kefla returns at 35% HP.'], scene: [['kefla_super_saiyan_2', 'Two Potara are better than one.']], next: 'end_u6' },
    t3: { type: 'fight', name: 'TIME-SKIP', enemy: ['hit_pure_progress'], boost: 4.7, rules: { dmg: 48, dr: 18 }, bossAb: 'futuresight', next: 't3b', brief: ['Every 3rd turn Hit skips time. Guard or lose your turn.'], scene: [['hit_pure_progress', 'The contract is clear. Universe 7 goes first.']] },
    t3b: { type: 'fight', name: 'THE GRAY', enemy: ['jiren_full_power', 'jiren_limit_breaker'], boost: 4.9, rules: { dmg: 50, dr: 22 }, bossAb: 'powerimpact', encounter: 'second-phase', final: 1, brief: ['VERY HARD. PHASE 2: Jiren returns at 35% HP.'], next: 'end_hit' },
    t4: { type: 'fight', name: 'HAKAI', enemy: ['toppo_god_of_destruction', 'dyspo_justice'], boost: 4.7, rules: { dmg: 48, dr: 18 }, bossAb: 'powerimpact', youRules: { dmg: 12 }, next: 't4b', brief: ['Vegeta fights beside you: +12% damage.'], scene: [['vegeta_ssbe_top', 'Hakai? Don’t make me laugh. I am the prince of all Saiyans!']] },
    t4b: { type: 'fight', name: 'PRIDE VS POWER', enemy: ['jiren_limit_breaker'], boost: 5.3, rules: { dmg: 50, dr: 22, regen: 3 }, bossAb: 'powerimpact', encounter: 'second-phase', youRules: { dmg: 12 }, final: 1, brief: ['VERY HARD. Vegeta: +12% damage.', 'PHASE 2: Jiren returns at 35% HP with a full Ultimate.'], scene: [['jiren_limit_breaker', 'Your pride means nothing.'], ['vegeta_ssbe_top', 'My pride is all I need!']], next: 'end_vegeta' },
    t5: { type: 'fight', name: 'THE GRAY', enemy: ['jiren_full_power'], boost: 4.8, rules: { dmg: 48, dr: 20 }, bossAb: 'powerimpact', next: 't5b', brief: ['Phase 1 of 3.'], scene: [['jiren_full_power', 'Only power can protect what you love.']] },
    t5b: { type: 'fight', name: 'LIMIT BREAKER', enemy: ['jiren_limit_breaker'], boost: 5.2, rules: { dmg: 54, dr: 24, regen: 3 }, bossAb: 'powerimpact', encounter: 'second-phase', youRules: { dmg: 15 }, final: 1, brief: ['EXTREME. Goku and Frieza fight with you: +15% damage.', 'Every 3rd turn: POWER IMPACT.', 'PHASE 2: Jiren returns at 35% HP with a full Ultimate.'], scene: [['goku_frieza_vs_jiren', 'Don’t get the wrong idea, monkey. I’m only doing this for me.']], next: 'end_last' },
    end_pride: { type: 'ending', id: 'pride', name: 'JUSTICE FALLS', text: 'The Pride Troopers are off the stage. Toppo salutes Universe 7.', reward: { coins: 40000, gearShards: 3000, card: 'dyspo_justice' } },
    end_u6: { type: 'ending', id: 'u6', name: 'SAIYAN SISTERS', text: 'Kefla splits apart over the edge. Caulifla swears she’ll be back.', reward: { coins: 40000, gearShards: 3000, card: 'caulifla_kale_u6' } },
    end_hit: { type: 'ending', id: 'hit', name: 'THE CONTRACT ENDS', text: 'Hit’s time runs out. Jiren is the last obstacle.', reward: { coins: 40000, gearShards: 3000, card: 'hit_pure_progress' } },
    end_vegeta: { type: 'ending', id: 'vegeta', name: 'THE PRINCE’S PRIDE', text: 'Vegeta stands over Jiren for one second. It’s enough.', reward: { coins: 40000, gearShards: 3000, card: 'vegeta_ssbe_top' } },
    end_last: { type: 'ending', id: 'last', name: 'UNIVERSE 7 SURVIVES', text: 'Goku, Frieza and 17 drag Jiren off the stage with them.', reward: { coins: 45000, gearShards: 3500, card: 'jiren_limit_breaker' } },
  },
  trueEnding: { id: 'true', name: 'THE STRONGEST UNIVERSE', text: 'Not one fighter fell. Zeno laughs, and all the universes come back.', reward: { premium: 4, gearShards: 4000, card: 'goku_frieza_vs_jiren' } },
})

// ---- SEVEN STARS chronicles (s7: true). Only the Seven Stars hub lists these; the main game skips them.
// Fights scale with hp/atk (s7StageScale) instead of boost. Speakers are S7 card ids; anything else is a plain name.
CHRONICLES.push({
  id: 'planet_vegeta', s7: true, anime: 'DBZ', era: 'BARDOCK · THE FATHER OF GOKU', name: 'PLANET VEGETA', title: 'THE DAY THE SAIYANS FELL', hero: 'nx_bardock', villain: 'nx_frieza_1st', col: '#ff4a2a', col2: '#7a1fd6', arena: 'saiyan',
  canon: 'Frieza calls every Saiyan home and destroys Planet Vegeta with a single Supernova. Bardock, who saw it coming, dies alone fighting him. Only a baby in a space pod escapes.',
  nodes: {
    start: { type: 'choice', title: 'ONE HOUR BEFORE THE END',
      scene: [
        ['Narrator', 'Planet Vegeta. Every Saiyan in the galaxy has been ordered home. The sky is red, and nobody is looking up.'],
        ['nx_bardock', 'I’ve seen it. Frieza. A ball of light the size of a moon. All of us, gone.'],
        ['nx_dodoria', 'Lord Frieza, the monkeys are all gathered. Just like you wanted.'],
        ['nx_frieza_1st', 'Good. I do so hate leaving a mess half-finished. One shot, Dodoria. Not a single Saiyan survives.'],
        ['nx_bardock', 'Nobody believes me. Fine. Then I’ll stop him myself.'],
        ['Narrator', 'A rift tears open above the capital. Your team drops onto a dying world.'],
        ['nx_bardock', 'Who the hell are you? Doesn’t matter. If you’re not with Frieza, you’re with me.'],
      ],
      choices: [
        { id: 'rally', tag: 'CANON+', label: 'RALLY THE SAIYANS', desc: 'Break the Frieza Force squad holding the capital, prove Bardock right, then face Frieza with his crew behind you.', next: 'a1', art: 'nx_bardock' },
        { id: 'ship', tag: 'COUNTDOWN', label: 'HIT FRIEZA’S SHIP', desc: 'Storm the flagship before the Supernova is ready. Fast, brutal, and the clock never stops.', next: 'b1', art: 'nx_zarbon' },
        { id: 'alone', tag: 'HARDEST', label: 'GO WITH BARDOCK', desc: 'No army, no plan. Fly straight up with Bardock and meet Frieza in orbit. No allies, no buffs.', next: 'c1', art: 'nx_frieza_1st' },
      ] },
    // ---- PATH A: Rally the Saiyans ----
    a1: { type: 'fight', name: 'THE OCCUPATION', enemy: ['nx_dodoria', 'nx_zarbon', 'nx_saibamen'], hp: 1.6, atk: 1.15,
      brief: ['Frieza’s elite are holding the capital. Break them so the Saiyans believe Bardock.'],
      scene: [['nx_dodoria', 'Bardock! You were supposed to die on Kanassa.'], ['nx_bardock', 'Yeah. I came back to return the favour.']],
      next: 'a_ally' },
    a_ally: { type: 'choice', title: 'THE SAIYANS ANSWER',
      scene: [['nx_bardock', 'Dodoria’s down. Now they’re listening.'], ['nx_bardock', 'Tora, Fasha, the whole crew is here. Tell me how you want this done.'], ['Narrator', 'Choose how Bardock’s crew fights beside you.']],
      choices: [
        { id: 'pride', tag: 'OFFENSE', label: 'SAIYAN PRIDE', desc: 'The crew charges first. Your whole team deals +20% damage.', next: 'a2', youRules: { dmg: 20 }, art: 'nx_bardock' },
        { id: 'shield', tag: 'DEFENSE', label: 'HOLD THE LINE', desc: 'The crew takes the hits meant for you. Your team takes 18% less damage.', next: 'a2', youRules: { dr: 18 }, art: 'nx_bardock' },
        { id: 'javelin', tag: 'BURST', label: 'RIOT JAVELIN', desc: 'Bardock charges your Ultimates. Start with 60% Ultimate gauge and +15% Special damage.', next: 'a2', youRules: { spec: 15, ultStart: 60 }, art: 'nx_bardock' },
      ] },
    a2: { type: 'fight', name: 'SUPERNOVA', enemy: ['nx_frieza_1st', 'nx_zarbon', 'nx_dodoria'], hp: 0.9, atk: 1.45, bossAb: 'deathball', abName: 'SUPERNOVA', turnLimit: 15, limitText: 'PLANET VEGETA FALLS', fury: 1, final: 1,
      brief: ['Frieza comes down himself. The planet falls after 24 turns.', 'Every 3rd turn: SUPERNOVA. Guard that turn or lose 30% of your team’s HP.', 'When your first fighter falls, your team gets Saiyan Fury: +25% damage and no colour disadvantage.'],
      scene: [['nx_frieza_1st', 'An uprising? How tiresome. I’ll end it the way I end everything.'], ['nx_bardock', 'This is for every Saiyan you ever used, Frieza!']],
      next: 'end_pod' },
    // ---- PATH B: Hit the ship ----
    b1: { type: 'fight', name: 'BOARDING THE FLAGSHIP', enemy: ['nx_zarbon', 'nx_dodoria', 'nx_cui'], hp: 0.8, atk: 1.25, turnLimit: 10, limitText: 'THE SUPERNOVA IS READY',
      brief: ['Fight through the bridge crew in 16 turns, before the Supernova finishes charging.'],
      scene: [['nx_zarbon', 'Intruders on the bridge? How ugly. Kill them quietly, we have a planet to destroy.']],
      next: 'b2' },
    b2: { type: 'fight', name: 'THE EMPEROR’S THRONE', enemy: ['nx_frieza_1st', 'nx_zarbon'], hp: 0.9, atk: 1.5, bossAb: 'deathball', abName: 'SUPERNOVA', turnLimit: 12, limitText: 'FRIEZA FIRES ANYWAY', encounter: 'second-phase', final: 1,
      brief: ['Frieza on his own ship. You have 19 turns.', 'Every 3rd turn: SUPERNOVA. Guard or lose 30% of your team’s HP.', 'When you first beat Frieza he returns at 35% HP with a full Ultimate gauge.'],
      scene: [['nx_frieza_1st', 'You broke into MY ship? Do you have any idea who I am?'], ['Narrator', 'Below you, an entire planet is still waiting to die.']],
      next: 'end_ship' },
    // ---- PATH C: Alone with Bardock ----
    c1: { type: 'fight', name: 'ONE MAN AGAINST AN EMPIRE', enemy: ['nx_frieza_1st', 'nx_zarbon', 'nx_dodoria'], hp: 0.85, atk: 1.6, bossAb: 'deathball', abName: 'SUPERNOVA', turnLimit: 14, limitText: 'PLANET VEGETA FALLS', final: 1,
      brief: ['No allies and no buffs. Frieza’s full guard is with him.', 'Every 3rd turn: SUPERNOVA. Guard or lose 30% of your team’s HP.', 'The planet falls after 22 turns.'],
      scene: [['nx_bardock', 'This is it. Everything I saw ends right here, unless we change it.'], ['nx_frieza_1st', 'Look, Zarbon. A monkey brought friends. How touching.']],
      next: 'end_alone' },
    // ---- ENDINGS ----
    end_pod: { type: 'ending', id: 'pod', name: 'THE LAST POD', text: 'The Supernova still falls, but Bardock’s crew holds Frieza long enough. A pod carrying his son clears orbit untouched. Bardock smiles. Somebody gets to finish this.', reward: { coins: 30000, card: 'nx_bardock' } },
    end_ship: { type: 'ending', id: 'ship', name: 'THE FLAGSHIP BURNS', text: 'Frieza’s flagship goes down over the red sky. The Supernova is never fired. For now, Planet Vegeta still turns.', reward: { coins: 40000, premium: 2 } },
    end_alone: { type: 'ending', id: 'alone', name: 'THE VISION WAS WRONG', text: 'Bardock fought the future he saw and won. The Saiyans never learn how close they came.', reward: { coins: 40000, premium: 2 } },
  },
  // clear any FINAL fight without losing a fighter
  trueEnding: { id: 'true', name: 'THE SAIYAN WHO SURVIVED', text: 'Not one fighter fell. Bardock lives, Planet Vegeta lives, and somewhere a different future begins.', reward: { premium: 3, card: 'nx_bardock_whatif' } },
})
CHRONICLES.push({
  id: 'majin_vegeta', s7: true, anime: 'DBZ', era: 'MAJIN BUU SAGA · THE PRINCE’S LAST CHOICE', name: 'MAJIN VEGETA', title: 'THE MARK OF MAJIN', hero: 'nx_majin_vegeta', villain: 'nx_babidi', col: '#ffcf4a', col2: '#c22a8a', arena: 'buu',
  canon: 'Vegeta lets Babidi into his mind to get his rematch with Goku. The fight releases Majin Buu, and Vegeta gives his life in a Final Explosion that does not even kill him.',
  nodes: {
    start: { type: 'choice', title: 'THE WORLD TOURNAMENT',
      scene: [
        ['Narrator', 'The 25th World Martial Arts Tournament. Somewhere under the desert, a wizard’s ship is waking up.'],
        ['nx_babidi', 'Paparapa… The Saiyan prince has so much hate in his heart. He will make a wonderful servant.'],
        ['nx_dabura', 'Master Babidi, the energy is almost enough. One more strong fighter and Buu will hatch.'],
        ['nx_goku_ssj2', 'I’ve only got one day back on Earth. I wanted a good fight, not this.'],
        ['Narrator', 'A rift tears open over the ship. Your team drops in, between the wizard and the prince.'],
        ['nx_babidi', 'More fighters? Even better. More energy for my Buu!'],
      ],
      choices: [
        { id: 'rival', tag: 'CANON+', label: 'LET VEGETA HAVE HIS FIGHT', desc: 'Clear Babidi’s ship floor by floor while Goku and Vegeta settle it. Then stand against what hatches.', next: 'a1', art: 'nx_goku_ssj2' },
        { id: 'pot', tag: 'COUNTDOWN', label: 'SMASH THE POT', desc: 'Go straight for Buu’s ball before it fills. The energy keeps rising, and the clock never stops.', next: 'b1', art: 'nx_babidi' },
        { id: 'prince', tag: 'HARDEST', label: 'FACE THE PRINCE', desc: 'Get between Vegeta and Babidi’s mark. Fight the Prince himself, with the wizard pulling the strings.', next: 'c1', art: 'nx_majin_vegeta' },
      ] },
    // ---- PATH A: Let Vegeta have his fight ----
    a1: { type: 'fight', name: 'BABIDI’S SHIP', enemy: ['nx_yakon', 'nx_dabura', 'nx_saibamen'], hp: 1.7, atk: 1.15,
      brief: ['Babidi’s ship guards. Yakon eats Blasts, so lead with Strikes.'],
      scene: [['nx_yakon', 'Light! Give me your light!'], ['nx_dabura', 'You won’t reach the next floor. Nobody does.']],
      next: 'a_ally' },
    a_ally: { type: 'choice', title: 'THE STANDS EXPLODE',
      scene: [['Narrator', 'Above you, Vegeta blasts the tournament crowd to force Goku to fight. The mark of Majin glows on his forehead.'], ['nx_goku_ssj2', 'Vegeta… fine. But after this, you and me have a lot to talk about.'], ['Narrator', 'Choose how Goku helps you before he flies off to face Vegeta.']],
      choices: [
        { id: 'ssj2', tag: 'OFFENSE', label: 'ASCENDED POWER', desc: 'Goku shares a sliver of his SSJ2 power. Your whole team deals +20% damage.', next: 'a2', youRules: { dmg: 20 }, art: 'nx_goku_ssj2' },
        { id: 'kai', tag: 'DEFENSE', label: 'SUPREME KAI’S SHIELD', desc: 'The Supreme Kai guards you. Your team takes 18% less damage.', next: 'a2', youRules: { dr: 18 }, art: 'nx_goku_ssj2' },
        { id: 'kame', tag: 'BURST', label: 'KAMEHAMEHA READY', desc: 'Start with 60% Ultimate gauge and +15% Special damage.', next: 'a2', youRules: { spec: 15, ultStart: 60 }, art: 'nx_goku_ssj2' },
      ] },
    a2: { type: 'fight', name: 'MAJIN BUU HATCHES', enemy: ['nx_fat_buu', 'nx_babidi', 'nx_dabura'], hp: 0.8, atk: 1.45, turnLimit: 15, limitText: 'BUU EATS THE WORLD', fury: 1, final: 1,
      brief: ['Buu is out. Beat him before 24 turns pass.', 'When your first fighter falls, your team gets Saiyan Fury: +25% damage and no colour disadvantage.'],
      scene: [['nx_fat_buu', 'Buu is hungry! You look like candy!'], ['nx_babidi', 'Hahaha! Destroy them, Buu! Destroy everything!']],
      next: 'end_atone' },
    // ---- PATH B: Smash the pot ----
    b1: { type: 'fight', name: 'THE ENERGY CHAMBER', enemy: ['nx_yakon', 'nx_dabura'], hp: 0.85, atk: 1.25, turnLimit: 10, limitText: 'THE BALL IS FULL',
      brief: ['Break through to Buu’s ball in 16 turns, before it fills with energy.'],
      scene: [['nx_dabura', 'You want the ball? You’ll have to go through the King of the Demon Realm.']],
      next: 'b2' },
    b2: { type: 'fight', name: 'THE WIZARD’S LAST TRICK', enemy: ['nx_babidi', 'nx_dabura', 'nx_yakon'], hp: 0.7, atk: 1.5, turnLimit: 12, limitText: 'BUU HATCHES ANYWAY', encounter: 'second-phase', final: 1,
      brief: ['Babidi with everything he has left. You have 19 turns.', 'When you first beat Babidi he comes back at 35% HP with a full Ultimate gauge.'],
      scene: [['nx_babidi', 'No, no, NO! Get away from my Buu!'], ['Narrator', 'The ball is cracking. Whatever is inside wants out.']],
      next: 'end_pot' },
    // ---- PATH C: Face the prince ----
    c1: { type: 'fight', name: 'THE PRINCE’S PRIDE', enemy: ['nx_majin_vegeta', 'nx_babidi'], hp: 0.6, atk: 1.6, turnLimit: 14, limitText: 'THE MARK TAKES HIM', final: 1,
      brief: ['Majin Vegeta, with Babidi pulling the strings. No allies and no buffs.', 'The mark takes him for good after 22 turns.'],
      scene: [['nx_majin_vegeta', 'You think you can stop me? I let him in on purpose. I wanted to be the old me again.'], ['nx_babidi', 'Kill them, Vegeta! Kill them all!']],
      next: 'end_prince' },
    // ---- ENDINGS ----
    end_atone: { type: 'ending', id: 'atone', name: 'FINAL ATONEMENT', text: 'Buu is stopped, for now. Vegeta still says goodbye to his son and burns himself out on Buu. Goku watches the sky, a day older than he wanted to be.', reward: { coins: 30000, card: 'nx_goku_ssj2' } },
    end_pot: { type: 'ending', id: 'pot', name: 'THE POT STAYS SHUT', text: 'The ball never fills. Babidi runs out of tricks before Buu runs out of patience. Earth never learns his name.', reward: { coins: 40000, premium: 2, card: 'nx_babidi' } },
    end_prince: { type: 'ending', id: 'prince', name: 'RIVAL SETTLED', text: 'You break the hold before the stands explode. Vegeta wipes the mark off with his own thumb and walks away. He never says thank you.', reward: { coins: 40000, premium: 2, card: 'nx_yakon' } },
  },
  // clear any FINAL fight without losing a fighter
  trueEnding: { id: 'true', name: 'PRINCE OF DESTRUCTION', text: 'Not one fighter fell. Vegeta tears off Babidi’s M and keeps the power. No master. Not now, not ever.', reward: { premium: 3, card: 'nx_majin_vegeta' } },
})
CHRONICLES.push({
  id: 'future_trunks', s7: true, anime: 'DBZ', era: 'FUTURE TIMELINE · A FUTURE THAT ALREADY LOST', name: 'FUTURE TRUNKS', title: 'THE HOPE OF THE FUTURE', hero: 'nx_trunks_ssj', villain: 'nx_android17_18', col: '#4ab8ff', col2: '#ffcf4a', arena: 'cell',
  canon: 'In Trunks’s future, the Androids killed every Z Fighter. Gohan lost an arm, then his life, and Trunks was left alone to stop them with a time machine.',
  nodes: {
    start: { type: 'choice', title: 'THE RUINS OF WEST CITY',
      scene: [
        ['Narrator', 'Thirteen years after the Androids came. The rain never stops in what is left of West City.'],
        ['nx_android18_future', 'Another city, another game. I’m starting to get bored, 17.'],
        ['nx_android17_future', 'Then let’s make it fun. Count how many we get before they run.'],
        ['nx_gohan_trunks_whatif', 'Trunks, stay back. You’re not ready for them yet.', 'GOHAN'],
        ['nx_trunks_ssj', 'I’m not watching you go alone again, Gohan!'],
        ['Narrator', 'A rift tears open in the rain. Your team drops in, right between the hunters and their prey.'],
      ],
      choices: [
        { id: 'arm', tag: 'CANON+', label: 'SAVE GOHAN’S ARM', desc: 'Get to Gohan before the fight in the amusement park goes wrong. Hold the Androids off together.', next: 'a1', art: 'nx_gohan_trunks_whatif' },
        { id: 'egg', tag: 'COUNTDOWN', label: 'FIND THE EGG', desc: 'Something is growing underground in this timeline. Smash through the Androids and destroy it before it hatches.', next: 'b1', art: 'nx_cell_1st' },
        { id: 'hunt', tag: 'HARDEST', label: 'HUNT THE HUNTERS', desc: 'No Gohan, no help, no second chance. Take 17 and 18 on at full strength.', next: 'c1', art: 'nx_android17_18' },
      ] },
    // ---- PATH A: save Gohan's arm ----
    a1: { type: 'fight', name: 'THE AMUSEMENT PARK', enemy: ['nx_android18_future', 'nx_android17_future'], hp: 0.6, atk: 1.15,
      brief: ['The Androids swap in and out and feed each other Ki. 17 shrugs off Strikes, so hit him with Blasts and Specials.'],
      scene: [['nx_android17_future', 'Oh look, the one-armed guy’s friends. Wait, he still has both. Let’s fix that.'], ['nx_android18_future', 'I call the tall one.']],
      next: 'a_ally' },
    a_ally: { type: 'choice', title: 'GOHAN STANDS UP',
      scene: [['Narrator', 'Gohan is bloodied, but both his arms are still there. He looks at Trunks, then at you.'], ['nx_gohan_trunks_whatif', 'Thanks to you, I can still fight. Let me give you something back.', 'GOHAN']],
      choices: [
        { id: 'teach', tag: 'OFFENSE', label: 'GOHAN’S TRAINING', desc: 'Everything he learned from Piccolo. Your whole team deals +20% damage.', next: 'a2', youRules: { dmg: 20 }, art: 'nx_gohan_trunks_whatif' },
        { id: 'cover', tag: 'DEFENSE', label: 'COVER ME, TRUNKS', desc: 'Trunks watches your back. Your team takes 18% less damage.', next: 'a2', youRules: { dr: 18 }, art: 'nx_trunks_ssj' },
        { id: 'masenko', tag: 'BURST', label: 'MASENKO READY', desc: 'Start with 60% Ultimate gauge and +15% Special damage.', next: 'a2', youRules: { spec: 15, ultStart: 60 }, art: 'nx_gohan_trunks_whatif' },
      ] },
    a2: { type: 'fight', name: 'TWO AGAINST TWO', enemy: ['nx_android17_18', 'nx_android18_future', 'nx_android17_future'], hp: 0.33, atk: 1.4, turnLimit: 15, limitText: 'THE CITY FALLS', final: 1,
      brief: ['Both Androids at once, plus their duo form. Beat them before 24 turns pass.'],
      scene: [['nx_android18_future', 'Okay. Now I’m annoyed.'], ['nx_gohan_trunks_whatif', 'Trunks, together! For the future!', 'GOHAN']],
      next: 'end_arm' },
    // ---- PATH B: find the egg ----
    b1: { type: 'fight', name: 'THE BROKEN HIGHWAY', enemy: ['nx_android17_future', 'nx_android18_future'], hp: 0.55, atk: 1.25, turnLimit: 10, limitText: 'THE HUNTERS CATCH YOU',
      brief: ['Break through the Androids in 16 turns. The egg is under the ruined lab.'],
      scene: [['nx_android17_future', 'Running somewhere? That’s my favourite game.']],
      next: 'b2' },
    b2: { type: 'fight', name: 'THE EGG HATCHES', enemy: ['nx_cell_1st', 'nx_cell_absorb'], hp: 0.85, atk: 1.4, turnLimit: 12, limitText: 'CELL ESCAPES TO THE PAST', encounter: 'second-phase', final: 1,
      brief: ['The egg was already open. Stop Cell before he steals the time machine.', 'When you first beat Cell he comes back at 35% HP with a full Ultimate gauge.'],
      scene: [['nx_cell_1st', 'So this is where I was born. And you came to kill me before I could grow? How rude.'], ['nx_trunks_ssj', 'That thing… it has Frieza’s energy. And Goku’s.']],
      next: 'end_egg' },
    // ---- PATH C: hunt the hunters ----
    c1: { type: 'fight', name: 'THE LAST HUNT', enemy: ['nx_android17_18', 'nx_android17_future', 'nx_android18_future'], hp: 0.36, atk: 1.45, turnLimit: 14, limitText: 'NOTHING LEFT TO SAVE', final: 1,
      brief: ['Both Androids at full power, no allies and no buffs.', 'Lose in 22 turns and there is no city left to save.'],
      scene: [['nx_android17_future', 'You came looking for us? That’s new.'], ['nx_android18_future', 'Let’s see how long this one lasts.']],
      next: 'end_hunt' },
    // ---- ENDINGS ----
    end_arm: { type: 'ending', id: 'arm', name: 'TWO ARMS, ONE TEACHER', text: 'Gohan keeps his arm and keeps teaching. Trunks reaches Super Saiyan with his master still beside him. The Androids flee, for now.', reward: { coins: 40000, premium: 2, card: 'nx_android18_future' } },
    end_egg: { type: 'ending', id: 'egg', name: 'NO TIME MACHINE FOR CELL', text: 'Cell never reaches the past. The time machine stays in the ruins, and a whole other timeline never learns his name.', reward: { coins: 40000, premium: 2, card: 'nx_android17_future' } },
    end_hunt: { type: 'ending', id: 'hunt', name: 'THE HUNTERS FALL', text: 'For the first time in thirteen years, the rain stops in West City. Nobody knows who to thank.', reward: { coins: 40000, premium: 3, card: 'nx_android17_18' } },
  },
  // clear any FINAL fight without losing a fighter
  trueEnding: { id: 'true', name: 'MASTER AND STUDENT', text: 'Not one fighter fell. Gohan lives, Trunks never has to go back in time alone, and the future finally has a chance.', reward: { premium: 3, card: 'nx_gohan_trunks_whatif' } },
})
CHRONICLES.push({
  id: 'shadow_dragons', s7: true, anime: 'DBGT', era: 'SHADOW DRAGON SAGA · THE PRICE OF EVERY WISH', name: 'SHADOW DRAGONS', title: 'THE LAST WISH', hero: 'nx_goku_pan_whatif', villain: 'nx_omega_shenron', col: '#b45aff', col2: '#2ad6c8', arena: 'buu',
  canon: 'Every wish ever made left negative energy in the Dragon Balls. Seven Shadow Dragons broke free, Syn absorbed the rest to become Omega Shenron, and Goku left with Shenron after the Spirit Bomb, never to be seen again.',
  nodes: {
    start: { type: 'choice', title: 'THE DRAGON BALLS CRACK',
      scene: [
        ['Narrator', 'The sky goes black. Shenron rises from the Dragon Balls, but he is wrong: grey, cracked, laughing.'],
        ['nx_syn_shenron', 'A hundred years of selfish wishes. Did you think the price would never be paid?'],
        ['nx_oceanus_shenron', 'Seven of us now. One for every ball. Run while it’s still funny.'],
        ['nx_goku_pan_whatif', 'Pan, stay close. This one’s gonna be a big one.', 'GOKU'],
        ['Narrator', 'A rift tears open over the crater. Your team drops in beside Goku and Pan.'],
      ],
      choices: [
        { id: 'hunt', tag: 'CANON+', label: 'HUNT THE DRAGONS', desc: 'Track the Shadow Dragons one by one with Goku and Pan. Stop the one-star dragon before he can gather the others.', next: 'a1', art: 'nx_goku_pan_whatif' },
        { id: 'twins', tag: 'DUO', label: 'FIRE AND ICE', desc: 'Eis and Nuova fight as a pair: one freezes you, the other burns you. Beat Eis and Nuova may stand down with honour.', next: 'b1', art: 'nx_nuova_shenron' },
        { id: 'omega', tag: 'HARDEST', label: 'STOP OMEGA', desc: 'Go straight for Syn before he absorbs the Dragon Balls. If you’re too slow, you face Omega Shenron at full power.', next: 'c1', art: 'nx_omega_shenron' },
      ] },
    // ---- PATH A: hunt the dragons ----
    a1: { type: 'fight', name: 'THE PRINCESS’S TRAP', enemy: ['nx_oceanus_shenron', 'nx_eis_shenron'], hp: 0.65, atk: 1.2,
      brief: ['Oceanus heals and buffs Eis from the bench. Knock her out first or the fight drags on.'],
      scene: [['nx_oceanus_shenron', 'Princess Oto needs help! Oh, wait. That was me all along.'], ['nx_eis_shenron', 'Freeze them, sister. I want them to feel it.']],
      next: 'a_ally' },
    a_ally: { type: 'choice', title: 'GOKU AND PAN',
      scene: [['nx_goku_pan_whatif', 'Two down! Pan, you okay back there?', 'GOKU'], ['nx_goku_pan_whatif', 'I’m fine, Grandpa! Let me help them too!', 'PAN'], ['Narrator', 'Choose how Goku and Pan help you.']],
      choices: [
        { id: 'ssj4', tag: 'OFFENSE', label: 'SUPER SAIYAN 4', desc: 'Goku goes all in. Your whole team deals +20% damage.', next: 'a2', youRules: { dmg: 20 }, art: 'nx_goku_pan_whatif' },
        { id: 'pan', tag: 'DEFENSE', label: 'PAN’S GUARD', desc: 'Pan won’t let anyone get hurt. Your team takes 18% less damage.', next: 'a2', youRules: { dr: 18 }, art: 'nx_goku_pan_whatif' },
        { id: 'kame', tag: 'BURST', label: '10x KAMEHAMEHA', desc: 'Start with 60% Ultimate gauge and +15% Special damage.', next: 'a2', youRules: { spec: 15, ultStart: 60 }, art: 'nx_goku_pan_whatif' },
      ] },
    a2: { type: 'fight', name: 'THE ONE-STAR DRAGON', enemy: ['nx_syn_shenron', 'nx_nuova_shenron'], hp: 0.34, atk: 1.25,
      brief: ['Syn steals your Ki every turn. Save it for Specials that land.'],
      scene: [['nx_syn_shenron', 'You beat my siblings. Good. Their Dragon Balls are mine now.'], ['nx_nuova_shenron', 'Brother, this is not honourable.']],
      next: 'a3' },
    a3: { type: 'fight', name: 'OMEGA SHENRON', enemy: ['nx_omega_shenron', 'nx_syn_shenron'], hp: 0.22, atk: 1.2, turnLimit: 15, limitText: 'THE WORLD FREEZES OVER', encounter: 'second-phase', final: 1,
      brief: ['Omega Shenron. Beat him before 24 turns pass.', 'When you first beat him he comes back at 35% HP with a full Ultimate gauge: the Minus Energy Power Ball.'],
      scene: [['nx_omega_shenron', 'All seven Dragon Balls. I am the strongest being in the universe!'], ['nx_goku_pan_whatif', 'Everyone, lend me your energy. One last time.', 'GOKU']],
      next: 'end_omega' },
    // ---- PATH B: fire and ice ----
    b1: { type: 'fight', name: 'FIRE AND ICE', enemy: ['nx_eis_shenron', 'nx_nuova_shenron'], hp: 0.8, atk: 1.25,
      brief: ['Eis and Nuova together. Eis softens you up with Frostbite, Nuova burns through what’s left.'],
      scene: [['nx_eis_shenron', 'You look warm. Let me fix that.'], ['nx_nuova_shenron', 'Eis, enough tricks. Fight them properly.']],
      next: 'b_ally' },
    b_ally: { type: 'choice', title: 'NUOVA KNEELS',
      scene: [['nx_nuova_shenron', 'Eis is down. I won’t fight someone who beat him fairly.'], ['nx_nuova_shenron', 'Syn is next. Let me give you something before you go.']],
      choices: [
        { id: 'sun', tag: 'OFFENSE', label: 'DRAGON SUN', desc: 'Nuova lends you his fire. Your whole team deals +20% damage.', next: 'b2', youRules: { dmg: 20 }, art: 'nx_nuova_shenron' },
        { id: 'honour', tag: 'DEFENSE', label: 'HONOUR GUARD', desc: 'Nuova stands in front of you. Your team takes 18% less damage.', next: 'b2', youRules: { dr: 18 }, art: 'nx_nuova_shenron' },
      ] },
    b2: { type: 'fight', name: 'SYN’S BETRAYAL', enemy: ['nx_syn_shenron', 'nx_oceanus_shenron'], hp: 0.38, atk: 1.35, turnLimit: 14, limitText: 'SYN BECOMES OMEGA', final: 1,
      brief: ['Syn with Oceanus backing him up. Beat him in 22 turns, before he absorbs the Dragon Balls.'],
      scene: [['nx_syn_shenron', 'Nuova, you traitor. I’ll take your ball after I’m done with them.'], ['nx_oceanus_shenron', 'Sorry, big brother. I’m on the winning side.']],
      next: 'end_twins' },
    // ---- PATH C: stop omega ----
    c1: { type: 'fight', name: 'THE RACE TO SYN', enemy: ['nx_syn_shenron', 'nx_oceanus_shenron'], hp: 0.42, atk: 1.3, turnLimit: 10, limitText: 'HE TAKES THE BALLS',
      brief: ['No allies and no buffs. Get through in 16 turns.'],
      scene: [['nx_syn_shenron', 'Too late. I can already feel them.']],
      next: 'c2' },
    c2: { type: 'fight', name: 'OMEGA AT FULL POWER', enemy: ['nx_omega_shenron', 'nx_syn_shenron'], hp: 0.24, atk: 1.15, turnLimit: 14, limitText: 'MINUS ENERGY POWER BALL', encounter: 'second-phase', final: 1,
      brief: ['Omega at full power with Syn beside him. Beat him in 22 turns.', 'When you first beat him he comes back at 35% HP with a full Ultimate gauge.'],
      scene: [['nx_omega_shenron', 'You came to stop me? I already won.']],
      next: 'end_power' },
    // ---- ENDINGS ----
    end_omega: { type: 'ending', id: 'omega', name: 'THE SPIRIT BOMB', text: 'Omega falls to a Spirit Bomb made from the whole universe. Shenron returns clean and grants a final wish. Goku still climbs onto his back and leaves.', reward: { coins: 40000, premium: 2, card: 'nx_omega_shenron' } },
    end_twins: { type: 'ending', id: 'twins', name: 'HONOUR AMONG DRAGONS', text: 'Syn never becomes Omega. Nuova keeps his word, Eis stays frozen in his own ice, and the Dragon Balls go quiet.', reward: { coins: 40000, premium: 2, cards: ['nx_nuova_shenron', 'nx_eis_shenron'] } },
    end_power: { type: 'ending', id: 'power', name: 'THE STRONGEST BEING FALLS', text: 'Omega at full power, beaten without a Spirit Bomb. The one-star ball cracks in half, and Oceanus is the first to run.', reward: { coins: 40000, premium: 3, cards: ['nx_syn_shenron', 'nx_oceanus_shenron'] } },
  },
  // clear any FINAL fight without losing a fighter
  trueEnding: { id: 'true', name: 'THE LAST WISH', text: 'Not one fighter fell. Shenron grants one more wish, and Goku doesn’t have to leave. Pan gets her grandpa back.', reward: { premium: 3, card: 'nx_goku_pan_whatif' } },
}, {
  id: 'majin_war', s7: true, anime: 'DBZ', era: 'MAJIN BUU SAGA · THE CHILDREN’S WAR', name: 'KIDS OF THE MAJIN WAR', title: 'THE FUSION THAT SAVED THE WORLD', hero: 'nx_gotenks_base', villain: 'nx_super_buu', col: '#ff6ab4', col2: '#ffd23a', arena: 'buu',
  canon: 'Babidi woke Majin Buu, Vegeta sold his pride for power, and the world was left to two kids who could barely hold a fusion. Buu turned evil, absorbed the strongest fighters on Earth, and very nearly won.',
  nodes: {
    start: { type: 'choice', title: 'THE WORLD TOURNAMENT ENDS EARLY',
      scene: [
        ['nx_goten_trunks', 'I’m gonna win the junior division! No, I am! Trunks, you can’t just punch me mid-sentence!', 'GOTEN'],
        ['Narrator', 'Then the arena goes quiet. A tiny wizard in a cloak has marked half the fighters with an M.'],
        ['nx_babidi', 'Papapara! Majin Buu will wake today, and this planet will be his playground!'],
        ['nx_trunks_kid_ssj', 'Goten, my dad just… my dad has the mark on his forehead.', 'TRUNKS'],
        ['Narrator', 'A rift tears open over the arena. Your team drops in beside the kids.'],
      ],
      choices: [
        { id: 'ship', tag: 'CANON+', label: 'STORM BABIDI’S SHIP', desc: 'Fight through Babidi’s men and face Majin Vegeta before Buu’s shell finishes filling.', next: 'a1', art: 'nx_majin_vegeta' },
        { id: 'fusion', tag: 'DUO', label: 'BUY TIME FOR THE FUSION', desc: 'Keep Majin Buu busy while Goten and Trunks learn the Fusion Dance. The first try won’t go well.', next: 'b1', art: 'nx_gotenks_fat' },
        { id: 'malice', tag: 'HARDEST', label: 'FACE MALICE ITSELF', desc: 'Skip straight to Super Buu. He absorbs one of your benched fighters mid-fight, and you have to beat him to get them back.', next: 'c1', art: 'nx_super_buu' },
      ] },
    // ---- PATH A: storm the ship ----
    a1: { type: 'fight', name: 'BABIDI’S SHIP', enemy: ['nx_yakon', 'nx_babidi', 'nx_dabura'], hp: 1.2, atk: 1.2,
      brief: ['Babidi’s guards. Yakon goes first, and Dabura waits at the bottom of the ship.'],
      scene: [['nx_babidi', 'Yakon, eat their light! Dabura, make sure nobody reaches the pod!'], ['nx_yakon', 'Hungry… so hungry…']],
      next: 'a2' },
    a2: { type: 'fight', name: 'PRINCE OF PRIDE', enemy: ['nx_majin_vegeta', 'nx_babidi'], hp: 0.75, atk: 1.25,
      brief: ['Majin Vegeta, at full strength. He hits harder the lower his HP gets, so finish him fast.'],
      scene: [['nx_majin_vegeta', 'I let him in. I wanted to be the cruel, heartless Saiyan again. Kakarot first. Then you.'], ['nx_trunks_kid_ssj', 'Dad, stop it! That’s not you!', 'TRUNKS']],
      next: 'a_ally' },
    a_ally: { type: 'choice', title: 'VEGETA’S CHOICE',
      scene: [['nx_majin_vegeta', 'Trunks. Take care of your mother.'], ['Narrator', 'Vegeta flies off toward the creature now waking up outside. The kids want to help you.'], ['nx_goten_trunks', 'We can do it too! Watch!', 'GOTEN']],
      choices: [
        { id: 'buster', tag: 'OFFENSE', label: 'BUSTER CANNON', desc: 'Trunks fires from the side. Your whole team deals +20% damage.', next: 'a3', youRules: { dmg: 20 }, art: 'nx_trunks_kid_ssj' },
        { id: 'playground', tag: 'DEFENSE', label: 'PLAYGROUND RULES', desc: 'Goten and Trunks draw Buu’s eye. Your team takes 18% less damage.', next: 'a3', youRules: { dr: 18 }, art: 'nx_goten_trunks' },
      ] },
    a3: { type: 'fight', name: 'MALICE INCARNATE', enemy: ['nx_super_buu', 'nx_fat_buu'], hp: 1.3, atk: 1.25, encounter: 'absorb', final: 1,
      brief: ['Super Buu. On turn 3 he absorbs one of your benched fighters and gets stronger.', 'Knock him out and they break free.'],
      scene: [['nx_super_buu', 'The fat one was too soft. I’m what’s left when you take the kindness out.'], ['nx_gotenks_base', 'Hey, ugly! The Grim Reaper of Justice is here!', 'GOTENKS']],
      next: 'end_ship' },
    // ---- PATH B: buy time ----
    b1: { type: 'fight', name: 'THE INNOCENT MONSTER', enemy: ['nx_fat_buu', 'nx_babidi'], hp: 1.4, atk: 1.2,
      brief: ['Majin Buu with Babidi still giving the orders. Hold him off while the kids practise.'],
      scene: [['nx_fat_buu', 'Buu play! Buu want candy!'], ['nx_babidi', 'Turn them into chocolate, Buu! All of them!']],
      next: 'b_ally' },
    b_ally: { type: 'choice', title: 'FU-SION… HA!',
      scene: [['nx_gotenks_fat', 'Wait. Why am I… round?', 'GOTENKS'], ['nx_trunks_kid_ssj', 'You put your finger out wrong! Again! Thirty minutes until we can try again!', 'TRUNKS'], ['Narrator', 'The second try works. Gotenks wants to show off. Pick how he helps you.']],
      choices: [
        { id: 'ghosts', tag: 'BURST', label: 'SUPER GHOST KAMIKAZE ATTACK', desc: 'Start with 60% Ultimate gauge and +15% Special damage.', next: 'b2', youRules: { spec: 15, ultStart: 60 }, art: 'nx_gotenks_base' },
        { id: 'donut', tag: 'DEFENSE', label: 'GALACTIC DONUT', desc: 'Gotenks pins Buu down. Your team takes 18% less damage.', next: 'b2', youRules: { dr: 18 }, art: 'nx_gotenks_base' },
      ] },
    b2: { type: 'fight', name: 'HE TOOK GOHAN', enemy: ['nx_super_buu_gohan', 'nx_super_buu'], hp: 0.36, atk: 1.25, encounter: 'absorb', turnLimit: 15, limitText: 'BUU DESTROYS THE EARTH', final: 1,
      brief: ['Super Buu with Gohan absorbed. Beat him in 24 turns.', 'On turn 3 he absorbs one of your benched fighters too. Knock him out to free them.'],
      scene: [['nx_super_buu_gohan', 'Gotenks, Piccolo, Gohan. All of them, inside me. You’re next.'], ['nx_gohan_ultimate', 'Not this time.', 'GOHAN']],
      next: 'end_fusion' },
    // ---- PATH C: face malice ----
    c1: { type: 'fight', name: 'MALICE UNLEASHED', enemy: ['nx_super_buu', 'nx_fat_buu'], hp: 1.2, atk: 1.3, encounter: 'absorb', turnLimit: 10, limitText: 'HE TAKES GOTENKS',
      brief: ['No allies and no buffs. On turn 3 Super Buu absorbs one of your benched fighters. Beat him in 16 turns.'],
      scene: [['nx_super_buu', 'Let me guess. Another fusion? I’ll just eat that one too.']],
      next: 'c2' },
    c2: { type: 'fight', name: 'THE ABSORBED', enemy: ['nx_super_buu_gohan', 'nx_buuhan_absorbed'], hp: 0.3, atk: 1.2, encounter: 'absorb', turnLimit: 14, limitText: 'THE EARTH EXPLODES', final: 1,
      brief: ['Both of Buu’s absorbed forms back to back. Beat them in 22 turns.', 'He absorbs a benched fighter again. Knock him out to free them.'],
      scene: [['nx_buuhan_absorbed', 'Gohan’s mind, Piccolo’s tricks. I’ve never felt so clever.'], ['nx_vegito_super', 'Then you’ll feel it when I take them back.', 'VEGITO']],
      next: 'end_malice' },
    // ---- ENDINGS ----
    end_ship: { type: 'ending', id: 'ship', name: 'THE PRINCE COMES HOME', text: 'Vegeta never has to blow himself up. Babidi’s mark fades, Super Buu falls to a team that should never have been there, and Trunks gets to keep his dad.', reward: { coins: 40000, premium: 2 } },
    end_fusion: { type: 'ending', id: 'fusion', name: 'GRIM REAPER OF JUSTICE', text: 'Gotenks holds long enough. Gohan breaks out of Buu himself, and two kids who couldn’t do a dance right end up saving the planet.', reward: { coins: 40000, premium: 2 } },
    end_malice: { type: 'ending', id: 'malice', name: 'NOTHING LEFT TO ABSORB', text: 'Super Buu is beaten twice, everyone he took is pulled back out, and the Earth never explodes. Kid Buu never gets to be born.', reward: { coins: 40000, premium: 3 } },
  },
  // clear any FINAL fight without losing a fighter
  trueEnding: { id: 'true', name: 'THE KIDS SAVE THE WORLD', text: 'Not one fighter fell, not even the ones Buu swallowed. Goten and Trunks fuse one more time, just to show off, and for once nobody tells them off.', reward: { premium: 3, card: 'nx_gotenks_base' } },
})
// ---- CHRISTMAS 2026 side event (free): every ending pays Santa Goku. Hidden after `ends`. ----
CHRONICLES.push({
  id: 'xmas_sack', s7: true, event: 'CHRISTMAS EVENT', ends: '2027-01-02T00:00:00Z', anime: 'DB', era: 'CHRISTMAS EVENT · FREE · ENDS 2 JAN', name: 'THE STOLEN SACK', title: 'SAVE CHRISTMAS, WIN SANTA GOKU', hero: 'nx_goku_santa', villain: 'nx_frieza_golden_hell', col: '#ff3a3a', col2: '#7dffb0', arena: 'saiyan',
  canon: 'Goku borrowed a Santa suit and a sack of Senzu presents to deliver across the Earth. Golden Frieza, fresh out of Hell and in a foul mood, decided nobody gets a Christmas this year.',
  nodes: {
    start: { type: 'choice', title: 'THE SACK IS GONE',
      scene: [
        ['nx_goku_santa', 'Ho ho ho! Okay, Chi-Chi said one present per house, and NO eating the Senzu beans. Got it.', 'SANTA GOKU'],
        ['Narrator', 'A golden streak tears across the sky. When the dust settles, the sack is gone.'],
        ['nx_frieza_golden_hell', 'Christmas? How quaint. I spent a year in Hell listening to angels sing. Now it is your turn to suffer.'],
        ['nx_goku_santa', 'Aw, come on, Frieza! Those are for the kids!', 'SANTA GOKU'],
        ['Narrator', 'The presents split two ways. Pick which trail your team follows.'],
      ],
      choices: [
        { id: 'ginyu', tag: 'EASY', label: 'CHASE THE GINYU FORCE', desc: 'Frieza handed half the sack to his elite squad. They are posing on a rooftop with it.', next: 'a1', art: 'nx_ginyu_force' },
        { id: 'cooler', tag: 'HARDER', label: 'FOLLOW THE BIG BROTHER', desc: 'Cooler took the other half to prove he is the better Frieza. He brought friends.', next: 'b1', art: 'nx_cooler' },
      ] },
    a1: { type: 'fight', name: 'THE NAUGHTY LIST', enemy: ['nx_ginyu_force', 'nx_frieza_1st'], hp: 0.8, atk: 0.9,
      brief: ['The Ginyu Force and Frieza’s first form. A warm-up for the holidays.'],
      scene: [['nx_ginyu_force', 'Recoome! Burter! Jeice! Guldo! And I am Ginyu! Together we are… the Christmas Force!'], ['nx_goku_santa', 'That’s not even a thing!', 'SANTA GOKU']],
      next: 'a2' },
    a2: { type: 'fight', name: 'A GOLDEN GRINCH', enemy: ['nx_frieza_golden_hell', 'nx_frieza_100'], hp: 0.9, atk: 1.0, final: 1,
      brief: ['Golden Frieza with the stolen sack. Win to bring the presents home.'],
      scene: [['nx_frieza_golden_hell', 'You want the sack? Then take it from me.'], ['nx_goku_santa', 'Deal. Then you’re getting coal.', 'SANTA GOKU']],
      next: 'end_sack' },
    b1: { type: 'fight', name: 'SIBLING RIVALRY', enemy: ['nx_turles', 'nx_cooler'], hp: 1.0, atk: 1.05,
      brief: ['Turles and Cooler guard the other half of the presents.'],
      scene: [['nx_cooler', 'My little brother steals a sack. I steal Christmas. You see the difference.']],
      next: 'b2' },
    b2: { type: 'fight', name: 'METAL CHRISTMAS', enemy: ['nx_metal_cooler', 'nx_frieza_golden_hell'], hp: 1.0, atk: 1.1, final: 1,
      brief: ['Metal Cooler and Golden Frieza team up. Win to bring the presents home.'],
      scene: [['nx_frieza_golden_hell', 'Fine, brother. Just this once.'], ['nx_goku_santa', 'Two Friezas for Christmas. Lucky me!', 'SANTA GOKU']],
      next: 'end_cooler' },
    end_sack: { type: 'ending', id: 'sack', name: 'PRESENTS DELIVERED', text: 'Frieza flies off without the sack, muttering about Hell being warmer. Every house on Earth gets its present, and Goku only eats three Senzu beans.', reward: { coins: 25000, premium: 1, card: 'nx_goku_santa' } },
    end_cooler: { type: 'ending', id: 'cooler', name: 'A FAMILY CHRISTMAS', text: 'Both brothers are sent packing. Goku makes it home just in time for dinner, and Chi-Chi lets him keep the hat.', reward: { coins: 30000, premium: 2, card: 'nx_goku_santa' } },
  },
  trueEnding: { id: 'true', name: 'NOBODY GOT COAL', text: 'Not one fighter fell. Even Frieza finds a small present on his doorstep. He destroys it, but he was smiling.', reward: { coins: 20000, premium: 3 } },
})
CHRONICLES.push({
  id: 'saiyan_moon', s7: true, anime: 'DBZ', era: 'SAIYAN SAGA · THE PRINCE ARRIVES', name: 'FULL MOON', title: 'THE PRINCE’S TAIL', hero: 'nx_vegeta_saiyan', villain: 'nx_great_ape_vegeta', col: '#ff3a4a', col2: '#6a8cff', arena: 'saiyan',
  canon: 'Vegeta lands on Earth, loses Nappa, and makes an artificial moon to become a Great Ape. Yajirobe cuts his tail and a broken Vegeta crawls back to his pod.',
  nodes: {
    start: { type: 'choice', title: 'THE WASTELAND',
      scene: [
        ['Narrator', 'Two pods crater the wasteland. The Saiyan prince has come for the Dragon Balls, and nothing on Earth can read his power level.'],
        ['nx_vegeta_saiyan', 'Nappa, the Saibamen. Let’s see what this planet’s heroes are worth.'],
        ['nx_nappa', 'Hah! They’ll be lucky to last a minute, Vegeta.'],
        ['nx_piccolo_saiyan', 'Goku is still hours away. We hold this ground, or there won’t be a planet for him to come back to.'],
        ['Narrator', 'Your team steps out of the rift between the Saiyans and the Z Fighters.'],
        ['nx_vegeta_saiyan', 'More of you? Good. I was starting to get bored.'],
      ],
      choices: [
        { id: 'hold', tag: 'CANON+', label: 'HOLD THE LINE', desc: 'Fight the invasion the way it happened. Survive the Saibamen and Nappa, then face the prince, and whatever the moon makes of him.', next: 'a1', art: 'nx_piccolo_saiyan' },
        { id: 'tail', tag: 'COUNTDOWN', label: 'CUT THE TAIL', desc: 'Get to Vegeta before he throws his Power Ball into the sky. The clock never stops.', next: 'b1', art: 'nx_vegeta_saiyan' },
        { id: 'moon', tag: 'HARDEST', label: 'UNDER THE FULL MOON', desc: 'Let him transform. Fight the Great Ape at full strength, with the prince’s pride behind every hit.', next: 'c1', art: 'nx_great_ape_vegeta' },
      ] },
    // ---- PATH A: Hold the line ----
    a1: { type: 'fight', name: 'THE SAIBAMEN', enemy: ['nx_saibamen', 'nx_nappa', 'nx_saibamen'], hp: 1.8, atk: 1.3,
      brief: ['Saibamen grab and self-destruct. Clear them fast before Nappa joins in.'],
      scene: [['nx_nappa', 'Plant ’em, Vegeta! Let the little guys have some fun first!'], ['nx_piccolo_saiyan', 'Don’t let them get close. Ask Yamcha how that goes.']],
      next: 'a_ally' },
    a_ally: { type: 'choice', title: 'GOKU ARRIVES',
      scene: [['Narrator', 'A golden cloud cuts across the sky. Goku lands, and Nappa’s grin slips for the first time.'], ['nx_goku_saiyan', 'Sorry I’m late. I’ll take it from here. You guys rest.'], ['nx_vegeta_saiyan', 'Kakarot. So the low-class warrior finally shows up.'], ['Narrator', 'Choose how the Z Fighters help before the prince steps in.']],
      choices: [
        { id: 'kaioken', tag: 'OFFENSE', label: 'KAIOKEN TIMES THREE', desc: 'Goku pushes past his limit beside you. Your whole team deals +20% damage.', next: 'a2', youRules: { dmg: 20 }, art: 'nx_goku_saiyan' },
        { id: 'mentor', tag: 'DEFENSE', label: 'PICCOLO’S SACRIFICE', desc: 'Piccolo takes the blast meant for you. Your team takes 18% less damage.', next: 'a2', youRules: { dr: 18 }, art: 'nx_piccolo_saiyan' },
        { id: 'genki', tag: 'BURST', label: 'SPIRIT BOMB READY', desc: 'The planet lends its energy. Start with 60% Ultimate gauge and +15% Special damage.', next: 'a2', youRules: { spec: 15, ultStart: 60 }, art: 'nx_gohan_kid' },
      ] },
    a2: { type: 'fight', name: 'THE PRINCE OF ALL SAIYANS', enemy: ['nx_vegeta_saiyan', 'nx_great_ape_vegeta', 'nx_nappa'], hp: 0.85, atk: 1.65, turnLimit: 16, limitText: 'THE MOON NEVER SETS', fury: 1, final: 1,
      brief: ['Vegeta, then the Great Ape, then whatever is left of Nappa. Beat them in 16 turns.', 'When your first fighter falls, your team gets Saiyan Fury: +25% damage and no colour disadvantage.'],
      scene: [['nx_vegeta_saiyan', 'Look up. I don’t need your moon. I make my own.'], ['Narrator', 'A ball of light rises over the wasteland. His eyes go red.']],
      next: 'end_hold' },
    // ---- PATH B: Cut the tail ----
    b1: { type: 'fight', name: 'NAPPA’S WALL', enemy: ['nx_nappa', 'nx_saibamen'], hp: 1.4, atk: 1.4, turnLimit: 10, limitText: 'THE POWER BALL RISES',
      brief: ['Break through Nappa in 10 turns, before Vegeta charges his Power Ball.'],
      scene: [['nx_nappa', 'You wanna get to Vegeta? You gotta go through me first!']],
      next: 'b2' },
    b2: { type: 'fight', name: 'THE TAIL', enemy: ['nx_vegeta_saiyan', 'nx_nappa'], hp: 1.15, atk: 1.6, turnLimit: 12, limitText: 'THE MOON IS UP', encounter: 'second-phase', final: 1,
      brief: ['The prince himself. You have 12 turns before the Power Ball goes up.', 'When you first beat Vegeta he comes back at 35% HP with a full Ultimate gauge.'],
      scene: [['nx_vegeta_saiyan', 'You think you can touch my tail? I’ll tear yours off first.'], ['Narrator', 'Yajirobe is hiding behind a rock with a sword. He just needs one opening.']],
      next: 'end_tail' },
    // ---- PATH C: Under the full moon ----
    c1: { type: 'fight', name: 'GREAT APE', enemy: ['nx_great_ape_vegeta', 'nx_vegeta_saiyan'], hp: 1.3, atk: 1.75, turnLimit: 14, limitText: 'EARTH IS CRUSHED', final: 1,
      brief: ['The Great Ape at full strength, with the prince’s pride behind it. No allies and no buffs.', 'Earth falls after 14 turns.'],
      scene: [['nx_great_ape_vegeta', 'HAHAHA! Run, insects! Run while you still can!'], ['Narrator', 'Each step shakes the wasteland. There is no tail to cut tonight.']],
      next: 'end_moon' },
    // ---- ENDINGS ----
    end_hold: { type: 'ending', id: 'hold', name: 'THE PRINCE RETREATS', text: 'The Great Ape falls. Vegeta crawls to his pod, swearing he will be back stronger. Goku lets him go, and nobody understands why yet.', reward: { coins: 40000, premium: 2, card: 'nx_piccolo_saiyan' } },
    end_tail: { type: 'ending', id: 'tail', name: 'NO MOON TONIGHT', text: 'The Power Ball never leaves his hand. Yajirobe’s sword finds the tail, and the prince is just a prince. He has never been this angry.', reward: { coins: 45000, premium: 2, card: 'nx_nappa' } },
    end_moon: { type: 'ending', id: 'moon', name: 'GIANT SLAYERS', text: 'You beat the Great Ape on its own terms. Vegeta shrinks back down in the crater, breathing hard, and for once he has nothing to say.', reward: { coins: 50000, premium: 3, card: 'nx_gohan_kid' } },
  },
  // clear any FINAL fight without losing a fighter
  trueEnding: { id: 'true', name: 'THE TAIL NEVER FELL', text: 'Not one fighter fell. In this timeline nobody ever cut his tail, and the prince learned to change at will. Under any moon, on any planet.', reward: { premium: 3, card: 'nx_vegeta_ape_whatif' } },
})
export const BOSS_AB = {
  deathball: { name: 'DEATH BALL', warn: '⚠ DEATH BALL INCOMING · GUARD!' },
  tbb: { name: 'TAILED BEAST BOMB', warn: '⚠ TAILED BEAST BOMB · BENCH TARGETED!' },
  kamui: { name: 'KAMUI', warn: '⚠ KAMUI INCOMING · GUARD OR LOSE A TURN!' },
  illusion: { name: 'KYŌKA SUIGETSU', warn: '⚠ KYŌKA SUIGETSU · GUARD OR LOSE 3 ENERGY!' },
  beastrage: { name: 'BEAST RAGE', warn: '⚠ BEAST RAGE · VETTO IS GETTING STRONGER!' },
  quirksteal: { name: 'STOLEN QUIRK', warn: '⚠ STOLEN QUIRK · GUARD OR LOSE 40% ULTIMATE!' },
  solarkame: { name: 'SOLAR KAMEHAMEHA', warn: '⚠ SOLAR KAMEHAMEHA · GUARD!' },
  possess: { name: 'POSSESSION', warn: '⚠ POSSESSION · GUARD OR LOSE 3 ENERGY!' },
  adolla: { name: 'ADOLLA LINK', warn: '⚠ ADOLLA LINK · GUARD OR LOSE 3 ENERGY!' },
  shrine: { name: 'MALEVOLENT SHRINE', warn: '⚠ MALEVOLENT SHRINE · GUARD!' },
  deathnote: { name: 'WRITE THE NAME', warn: '⚠ A NAME IS BEING WRITTEN · GUARD!' },
  futuresight: { name: 'FUTURE SIGHT', warn: '⚠ FUTURE SIGHT · GUARD OR LOSE YOUR TURN!' },
  enchant: { name: 'UNIVERSE ONE', warn: '⚠ UNIVERSE ONE · GUARD OR BE DRAINED!' },
  dragonroar: { name: 'DRAGON ROAR', warn: '⚠ DRAGON ROAR · GUARD!' },
  gmax: { name: 'G-MAX WILDFIRE', warn: '⚠ G-MAX WILDFIRE · GUARD OR BURN!' },
  powerimpact: { name: 'POWER IMPACT', warn: '⚠ POWER IMPACT · GUARD!' },
  magma: { name: 'MAGMA FIST', warn: '⚠ MAGMA FIST · GUARD OR YOUR TEAM BURNS!' },
  demonback: { name: 'DEMON BACK', warn: '⚠ DEMON BACK · THE OGRE IGNORES GUARD!' },
}
export const COMING = [

]
export const chronById = id => CHRONICLES.find(c => c.id === id)
export const ENDING_COUNT = c => Object.values(c.nodes).filter(n => n.type === 'ending').length + (c.trueEnding ? 1 : 0)

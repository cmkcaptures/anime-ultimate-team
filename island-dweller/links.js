import { people } from './roster.js?v=6b24797b'
// Team-ups: the right people in one crew, fighting or on the bench, give your whole crew something extra. Only your side gets them.
// must = has to be one of them. in = who counts, steps = [how many are needed, stats as multipliers, what it says, st = Stamina at the start, sh = shield for the first fighter, weak = enemy Defence lost]
export const LINKS = [
  { id: 'eastblue', n: 'East Blue crew', in: ['luffy1', 'zoro1', 'nami1', 'usopp1', 'sanji1'], steps: [[3, { pow: .03 }, '3% more Power'], [4, { pow: .05 }, '5% more Power'], [5, { pow: .08, st: 1 }, '8% more Power, and you start with 1 extra Stamina']] },
  { id: 'trio', n: 'Monster trio', in: ['luffy1', 'zoro1', 'sanji1'], steps: [[3, { spd: .05, tec: .05 }, '5% more Speed and Technique']] },
  { id: 'villains', n: 'Old villains of East Blue', in: ['buggy1', 'kuro1', 'krieg1', 'arlong1'], steps: [[2, { pow: .03 }, '3% more Power'], [3, { pow: .05 }, '5% more Power'], [4, { pow: .08, weak: .08 }, '8% more Power, and enemies start with 8% less Defence']] },
  { id: 'family', n: 'Three generations', in: ['garp1', 'dragon1', 'luffy1'], steps: [[2, { def: .04 }, '4% more Defence'], [3, { def: .08, sh: .15 }, '8% more Defence, and your first fighter starts with a shield']] },
  { id: 'brothers', n: 'Sworn brothers', in: ['luffy1', 'ace1'], steps: [[2, { pow: .05, spd: .03 }, '5% more Power and 3% more Speed']] },
  { id: 'sons', n: 'Whitebeard Pirates', in: ['whitebeard1', 'marco1', 'ace1'], steps: [[2, { dmg: .1 }, '10% more damage'], [3, { dmg: .18 }, '18% more damage']] },
  { id: 'seasons', n: 'Sons of the Sea', in: ['jinbe1', 'ace1', 'luffy1'], steps: [[2, { cut: .05 }, 'Your crew takes 5% less damage'], [3, { cut: .08 }, 'Your crew takes 8% less damage']] },
  { id: 'baroque', n: 'Baroque Works', in: ['crocodile1', 'robin1', 'bonclay1'], steps: [[2, { tec: .05, weak: .05 }, '5% more Technique, and enemies start with 5% less Defence'], [3, { tec: .07, pow: .04, weak: .06 }, '7% more Technique, 4% more Power, and enemies start with 6% less Defence']] },
  { id: 'jail', n: 'Great escape', in: ['luffy1', 'buggy1', 'crocodile1', 'bonclay1', 'jinbe1'], steps: [[2, { spd: .04 }, '4% more Speed'], [3, { spd: .05, pow: .05 }, '5% more Speed and Power'], [4, { spd: .06, pow: .07, sh: .1 }, '6% more Speed, 7% more Power, and your first fighter starts with a shield']] },
  { id: 'old', n: 'The old guard', in: ['garp1', 'sengoku1', 'whitebeard1'], steps: [[2, { cut: .05 }, 'Your crew takes 5% less damage'], [3, { cut: .08, dmg: .05 }, 'Your crew takes 8% less damage and does 5% more']] },
  { id: 'army', n: 'The Revolutionary Army', in: ['dragon1', 'ivankov1', 'kuma1'], steps: [[2, { tec: .05, def: .03 }, '5% more Technique and 3% more Defence'], [3, { tec: .06, def: .04, dmg: .06 }, '6% more Technique, 4% more Defence and 6% more damage']] },
  { id: 'level6', n: 'Straight out of hell', in: ['luffy1', 'jinbe1', 'ivankov1', 'buggy1', 'crocodile1'], steps: [[3, { dmg: .05 }, '5% more damage'], [5, { dmg: .1 }, '10% more damage']] },
  { id: 'warden', n: 'Wardens of Impel Down', in: ['magellan1', 'shiryu1'], steps: [[2, { def: .06, tec: .05 }, '6% more Defence and 5% more Technique']] },
  { id: 'swan', n: 'Friends to the end', in: ['bonclay1', 'luffy1'], steps: [[2, { def: .05, spd: .03 }, '5% more Defence and 3% more Speed']] },
  { id: 'desert', n: 'Friends of Alabasta', must: 'vivi1', in: ['vivi1', 'luffy1', 'zoro1', 'sanji1', 'nami1', 'usopp1', 'chopper1', 'robin1'], steps: [[4, { def: .06, sh: .1 }, '6% more Defence, and your first fighter starts with a shield']] },
  { id: 'cp9', n: 'CP9', in: ['lucci1', 'kaku1'], steps: [[2, { pow: .05, spd: .04 }, '5% more Power and 4% more Speed']] },
  { id: 'rescue', n: 'Enies Lobby rescue', must: 'franky1', in: ['franky1', 'luffy1', 'robin1', 'usopp1', 'zoro1', 'sanji1', 'nami1', 'chopper1'], steps: [[3, { pow: .04 }, '4% more Power'], [5, { pow: .07, sh: .1 }, '7% more Power, and your first fighter starts with a shield']] },
  { id: 'lesson', n: 'The Admiral and the child', in: ['aokiji1', 'robin1'], steps: [[2, { def: .05, tec: .05 }, '5% more Defence and Technique']] },
  { id: 'worst', n: 'The Worst Generation', in: ['law1', 'hawkins1', 'killer1', 'luffy1', 'zoro1', 'kid1', 'bonney1', 'drake1', 'apoo1', 'urouge1', 'bege1', 'blackbeard1'], steps: [[2, { pow: .03 }, '3% more Power'], [3, { pow: .05 }, '5% more Power'], [4, { pow: .07, spd: .04 }, '7% more Power and 4% more Speed'], [6, { pow: .09, spd: .05, dmg: .06 }, '9% more Power, 5% more Speed and 6% more damage']] },
  { id: 'oro', n: 'The Pirate King\'s crew', in: ['rayleigh1', 'shanks1', 'buggy1'], steps: [[2, { tec: .06, cut: .03 }, '6% more Technique, and your crew takes 3% less damage'], [3, { tec: .08, cut: .05, dmg: .05 }, '8% more Technique, 5% less damage taken and 5% more done']] },
  { id: 'hat', n: 'The straw hat', in: ['shanks1', 'luffy1', 'rayleigh1'], steps: [[2, { pow: .05, spd: .03 }, '5% more Power and 3% more Speed'], [3, { pow: .07, spd: .04, sh: .1 }, '7% more Power, 4% more Speed, and your first fighter starts with a shield']] },
  { id: 'emperors', n: 'Emperors of the Sea', in: ['whitebeard1', 'shanks1', 'blackbeard1'], steps: [[2, { dmg: .06 }, '6% more damage'], [3, { dmg: .12 }, '12% more damage']] },
  { id: 'kidcrew', n: 'Kid Pirates', in: ['kid1', 'killer1'], steps: [[2, { pow: .05, spd: .03 }, '5% more Power and 3% more Speed']] },
  { id: 'rivals', n: 'Old duels', in: ['shanks1', 'mihawk1'], steps: [[2, { tec: .06, pow: .03 }, '6% more Technique and 3% more Power']] },
  { id: 'warlords', n: 'Warlords of the Sea', in: ['moria1', 'hancock1', 'kuma1', 'mihawk1', 'crocodile1', 'blackbeard1', 'jinbe1'], steps: [[2, { pow: .03, def: .03 }, '3% more Power and Defence'], [3, { pow: .06, def: .05 }, '6% more Power and 5% more Defence']] },
  { id: 'admirals', n: 'Absolute Justice', in: ['kizaru1', 'aokiji1', 'akainu1', 'sengoku1'], steps: [[2, { spd: .05, def: .04 }, '5% more Speed and 4% more Defence'], [3, { spd: .05, def: .05, dmg: .06 }, '5% more Speed and Defence, and 6% more damage'], [4, { spd: .06, def: .06, dmg: .1 }, '6% more Speed and Defence, and 10% more damage']] },
  { id: 'smitten', n: 'Love is a hurricane', in: ['hancock1', 'luffy1'], steps: [[2, { pow: .05, tec: .04 }, '5% more Power and 4% more Technique']] },
  { id: 'encore', n: 'One more song', must: 'brook1', in: ['brook1', 'luffy1', 'zoro1', 'nami1', 'usopp1', 'sanji1', 'chopper1', 'robin1', 'franky1'], steps: [[3, { spd: .04 }, '4% more Speed'], [5, { spd: .06, pow: .05 }, '6% more Speed and 5% more Power']] },
  { id: 'teach', n: 'An old grudge', in: ['ace1', 'blackbeard1'], steps: [[2, { pow: .06 }, '6% more Power. They are not enjoying this']] },
  { id: 'nature', n: 'Forces of nature', in: ['enel1', 'ace1', 'crocodile1', 'smoker1', 'aokiji1', 'kizaru1'], steps: [[2, { pow: .04 }, '4% more Power'], [3, { pow: .07, spd: .03 }, '7% more Power and 3% more Speed']] },
  { id: 'swords', n: 'The promise', in: ['mihawk1', 'zoro1'], steps: [[2, { tec: .08, pow: .03 }, '8% more Technique and 3% more Power']] },
  { id: 'pupil', n: 'Teacher and pupil', in: ['garp1', 'koby1'], steps: [[2, { spd: .06 }, '6% more Speed']] },
  { id: 'friends', n: 'First friends', in: ['luffy1', 'koby1'], steps: [[2, { spd: .03, def: .03 }, '3% more Speed and Defence']] },
  { id: 'harbour', n: 'Loguetown patrol', in: ['smoker1', 'koby1'], steps: [[2, { def: .04 }, '4% more Defence']] },
  { id: 'kitchen', n: 'First served', in: ['sanji1', 'nami1'], steps: [[2, { tec: .04 }, '4% more Technique']] }]
// every team-up with how far this crew has got: have = who is in, now = the step reached, next = the step after it
export const links = cards => LINKS.map(L => { const ks = cards.flatMap(k => k ? people(k) : []), have = L.in.filter(k => ks.includes(k)), i = L.steps.filter(s => have.length >= s[0] && (!L.must || have.includes(L.must))).length; return { ...L, have, now: L.steps[i - 1] || null, next: L.steps[i] || null } })
export const linked = ks => links(ks).filter(L => L.now)

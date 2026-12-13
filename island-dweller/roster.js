// Every card in the game. Cards, Crew and Shop all read this one list.
// { k: 'luffy1', name: 'Luffy', side: 'Pirates' | 'Marines' | 'Revolutionaries', rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Supreme' }
// The images are cards/<k>.webp?v=6b1f0192 and cards/s_<k>.webp?v=6b1f0192, made by bake.html. The old 23 are in old/.
export const CARDS = [
  { k: 'whitebeard1', name: 'Whitebeard', side: 'Pirates', rarity: 'Supreme', color: 'purple' },
  { k: 'ace2', name: 'Ace, Fire Fist', side: 'Pirates', rarity: 'Supreme', color: 'red' },
  { k: 'akainu1', name: 'Akainu', side: 'Marines', rarity: 'Legendary', color: 'red' },
  { k: 'brothers1', name: 'Ace and Luffy', side: 'Pirates', rarity: 'Legendary', color: 'yellow' },
  { k: 'ace1', name: 'Ace', side: 'Pirates', rarity: 'Legendary', color: 'red' },
  { k: 'enel1', name: 'Enel', side: 'Pirates', rarity: 'Legendary', color: 'yellow' },
  { k: 'luffy2', name: 'Luffy, Gear 2', side: 'Pirates', rarity: 'Legendary', color: 'blue' },
  { k: 'lucci1', name: 'Rob Lucci', side: 'Marines', rarity: 'Legendary', color: 'purple' },
  { k: 'zoro2', name: 'Zoro, Nothing Happened', side: 'Pirates', rarity: 'Legendary', color: 'green' },
  { k: 'blackbeard1', name: 'Blackbeard', side: 'Pirates', rarity: 'Legendary', color: 'purple' },
  { k: 'kizaru1', name: 'Kizaru', side: 'Marines', rarity: 'Legendary', color: 'yellow' },
  { k: 'law1', name: 'Trafalgar Law', side: 'Pirates', rarity: 'Legendary', color: 'blue' },
  { k: 'hancock1', name: 'Boa Hancock', side: 'Pirates', rarity: 'Legendary', color: 'red' },
  { k: 'moria1', name: 'Gecko Moria', side: 'Pirates', rarity: 'Legendary', color: 'purple' },
  { k: 'hawkins1', name: 'Basil Hawkins', side: 'Pirates', rarity: 'Legendary', color: 'yellow' },
  { k: 'luffy3', name: 'Luffy, Not Yet', side: 'Pirates', rarity: 'Legendary', color: 'yellow' },
  { k: 'magellan1', name: 'Magellan', side: 'Marines', rarity: 'Legendary', color: 'purple' },
  { k: 'mihawk1', name: 'Mihawk', side: 'Pirates', rarity: 'Legendary', color: 'green' },
  { k: 'robin1', name: 'Robin', side: 'Pirates', rarity: 'Epic', color: 'purple' },
  { k: 'crocodile1', name: 'Crocodile', side: 'Pirates', rarity: 'Epic', color: 'yellow' },
  { k: 'arlong1', name: 'Arlong', side: 'Pirates', rarity: 'Epic', color: 'blue' },
  { k: 'dragon1', name: 'Dragon', side: 'Revolutionaries', rarity: 'Epic', color: 'purple' },
  { k: 'robin2', name: 'Robin, Enies Lobby', side: 'Pirates', rarity: 'Epic', color: 'red' },
  { k: 'aokiji1', name: 'Aokiji', side: 'Marines', rarity: 'Epic', color: 'blue' },
  { k: 'kuma1', name: 'Kuma', side: 'Pirates', rarity: 'Epic', color: 'blue' },
  { k: 'brook1', name: 'Brook', side: 'Pirates', rarity: 'Epic', color: 'blue' },
  { k: 'sengoku1', name: 'Sengoku', side: 'Marines', rarity: 'Epic', color: 'yellow' },
  { k: 'garp2', name: 'Garp, Torn', side: 'Marines', rarity: 'Epic', color: 'blue' },
  { k: 'marco1', name: 'Marco', side: 'Pirates', rarity: 'Epic', color: 'blue' },
  { k: 'jinbe1', name: 'Jinbe', side: 'Pirates', rarity: 'Epic', color: 'red' },
  { k: 'shiryu1', name: 'Shiryu', side: 'Marines', rarity: 'Epic', color: 'red' },
  { k: 'bonclay1', name: 'Bon Clay', side: 'Pirates', rarity: 'Epic', color: 'blue' },
  { k: 'buggy2', name: 'Buggy, Jailbreak', side: 'Pirates', rarity: 'Epic', color: 'green' },
  { k: 'garp1', name: 'Garp', side: 'Marines', rarity: 'Epic', color: 'red' },
  { k: 'luffy1', name: 'Luffy', side: 'Pirates', rarity: 'Epic', color: 'red' },
  { k: 'chopper1', name: 'Chopper', side: 'Pirates', rarity: 'Rare', color: 'green' },
  { k: 'sanji1', name: 'Sanji', side: 'Pirates', rarity: 'Rare', color: 'yellow' },
  { k: 'zoro1', name: 'Zoro', side: 'Pirates', rarity: 'Rare', color: 'green' },
  { k: 'franky1', name: 'Franky', side: 'Pirates', rarity: 'Rare', color: 'purple' },
  { k: 'kaku1', name: 'Kaku', side: 'Marines', rarity: 'Rare', color: 'green' },
  { k: 'ivankov1', name: 'Ivankov', side: 'Revolutionaries', rarity: 'Rare', color: 'purple' },
  { k: 'killer1', name: 'Killer', side: 'Pirates', rarity: 'Rare', color: 'red' },
  { k: 'smoker1', name: 'Smoker', side: 'Marines', rarity: 'Rare', color: 'blue' },
  { k: 'kuro1', name: 'Kuro', side: 'Pirates', rarity: 'Rare', color: 'purple' },
  { k: 'buggy1', name: 'Buggy', side: 'Pirates', rarity: 'Rare', color: 'yellow' },
  { k: 'krieg1', name: 'Don Krieg', side: 'Pirates', rarity: 'Rare', color: 'red' },
  { k: 'koby1', name: 'Koby', side: 'Marines', rarity: 'Common', color: 'purple' },
  { k: 'vivi1', name: 'Vivi', side: 'Pirates', rarity: 'Common', color: 'blue' },
  { k: 'nami1', name: 'Nami', side: 'Pirates', rarity: 'Common', color: 'yellow' },
  { k: 'sogeking1', name: 'Sogeking', side: 'Pirates', rarity: 'Common', color: 'yellow' },
  { k: 'usopp1', name: 'Usopp', side: 'Pirates', rarity: 'Common', color: 'green' }]
// { top: 'luffy', art: 'luffy', title: '', text: '', color: '#e0452f', pos: '50% 30%', say: '' }
// leave top out for a general banner where nobody is featured
export const BANNERS = [{ top: 'akainu1', art: 'akainu1', title: 'Absolute Justice', text: 'At least half of the Legendaries in here are Akainu.', color: '#ff4a1c', pos: '50% 12%', say: 'He leaned on the counter. I no longer have a counter.' },
  { top: 'brothers1', art: 'brothers1', title: 'My Little Brother', text: 'At least half of the Legendaries in here are Ace and Luffy.', color: '#ffc22a', pos: '50% 32%', say: 'They paid with one meal and ate nine.' },
  { top: 'whitebeard1', art: 'whitebeard1', title: 'The Strongest Man', text: 'Half of the Supremes in here are Whitebeard, and one is guaranteed within 100 recruits.', color: '#a76bff', pos: '50% 34%', say: 'The shelves are shaking. He is only breathing.' },
  { top: 'ace2', art: 'ace2', title: 'Fire Fist', text: 'Half of the Supremes in here are Ace, and one is guaranteed within 100 recruits.', color: '#ff6a1c', pos: '50% 42%', say: 'Mind the awnings. Mind the rug. Mind ME!' },
  { top: 'magellan1', art: 'magellan1', title: 'Impel Down', text: 'At least half of the Legendaries in here are Magellan.', color: '#c04dff', pos: '50% 14%', say: 'He asked for the bathroom. That was four hours ago.' },
  { top: 'luffy3', art: 'luffy3', title: 'Not Yet', text: 'At least half of the Legendaries in here are this Luffy.', color: '#ffb02a', pos: '50% 24%', say: 'I watched him get knocked out twice. He paid both times.' },
  { top: 'moria1', art: 'moria1', title: 'Thriller Bark', text: 'At least half of the Legendaries in here are Gecko Moria.', color: '#b06bff', pos: '50% 32%', say: 'Count your shadow on the way out. Count it twice.' },
  { top: 'zoro2', art: 'zoro2', title: 'Nothing Happened', text: 'At least half of the Legendaries in here are this Zoro.', color: '#4dff9a', pos: '50% 40%', say: 'He says he is fine. He is standing in a puddle.' },
  { top: 'law1', art: 'law1', title: 'The Worst Generation', text: 'At least half of the Legendaries in here are Trafalgar Law.', color: '#ffd34a', pos: '50% 14%', say: 'He asked for my heart. I thought it was a chat-up line.' },
  { top: 'hawkins1', art: 'hawkins1', title: 'The Magician', text: 'At least half of the Legendaries in here are Basil Hawkins.', color: '#d76bff', pos: '50% 76%', say: 'He read my cards. I am closing early today.' },
  { top: 'kizaru1', art: 'kizaru1', title: 'Light Speed', text: 'At least half of the Legendaries in here are Kizaru.', color: '#ffe14a', pos: '50% 36%', say: 'He was behind you. Now he is behind me.' },
  { top: 'hancock1', art: 'hancock1', title: 'Pirate Empress', text: 'At least half of the Legendaries in here are Boa Hancock.', color: '#ff7ac8', pos: '50% 14%', say: 'My last three customers are in the garden. As statues.' },
  { top: 'blackbeard1', art: 'blackbeard1', title: 'Darkness', text: 'At least half of the Legendaries in here are Blackbeard.', color: '#8f5bff', pos: '50% 26%', say: 'Do not let him near the pies.' },
  { top: 'lucci1', art: 'lucci1', title: 'Dark Justice', text: 'At least half of the Legendaries in here are Rob Lucci.', color: '#c08bff', pos: '50% 16%', say: 'The pigeon did all the talking. I do not like it.' },
  { top: 'enel1', art: 'enel1', title: 'God of Skypiea', text: 'At least half of the Legendaries in here are Enel.', color: '#5fdcff', pos: '50% 16%', say: 'He calls himself a god. He still pays full price.' },
  { top: 'luffy2', art: 'luffy2', title: 'Gear Second', text: 'At least half of the Legendaries in here are Gear 2 Luffy.', color: '#ff6a7a', pos: '50% 18%', say: 'Why is he steaming? Is he cooked?' },
  { art: 'grandline.jpg', title: 'Set sail', text: 'Every card in the game is in here.', color: '#f0b95a', pos: '50% 60%', say: 'Everyone is in there somewhere.' }]
export const RANKS = ['Supreme', 'Legendary', 'Epic', 'Rare', 'Common']
// cards that are the same person: a crew can only hold one of them, and either one counts for team-ups
const SAME = { luffy2: 'luffy1', sogeking1: 'usopp1', robin2: 'robin1', zoro2: 'zoro1', ace2: 'ace1', luffy3: 'luffy1', buggy2: 'buggy1', garp2: 'garp1' }
// the brothers are two people on one card: they block both, and count as both
export const person = k => SAME[k] || k, people = k => k === 'brothers1' ? ['ace1', 'luffy1'] : [person(k)], same = (a, b) => people(a).some(p => people(b).includes(p))
// a transformation is not a card of its own: it borrows everything else from the card it belongs to
export const FORM = { amaru1: { k: 'amaru1', of: 'enel1', name: 'Amaru' }, leopard1: { k: 'leopard1', of: 'lucci1', name: 'Lucci, Leopard' } }
export const card = k => FORM[k] ? { ...CARDS.find(c => c.k === FORM[k].of), ...FORM[k] } : CARDS.find(c => c.k === k)
export const ofRank = r => CARDS.filter(c => c.rarity === r).map(c => c.k)

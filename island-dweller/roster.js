// Every card in the game. Cards, Crew and Shop all read this one list.
// { k: 'luffy1', name: 'Luffy', side: 'Pirates' | 'Marines' | 'Revolutionaries', rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Supreme' }
// The images are cards/<k>.webp?v=6b1e1959 and cards/s_<k>.webp?v=6b1e1959, made by bake.html. The old 23 are in old/.
export const CARDS = [
  { k: 'ace1', name: 'Ace', side: 'Pirates', rarity: 'Legendary', color: 'red' },
  { k: 'enel1', name: 'Enel', side: 'Pirates', rarity: 'Legendary', color: 'yellow' },
  { k: 'luffy2', name: 'Luffy, Gear 2', side: 'Pirates', rarity: 'Legendary', color: 'blue' },
  { k: 'mihawk1', name: 'Mihawk', side: 'Pirates', rarity: 'Legendary', color: 'green' },
  { k: 'robin1', name: 'Robin', side: 'Pirates', rarity: 'Epic', color: 'purple' },
  { k: 'crocodile1', name: 'Crocodile', side: 'Pirates', rarity: 'Epic', color: 'yellow' },
  { k: 'arlong1', name: 'Arlong', side: 'Pirates', rarity: 'Epic', color: 'blue' },
  { k: 'dragon1', name: 'Dragon', side: 'Revolutionaries', rarity: 'Epic', color: 'purple' },
  { k: 'garp1', name: 'Garp', side: 'Marines', rarity: 'Epic', color: 'red' },
  { k: 'luffy1', name: 'Luffy', side: 'Pirates', rarity: 'Epic', color: 'red' },
  { k: 'chopper1', name: 'Chopper', side: 'Pirates', rarity: 'Rare', color: 'green' },
  { k: 'sanji1', name: 'Sanji', side: 'Pirates', rarity: 'Rare', color: 'yellow' },
  { k: 'zoro1', name: 'Zoro', side: 'Pirates', rarity: 'Rare', color: 'green' },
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
export const BANNERS = [{ top: 'enel1', art: 'enel1', title: 'God of Skypiea', text: 'At least half of the Legendaries in here are Enel.', color: '#5fdcff', pos: '50% 16%', say: 'He calls himself a god. He still pays full price.' },
  { top: 'luffy2', art: 'luffy2', title: 'Gear Second', text: 'At least half of the Legendaries in here are Gear 2 Luffy.', color: '#ff6a7a', pos: '50% 18%', say: 'Why is he steaming? Is he cooked?' },
  { art: 'grandline.jpg', title: 'Set sail', text: 'Every card in the game is in here.', color: '#f0b95a', pos: '50% 60%', say: 'Everyone is in there somewhere.' }]
export const RANKS = ['Supreme', 'Legendary', 'Epic', 'Rare', 'Common']
// cards that are the same person: a crew can only hold one of them, and either one counts for team-ups
const SAME = { luffy2: 'luffy1', sogeking1: 'usopp1' }
export const person = k => SAME[k] || k
// a transformation is not a card of its own: it borrows everything else from the card it belongs to
export const FORM = { amaru1: { k: 'amaru1', of: 'enel1', name: 'Amaru' } }
export const card = k => FORM[k] ? { ...CARDS.find(c => c.k === FORM[k].of), ...FORM[k] } : CARDS.find(c => c.k === k)
export const ofRank = r => CARDS.filter(c => c.rarity === r).map(c => c.k)

// Every card in the game. Cards, Crew and Shop all read this one list.
// { k: 'luffy1', name: 'Luffy', side: 'Pirates' | 'Marines' | 'Revolutionaries', rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Supreme' }
// The images are cards/<k>.webp?v=6b1ca257 and cards/s_<k>.webp?v=6b1ca257, made by bake.html. The old 23 are in old/.
export const CARDS = [
  { k: 'ace1', name: 'Ace', side: 'Pirates', rarity: 'Legendary', color: 'red' },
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
  { k: 'usopp1', name: 'Usopp', side: 'Pirates', rarity: 'Common', color: 'green' }]
// { top: 'luffy', art: 'luffy', title: '', text: '', color: '#e0452f', pos: '50% 30%', say: '' }
// leave top out for a general banner where nobody is featured
export const BANNERS = [{ art: 'grandline.jpg', title: 'Set sail', text: 'Every card in the game is in here.', color: '#f0b95a', pos: '50% 60%', say: 'Everyone is in there somewhere.' }]
export const RANKS = ['Supreme', 'Legendary', 'Epic', 'Rare', 'Common']
export const card = k => CARDS.find(c => c.k === k)
export const ofRank = r => CARDS.filter(c => c.rarity === r).map(c => c.k)

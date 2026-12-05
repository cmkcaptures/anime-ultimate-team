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
export const S7_ARCS = []

export const S7_ARCS_KEY = 'aut-next-arcs-v1'
export function arcProgress() { try { return JSON.parse(localStorage.getItem(S7_ARCS_KEY)) || {} } catch { return {} } }
export function clearChapter(arcId, i) {
  const p = arcProgress(); p[arcId] = Math.max(p[arcId] || 0, i + 1)
  try { localStorage.setItem(S7_ARCS_KEY, JSON.stringify(p)) } catch { }
  return p
}

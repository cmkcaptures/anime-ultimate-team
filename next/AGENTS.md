# AUT Next

This folder is the separate PvE rebuild at /anime-ultimate-team/next/.
Follow the repository AGENTS.md and read next/HANDOFF.md before editing.
Keep code and player state within this folder. Link to ../ for original AUT reference.
Use aut-next-* for any browser storage. This prototype does not use Firebase or the original collection/save.
Keep new CSS/JS imports versioned through next/index.html. Run root node tools/check.js and syntax-check nested modules before pushing.

Approved rules
- Choose three different fighters from six options, first selected is leader. One active per team.
- Alternating player/enemy turns. A turn has NO attack limit: attack as many times as Energy allows, then End Turn. Chance-based dodge per incoming hit. Guard requires an explicit character kit.
- Shared Energy starts at 4, max 8. Gain 3 at the start of each later turn (leftover carries over). Strike costs 1 Energy +15% gauge. Special costs 3 Energy +25% gauge. Ultimate costs 5 Energy + 100% gauge, max once per turn. Combo: each consecutive attack in the same turn deals +5% more (resets each turn). Enemies use the same rules. (Locked by Micke 3 Dec 2026; numbers in engine.js RULES, tune there.)
- Each damaging hit grants 10% gauge, max 20% per enemy turn. Benched fighters retain gauge.
- Free switch at any point in your turn, once per turn. Outgoing unit sits out the NEXT TWO FULL player turns, then is selectable. Forced KO replacement bypasses cooldown and keeps the player's next attack.
- Multi-hit attacks stop on target KO. All three enemies must be KO'd to win.
- Transform conditions are kit-specific. Transformation preserves HP percentage and gauge, keeps attack available and persists through switching.
- Leader and auras use selected three only. Bench support requires explicit kit text.
- Use the current AUT stat scale, fresh baseline enemy balance. Numbers are flat test damage targets in this prototype, without original game's damage formula.

Approved kits
- Natsu: 5,100 HP; Strike 500 / Special 900 / Ultimate 1,650. All landed attacks Burn 125 for two enemy turns, refresh duration. Landed Special/Ultimate heals 5% max HP. Burn immunity. At three attacking turns may enter E.N.D. for Strike 550 / Special 1,000 / Ultimate 1,950 / Burn 175. Leader gives selected Fairy Tail allies +5% HP. Original Rainbow Ultimate name is Crimson Lotus: Fire Dragon's Fist, E.N.D. uses Flames of Destruction.
- UI Goku: 4,500 HP; Strike 450 / Special 800 / Ultimate 1,700. 40% dodge per hit, first dodge per enemy turn grants 10% gauge. Special boosts dodge to 60% for next enemy turn. Starts UI, no transformation. Leader pending.
- Gogeta, Luffy, Boruto, Gon are clearly marked practice kits. Their final kits are not approved yet.

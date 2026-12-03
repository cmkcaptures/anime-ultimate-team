const fs=require('fs'),path=require('path'),os=require('os'),assert=require('assert/strict');
(async()=>{
const root=process.cwd(),dir=fs.mkdtempSync(path.join(os.tmpdir(),'aut-pve-engine-'));
fs.cpSync(path.join(root,'js'),path.join(dir,'js'),{recursive:true});fs.writeFileSync(path.join(dir,'package.json'),'{"type":"module"}');
fs.appendFileSync(path.join(dir,'js/battle.js'),'\nexport const QA={fighter,newSide,playArt,ultimate,switchFighter,nextAlive,planTurn,hit,refill,artCost,applyLeader,applyAuras,applyLinks,passives};');
global.window={};global.innerWidth=1365;global.addEventListener=()=>{};global.document={fonts:{load:async()=>[]}};global.localStorage={getItem:()=>null};
const mod=await import('file://'+path.join(dir,'js/battle.js'));const q=mod.QA;
const rules=await import('file://'+path.join(dir,'js/pve-turns.js'));
const cards=JSON.parse(fs.readFileSync('cards-list.json'));const kitSnapshot=JSON.stringify(cards);
function sim(a,b){const B={you:q.newSide(a),ai:q.newSide(b),turn:1};rules.installTurnSide(B.you,true);rules.installTurnSide(B.ai);B.you.pveTurns=1;q.refill(B.you);q.refill(B.ai);return B;}
const base=cards.find(c=>c.id==='goku_base');
const gear=await import('file://'+path.join(dir,'js/gear.js'));const hpGear=Object.keys(gear.GEAR_BASES).find(k=>gear.GEAR_BASES[k].main==='hp'&&!gear.GEAR_BASES[k].only);const equipped=gear.applyGear(base,[{b:hpGear,lvl:5,subs:[{k:'dmg',v:10}]}]);assert.ok(q.fighter(equipped).max>q.fighter(base).max);assert.ok(equipped.pas.e.dmg>=(base.pas.e.dmg||0)+10);

let B=sim([base,base,base],[base,base,base]);assert.equal(B.you.ki,3);let e=q.playArt(B,'you',0);assert.ok(e);assert.equal(B.you.pveActed,true);assert.equal(B.you.ki,4);assert.equal(B.you.gauge,20);assert.equal(B.ai.gauge,10);assert.equal(q.playArt(B,'you',0),null);assert.equal(q.ultimate(B,'you'),null);
rules.beginTurnSide(B.you);q.refill(B.you);B.you.ki=6;B.you.gauge=100;e=q.ultimate(B,'you');assert.ok(e);assert.equal(B.you.ki,2);assert.equal(q.playArt(B,'you',0),null);
B=sim([base,base,base],[base,base,base]);B.you.gauge=65;q.switchFighter(B,'you',1);B.you.switched=true;assert.equal(B.you.gauge,0);assert.equal(B.you.team[0].pveGauge,65);assert.equal(B.you.team[0].pveReturnAt,4);for(let i=2;i<=3;i++){rules.beginTurnSide(B.you);assert.equal(rules.canTurnSwitch(B.you,0),false)}rules.beginTurnSide(B.you);assert.equal(rules.canTurnSwitch(B.you,0),true);B.you.team[1].ko=true;assert.equal(rules.canTurnSwitch(B.you,0,true),true);
B=sim([base],[base]);for(let i=0;i<5;i++)rules.damageTurnGauge(B.you,B.you.team[0],{dmg:1});assert.equal(B.you.gauge,20);B.you.ki=100;assert.equal(B.you.ki,6);B.you.ki=-10;assert.equal(B.you.ki,0);
B=sim([base,base,base],[base]);B.you.team.forEach((f,i)=>{f.pveSourceIndex=[5,1,3][i];f.hp=f.max/2});assert.deepEqual(rules.preserveRunHp(B.you,[1,1,0,1,0,1]),[1,.5,0,.5,0,.5]);
B=sim([base],[base]);B.you.deck={senzu:1};delete B.you.pveItems;q.refill(B.you);assert.ok(B.you.hand.includes('senzu'));q.playArt(B,'you',B.you.hand.indexOf('senzu'));rules.beginTurnSide(B.you);q.refill(B.you);assert.ok(!B.you.hand.includes('senzu'));assert.ok(!B.you.hand.includes('guard'));
let actions=0;for(const card of cards){
 for(const art of ['strike','blast','special','ultimate']){
  B=sim([card,base,base],[base,base,base]);B.you.ki=6;B.you.gauge=100;B.you.rngS=42;B.ai.rngS=42;
  try {e=art==='ultimate'?q.ultimate(B,'you'):q.playArt(B,'you',B.you.hand.indexOf(art));assert.ok(e,card.id+' '+art);for(const side of [B.you,B.ai])for(const f of side.team)for(const field of ['hp','max','pwr','ki','def'])assert.ok(Number.isFinite(f[field]),card.id+' '+art+' '+field);assert.ok(B.you.ki>=0&&B.you.ki<=6);assert.ok(B.you.gauge>=0&&B.you.gauge<=100);actions++;}
  catch(err){throw new Error(card.id+' '+art+': '+err.stack)}
 }
 B=sim([card,base,base],[base,base,base]);B.you.ki=6;B.you.gauge=100;const evs=q.planTurn(B,5,'you');assert.ok(evs.filter(e=>!e.swap&&e.move!=='TAG ASSIST').length<=1,card.id+' AI extra action');
}
assert.equal(JSON.stringify(cards),kitSnapshot,'Stored kit data was mutated');
B=sim([base],[base]);const baseHP=B.ai.team[0].max;B.ai.team[0].max*=100;B.ai.team[0].hp=B.ai.team[0].max;rules.baselineTurnEnemies(B.ai,{boss:100,boost:30});assert.equal(B.ai.team[0].max,Math.round(baseHP*2));assert.equal(B.ai.campaignDamage,1);
console.log(JSON.stringify({cards:cards.length,actions,checks:['one-action budget','personal gauge','two-full-turn cooldown','forced entry','energy caps','damage gauge cap','item quantities','saved HP slot mapping','AI one action','all current kit actions finite','raw kit data unchanged','fixed boss baseline','gear HP and passive bonuses']},null,2));
fs.rmSync(dir,{recursive:true,force:true});
})().catch(e=>{console.error(e);process.exitCode=1});

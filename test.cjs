const assert=require("node:assert/strict"),C=require("./combat.js");
const s=C.demo(),q=C.order(s);assert.equal(q.length,5);assert.equal(q[0].init,19);
assert.equal(C.start(s),"start");assert.equal(s.round,1);assert.equal(s.active,q[0].id);
C.addEffect(q[0],"stunned",1);C.addEffect(q[0],"sleep",2);C.addEffect(q[0],"prone",null);
for(let i=0;i<q.length;i++)C.next(s);
assert.equal(s.round,2);assert.equal(s.active,q[0].id);assert.equal(q[0].effects.length,2);assert.equal(q[0].effects.find(e=>e.key==="sleep").remaining,1);
for(let i=0;i<q.length;i++)C.next(s);
assert.equal(s.round,3);assert.equal(q[0].effects.length,1);assert.equal(q[0].effects[0].remaining,null);
const t=C.token("Test",{hidden:true,max:40,hp:9});assert.equal(C.health(t,true).text,"25%");assert.equal(C.health(t,true).color,"low");assert.equal(C.health(t,false).text,"9 / 40");
C.set(t,"hp",80);assert.equal(t.hp,40);C.set(t,"max",5);assert.equal(t.hp,5);C.set(t,"init",0);assert.equal(t.init,0);C.set(t,"init","");assert.equal(t.init,null);t.mod=3;assert.equal(C.roll(t,()=>.999),23);
C.set(q[0],"init",null);assert.equal(C.reconcile(s),"turn");assert.notEqual(s.active,q[0].id);
for(const t of s.tokens)C.set(t,"init",null);assert.equal(C.reconcile(s),"end");assert.equal(s.running,false);assert.equal(C.start(s),null);
console.log("PASS: ordering, rounds, expiry, permanent effects, HP masking, bounds, roll, reserve, end");
const x=C.token("Temp",{max:25,hp:20,temp:8,tempRounds:2,init:5});
C.damage(x,6);assert.equal(x.hp,20);assert.equal(x.temp,2);C.damage(x,5);assert.equal(x.temp,0);assert.equal(x.hp,17);assert.equal(x.tempRounds,null);
C.heal(x,100);assert.equal(x.hp,25);C.set(x,"temp",12);assert.equal(x.hp,25);assert.equal(x.temp,12);C.set(x,"tempRounds",1);const ss={tokens:[x],running:false,round:0,active:null};C.start(ss);C.next(ss);assert.equal(x.temp,0);
C.set(x,"name","Мира");assert.equal(x.name,"Мира");
console.log("PASS: damage absorbs temporary HP first, heal cap, timed temp HP, rename");

assert.equal(C.effects.filter(e=>e[2]==="condition").length,15);
assert.equal(C.effects.filter(e=>e[2]==="extra").length,6);
assert(C.effects.find(e=>e[0]==="charmed")[3]);assert.equal(C.effects.find(e=>e[0]==="blinded")[3],false);
const q3=C.demo();assert(q3.tokens.every(t=>!("team" in t)));assert.equal(q3.tokens.filter(t=>t.hidden).length,2);
const migrated=C.migrate({version:2,tokens:[{team:"enemy",hidden:true,effects:[]}]});assert.equal(migrated.version,3);assert.equal(migrated.tokens[0].hidden,true);assert(!("team" in migrated.tokens[0]));
const fs=require("node:fs"),path=require("node:path");
for(const name of ["StartFIGHT.mp3","EndFIGHT.mp3","ChanceROUND.mp3"]){const b=fs.readFileSync(path.join(__dirname,"assets",name));assert(b.length>10000);assert(b.toString("ascii",0,3)==="ID3"||b[0]===255);console.log(name,b.length)}
console.log("PASS: status groups, visual aura flags, neutral tokens, migration, MP3 files");

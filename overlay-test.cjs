const assert=require("node:assert/strict");
const fs=require("node:fs"),vm=require("node:vm");
const C=require("./combat.js"),M=require("./scene-model.cjs");
let uid=0,role="GM",items=[],local=[],added=[],deleted=[],frames=[],onFrame=null;
function builder(type,initial={}){
 const data={id:"overlay-"+(++uid),type,position:{x:0,y:0},scale:{x:1,y:1},visible:true,metadata:{},...initial};
 const proxy=new Proxy({}, {get(_,k){if(k==="build")return ()=>structuredClone(data);return value=>{
 if(k==="plainText")data.text={...data.text,plainText:value};
 else if(["width","height","fontSize","fontWeight","fillColor","fontFamily","textType","padding","textAlign","textAlignVertical"].includes(k))data.text={...data.text,[k]:value};
 else data[k]=value;return proxy}}});return proxy;
}
const OBR={onReady(){},scene:{isReady:async()=>true,items:{getItems:async()=>structuredClone(items),getItemBounds:async()=>({center:{x:100,y:100},min:{x:50,y:50},max:{x:150,y:150}})},grid:{getDpi:async()=>100},getMetadata:async()=>({}),local:{
 getItems:async()=>structuredClone(local),
 addItems:async list=>{added.push(...list.map(x=>x.id));local.push(...structuredClone(list))},
 deleteItems:async ids=>{deleted.push(...ids);local=local.filter(x=>!ids.includes(x.id))},
 updateItems:async(ids,fn)=>{const target=local.filter(i=>ids.includes(i.id));fn(target);const f=target.find(i=>i.metadata[M.LABEL].key==="hp-fill");if(f){frames.push({id:f.id,scale:f.scale.x,visible:f.visible});if(onFrame)onFrame(f);}}
}},player:{getRole:async()=>role},action:{setBadgeText:async()=>{}}};
let clock=0;
const context=vm.createContext({OBR,M,window:{Combat:C},buildImage:(image,grid)=>builder("IMAGE",{image,grid}),buildText:()=>builder("TEXT"),URL,location:{href:"https://example.invalid/background.html"},console,performance:{now:()=>clock},setTimeout:(fn,ms)=>{if(fn.name!=="sync"){clock+=ms||18;queueMicrotask(fn)}return 1},clearTimeout(){}});
vm.runInContext(fs.readFileSync("background.js","utf8").replace(/^import .*;\r?\n/gm,"")+"\nglobalThis.syncNow=sync;globalThis.scheduleNow=schedule",context);
const run=()=>context.syncNow();
const lookup=key=>local.find(x=>x.metadata[M.LABEL].key===key);
function setToken(t){items=[{id:"a",type:"IMAGE",layer:"CHARACTER",name:"Hero",visible:true,position:{x:100,y:100},scale:{x:1,y:1},rotation:0,metadata:{[M.ITEM]:M.itemData(t)}}]}
(async()=>{
 const t=C.token("Hero");t.id="a";t.max=40;t.hp=40;t.ac=17;setToken(t);await run();
 assert.equal(local.length,4);const base=lookup("hp-frame").id,fill=lookup("hp-fill").id,txt=lookup("hp-label").id;
 assert.equal(lookup("hp-fill").scale.x,1);assert.equal(lookup("hp-label").text.plainText,"40 / 40");
 added=[];deleted=[];frames=[];C.damage(t,30);setToken(t);await run();
 assert.equal(added.length,0);assert.equal(deleted.length,0);assert.equal(lookup("hp-frame").id,base);assert.equal(lookup("hp-fill").id,fill);assert.equal(lookup("hp-label").id,txt);
 assert.equal(lookup("hp-label").text.plainText,"10 / 40");assert.equal(lookup("hp-fill").scale.x,.25);
 assert(frames.length>3&&frames.every((f,i)=>f.id===fill&&(!i||f.scale<=frames[i-1].scale+1e-9)));
 assert(lookup("hp-fill").image.url.includes("fill-low"));
 frames=[];C.heal(t,10);setToken(t);await run();assert.equal(lookup("hp-fill").scale.x,.5);assert(frames.length>3&&frames.every((f,i)=>!i||f.scale>=frames[i-1].scale-1e-9));
 C.damage(t,20);setToken(t);await run();assert.equal(lookup("hp-fill").visible,false);assert.equal(lookup("hp-frame").id,base);assert.equal(lookup("hp-label").text.plainText,"0 / 40");
 C.heal(t,1);setToken(t);await run();assert.equal(lookup("hp-fill").visible,true);assert.equal(lookup("hp-label").text.plainText,"1 / 40");
 C.heal(t,39);setToken(t);await run();
 frames=[];C.damage(t,20);setToken(t);onFrame=()=>{if(frames.length===4){onFrame=null;C.damage(t,10);setToken(t);context.scheduleNow()}};await run();
 const interrupted=lookup("hp-fill").scale.x;assert(interrupted>.5&&interrupted<1);frames=[];await run();assert.equal(lookup("hp-fill").scale.x,.25);assert.equal(lookup("hp-fill").id,fill);assert(frames.every((f,i)=>!i||f.scale<=frames[i-1].scale+1e-9));
 t.temp=11;setToken(t);await run();assert.equal(lookup("temp").text.plainText,"+11 ВРЕМ. ХП");assert(lookup("temp-bg"));assert.equal(lookup("hp-frame").id,base);
 role="PLAYER";t.hidden=true;setToken(t);await run();assert.equal(lookup("hp-label").text.plainText,"25%");assert.equal(lookup("ac-label").text.plainText,C.armor(t,true));assert.equal(lookup("temp").text.plainText,"ВРЕМ. ХП");
 frames=[];C.damage(t,1);setToken(t);await run();assert.equal(frames.length,0);
 t.temp=0;setToken(t);await run();assert(!lookup("temp")&&!lookup("temp-bg"));assert.equal(lookup("hp-frame").id,base);
 items=[];await run();assert.equal(local.length,0);
 console.log("PASS: native overlay retains IDs during HP animation, damage/heal/zero, shield masking, temp badge, cleanup");
})().catch(e=>{console.error(e);process.exitCode=1});

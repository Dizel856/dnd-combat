const assert=require("node:assert/strict"),F=require("./roster-focus.js");
const set=(...ids)=>new Set(ids);
assert.equal(F.target(set(),set("d")),"d");
assert.equal(F.target(set("d"),set("d")),null);
assert.equal(F.target(set("a","b"),set("b","a")),null);
assert.equal(F.target(set("a"),set("a","r")),"r");
assert.equal(F.target(set("a","b"),set("b")),"b");
assert.equal(F.target(set("a","b","c"),set("b","c")),null);
assert.equal(F.target(set("a"),set()),null);
let calls=[];
const roster={clientHeight:300,clientTop:0,scrollTop:400,scrollHeight:2000,getBoundingClientRect:()=>({top:200}),querySelectorAll:()=>[
 {dataset:{row:"visible"},getBoundingClientRect:()=>({top:250,bottom:450,height:200})},
 {dataset:{row:"below"},getBoundingClientRect:()=>({top:900,bottom:1100,height:200})},
 {dataset:{row:"above"},getBoundingClientRect:()=>({top:-100,bottom:100,height:200})},
 {dataset:{row:"large"},getBoundingClientRect:()=>({top:700,bottom:1100,height:400})},
 {dataset:{row:"bottom"},getBoundingClientRect:()=>({top:2000,bottom:2200,height:200})}
],scrollTo:opts=>calls.push(opts)};
assert.equal(F.reveal(roster,"visible"),true);assert.equal(calls.length,0);
assert.equal(F.reveal(roster,"missing"),false);
assert.equal(F.reveal(roster,"below"),true);assert.deepEqual(calls.pop(),{top:1050,behavior:"smooth"});
F.reveal(roster,"above",true);assert.deepEqual(calls.pop(),{top:50,behavior:"instant"});
F.reveal(roster,"large");assert.deepEqual(calls.pop(),{top:890,behavior:"smooth"});
F.reveal(roster,"bottom");assert.deepEqual(calls.pop(),{top:1700,behavior:"smooth"});
roster.clientHeight=0;assert.equal(F.reveal(roster,"below"),false);
console.log("PASS: map selection navigation, unchanged/reordered selection, multi-selection, visible/offscreen/large cards and reduced motion");

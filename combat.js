(function(root,factory){const api=factory();if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.Combat=api})(globalThis,function(){
const effects=[
["blinded","Ослеплён","condition",false],["charmed","Очарован","condition",true],["deafened","Оглох","condition",false],["frightened","Испуган","condition",false],["grappled","Схвачен","condition",false],["incapacitated","Недееспособен","condition",false],["invisible","Невидим","condition",true],["paralyzed","Парализован","condition",false],["petrified","Окаменел","condition",true],["poisoned","Отравлен","condition",false],["prone","Сбит с ног","condition",false],["restrained","Опутан","condition",false],["stunned","Оглушён","condition",true],["unconscious","Без сознания","condition",false],["exhaustion","Истощение","condition",false],
["burning","Горит","extra",true],["bleeding","Кровотечение","extra",true],["sleep","Сон","extra",false],["illusion","Иллюзия","extra",true],["concentration","Концентрация","extra",false],["frozen","Заморожен","extra",true]];const uid=()=>globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const n=(v,d=0)=>Number.isFinite(Number(v))?Math.trunc(Number(v)):d;
const token=(name,extra={})=>({id:uid(),name,max:20,hp:20,temp:0,tempRounds:null,ac:14,init:null,mod:0,hidden:false,effects:[],x:50,y:50,...extra});
function demo(){return {version:3,round:0,active:null,running:false,sound:true,tokens:[
token("Эйрин",{max:36,hp:29,ac:16,init:19,mod:3,x:23,y:30}),
token("Бранн",{max:48,hp:41,ac:18,init:12,mod:1,x:21,y:62}),
token("Мира",{max:28,hp:28,ac:13,init:15,mod:2,x:41,y:42}),
token("Капитан орков",{hidden:true,max:45,hp:24,ac:15,init:17,mod:1,x:69,y:27}),
token("Гоблин",{hidden:true,max:12,hp:3,ac:13,init:8,mod:2,x:75,y:65,effects:[{id:uid(),key:"burning",remaining:2}]}),
token("Страж",{max:22,hp:22,ac:16,x:48,y:78})
]}}
function migrate(s){if(!s||![2,3].includes(s.version)||!Array.isArray(s.tokens))return null;s.version=3;for(const t of s.tokens){delete t.team;t.hidden=!!t.hidden;t.effects=Array.isArray(t.effects)?t.effects:[];}return s}
const order=s=>s.tokens.filter(t=>t.init!==null&&Number.isFinite(t.init)).sort((a,b)=>b.init-a.init||b.mod-a.mod||s.tokens.indexOf(a)-s.tokens.indexOf(b));
const find=(s,id)=>s.tokens.find(t=>t.id===id);
function set(t,k,v){if(k==="max"){t.max=clamp(n(v,1),1,9999);t.hp=clamp(t.hp,0,t.max)}else if(k==="hp")t.hp=clamp(n(v),0,t.max);else if(k==="temp"){t.temp=clamp(n(v),0,9999);if(t.temp===0)t.tempRounds=null}else if(k==="tempRounds"){t.tempRounds=v===""||v===null?null:clamp(n(v,1),1,99);if(!t.temp)t.tempRounds=null}else if(k==="ac")t.ac=clamp(n(v),0,99);else if(k==="init")t.init=v===""||v===null?null:clamp(n(v),-99,999);else if(k==="mod")t.mod=clamp(n(v),-99,99);else if(k==="hidden")t.hidden=!!v;else if(k==="name")t.name=String(v).trim().slice(0,80)||"Без имени";}
function tick(s){for(const t of s.tokens.filter(t=>t.init!==null)){t.effects=t.effects.map(e=>({...e,remaining:e.remaining===null?null:e.remaining-1})).filter(e=>e.remaining===null||e.remaining>0);if(t.tempRounds!==null&&t.tempRounds!==undefined){t.tempRounds--;if(t.tempRounds<=0){t.temp=0;t.tempRounds=null}}}}
function start(s){const q=order(s);if(!q.length)return null;s.running=true;s.round=1;s.active=q[0].id;return "start"}
function end(s){s.running=false;s.round=0;s.active=null;return "end"}
function next(s){if(!s.running)return null;const q=order(s);if(!q.length)return end(s);const i=q.findIndex(t=>t.id===s.active);if(i<0){s.active=q[0].id;return "turn"}if(i===q.length-1){s.round++;tick(s);s.active=q[0].id;return "round"}s.active=q[i+1].id;return "turn"}
function reconcile(s){if(!s.running)return null;const q=order(s);if(!q.length)return end(s);if(!q.some(t=>t.id===s.active)){s.active=q[0].id;return "turn"}return null}
function roll(t,rng=Math.random){t.init=1+Math.floor(rng()*20)+t.mod;return t.init}
function addEffect(t,key,remaining,label){if(!effects.some(e=>e[0]===key)&&key!=="custom")return;const existing=t.effects.find(e=>e.key===key&&(key!=="custom"||e.label===label));const r=remaining===null?null:clamp(n(remaining,1),1,99);if(existing)existing.remaining=r;else t.effects.push({id:uid(),key,remaining:r,label})}
function damage(t,amount){let v=clamp(n(amount),0,9999);const absorbed=Math.min(t.temp||0,v);t.temp=(t.temp||0)-absorbed;if(!t.temp)t.tempRounds=null;set(t,"hp",t.hp-(v-absorbed));return {absorbed,damage:v-absorbed}} function heal(t,amount){const before=t.hp;set(t,"hp",t.hp+clamp(n(amount),0,9999));return t.hp-before} function health(t,player=false){const raw=clamp(t.hp/t.max,0,1);const value=player&&t.hidden?(raw===0?0:Math.ceil(raw*4)/4):raw;return {percent:value*100,color:raw===0?"dead":(player&&t.hidden?value:raw)<=.25?"low":(player&&t.hidden?value:raw)<=.5?"mid":"high",text:player&&t.hidden?Math.round(value*100)+"%":t.hp+" / "+t.max}}
function armor(t,player=false){return player&&t.hidden?"—":String(t.ac)} function cueVolume(kind){return ({start:.20,round:.32,end:.32})[kind]??0}
return {armor,cueVolume,effects,uid,token,demo,migrate,order,find,set,start,end,next,reconcile,roll,addEffect,damage,heal,health}
});



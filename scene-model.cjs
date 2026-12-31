const ITEM="com.dizel856.dnd-combat/token",SCENE="com.dizel856.dnd-combat/battle",LABEL="com.dizel856.dnd-combat/label";
const eligible=i=>i.type==="IMAGE"&&i.layer==="CHARACTER";
function blank(){return {version:3,tokens:[],running:false,round:0,active:null,sound:true}}
function readToken(C,i){const data=i.metadata?.[ITEM]?.data||{};return {...C.token(i.name||"Токен"),...data,id:i.id,x:50,y:50}}
function readState(C,items,meta,selection=[],role="GM"){const data=meta?.[SCENE]||{},s={...blank(),...data,tokens:items.filter(i=>eligible(i)&&(role==="GM"?(i.metadata?.[ITEM]||selection.includes(i.id)):(i.visible!==false&&i.metadata?.[ITEM]))).map(i=>readToken(C,i))};if(role==="GM")C.reconcile(s);return s}
function itemData(t){const {id,x,y,...data}=t;return {version:1,data}}
function sceneData(s){return {version:3,running:!!s.running,round:s.round||0,active:s.active||null}}
function delta(before,after){const map=new Map(before.tokens.map(t=>[t.id,JSON.stringify(itemData(t))]));return after.tokens.filter(t=>map.get(t.id)!==JSON.stringify(itemData(t))).map(t=>[t.id,itemData(t)])}
function transition(a,b){if(!a||!b)return null;if(!a.running&&b.running)return "start";if(a.running&&!b.running)return "end";if(a.running&&b.running&&b.round>a.round)return "round";return null}
module.exports={ITEM,SCENE,LABEL,eligible,blank,readToken,readState,itemData,sceneData,delta,transition};

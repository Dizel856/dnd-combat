import OBR,{buildImage,buildText} from "@owlbear-rodeo/sdk";
import M from "./scene-model.cjs";
const C=window.Combat,SOUND="dnd-combat-sound";let busy=false,pending=false,timer,epoch=0,previous=null,modal=null,cue=null,lastBadge=null;
const assets=n=>new URL("assets/"+n+".png?v=0.4.3",location.href).href;
const sig=(t,s,i,dpi,player)=>{const masked=player&&t.hidden,h=C.health(t,player);return JSON.stringify(['0.4.3',h.text,C.armor(t,player),masked?!!t.temp:t.temp,t.hidden,t.effects,s.active===t.id&&s.running,i.rotation,i.scale,i.visible,dpi,player])};
function common(builder,t,key,signature,z){return builder.name("D&D Combat — "+key).attachedTo(t.id).disableAttachmentBehavior(["ROTATION","SCALE","VISIBLE","COPY","LOCKED"]).disableHit(true).locked(true).layer("ATTACHMENT").zIndex(z).metadata({[M.LABEL]:{token:t.id,key,signature}})}
function img(name,w,h,width,dpi,x,y,t,key,signature,z){return common(buildImage({url:assets(name),mime:"image/png",width:w,height:h},{dpi:w*dpi/width,offset:{x:w/2,y:h/2}}),t,key,signature,z).position({x,y}).build()}
function text(val,x,y,w,h,ts,t,key,signature,z){return common(buildText().plainText(String(val)).textType("PLAIN").fontFamily("Arial").fontSize(ts).fontWeight(700).fillColor("#ffffff").padding(0).textAlign("CENTER").textAlignVertical("MIDDLE").width(w).height(h),t,key,signature,z).position({x,y}).build()}
const clamp01=n=>Math.min(1,Math.max(0,n));
const ease=t=>{t=clamp01(t);return t*t*(3-2*t)};
function healthFill(t,signature,w,h,dpi,x,mid,health,player){
 const left=x-w*.478, full=w*.706, p=health.percent/100;
 const item=img("fill-"+health.color,720,100,full,dpi,left+full*p/2,mid,t,"hp-fill",signature,105);
 item.scale={x:Math.max(.001,p),y:(h*.58)/(full*100/720)};
 item.visible=p>0;
 Object.assign(item.metadata[M.LABEL],{left,full,p,masked:!!(player&&t.hidden)});
 return item;
}
function make(t,s,i,b,dpi,player){const signature=sig(t,s,i,dpi,player),x=b.center.x,size=Math.max(dpi*.65,b.max.x-b.min.x,b.max.y-b.min.y),w=Math.min(dpi*3.2,Math.max(dpi*1.35,size*1.35)),h=w*.20,top=b.max.y+dpi*.11,mid=top+h/2,health=C.health(t,player),out=[];
 out.push(img("hp-base",1000,200,w,dpi,x,mid,t,"hp-frame",signature,100));
 out.push(healthFill(t,signature,w,h,dpi,x,mid,health,player));
 const label=text(health.text,x-w*.478,top,w*.706,h,Math.min(h*.46,dpi*.19),t,"hp-label",signature,110);
 Object.assign(label.metadata[M.LABEL],{masked:!!(player&&t.hidden),hp:player&&t.hidden?Math.round(health.percent):t.hp,max:player&&t.hidden?null:t.max});out.push(label);
 out.push(text(C.armor(t,player),x+w*.30,top,w*.18,h,Math.min(h*.48,dpi*.19),t,"ac-label",signature,110));
 if(t.temp){const tw=w*.64,th=tw*.235,ty=top+h+dpi*.035;
 out.push(img("temp-badge",480,120,tw,dpi,x,ty+th/2,t,"temp-bg",signature,100));
 out.push(text(player&&t.hidden?"ВРЕМ. ХП":"+"+t.temp+" ВРЕМ. ХП",x-tw/2,ty,tw,th,Math.min(th*.48,dpi*.16),t,"temp",signature,111))}
 if(s.running&&s.active===t.id){out.push(img("active",512,512,size*1.17,dpi,x,b.center.y,t,"active",signature,91));out.push(text("ХОД",x-w/2,b.min.y-h*.8,w,h*.72,Math.min(h*.40,dpi*.18),t,"turn",signature,120))}
 const visualKeys=new Set(C.effects.filter(e=>e[3]).map(e=>e[0]));t.effects.forEach((e,j)=>{const id=C.effects.some(k=>k[0]===e.key)?e.key:"custom",isVisual=visualKeys.has(id),sz=Math.max(dpi*.25,Math.min(dpi*.4,size*.29)),cx=b.max.x-sz*.20-Math.floor(j/4)*sz,cy=b.min.y+sz*.25+(j%4)*sz;if(isVisual)out.push(img("aura-"+id,512,512,size*1.13,dpi,x,b.center.y,t,"aura-"+j,signature,90));out.push(img("effect-"+id,96,96,sz,dpi,cx,cy,t,"effect-"+j,signature,125));if(e.remaining!==null)out.push(text(e.remaining,cx+sz*.07,cy+sz*.07,sz*.39,sz*.39,sz*.29,t,"duration-"+j,signature,130))});return out}
function schedule(){if(busy){pending=true;return}clearTimeout(timer);timer=setTimeout(sync,45)}
const labelMeta=i=>i.metadata[M.LABEL];
function patchItem(item,next){for(const key of ["position","scale","visible","metadata","text","image","grid","zIndex"]){if(next&&next[key]!==undefined&&JSON.stringify(item[key])!==JSON.stringify(next[key]))item[key]=next[key]}}
async function sync(){
 if(busy){pending=true;return}busy=true;pending=false;const stamp=epoch;
 try{
 if(!await OBR.scene.isReady())return;
 const [role,items,meta,local,dpi]=await Promise.all([OBR.player.getRole(),OBR.scene.items.getItems(),OBR.scene.getMetadata(),OBR.scene.local.getItems(),OBR.scene.grid.getDpi()]);
 const player=role!=="GM",s=M.readState(C,items,meta,[],role),byId=new Map(items.map(i=>[i.id,i])),wanted=new Map(s.tokens.filter(t=>!player||byId.get(t.id)?.visible!==false).map(t=>[t.id,t]));
 const groups=new Map(),remove=[],add=[],updates=new Map(),motion=[];
 for(const l of local.filter(i=>i.metadata?.[M.LABEL])){const id=labelMeta(l).token;if(!groups.has(id))groups.set(id,[]);groups.get(id).push(l)}
 for(const [id,g] of groups){if(!wanted.has(id))remove.push(...g.map(i=>i.id))}
 for(const [id,t] of wanted){
 const token=byId.get(id),g=groups.get(id)||[],signature=sig(t,s,token,dpi,player);
 const count=4+(t.temp?2:0)+(s.running&&s.active===t.id?2:0)+t.effects.reduce((a,e)=>a+1+(e.remaining!==null?1:0)+(C.effects.find(x=>x[0]===e.key)?.[3]?1:0),0);
 if(g.length===count&&new Set(g.map(l=>labelMeta(l).key)).size===count&&g.every(l=>labelMeta(l).signature===signature))continue;
 const b=await OBR.scene.items.getItemBounds([id]);if(!b||!Number.isFinite(b.center?.x))continue;
 const next=make(t,s,token,b,dpi,player),byKey=new Map();
 for(const item of g){const key=labelMeta(item).key;if(byKey.has(key))remove.push(item.id);else byKey.set(key,item)}
 for(const desired of next){const key=labelMeta(desired).key,old=byKey.get(key);
 if(!old||old.type!==desired.type){add.push(desired);if(old)remove.push(old.id);byKey.delete(key);continue}
 byKey.delete(key);const a=labelMeta(old),z=labelMeta(desired);
 // Only animate if visibility mode is unchanged. Masked HP never contains exact values.
 if(key==="hp-fill"&&Number.isFinite(a.p)&&a.masked===z.masked&&a.full===z.full&&a.p!==z.p){
 motion.push({id:old.id,old,desired,a,z,kind:"fill"});continue}
 if(key==="hp-label"&&Number.isFinite(a.hp)&&a.masked===z.masked&&!z.masked&&a.max===z.max&&a.hp!==z.hp){
 motion.push({id:old.id,old,desired,a,z,kind:"text"});continue}
 updates.set(old.id,desired);
 }
 remove.push(...[...byKey.values()].map(i=>i.id));
 }
 if(stamp!==epoch)return;
 if(add.length)await OBR.scene.local.addItems(add);
 if(updates.size)await OBR.scene.local.updateItems([...updates.keys()],draft=>{for(const item of draft)patchItem(item,updates.get(item.id))});
 if(remove.length)await OBR.scene.local.deleteItems(remove);
 if(motion.length){
 const started=performance.now(),duration=460,byMotion=new Map(motion.map(m=>[m.id,m])),ids=[...byMotion.keys()];
 for(let frame=1;frame<=24;frame++){
 if(stamp!==epoch||pending)break;
 const u=frame===24?1:ease(Math.max(frame/24,(performance.now()-started)/duration));
 await OBR.scene.local.updateItems(ids,draft=>{
 for(const item of draft){const m=byMotion.get(item.id);if(!m)continue;const state=labelMeta(item);
 if(m.kind==="fill"){
 const p=m.a.p+(m.z.p-m.a.p)*u,oldP=Number.isFinite(state.p)?state.p:m.a.p;
 const left=item.position.x-m.z.full*oldP/2,position={x:left+m.z.full*p/2,y:item.position.y};
 if(u>=1){const desired={...m.desired,position};patchItem(item,desired);item.metadata[M.LABEL].left=left;}
 else {item.scale={x:Math.max(.001,p),y:m.desired.scale.y};item.position=position;item.visible=p>0;state.p=p;state.left=left;state.signature="animating";}
 }else{
 const hp=Math.round(m.a.hp+(m.z.hp-m.a.hp)*u),val=hp+" / "+m.z.max;
 if(u>=1){const desired={...m.desired,position:item.position};patchItem(item,desired);}
 else {if(item.text.plainText!==val)item.text.plainText=val;state.hp=hp;state.signature="animating";}
 }
 }});
 if(u>=1)break;await new Promise(r=>setTimeout(r,18));
 }
 }
 const badge=s.running?String(s.round):undefined;if(badge!==lastBadge){await OBR.action.setBadgeText(badge);lastBadge=badge}
 }catch(e){console.error("D&D overlay",e)}finally{busy=false;if(pending){pending=false;schedule()}}
}
function play(kind){try{if(localStorage.getItem(SOUND)==="off")return;const file={start:"StartFIGHT.mp3",round:"ChanceROUND.mp3",end:"EndFIGHT.mp3"}[kind];if(!file)return;if(cue){cue.pause();cue.currentTime=0}cue=new Audio("assets/"+file);cue.volume=C.cueVolume(kind);cue.play().catch(console.warn)}catch(e){console.warn(e)}}
async function announce(kind,round){play(kind);const id=M.SCENE+"/announcement/"+Date.now();if(modal)await OBR.modal.close(modal).catch(()=>{});modal=id;const url=new URL("announcement.html?v=0.4.3",location.href);url.searchParams.set("kind",kind);url.searchParams.set("round",String(round));await OBR.modal.open({id,url:url.href,width:700,height:kind==="round"?150:420,hideBackdrop:true,hidePaper:true,disablePointerEvents:true});setTimeout(()=>{OBR.modal.close(id).catch(()=>{});if(modal===id)modal=null},kind==="round"?2100:3400)}
function update(meta){const next=meta?.[M.SCENE]||M.sceneData(M.blank()),kind=M.transition(previous,next);previous=next;if(kind)announce(kind,next.round).catch(console.warn);schedule()}
async function init(){epoch++;previous=null;lastBadge=null;if(await OBR.scene.isReady()){const meta=await OBR.scene.getMetadata();if(previous===null)previous=meta?.[M.SCENE]||M.sceneData(M.blank())}schedule()}
OBR.onReady(async()=>{OBR.scene.onReadyChange(()=>init().catch(console.error));OBR.scene.items.onChange(schedule);OBR.scene.onMetadataChange(update);OBR.player.onChange(schedule);OBR.contextMenu.create({id:M.ITEM+"/enlist",icons:[{icon:new URL("icon.svg",location.href).href,label:"D&D: добавить в трекер",filter:{roles:["GM"],permissions:["UPDATE"],every:[{key:"layer",value:"CHARACTER"},{key:"type",value:"IMAGE"}]}}],async onClick(context){if(await OBR.player.getRole()!=="GM")return;await OBR.scene.items.updateItems(context.items.filter(M.eligible),items=>{for(const i of items)if(!i.metadata[M.ITEM])i.metadata[M.ITEM]=M.itemData(M.readToken(C,i))});schedule()}});await init()});

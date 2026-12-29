import manual from './guide.json'
import {seaRoutes,seaRoad,deckHeight} from './mumbai'
import {showroom} from './showroom'
import {prepareFaces} from './faces'
import {avenue} from './market/shift'
import {phoneUI} from './mobile'
import {loadout} from './arsenal'
import {names} from './coach'
let ride,mobile
import {prepare} from "./fleet"
import {shapes,ocean} from './shoreline'
import {cast} from './cast'
import {gps,scenes,stamps} from './routes'
import {tracks} from './radio'
import {pipeline,storms,weather} from './weather'
import {surfaces} from './surfaces'
import * as T from 'three'
import {scene,clamp,PI,V,lerp} from './models'
import {buildCoast,xs,zs,bridges} from './coast'
import {missions,createPlay,hangar,shop,shore,traps} from './play'
import {audio} from './audio'
const $=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)],hud=$('hud'),c=hud.getContext('2d')
const icons={phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M10 5h4M11 19h2',music:'M9 18V5l12-3v14M9 18a3 3 0 1 1-3-3h3M21 16a3 3 0 1 1-3-3h3',
 play:'M6 3l14 9L6 21Z',jet:'M12 2l2 8 8 6v2l-8-2v3l2 2-4-1-4 1 2-2v-3l-8 2v-2l8-6z',
 full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
 sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
 keys:'M1 5h22v14H1zM5 9h.3M9 9h.3M13 9h.3M17 9h.3M5 12h.3M9 12h.3M13 12h.3M17 12h.3M7 15h10',
 cam:'M2 7h5l2-3h6l2 3h5v13H2z M12 9a4 4 0 1 0 .01 0',
 pause:'M9 5v14M15 5v14',map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',
 gear:'M10 2h4l.7 2.7 2 .9 2.2-1.1 2.6 3.9-2 2.1v3l2 2.1-2.6 3.9-2.2-1.1-2 .9L14 22h-4l-.7-2.7-2-.9-2.2 1.1-2.6-3.9 2-2.1v-3l-2-2.1 2.6-3.9 2.2 1.1 2-.9zM12 8.6a3.4 3.4 0 1 0 .01 0'
}
function icon(el,k){el.innerHTML='<svg viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'}
all('[data-i]').forEach(el=>icon(el,el.dataset.i))
let renderFX,stormTick,game,renderer,world,sound,s,muted=false,screen='home',prev=0,quality=0,touch=navigator.maxTouchPoints>0,light=1,keys={},joy=[0,0],look=0,tilt=0,drag=null,clean=false,info='',notice=0,w,h,chart=null,pausedFrom='home'
const camera=new T.PerspectiveCamera(61,1,.12,15500)
const ink='#fff4db',fire='#ff885e',sea='#73ffe2',gold='#ffca58',red='#ff5575',dark='#071a24d9'
let pixelScale=1,smoothed=22,samples=0,held=false
function tuneResolution(ms){
 if(quality!==0||ms<=0||ms>260)return
 smoothed=smoothed*.92+ms*.08
 if(++samples<72)return
 samples=0
 const next=clamp(pixelScale+(smoothed>34?-.12:smoothed<21?.045:0),.58,1)
 if(next!==pixelScale){pixelScale=next;resizeOutput()}
}
function resizeOutput(){
 const ceiling=[820000,1536000,3200000][quality]
 renderer.setPixelRatio(Math.min(devicePixelRatio,[1,1.25,1.65][quality],Math.sqrt(ceiling/(w*h)))*(quality?1:pixelScale))
 renderer.setSize(w,h,false)
 renderer.shadowMap.enabled=quality>0
 if(s)s.fast=quality===0
}
function fit(){
 w=innerWidth;h=innerHeight
 let d=Math.min(quality?1.7:1.2,devicePixelRatio)
 hud.width=w*d;hud.height=h*d;c.setTransform(d,0,0,d,0,0)
 camera.aspect=w/h;camera.updateProjectionMatrix()
 if(renderer)resizeOutput()
 if(screen==='map')bigMap()
}
let selected=0,station=0
const voiceOptions=['Off','Calls only','Calls + events']
let voiceMode='Calls only'
try{
 const saved=localStorage.getItem('TFG.voice')
 if(voiceOptions.includes(saved))voiceMode=saved
}catch{}
try{weather.flash=localStorage.getItem("TFG.lightning")!=="off"}catch{}
try{selected=clamp(parseInt(localStorage.getItem('TFG.player'))||0,0,9)}catch{}
function choose(i){
 selected=i
 try{localStorage.setItem('TFG.player',i)}catch{}
 $('crewName').textContent=cast[i];$('profile').src=window.PORTRAITS[i]
 game?.switchActor(i)
}
let showRig,faceID=0,faceAngle=0
function changeFace(dir){
 faceID=(faceID+dir+cast.length)%cast.length;faceAngle=0
 $('faceName').textContent=cast[faceID]
 $('faceIndex').textContent='3D CAST   /   '+String(faceID+1).padStart(2,'0')+' OF 10   /   DRAG TO TURN'
}
function inspect(){
 show('faces');faceID=selected;changeFace(0)
 showRig??=showroom(renderer)
}
function useFace(){choose(faceID);resume()}
$('prevFace').onclick=()=>changeFace(-1)
$('nextFace').onclick=()=>changeFace(1)
$('useFace').onclick=useFace
$('closeFace').onclick=()=>resume()
$('inspect').onclick=inspect
function roster(){
 let fromHome=screen==='home'
 if(fromHome)pausedFrom='home'
 panel('Choose your player','<p>Choose a player. During play, use I or the 3D button to inspect faces.</p><div class="choice">'+cast.map((name,i)=>'<button class="'+(i===selected?'chosen':'')+'" data-actor="'+i+'"><img src="'+window.PORTRAITS[i]+'">'+name+'</button>').join('')+'</div>',fromHome?[['Back',back]]:[['Inspect 3D faces',inspect],['Back',back]])
 document.querySelector('article').classList.add('crew')
 all('[data-actor]').forEach(b=>b.onclick=()=>{choose(+b.dataset.actor);fromHome?show('home'):resume()})
}
function changeStation(){
 station=station===2?-1:station+1
 audioOn();sound?.radio(station,screen==='playing')
 notify(station<0?'RADIO OFF':tracks[station].station+'   /   '+tracks[station].song,3)
}
function notify(msg,t=2){notice=t;info=msg}
function audioOn(){try{sound??=audio();sound.mute(muted)}catch{}}
function mute(){muted=!muted;if(muted)window.speechSynthesis?.cancel();audioOn();icon($('audio'),muted?'mute':'sound')}
function clear(){held=false;keys={};joy=[0,0];drag=null;look=tilt=0;$('pad').firstChild.style.transform=''}
function show(state){
 mobile?.stop();screen=state;$('faces').hidden=state!=='faces';clear();clean=false;document.querySelector('article').classList.remove('crew')
 sound?.radio(station,state==='playing')
 let home=state==='home',play=state==='playing'
 for(let id of ['art','home'])$(id).hidden=!home
 $('modal').hidden=true;$('bar').hidden=!play&&state!=='map'
 $('touch').hidden=!play||!touch;hud.hidden=state==='faces'
 if(!play)sound?.fly(0,false,false)
 if(home)c.clearRect(0,0,w,h)
 document.activeElement?.blur()
}
function panel(title,copy,buttons){
 mobile?.stop()
 clear();screen='dialog';sound?.radio(station,false);document.querySelector('article').classList.remove('crew');$('modal').hidden=false;$('touch').hidden=$('bar').hidden=true
 $('title').textContent=title;$('body').innerHTML=copy;$('actions').innerHTML=''
 buttons.forEach(([text,fn],i)=>{
 let b=document.createElement('button');b.textContent=text;b.onclick=fn;b.className=i===0?'primary':'option';$('actions').append(b)
 })
 document.querySelector('article').scrollTop=0
 sound?.fly(0,false,false)
}
function back(){if(pausedFrom==='home')show('home');else pause()}
function settings(){
 let fields=[['Graphics',['Adaptive • fast','High','Ultra'],quality],['Mumbai time',['Sunset','Night','Cycle'],light],['Mumbai weather',['District storms','Clear','Monsoon'],weather.mode],['Lightning',['Off','On'],+weather.flash],['Touch controls',['Off','On'],+touch],['Audio',['On','Off'],+muted],['Voice',voiceOptions,voiceOptions.indexOf(voiceMode)]]
 panel('Settings',fields.map(([n,a,j])=>'<label>'+n+'<select>'+a.map((v,i)=>'<option '+(i===j?'selected':'')+'>'+v+'</option>').join('')+'</select></label>').join('')+'<p>Adaptive reduces resolution when frames slow down. High adds shadows and rain optics. Ultra adds lighting and 4K road detail. Storms include bright lightning flashes. Turn lightning off to disable them.</p>',[['Apply',()=>{
 let v=all('select').map(b=>b.selectedIndex);quality=v[0];light=v[1];weather.mode=v[2];weather.flash=!!v[3];try{localStorage.setItem('TFG.lightning',weather.flash?'on':'off')}catch{}touch=!!v[4];if(+muted!==v[5])mute()
 voiceMode=voiceOptions[v[6]]
 try{localStorage.setItem('TFG.voice',voiceMode)}catch{}
 fit();back()
 }],['Cancel',back]])
}
function help(){
 panel('Controls',manual.map(([title,intro,rows])=>'<details><summary>'+title+'</summary><p>'+intro+'</p>'+rows.map(([key,action])=>'<p><b>'+key+'</b><br>'+action+'</p>').join('')+'</details>').join(''),[['Back',back]])
}
function pause(){
 pausedFrom='play';game.save()
 panel('On a break','<p>'+district()+' &nbsp; • &nbsp; ₹'+s.money+' &nbsp; • &nbsp; '+(s.job>=0?missions[s.job].name:'Free roam')+'</p>',[['Resume',resume],['Missions',jobs],['3D faces',inspect],['Switch player',roster],['Phone',mobile.open],['Motor pool',()=>mobile.garage()],['Garage & repairs',garage],['Fast travel',travel],['Controls',help],['Settings',settings],['Main menu',()=>show('home')]])
}
function resume(){pausedFrom='play';show('playing');prev=performance.now();pads()}
function runJob(i){resume();game.startJob(i)}
function jobs(){
 panel('Missions','<p>In free roam, find pink P pins and use Z then Space for ₹450 per photo. Pass an S camera at 135 km/h for ₹750. Each event below starts you in the right vehicle.</p>',[...missions.map((m,i)=>[(i+1)+'   '+m.name+'   /   ₹'+m.pay,()=>runJob(i)]),['Back to game',resume]])
}
function cityStart(x,z,title){
 free('car');game.entry('car',new V(x,.045+deckHeight(x,z),z));game.nearby();notify(title,3)
}
function travel(){
 panel('Fast travel','<p>Start a free-roam session at the selected location. This ends your current event.</p>',[['Sea Link • car',()=>cityStart(-188,116,'Bandra–Worli Sea Link')],['BKC • car',()=>cityStart(476,-389,'BKC   /   Tech district')],['Crawford Market',()=>{free('foot');game.atStand()}],['Beach • on foot',()=>free('foot')],['Coast road • car',()=>free('car')],['Marina • boat',()=>free('boat')],['Sky • jet',()=>free('jet')],['Back',resume]])
}
function garage(message=''){
 const near=s.mode!=='jet'&&s.p.distanceTo(shop)<20
 panel('Coast garage','<p>₹'+s.money+' &nbsp; • &nbsp; Engine '+s.upgrade+'/3 &nbsp; • &nbsp; Health '+Math.ceil(s.health)+'%</p><p>'+(message||(near?'Workshop open.':'Travel to the garage to repaint your car and upgrade the engine. Fast travel ends the current event.'))+'</p>',near?[
 ['New colour   /   ₹200',()=>garage(game.cyclePaint()?'Paint applied.':'Insufficient cash.')],['Repair   /   ₹100',()=>garage(game.fix()?'Repairs complete.':'Insufficient cash.')],['Upgrade   /   ₹900',()=>garage(game.tune()?'Engine upgraded.':s.upgrade===3?'Engine fully upgraded.':'Insufficient cash.')],['Back to game',resume]
 ]:[['Travel to garage',()=>{free('car');game.entry('car',new V(141,.03,270));garage()}],['Set waypoint',()=>{s.way=shop.clone();resume();notify(s.job>=0?'GARAGE PIN SET   /   FINISH EVENT FIRST':'GARAGE PIN SET')}],['Back to game',resume]])
}
function event(name,data){
 if(name==='voice'){
  if(screen==='playing'&&voiceMode==='Calls + events')mobile?.voice(data)
  return
 }
 if(name==='lost')pausedFrom='loss'
 if(name==='ride'){look=tilt=notice=0;pads()}
 if(name==='garage')garage()
 if(name==='win'){
 panel('Mission complete','<p>'+missions[data].name+' &nbsp; • &nbsp; +₹'+missions[data].pay+'</p><p>Balance ₹'+s.money+'</p>',[[data===5?'Return to the beach':'Next mission',()=>data===5?free('foot'):runJob(data+1)],['Replay',()=>runJob(data)],['Free roam',resume]])
 }
 if(name==='lost'){
 panel(data.why,'<p>Rescue fee deducted up to ₹150. Balance ₹'+s.money+'. Your car stays at the impact point until you restart.</p>',[['Retry',()=>data.was>=0?runJob(data.was):free(s.mode)],['Back to the beach',()=>free('foot')],['Missions',jobs]])
 }
}
function free(mode){
 resume();game.reset(mode);game.nearby()
 notify(mode==='foot'?(touch?'TAP ENTER BY THE CAR   /   JOBS FOR MISSIONS':'E  ENTER CAR     •     N  MISSIONS'):mode==='jet'?(touch?'TAP MACH TO HOLD THE VAPOUR CONE':'H  HOLD MACH 1     •     C  CAMERA'):mode==='boat'?'MARINA   /   CRUISE THE COAST':'COAST ROAD   /   BOOST ON STRAIGHTS',4.2)
}
async function play(mode){
 audioOn()
 if(!game){
 panel('Starting engines','<p>Opening Mumbai and preparing the vehicles…</p>',[])
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
 try{
 if(!renderer){
 renderer=new T.WebGLRenderer({canvas:$('view'),antialias:false,powerPreference:'high-performance',alpha:false})
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.075
 renderer.shadowMap.type=T.PCFSoftShadowMap
 fit();await Promise.all([prepare(),prepareFaces()])
 $('view').addEventListener('webglcontextlost',e=>{e.preventDefault();panel('Graphics paused','<p>Your graphics device stopped rendering. Reload and select Adaptive graphics before entering.</p>',[['Reload',()=>location.reload()]])})
 }
 world=buildCoast(renderer);stormTick=storms()
 game=createPlay(notify,event,()=>sound,selected);s=game.s;ride=s.ride
 mobile=phoneUI({game,panel,resume,choose,notify,muted:()=>muted||voiceMode==='Off',sound:()=>sound})
 let enriched
 renderFX=(time,grade)=>{
  if(!grade){renderer.setRenderTarget(null);renderer.render(scene,camera);return}
  enriched??=pipeline(renderer,camera);enriched(time,grade)
 }
 }catch(err){console.error(err);panel('Unable to start','<p>Open the downloaded game in Chrome or Edge with hardware acceleration and WebGL 2 enabled.</p><p>'+err.message+'</p>',[['Return',()=>show('home')]]);return}
 }
 fit()
 camera.far=15500;camera.fov=61;camera.updateProjectionMatrix()
 pausedFrom='play';free(mode)
 if(mode==='foot'){game.atStand();notify(touch?'3D   /   VIEW CAST     •     KIT   /   ITEMS':'I  3D FACES     •     H  PHONE     •     Y  CHEATS',4)}
}
function district(){
 if(s.mode!=='jet'&&Math.abs(s.p.x-avenue)<25&&s.p.z>0&&s.p.z<540)return 'Crawford Market'
 if(s.mode==='jet'&&s.p.y>150)return 'Mumbai airspace'
 if(seaRoad(s.p.x,s.p.z)&&s.mode!=='boat')return 'Bandra–Worli Sea Link'
 if(s.p.z<-370&&s.p.x>252&&s.p.x<687)return 'BKC • Tech district'
 if(ocean(s.p.x,s.p.z))return 'Arabian Sea'
 if(s.p.x>688&&s.p.z>0)return 'Santacruz'
 if(Math.abs(s.p.z+280)<50)return 'Mithi River'
 if(s.p.z< -280)return 'Bandra'
 if(s.p.x<67)return 'Marine Drive'
 if(s.p.x<440)return s.p.z>120?'Colaba':'Fort'
 return 'Dadar'
}
function text(v,x,y,size=16,color=ink,align='left',font='poster'){
 c.fillStyle=color;c.font=(font==='Arial'?'bold ':'')+size+'px '+font;c.textAlign=align;c.fillText(v,x,y)
}
function rect(x,y,w,h,col,r=0){
 c.fillStyle=col;c.beginPath()
 if(r&&c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)
 c.fill()
}
function line(x,y,u,v,col,weight=1){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=weight;c.strokeStyle=col;c.stroke()
}
function circ(x,y,r,col,fill=true,lw=1){
 c.beginPath();c.arc(x,y,r,0,2*PI);if(fill){c.fillStyle=col;c.fill()}else{c.lineWidth=lw;c.strokeStyle=col;c.stroke()}
}
function guide(center,x,y,t,col,limit=1e5){
 let dx=x-center[0],dy=y-center[1],d=Math.hypot(dx,dy)
 if(d>limit){x=center[0]+dx*limit/d;y=center[1]+dy*limit/d}
 circ(x,y,t?10:3,col);if(t)text(t,x,y+4,11,dark,'center','Arial')
}
function radar(cx,cy,r,large){
 c.save();let jet=s.mode==='jet',scale=large?r/958:r/(jet?1900:176),a=large?400:s.p.x,b=large?0:s.p.z
 if(large){chart={cx,cy,scale,a,b,r};rect(cx-r,cy-r,2*r,2*r,'#0a4755',11);c.clip()}
 else{circ(cx,cy,r+2,'#ffefd7ab');circ(cx,cy,r,'#115267e8');c.clip()}
 let X=x=>cx+(x-a)*scale,Y=z=>cy+(z-b)*scale
 for(let outline of shapes){
 c.beginPath()
 for(let [x,z] of outline)c.lineTo(X(x),Y(z))
 c.closePath();c.fillStyle='#407965';c.fill()
 c.strokeStyle='#d7bd85';c.lineWidth=Math.max(2,9*scale);c.stroke()
 }
 for(const [x,z,x2,z2] of seaRoutes)line(X(x),Y(z),X(x2),Y(z2),'#c1eff6',Math.max(2,scale*15))
 for(let x of xs){
 let k=bridges.includes(x)
 for(let [l,u] of k?[[-720,720]]:[[-720,-370],[-190,x===870?0:720]])line(X(x),Y(l),X(x),Y(u),'#d1ddd2',Math.max(2,scale*15))
 }
 for(let z of zs)line(X(0),Y(z),X(z>0?670:870),Y(z),'#d1ddd2',Math.max(2,scale*15))
 line(X(819),Y(86),X(819),Y(697),'#223842',Math.max(3,scale*56))
 let center=[cx,cy],destination=game.target()||s.way
 if(destination&&!jet&&s.mode!=='boat'){
 let route=gps(s.p,destination)
 for(let i=1;i<route.length;i++){
 let a=route[i-1],b=route[i]
 line(X(a.x),Y(a.z),X(b.x),Y(b.z),'#744973',5);line(X(a.x),Y(a.z),X(b.x),Y(b.z),'#ffcb65',3)
 }
 }
 for(let i=0;i<traps.length;i++)if(!(s.traps&(1<<i)))guide(center,X(traps[i].x),Y(traps[i].z),large?'S':'','#a8c5ff')
 for(let i=0;i<stamps.length;i++)if(!(s.snaps&(1<<i))){
 let a=stamps[i].p
 guide(center,X(a.x),Y(a.z),large?'P':'','#ff6fa6')
 }
 if(large){
 for(let [x,z,label] of [[-308,-236,'SEA LINK'],[138,-493,'BANDRA'],[519,-577,'BKC'],[336,-280,'MITHI'],[385,-89,'DADAR'],[190,510,'COLABA'],[778,46,'SANTACRUZ'],[-316,15,'ARABIAN SEA']])text(label,X(x),Y(z),Math.max(9,r/22),ink,'center')
 }
 for(let [pt,tag] of [[ride.active.root.position,'A'],[shop,'G'],[shore,'B'],[hangar,'J'],[s.car.o.position,'C']]){
 if(tag==='C'&&s.car.wrecked)continue
 if(!large&&(s.mode==='car'&&tag==='C'||s.mode==='rickshaw'&&tag==='A'||jet))continue
 guide(center,X(pt.x),Y(pt.z),tag,tag==='C'?gold:sea)
 }
 for(let a of s.cops)if(a.o.visible)guide(center,X(a.o.position.x),Y(a.o.position.z),'',red)
 let q=game.target()||s.way
 if(q)guide(center,X(q.x),Y(q.z),'◆',gold,r-11)
 c.translate(X(s.p.x),Y(s.p.z));c.rotate(-s.yaw)
 c.beginPath();c.moveTo(0,-12);c.lineTo(8,9);c.lineTo(0,5);c.lineTo(-8,9);c.closePath();c.fillStyle='white';c.fill();c.strokeStyle=dark;c.lineWidth=2;c.stroke()
 c.restore()
}
function bigMap(){
 if(!s)return
 rect(0,0,w,h,'#04121bf5')
 let r=Math.min((h-112)/2,(w-18)/2)
 radar(w/2,h/2,r,true)
 text('CITY MAP',16,34,26)
 text('C Car    B Boat    G Garage    J Jet    P Photo    S Speed',w/2,h-32,16,sea,'center')
 text('Tap to set a pin. Press M or tap the map icon to close.',w/2,h-12,11,ink,'center','Arial')
}
function map(){
 if(screen==='map'){resume();return}
 if(screen!=='playing')return
 show('map');bigMap()
}
function marker(point,label,col){
 let v=point.clone().project(camera),q=point.clone().sub(camera.position).applyQuaternion(camera.quaternion.clone().invert())
 let x=w*(1+v.x)/2,y=h*(1-v.y)/2
 if(q.z>=0||x<40||x>w-40||y<75||y>h-60){
 let angle=Math.atan2(-q.y,q.x)
 if(q.z>0&&Math.abs(q.x)<8)angle=0
 c.save();c.translate(w*.5+Math.cos(angle)*w*.402,h*.5+Math.sin(angle)*h*.285);c.rotate(angle)
 c.fillStyle=col;c.beginPath();c.moveTo(11,0);c.lineTo(-9,-9);c.lineTo(-4,0);c.lineTo(-9,9);c.fill();c.restore()
 }else{
 let d=point.distanceTo(s.p);if(d<9)return
 y-=s.mode==='jet'?34:clamp(2700/d,16,90)
 rect(x-42,y-18,84,24,dark,6)
 text(label+(d>1000?(d/1000).toFixed(1)+' KM':Math.round(d)+' M'),x,y,15,col,'center')
 }
}
// Read the active roster image from the same element as the home selector.
function playerBadge(x,y,w){
 const img=$('profile')
 rect(x,y,w,31,'#071932e8',7)
 if(img.complete&&img.naturalWidth){
  const n=Math.min(img.naturalWidth,img.naturalHeight)
  c.save();c.beginPath();c.arc(x+16,y+15.5,12,0,PI*2);c.clip()
  c.drawImage(img,(img.naturalWidth-n)/2,(img.naturalHeight-n)/2,n,n,x+4,y+3.5,24,24);c.restore()
 }
 text(cast[s.playerId],x+35,y+21,16,ink)
 if(!touch&&w>=150)text('K',x+w-10,y+21,16,sea,'right')
}
function crewTags(){
 const close=[]
 for(let a of s.crew)if(a!==s.hero&&a.o.visible&&a.o.position.distanceTo(s.p)<36){
  const q=a.o.position.clone();q.y+=2.01;q.project(camera)
  if(Math.abs(q.x)>.89||q.z>1||q.z<0)continue
  const x=(q.x+1)*w/2;let y=(1-q.y)*h/2
  let targetY=y
 while(close.some(v=>Math.abs(v[0]-x)<100&&Math.abs(v[1]-targetY)<23))targetY-=23
 if(targetY<78||y>h-42)continue
 if(y-targetY>10)line(x,y+6,x,targetY+6,'#fff5',1)
 y=targetY
  close.push([x,y]);rect(x-48,y-16,96,21,dark,5);text(cast[a.id],x,y,14,ink,'center')
 }
}
function draw(){
 c.clearRect(0,0,w,h)
 if(clean)return
 if(!s.intro&&s.mode!=='jet'&&s.job<0)crewTags()
 $('bar').hidden=!!s.intro
 $('boom').hidden=s.mode!=='foot'||!s.weapons.live
 if(touch)$('touch').hidden=!!s.intro
 if(s.intro>0&&s.job>=0){
 let [title,desc]=scenes[s.job],size=Math.min(40,w/13)
 rect(0,0,w,h*.136,'#040c14');rect(0,h*.795,w,h*.205,'#040c14')
 text('CHAPTER 0'+(s.job+1)+'    /    '+cast[selected],22,h*.083,17,fire)
 text(title,22,h*.864,size,ink)
 text(desc,22,h*.924,Math.min(14,(w-130)/48),sea,'left','Arial')
 text(touch?'TAP TO SKIP':'SPACE   /   SKIP',w-18,h*.927,14,ink,'right')
 return
 }
 if(s.bonus>0)rect(0,0,w,h,'rgba(255,255,240,'+Math.min(.7,s.bonus*4)+')')
 if(s.aiming){
 circ(w/2,h/2,20,ink,false,1.5)
 line(w/2-29,h/2,w/2+29,h/2,ink)
 line(w/2,h/2-29,w/2,h/2+29,ink)
 }
 
 let jet=s.mode==='jet',foot=s.mode==='foot',small=h<540||w<720,pad=small?13:24,r=small?48:75,mid=w/2,top=small?12:19
 if(s.damage>0){
 let g=c.createRadialGradient(mid,h*.5,0,mid,h*.5,w*.62);g.addColorStop(.3,'#ff543300');g.addColorStop(1,'rgba(255,76,33,'+s.damage+')');rect(0,0,w,h,g)
 }
 let grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#0613278a');grad.addColorStop(.23,'#04101c00');grad.addColorStop(.76,'#051e2800');grad.addColorStop(1,'#02101a9c');rect(0,0,w,h,grad)
 c.save();c.shadowColor='#071626';c.shadowBlur=4;c.shadowOffsetY=1
 text(district(),pad,top+21,small?22:29)
 text('₹'+s.money.toLocaleString('en-IN'),pad,top+43,15,sea,'left','Arial')
 if(s.job>=0&&!s.heat)text(cast[s.playerId],pad,top+65,15,ink)
 if(s.job<0){
 if(w>705)playerBadge(mid-76,top+21,152)
 else text(cast[s.playerId],mid,top+48,14,sea,'center')
 let sky=weather.rain>.58?'MONSOON':weather.rain>.16?'SHOWERS':weather.night>.52?'NIGHT':'GOLDEN HOUR'
 if(w>705)text(sky,mid,top+15,16,ink,'center')
 }
 if(station>=0&&w>720&&!touch)text(tracks[station].station+'  /  '+tracks[station].song,w-pad,top+69,16,ink,'right')
 if(s.heat){
 text('★'.repeat(s.heat),pad+85,top+45,19,gold,'left','Arial')
 text(s.escape>0?'ESCAPING '+Math.ceil(6-s.escape)+'s':'WANTED',pad,top+65,16,red)
 }
 let job=missions[s.job]
 if(job){
 let n=s.job===5?7:job.points.length
 let width=Math.min(305,w-28),y=w<720?top+73:top
 rect(mid-width/2,y,width,48,dark,8)
 text(job.name,mid,y+20,19,gold,'center')
 text(s.step+' / '+n+'       '+s.remain.toFixed(1)+' s',mid,y+39,12,s.remain<12?red:ink,'center','Arial')
 }
 if(s.job===5){
 for(let d of s.drones)if(d.visible&&s.p.distanceTo(d.position)<3700){
 let p=d.position.clone().project(camera)
 if(p.z<1){let x=w*(1+p.x)*.5,y=h*(1-p.y)*.5;circ(x,y,17,s.aim===d?sea:red,false,2);if(s.aim===d)text('LOCK',x,y-25,17,sea,'center')}
 }
 }else{let q=game.target()||s.way;if(q)marker(q,'',gold)}
 c.restore()
 let rx=pad+r,ry=touch?top+126+r:h-pad-r-24
 if(touch&&h<520){r=h<355?30:38;rx=pad+r;ry=(s.heat?84:62)+r}
 if(touch&&h>=520){r=52;rx=pad+r;ry=top+97+r}
 if(!jet||!touch)radar(rx,ry,r,false)
 let x=rx-r,y=ry+r+10
 rect(x,y,2*r,5,dark,4);rect(x,y,2*r*clamp(s.health/100,0,1),5,sea,4)
 if(!jet&&!foot){rect(x,y+7,2*r,4,dark);rect(x,y+7,2*r*s.fuel/100,4,fire)}
 c.save();c.shadowColor='#081523';c.shadowBlur=5;c.shadowOffsetY=1
 if(foot&&!s.aiming){
  let sel=s.weapons.slot
  if(s.weapons.live&&!touch)text('L   DETONATE ALL   /   '+s.weapons.live,w-pad,h-77,17,gold,'right')
  if(sel){
   let col=s.weapons.hit?fire:ink
   circ(mid,h*.5,3,col);circ(mid,h*.5,10,col,false,1.4)
  }
  if(!touch||w>705)text((touch?'':'Q  /  ')+loadout[sel]+(sel?'   ∞':''),w-pad,touch?top+72:h-49,18,sea,'right')
 }
 if(s.mode==='car'||s.mode==='rickshaw')text(s.mode==='car'?names[s.car.model]:'Mango Auto',w-pad,touch?top+133:h-pad-(small?58:80),17,sea,'right')
 if(!foot){
 let x=touch?w-pad:w-pad,y=touch?top+86:h-pad-22
 text(jet?'M '+(s.speed/340).toFixed(2):String(Math.round(Math.abs(s.speed)*3.6)).padStart(3,'0'),x,y,small?37:61,'#fff','right')
 text(jet?'ALT '+Math.round(s.p.y)+' M   '+Math.round(s.speed*3.6)+' KM/H':s.boost?'NITRO    KM/H':'KM/H',x,y+19,16,jet&&s.hold?sea:ink,'right')
 if(jet&&s.camera!==2){
 circ(mid,h*.408,10,ink,false,1.6);line(mid-30,h*.408,mid-10,h*.408,ink,2);line(mid+10,h*.408,mid+30,h*.408,ink,2)
 }
 }
 let photo=stamps.find((a,i)=>!(s.snaps&(1<<i))&&a.p.distanceTo(s.p)<18)
 let tip=s.prompt?((touch||s.prompt.startsWith('G '))?'':'E   ')+s.prompt:''
 if(!touch&&w>700){
 let label=jet?'H  MACH HOLD     Q  ROLL     SPACE  FIRE     E  AUTOLAND':foot?'E  ENTER    Q  KIT    X  FIRE    F  PUNCH    I  FACES    O  CARS':'SHIFT  BOOST    SPACE  BRAKE    E  EXIT    H  PHONE    O  CARS'
 text(label,mid,h-24,15,ink,'center')
 }
 if(s.mode==='car'&&s.job<0&&traps.some((a,i)=>!(s.traps&(1<<i))&&a.distanceTo(s.p)<95))tip='SPEED CAMERA   /   135 KM/H   +₹750'
 let msg=notice>0?info:photo&&foot?photo.name+'   /   '+(touch?(s.aiming?'TAP SNAP':'TAP PHOTO'):(s.aiming?'SPACE   SNAP':'Z   AIM'))+'   +₹450':tip
 if(msg){
 let y=touch?(s.job>=0&&w<720?156:Math.max(92,h*.18)):h-76
 let size=small?14:18;c.font=size+'px poster';let width=Math.min(w*.9,c.measureText(msg).width+34)
 rect(mid-width/2,y-24,width,36,dark,7);text(msg,mid,y,size,notice>0?ink:sea,'center')
 }
 c.restore()
}
function pads(){
 if(!touch||!s)return
 let area=$('pads')
 area.innerHTML=''
 let rows=s.mode==='jet'?[['LEVEL','KeyL'],['ROLL','KeyQ'],['LAND','KeyE'],['BOOST','ShiftLeft'],['MACH','KeyH'],['FIRE','Space']]:s.mode==='foot'?[['CAST','KeyK'],['JOBS','KeyN'],['KIT','KeyQ'],['JUMP','Space'],['RUN','ShiftLeft'],['PHOTO','KeyZ'],[s.weapons.slot>=5?'THROW':s.weapons.slot?'FIRE':'PUNCH','KeyX'],[s.aiming?'SNAP':'ENTER',s.aiming?'Space':'KeyE'],['CARS','KeyO']]:[['JOBS','KeyN'],['CAST','KeyK'],['CARS','KeyO'],['BOOST','ShiftLeft'],['BRAKE','Space'],['EXIT','KeyE']]
 rows.forEach(([label,key],i)=>{
 let b=document.createElement('button');b.textContent=label;b.className=i>3?'hot':''
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(key)}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>keys[key]=false
 area.append(b)
 })
}
function press(k){
 if(screen==='faces'){
  if(k==='ArrowLeft'||k==='KeyA')changeFace(-1)
  if(k==='ArrowRight'||k==='KeyD')changeFace(1)
  if(k==='Enter')useFace()
  if(k==='Escape'||k==='KeyI')resume()
  return
 }
 if(screen==='map'){if(['KeyM','Escape','KeyP'].includes(k))resume();return}
 if(screen==='dialog'){if(k==='Escape'){if(pausedFrom==='home')show('home');else if(pausedFrom==='loss')free('foot');else if(s&&s.health>0)resume();else if(game)free('foot')}return}
 if(screen==='home'){if(k==='Enter'&&document.activeElement===document.body)play('foot');return}
 if(screen!=='playing')return
 if(k==='KeyI'&&!s.intro){inspect();return}
 keys[k]=true
 if(k==='KeyH'&&s.mode!=='jet'){mobile.open();return}
 if(k==='KeyY'){mobile.dial();return}
 if(k==='KeyO'){mobile.garage();return}
 if(s.mode==='foot'){
  if(k==='KeyL'){s.weapons.detonate();return}
  if(k==='KeyQ'){mobile.kit();return}
  if(/^Digit[1-8]$/.test(k)){s.weapons.equip(+k[5]-1);return}
  if(k==='KeyX'){s.weapons.fire();return}
  if(k==='KeyZ'&&s.weapons.slot)s.weapons.equip(0)
 }
 if(k==='KeyT')changeStation()
 else if(k==='KeyK')roster()
 else if(k==='KeyM')map()
 else if(k==='KeyN')jobs()
 else if(k==='Escape'||k==='KeyP')pause()
 else if(k==='KeyU')mute()
 else if(k==='KeyV'&&!touch){clean=!clean;$('bar').hidden=clean}
 else if(k==='KeyG')garage()
 else {game.action(k);if(touch&&(k==='KeyZ'||k==='KeyF'))pads()}
}
function controls(){
 let v=(a,b)=>Number(!!keys[a])-Number(!!keys[b]),flight=s.mode==='jet'
 let pitch=v('ArrowUp','ArrowDown')
 return {gas:clamp(v('KeyW','KeyS')+(flight?0:pitch-joy[1]),-1,1),turn:clamp(v('KeyD','KeyA')+v('ArrowRight','ArrowLeft')+joy[0],-1,1),boost:!!(keys.ShiftLeft||keys.ShiftRight),brake:!!keys.Space,lift:clamp(pitch-joy[1],-1,1)}
}
let pad=$('pad')
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{
 if(!pad.hasPointerCapture(e.pointerId))return
 let b=pad.getBoundingClientRect(),r=b.width*.36
 joy=[clamp((e.clientX-b.x-b.width/2)/r,-1,1),clamp((e.clientY-b.y-b.height/2)/r,-1,1)].map(x=>Math.abs(x)<.13?0:x)
 pad.firstChild.style.transform='translate('+joy[0]*r+'px,'+joy[1]*r+'px)'
}
pad.onlostpointercapture=pad.onpointercancel=pad.onpointerup=()=>{joy=[0,0];pad.firstChild.style.transform=''}
$('view').oncontextmenu=e=>e.preventDefault()
$('view').onpointerdown=e=>{
 if(screen==='map'&&chart){
 let {cx,cy,scale,a,b,r}=chart
 if(Math.max(Math.abs(cx-e.clientX),Math.abs(cy-e.clientY))<=r){s.way=new V((e.clientX-cx)/scale+a,1,(e.clientY-cy)/scale+b);resume();notify(s.job<0?'WAYPOINT SET':'WAYPOINT SAVED FOR FREE ROAM')}
 return
 }
 if(screen==='faces'){$('view').setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];return}
 if(screen!=='playing')return
 if(s.intro>0){s.intro=0;return}
 if(s.mode==='foot'&&s.weapons.slot&&e.button===0&&e.pointerType!=='touch'){
  held=true;s.weapons.fire()
 }
 $('view').setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]
}
$('view').onpointermove=e=>{
 if(drag&&$('view').hasPointerCapture(e.pointerId)){
 if(screen==='faces')faceAngle+=(e.clientX-drag[0])*.013
 else if(s.mode==='foot'&&s.weapons.slot)s.yaw-=(e.clientX-drag[0])*.007
 else {look-=(e.clientX-drag[0])*.008;tilt=clamp(tilt+(e.clientY-drag[1])*.004,-.19,.73)}
 drag=[e.clientX,e.clientY]
 }}
$('view').onpointerup=$('view').onlostpointercapture=()=>{drag=null;held=false}
addEventListener('keydown',e=>{
 if(screen==='faces'&&['Enter','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()
 if(screen==='playing'&&['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()
 if(e.target?.tagName==='INPUT'&&e.code!=='Escape')return
 if(!e.repeat)press(e.code)
})
addEventListener('keyup',e=>keys[e.code]=false)
addEventListener('resize',fit)
addEventListener('blur',()=>{if(screen==='playing')pause();clear()})
addEventListener('visibilitychange',()=>{if(document.hidden)mobile?.silence()})
addEventListener('pagehide',()=>mobile?.silence())
$('boom').onclick=()=>press('KeyL')
$('start').onclick=()=>play('foot');$('fly').onclick=()=>play('jet')
$('how').onclick=()=>{pausedFrom='home';help()};$('settings').onclick=()=>{pausedFrom='home';settings()}
$('phone').onclick=()=>{if(screen==='playing')mobile.open()};$('pause').onclick=pause;$('map').onclick=map;$('camera').onclick=()=>{if(screen==='map')resume();else press('KeyC')}
$('audio').onclick=mute;$('music').onclick=changeStation;$('roster').onclick=roster;choose(selected)
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()?.catch(()=>{})}
fit()
function frame(ms){
 let elapsed=ms-prev,dt=clamp(elapsed*.001,0,.1);prev=ms
 if(screen==='faces')showRig(faceID,faceAngle,ms*.001,w/h)
 if(screen==='playing'){
 tuneResolution(elapsed)
 if(held||keys.KeyX)s.weapons.fire()
 let n=Math.ceil(dt*(quality?90:60)),input=controls();if(!s.intro)notice-=dt
 for(let i=0;i<n&&screen==='playing';i++)game.step(dt/n,input)
 if(screen==='playing'){
 let night=light===2?.5-.5*Math.cos(s.time*.034):light;weather.cycling=light===2
 if(!drag){look*=Math.exp(-dt*3.8);tilt*=Math.exp(-dt*4)}
 game.visual(camera,dt,night,look,tilt)
 stormTick(camera.position,camera.getWorldDirection(new V()),s.time,dt,night,quality,sound);surfaces(quality)
 world(camera.position,s.time,night,quality,s.mode==='jet')
 renderFX(s.time,quality);draw()
 }
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

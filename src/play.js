import {seaRoad,deckHeight} from './mumbai'
import {playerContact,resolveVehicles,nudge,drift,footprint} from './collision'
import {reduced} from './lod'
import {drivers} from './drivers'
import {names} from './coach'
import {arsenal} from './arsenal'
import {carDamage} from './wrecks'
import {contacts,bumpers,overlap,touches} from './impact'
import {person} from './rig';import {car} from './fleet'
import {shift,stand,avenue} from './market/shift'
import {choices} from './market/vehicles'
import {actor,cast} from './cast'
import {stamps} from './routes'
import * as T from 'three'
import {PI,V,clamp,lerp,scene,paint,mesh,group,box,oval,lit,launchBoat} from './models'
import {xs,zs,wet,waterway,block,road,between} from './coast'
import {aircraft} from './jet'
const rand=Math.random
const colors=[0xffb21b,0x00afaa,0xd84339,0xeae3d4,0x333e4b,0x7744ae]
export const shore=new V(-71,.1,417), hangar=new V(819,0,558),shop=new V(148,0,270),spawn=new V(-3.8,0,486)
const range=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
const wrap=(a)=>Math.atan2(Math.sin(a),Math.cos(a))
export const traps=[[0,220],[300,-472],[670,447]].map(([x,z])=>new V(x,0,z))
export const missions=[
 {name:'The coastal run',ride:'car',pay:1500,limit:94,points:[[-4,368],[-4,178],[-4,-6],[-4,-203],[-4,-369],[137,-370],[300,-370],[300,-185],[300,-90]]},
 {name:'Midnight courier',ride:'car',pay:2100,limit:105,points:[[300,0],[480,0],[670,0],[670,180],[485,180],[300,180],[140,180],[140,270]]},
 {name:'Wake riders',ride:'boat',pay:2300,limit:77,points:[[-97,261],[-157,64],[-208,-160],[-134,-369],[-288,-541],[-394,-276],[-359,-12],[-238,252],[-111,406]]},
 {name:'Runway rush',ride:'car',pay:3200,limit:92,points:[[0,540],[140,540],[300,540],[480,540],[670,540],[812,541]]},
 {name:'Break the sound barrier',ride:'jet',pay:4200,limit:76,points:[[-335,-480,295],[-520,-1570,355],[-570,-2870,430],[-286,-4380,366],[130,-5650,480],[230,-7090,505],[100,-8610,410]]},
 {name:'Sky patrol',ride:'jet',pay:6000,limit:90,points:[]}
]
export function createPlay(notify,event,audio,index=0){
 const rigs=cast.map((_,i)=>actor(i));let hero=rigs[index]
 const auto=car(colors[0]),homeBoat=launchBoat(),jet=aircraft(scene)
 let boat=homeBoat
 const p=new V(),fwd=new V(),tmp=new V(),rot=new T.Quaternion(),up=new V(0,1,0)
 const state={mode:'foot',p,time:0,yaw:0,pitch:0,bank:0,roll:0,speed:0,health:100,heat:0,escape:0,boost:false,hold:false,money:500,level:0,job:-1,step:0,remain:0,camera:0,car:auto,way:null,damage:0,fuel:100,paint:0,upgrade:0,prompt:'',near:null,levelled:false,peak:0,hero,boat,jet,swim:false,fire:0}
 state.snaps=0;state.photos=0;state.aiming=false;state.intro=0;state.bonus=0;state.rings=0;state.traps=0
 const s=state,traffic=[],people=[],cops=[],fx=[],drones=[],shots=[]
 s.people=people;s.traffic=traffic;s.cops=cops;s.drones=drones
 let jump=0,pace=0,steer=0,throttle=.63,rollTime=0,grace=0,escapeTimer=0,slip=0,boom=false,shotClock=0,resetTrail=false,walkCam=0,wasFiring=false
 let saved
 try{saved=JSON.parse(localStorage.getItem('toduGoa3'));if(saved)for(let k of ['money','level','paint','upgrade','peak','snaps','photos','traps'])if(Number.isFinite(saved[k]))s[k]=saved[k]}catch{}
 auto.coat.color.setHex(colors[s.paint])
 function save(){try{localStorage.setItem('toduGoa3',JSON.stringify({money:s.money,level:s.level,paint:s.paint,upgrade:s.upgrade,peak:s.peak,snaps:s.snaps,photos:s.photos,traps:s.traps}))}catch{}}
 const S=(...args)=>audio()?.tone(...args)
 const ride=shift(s),driversAI=drivers();s.fast=true;s.drivers=driversAI
 s.crew=rigs;s.playerId=index;s.ride=ride
 // Non-selected cast members remain in the same district. Each rig has one owner.
 function byStand(a){
  scene.add(a.o);a.o.visible=true;a.o.rotation.set(0,a.id%2?1.4:-1.4,0)
  a.o.position.set(avenue+(a.id%2?8.46:-8.46),.19,507-Math.floor(a.id/2)*3.32)
  a.move(0,0);a.footShade.visible=true
 }
 rigs.forEach(a=>{if(a!==hero)byStand(a)})
 function carPlace(x,z,yaw=0){
 auto.o.position.set(x,.045,z);auto.o.rotation.set(0,yaw,0);auto.body.rotation.set(0,0,0);auto.v=0
 }
 function clearHeat(){s.heat=s.escape=escapeTimer=0;for(let c of cops)c.o.visible=false}
 function heat(n){
 let prev=s.heat;s.heat=clamp(prev+n,0,5);escapeTimer=0
 for(let i=prev;i<s.heat;i++){
 let c=cops[i];c.wrecked=null;c.bulletDamage=0;c.o.visible=true;c.driver.visible=true
 c.o.position.copy(p).add(new V((i-1)*2.4,0,28+i*17).applyAxisAngle(up,s.yaw));c.o.rotation.y=s.yaw
 c.v=14;c.hit=0;c.bounce=0;c.o.position.y=.04+deckHeight(c.o.position.x,c.o.position.z)
 }
 }
 function entry(mode,pos,yaw=0){
 if(s.mode==='rickshaw')ride.bind(null)
 if(s.mode==='jet'&&mode!=='jet'){for(let a of shots)a.o.visible=false;shots.length=0}
 s.mode=mode;s.prompt='';s.aiming=false;s.intro=0;p.copy(pos);s.yaw=yaw;s.pitch=s.bank=s.roll=rollTime=s.speed=slip=steer=jump=0
 s.hold=s.boost=boom=false;s.camera=0;grace=.8;s.swim=false;s.fire=0
 seat()
 jet.root.visible=mode==='jet';s.near=null;if(mode==='jet'){for(let n of people)n.o.visible=false;for(let a of traffic)a.o.visible=false}
 if(mode==='jet'){
 s.speed=246;throttle=.64;resetTrail=true;jet.root.position.copy(p);jet.root.rotation.set(0,yaw,0)
 clearHeat()
 }else jet.update(0,0,false,0,0,true,true)
 if(mode==='boat')clearHeat()
 if(mode==='car'){damage.repair();auto.o.position.copy(p);auto.o.rotation.y=yaw}
 event('ride')
 }
 function seat(){
 const carMode=s.mode==='car',boatMode=s.mode==='boat'
 hero.o.visible=s.mode!=='jet'
 hero.o.rotation.set(0,0,0)
 if(s.mode==='rickshaw'){ride.bind(hero);return}
 if(carMode||boatMode){
 ;(carMode?auto.o:boat.o).add(hero.o)
 hero.o.position.set(.406,carMode?auto.seatY-.91*hero.o.scale.y-.82*(hero.o.scale.y-1):.16,carMode?auto.seatZ:.52)
 hero.pose(s.time,s.mode,0,false)
 }else{
 scene.add(hero.o);hero.o.position.copy(p);hero.o.rotation.y=s.yaw
 }
 }
 function switchActor(i){
 if(!rigs[i])throw Error('Unknown roster ID '+i)
 if(hero!==rigs[i]){
  if(s.mode==='rickshaw')ride.bind(null)
  byStand(hero);hero=s.hero=rigs[i];s.playerId=i;seat()
 }
 }
 function atStand(){
  endJob();ride.reset()
  entry('foot',new V(473.51,.044,511.36),-.12)
  nearby()
 }
  function endJob(){s.intro=0;s.job=-1;s.step=0;s.remain=0;s.aim=null;gate.visible=false;drones.forEach(a=>a.visible=false);shots.forEach(a=>a.o.visible=false);shots.length=0}
 function reset(mode='foot'){
 endJob();weapons.clear();damage.clear();ride.reset();clearHeat();s.health=100;s.damage=0;s.way=null;s.fuel=100
 auto.setModel(0);auto.patrol.visible=false;auto.coat.color.setHex(colors[s.paint]);s.bonus=0
 boat=s.boat=homeBoat
 carPlace(spawn.x,spawn.z);boat.o.position.copy(shore);boat.o.rotation.y=0
 if(mode==='jet')entry('jet',new V(-335,295,850))
 else if(mode==='car')entry('car',auto.o.position)
 else if(mode==='boat')entry('boat',shore)
 else entry('foot',new V(-6.4,.04,487.62),-.119)
 }
 function startJob(i){
 if(i<0||i>=missions.length)return
 let j=missions[i]
 reset(j.ride);s.job=i;s.sonicRun=false;s.remain=j.limit
 if(i===1){carPlace(300,-92,PI);entry('car',auto.o.position,PI)}
 if(i===3){carPlace(3.5,430,PI);entry('car',auto.o.position,PI);heat(2)}
 if(i===5){
 drones.forEach((d,k)=>{d.position.set(-335+Math.sin(k*2)*190,295+Math.cos(k)*46,-540-k*1070);d.visible=true})
 }
 s.intro=3.4
 notify(j.name.toUpperCase()+'   /   '+(i===5?'FIRE WHEN LOCKED':j.ride==='jet'?'TAP H FOR MACH 1  /  FOLLOW THE RINGS':'FOLLOW THE GOLD GATES'),3.2)
 }
 function target(){
 if(s.job===-1)return null
 if(s.job===5)return drones.filter(d=>d.visible).sort((a,b)=>p.distanceToSquared(a.position)-p.distanceToSquared(b.position))[0]?.position
 let q=missions[s.job].points[s.step];return q?new V(q[0],q[2]??1.45,q[1]):null
 }
 function complete(){
 let index=s.job,job=missions[index];s.money+=job.pay;s.level=Math.max(index+1,s.level)
 endJob();clearHeat();save();S(510,.78,'triangle',.48,1360);event('win',index)
 }
 function fail(why){
 let was=s.job;endJob();clearHeat();audio()?.blast();s.money=Math.max(0,s.money-150);save();event('lost',{why,was})
 }
 function cyclePaint(){
 if(s.money<200)return false
 s.money-=200;s.paint=(s.paint+1)%colors.length;auto.coat.color.setHex(colors[s.paint]);save();return true
 }
 function tune(){
 if(s.money<900||s.upgrade>=3)return false
 s.money-=900;s.upgrade++;save();return true
 }
 function fix(){
 if(s.money<100)return false
 damage.repair();auto.bulletDamage=0;s.health=100;s.money-=100;save();return true
 }
 const gate=group(),ring=mesh(gate,new T.TorusGeometry(1,.035,8,72),lit(0xffb535))
 ring.castShadow=false
 for(let j=0;j<12;j++){
 let b=box(gate,lit(0xfff8cc),Math.sin(j*PI/6),Math.cos(j*PI/6),0,.093,.055,.052)
 b.rotation.z=-j*PI/6;b.castShadow=false
 }
 gate.visible=false
 let sign=group()
 for(let i=0;i<2;i++)box(sign,lit(0x62ffe3),i?.34:-.34,0,0,.92,.149,.16).rotation.z=i?.59:-.59
 let runwayJet=aircraft(scene);runwayJet.root.position.copy(hangar);runwayJet.root.position.y=1.16
 runwayJet.update(0,0,false,0,0,true,true)
 let skiffs=[homeBoat]
 for(let i=0;i<17;i++){
 let b=launchBoat([0xffebd2,0xf98354,0x35b5b8][i%3])
 b.o.position.set(-165-((i*193)%565),-.25,-688+i*85)
 b.o.rotation.y=Math.sin(i*7)*1.91;skiffs.push(b)
 }
 s.skiffs=skiffs
 for(let i=0;i<5;i++){
 let b=launchBoat();b.o.position.set(-83-i*11,-.27,[-590,-356,68,290,679][i]);skiffs.push(b)
 }
 let headlights=[]
 for(let k of [-1,1]){
 let light=new T.SpotLight(0xffe4b5,0,48,.46,.49,1.45)
 auto.o.add(light);light.position.set(k*.71,.73,-2.47)
 light.target=group(auto.o,k*1.1,-.2,-16);headlights.push(light)
 }
 for(let i=0;i<5;i++){
 let c=car(0xe3ebf0,true,true);c.o.visible=false
 c.siren=new T.PointLight(0xff2038,0,13);c.siren.position.y=2;c.o.add(c.siren);driversAI.add(c,3);cops.push(c)
 }
 // Traffic follows two-way lanes, with turns at the ends of each road.
 for(let i=0;i<24;i++){
 let a=car(colors[(i+1)%colors.length],false,true,scene,[0,1,3,4,5,6,7,8][i%8]),vertical=i%3!==0
 a.vert=vertical;a.lane=vertical?[0,300,670][Math.floor(i/3)%3]:zs[Math.floor(i/3)%zs.length]
 a.dir=i%2?1:-1;a.at=vertical?-695+(i*241)%1360:35+(i*67)%589;a.v=8+(i%6)*1.7;a.cooldown=0;a.homeModel=a.model;a.homeAt=a.at;driversAI.add(a,i);traffic.push(a)
 }
 // The market shares the same simulated vehicles and pedestrian hit tests as the coast.
 for(let i=0;i<10;i++){
  const dir=i%2?1:-1,a=car(colors[(i+2)%6],false,true,scene,[3,4,8,5,6,7,4,0,1,3][i])
  Object.assign(a,{vert:true,lane:avenue,dir,at:[501,477,424,388,317,283,201,134,85,34][i],v:5+i%3,market:true,cooldown:0})
  a.homeModel=a.model;a.homeAt=a.at;driversAI.add(a,i);traffic.push(a)
 }
 for(let i=0;i<24;i++){
  const n=person([0xe47438,0xffc746,0x5ed5b4,0x536ca8][i%4],0xbf8864,i%3===0)
  Object.assign(n,{x:avenue+(i%2?7.39:-7.39),z:i<8?503-i*5.8:435-(i-8)*26,dir:i%3?1:-1,phase:i,market:true})
  people.push(n)
 }
 for(let i=0;i<58;i++){
 let n=person([0xbf4c3d,0x21485c,0xe5a021,0x188a81,0x744597,0xf79d8c][i%6],i%2?0x955238:0xb97a56,i%4===1)
 n.x=i<22?11:xs[i%5]+(i%2?11:-11)
 n.z=i<6?464-i*9:-710+((i*187)%1400);n.dir=i%2?1:-1;n.phase=i
 people.push(n)
 }
 for(let i=0;i<7;i++){
 let d=group();d.visible=false;drones.push(d)
 oval(d,0x313446,0,0,0,4,3.3,8);box(d,0xa1a8b2,0,0,0,26,1.2,5)
 for(let k of [-1,1]){box(d,0xf95b41,8*k,1.8,1.1,1,5,4);oval(d,lit(0xff4b28),k*5,0,4,1.6,1.4,2.7)}
 }
 const sparkGeo=new T.IcosahedronGeometry(1,0)
 for(let i=0;i<96;i++){
 let o=mesh(scene,sparkGeo,lit(i%2?0xffd281:0xff682d));o.visible=false;o.castShadow=false;fx.push({o,v:new V(),t:0})
 }
 let particleIndex=0
 function burst(x,y,z,n=12,big=1){
 for(let i=0;i<n;i++){
 let a=fx[particleIndex++%fx.length];a.o.position.set(x,y,z);a.o.visible=true;a.v.randomDirection().multiplyScalar((4+rand()*7)*big)
 a.t=.25+rand()*.47;a.size=big*(.024+rand()*.063)
 }}
 const projectiles=Array.from({length:12},()=>{let o=box(scene,lit(0xffce4a),0,0,0,1.42,1.42,23);o.visible=false;return o})
 function bikeImpact(p,force){
 s.health=Math.max(1,s.health-Math.min(2,force*.075));s.damage=.14
 burst(p.x,.5,p.z,7,.55);S(170,.22,'noise',.6);notify('BIKE HIT',1.1)
 }
 function hit(force,x,z){
 if(grace>0||force<4)return
 grace=1.1;s.damage=.65;burst(x,.73,z);s.health=Math.max(0,s.health-clamp(force*(s.job===0?.165:.31),3,17))
 S(237,.52,'noise',1.45);S(107,.3,'triangle',.42,33)
 if(s.health<=0)fail('Vehicle wrecked')
 }
 const impact=contacts(s,people,heat,burst,S,notify,save)
 const damage=carDamage(s,burst,notify,block,fail)
 s.wrecks=damage.wrecks
 const weapons=arsenal(s,impact,heat,burst,S,audio,notify,block,damage)
 s.weapons=weapons
 function summon(i){
  if(i<0||i>=names.length||!Number.isInteger(i)||s.job>=0||!['foot','car','rickshaw'].includes(s.mode))return false
  const yaw=s.yaw,spot=new V()
  let found=s.mode==='car'
  if(found)spot.copy(p)
  else for(const [x,z] of [[0,-5],[3,-4],[-3,-4],[0,5],[5,0],[-5,0],[0,-9],[7,-6],[-7,-6]]){
   spot.set(x,0,z).applyAxisAngle(up,yaw).add(p)
   if(!wet(spot.x,spot.z)&&!block(spot.x,spot.z,2.31)&&
    !overlap(spot,yaw,ride.active.root.position,ride.active.root.rotation.y,1.13,2.43,.8,1.44)&&
    !traffic.some(a=>a.o.visible&&overlap(spot,yaw,a.o.position,a.o.rotation.y))&&
    !s.wrecks.some(a=>overlap(spot,yaw,a.o.position,a.o.rotation.y))&&
    !people.some(n=>n.o.visible&&touches(spot,yaw,n.o.position,.38))){found=true;break}
  }
  if(!found)return false
  spot.y=.045+deckHeight(spot.x,spot.z);auto.wrecked=null;auto.bulletDamage=0;auto.o.visible=true;auto.setModel(i);auto.patrol.visible=i===2
  auto.coat.color.setHex(i===2?0xededee:colors[(i+s.paint)%6])
  entry('car',spot,yaw);nearby();notify(names[i]+'   /   Ready');return true
 }
 function action(k){
 if(k==='KeyF'&&s.mode==='foot'){weapons.equip(0);impact.punch();return}
 if(s.intro>0&&(k==='Space'||k==='Enter')){s.intro=0;return}
 if(k==='KeyZ'&&s.mode==='foot'){
 s.aiming=!s.aiming;notify(s.aiming?'AIM   /   SPACE TO CAPTURE':'CAMERA DOWN')
 return
 }
 if(k==='Space'&&s.aiming){
 let snap=stamps.findIndex((a,i)=>!(s.snaps&(1<<i))&&range(a.p,p)<18)
 if(snap>=0){
 s.snaps|=1<<snap;s.photos++;s.money+=450;notify(stamps[snap].name+'   +₹450    '+s.photos+' / 6');save()
 }else notify('FIND A PINK CAMERA PIN ON THE MAP')
 S(1250,.16,'noise',.65);s.bonus=.17;return
 }
 if(k==='KeyC'){s.camera=(s.camera+1)%3;return}
 if(k==='KeyJ'){reset('jet');notify('JET   /   H TO HOLD MACH 1');return}
 if(k==='KeyB'){reset('boat');notify('MARINA   /   W TO ACCELERATE');return}
 if(k==='KeyR'){if(s.job>=0)startJob(s.job);else if(s.mode==='rickshaw'){ride.reset();entry('rickshaw',stand.clone())}else reset(s.mode);return}
 if(k==='KeyH'&&s.mode==='jet'){s.hold=!s.hold;notify(s.hold?'MACH 1 HOLD':'MANUAL THROTTLE');return}
 if(k==='KeyL'&&s.mode==='jet'){s.pitch=0;s.bank=0;return}
 if(k==='KeyQ'&&s.mode==='jet'&&!rollTime){rollTime=1;return}
 if(k==='Space'&&s.mode==='foot'&&!s.swim&&p.y<=.05+deckHeight(p.x,p.z)){jump=6.4;return}
 if(k==='KeyF'&&(s.mode==='car'||s.mode==='rickshaw')){S(310,.26,'sawtooth',.09);S(391,.32,'sine',.26);return}
 if(k!=='KeyE')return
 if(s.mode==='jet'){
 if(s.job>=0)endJob()
 entry('foot',new V(811,.04,564));notify('AUTOLAND   /   SANTACRUZ')
 }else if(['car','boat','rickshaw'].includes(s.mode)){
 if(Math.abs(s.speed)>5){notify('SLOW DOWN TO EXIT');return}
 let out
 for(let [x,z] of [[-2.18,0],[2.18,0],[-2.6,1.85],[2.6,-1.85],[0,3.23],[0,-3.23],[-3.38,0],[3.38,0]]){
  const q=p.clone().add(new V(x,0,z).applyAxisAngle(up,s.yaw))
  if(!block(q.x,q.z,.38)&&!occupied(q)&&(!wet(q.x,q.z)||s.mode==='boat')){out=q;break}
 }
 if(s.mode==='boat'&&range(p,shore)<20)out=new V(-69,.1,422)
 if(!out){notify('MOVE TO A CLEAR SPACE');return}
 out.y=.04+deckHeight(out.x,out.z);entry('foot',out,s.yaw)
 }else if(s.near?.wrecked){nearby();return}
 else if(s.near===ride){endJob();entry('rickshaw',ride.active.root.position.clone(),ride.active.root.rotation.y)}
 else if(s.near===auto){entry('car',auto.o.position,auto.o.rotation.y)}
 else if(s.near===boat){entry('boat',boat.o.position,boat.o.rotation.y)}
 else if(s.near===jet){endJob();entry('jet',new V(819,205,530));notify('AIRBORNE   /   HOLD H FOR MACH 1')}
 else if(s.near===shop)event('garage')
 else if(s.near&&cops.includes(s.near)){
 let stolen=s.near;driversAI.exit(stolen,p);event('voice','taken')
 auto.wrecked=null;auto.bulletDamage=0;auto.o.visible=true;auto.setModel(2);auto.patrol.visible=true;auto.coat.color.setHex(0xdae5ee)
 entry('car',stolen.o.position,stolen.o.rotation.y)
 stolen.o.position.z+=45;stolen.hit=1.5;stolen.driver.visible=true;heat(3);notify('PATROL VEHICLE TAKEN')
 }else if(s.near&&s.near.kind==='boat'){
 boat=s.boat=s.near;entry('boat',boat.o.position,boat.o.rotation.y)
 }else if(s.near){
 auto.patrol.visible=false
 let a=s.near
 if(!a.parked){driversAI.exit(a,p)}
 const wasMoving=!a.parked
 let prev=auto.o.position.clone(),old=auto.model,heading=auto.o.rotation.y;auto.setModel(a.model);a.setModel(old)
 auto.o.position.copy(a.o.position);auto.o.rotation.y=a.o.rotation.y
 let col=auto.coat.color.clone();auto.coat.color.copy(a.coat.color);a.coat.color.copy(col)
 a.o.position.copy(prev);a.o.rotation.y=heading;a.cooldown=3;a.spin=0;a.push=new V();a.stun=0;a.parked=true;a.driver.visible=false;a.patrol.visible=old===2;auto.patrol.visible=auto.model===2
 ;[a.bulletDamage,auto.bulletDamage]=[auto.bulletDamage||0,a.bulletDamage||0]
 a.wrecked=auto.wrecked;a.o.visible=!a.wrecked;auto.wrecked=null;auto.o.visible=true
 entry('car',auto.o.position,auto.o.rotation.y);if(wasMoving){heat(2);event('voice','taken')}else notify(names[auto.model])
 }else notify('MOVE CLOSER TO A VEHICLE')
 }
 function nearby(){
 s.near=null;s.prompt=''
 if(s.mode==='foot'){
 let list=[[ride,ride.active.root.position,3.46,'Drive auto'],[auto,auto.o.position,5.4,'Enter car'],[boat,boat.o.position,8,'Board boat'],[jet,hangar,15,'Fly jet'],[shop,shop,10,'Open garage']]
 for(let a of cops)if(a.o.visible)list.push([a,a.o.position,4.5,'Take patrol car'])
 for(let a of skiffs)if(a!==boat)list.push([a,a.o.position,6,'Board boat'])
 for(let a of traffic)if(a.o.visible)list.push([a,a.o.position,3.85,(a.parked?'Enter ':'Take ')+names[a.model]])
 let nearest=Infinity;for(let [item,q,r,label] of list){if(item.wrecked)continue;const d=range(p,q);if(d<r&&d<nearest){nearest=d;s.near=item;s.prompt=label}}
 }else if(s.mode==='rickshaw')s.prompt='Leave ride'
 else if(s.mode==='car'&&range(p,shop)<12)s.prompt='G   Garage'
 else if(s.mode==='car'&&Math.abs(s.speed)<4)s.prompt='Exit car'
 else if(s.mode==='boat'&&Math.abs(s.speed)<4)s.prompt='Leave boat'
 }
 function occupied(q){
  const test=a=>touches(a.o.position,a.o.rotation.y,q,.34,...footprint(a))
  const r=ride.active.root
  return (!auto.wrecked&&test(auto))||touches(r.position,r.rotation.y,q,.36,...(s.type<2?[.75,1.43]:[]))||
   s.wrecks.some(a=>test(a))||traffic.some(a=>a.started&&!a.wrecked&&test(a))||cops.some(a=>a.o.visible&&test(a))
 }
 function onFoot(dt,gas,turn,run){
 s.swim=wet(p.x,p.z)&&!(between(p.x,-80,-54)&&Math.abs(p.z-422)<2.6)
 let spt=s.aiming?2.25:s.swim?4.7:run?9.2:4.45
 s.speed=lerp(s.speed,gas*spt,1-Math.exp(-dt*12))
 s.yaw-=turn*dt*2.74
 let x=p.x-Math.sin(s.yaw)*s.speed*dt,z=p.z-Math.cos(s.yaw)*s.speed*dt
 if(!block(x,p.z,.31,p.y)&&!occupied({x,z:p.z}))p.x=clamp(x,-1700,1280)
 if(!block(p.x,z,.31,p.y)&&!occupied({x:p.x,z}))p.z=clamp(z,-1200,1200)
 jump-=dt*15;p.y=Math.max(.04+deckHeight(p.x,p.z),Math.abs(p.x-avenue)>7.98&&Math.abs(p.x-avenue)<10.6&&p.z>10&&p.z<530&&Math.abs((p.z+90)%180-90)>10?.186:.04,p.y+jump*dt)
 if(s.swim){jump=0;p.y=-1.53+.07*Math.sin(s.time*5)}
 pace+=Math.abs(s.speed)*dt*2.02
 hero.o.position.copy(p);hero.o.rotation.y=s.yaw
 hero.move(pace,s.speed,p.y>.15,s.swim);hero.footShade.visible=!s.swim&&p.y<.12
 }
 function drive(dt,gas,turn,run,brake){
 let taxi=s.mode==='rickshaw',ship=s.mode==='boat',vehicle=taxi?{o:ride.active.root}:ship?boat:auto,top=taxi?choices[s.type][1]/3.6:ship?(boat.sail?18:33):road(p.x,p.z)||p.x>690?49+4*s.upgrade:22
 s.boost=run&&gas>0&&s.fuel>.5
 s.fuel=clamp(s.fuel+dt*(s.boost?-23:7),0,100)
 let goal=gas*(gas<0?(taxi?5.1:13):top*(s.boost&&!taxi?1.5:1))
 if(!ship&&s.job>=0&&goal>0){let q=target();if(q&&q.distanceTo(p)<50&&!s.boost)goal=Math.min(goal,16)}
 let decel=goal>0&&s.speed>goal?34:gas*s.speed<0?33:gas?16+Number(s.boost)*11:8
 if(taxi&&gas>0)decel=[4.7,6.45,10.5,10.5][s.type]*(s.boost?1.42:1)
 if(brake){goal=0;decel=ship?21:taxi?25:27}
 s.speed+=clamp(goal-s.speed,-dt*decel,dt*decel)
 steer=lerp(steer,turn,1-Math.exp(-dt*9))
 s.yaw-=steer*dt*clamp(s.speed/6,-1,1)*(ship?1.36:brake?2.79:2.17/(1+Math.abs(s.speed)*.014))
 slip=lerp(slip,brake&&Math.abs(s.speed)>7?steer*.55:steer*Math.min(.123,Math.abs(s.speed)*.003),1-Math.exp(-dt*5))
 let x=p.x-Math.sin(s.yaw+slip)*s.speed*dt,z=p.z-Math.cos(s.yaw+slip)*s.speed*dt
 if(ship){
 let channel=between(z,-316,-244)
 if((waterway(x,z)||channel)&&Math.abs(x)<2180&&Math.abs(z)<1960){p.x=x;p.z=z}
 else {hit(Math.abs(s.speed)*.44,x,z);s.speed*=-.46}
 p.y=-.31+Math.sin(s.time*2.9)*.10
 }else{
 const parked=taxi?auto.o:ride.active.root,small=s.type<2
 const jam=(!taxi||!auto.wrecked)&&overlap({x,z},s.yaw,parked.position,parked.rotation.y,...(taxi&&small?[.73,1.41]:[1.12,2.39]),...(!taxi&&small?[.73,1.41]:[1.12,2.39]))||
  s.wrecks.some(a=>overlap({x,z},s.yaw,a.o.position,a.o.rotation.y,...(taxi&&small?[.73,1.41]:[1.12,2.39])))
 if(block(x,z,1.11)||wet(x,z)||jam){hit(Math.abs(s.speed),x,z);s.speed*=-.38}
 else{p.x=x;p.z=z}
 p.y=.045+deckHeight(p.x,p.z)
 if(!taxi){
 for(let a of auto.wheels){a.r.rotation.x-=dt*s.speed*2.56;if(a.z<0)a.hub.rotation.y=-steer*.39}
 auto.tails.color.set(brake||gas<0?0xff8467:0xff182c)
 auto.body.position.y=s.bump;auto.body.rotation.z=steer*clamp(-s.speed*.002,-.084,.084)
 }
 if(s.boost&&!taxi&&rand()<.36)burst(p.x+Math.sin(s.yaw)*2.5,.28,p.z+Math.cos(s.yaw)*2.5,2,.55)
 }
 vehicle.o.position.copy(p);vehicle.o.rotation.set(ship?Math.sin(s.time*2.87)*.046:0,s.yaw,ship?-.146*steer:0,'YXZ')
 }
 function fly(dt,gas,turn,boost,lift,fire){
 if(boost||Math.abs(gas)>.01)s.hold=false
 throttle=clamp(throttle+gas*dt*.45,0,1);s.boost=boost||s.hold
 let v=s.hold?340:boost?520:109+throttle*215
 s.speed+=clamp(v-s.speed,-dt*94,dt*53)
 s.peak=Math.max(s.peak,s.speed/340)
 if(s.speed>=340&&!boom){boom=true;s.sonicRun=true;audio()?.blast();s.damage=.226;notify('MACH 1   /   SUPERSONIC',1.5)}if(s.speed<323)boom=false
 s.bank=lerp(s.bank,-turn*1.23,1-Math.exp(-dt*4.7))
 s.yaw+=Math.sin(s.bank)*dt*.78
 s.pitch=clamp(s.pitch+lift*dt*.64,-1.21,1.21)
 rollTime=Math.max(0,rollTime-dt);s.roll=2*PI*(rollTime-Math.sin(rollTime*2*PI)/(2*PI))
 rot.setFromEuler(new T.Euler(s.pitch,s.yaw,0,'YXZ'))
 fwd.set(0,0,-1).applyQuaternion(rot);p.addScaledVector(fwd,dt*s.speed)
 if(p.y>3100){p.y=3100;s.pitch=0}
 if(p.y<4||block(p.x,p.z,3,p.y-2)){fail('Aircraft down');return}
 if(Math.hypot(p.x,p.z)>11000){p.set(-380,380,1000);s.pitch=s.yaw=0;resetTrail=true;notify('RETURNED TO THE COAST')}
 jet.root.quaternion.copy(rot).multiply(new T.Quaternion().setFromAxisAngle(new V(0,0,1),s.bank+s.roll))
 jet.root.position.copy(p)
 shotClock-=dt
 let aim=null,score=.87
 for(let d of drones)if(d.visible){
 d.position.z-=48*dt;d.rotation.z=.23*Math.sin(s.time*2+d.id)
 if(d.position.z>p.z+300&&fwd.z<0)d.position.z=p.z-1800
 let rel=tmp.subVectors(d.position,p),dist=rel.length(),dot=rel.normalize().dot(fwd)
 if(dist<3100&&dot>score){score=dot;aim=d}
 }
 s.aim=aim
 if(fire&&shotClock<=0){
 let o=projectiles.find(o=>!o.visible)
 if(o){o.visible=true;o.position.copy(p);shots.push({o,d:aim,v:fwd.clone(),life:3.3});shotClock=.24;S(530,.18,'noise',1.1)}
 }
 for(let i=shots.length-1;i>=0;i--){
 let a=shots[i];a.life-=dt
 if(a.d?.visible)a.v.copy(a.d.position).sub(a.o.position).normalize()
 a.o.position.addScaledVector(a.v,dt*1160);a.o.lookAt(tmp.copy(a.o.position).add(a.v))
 if(a.d?.visible&&a.o.position.distanceTo(a.d.position)<29){
 let q=a.d.position;burst(q.x,q.y,q.z,36,48);a.d.visible=false;a.life=0;s.step++;audio()?.blast()
 }
 if(a.life<=0){a.o.visible=false;shots.splice(i,1)}
 }
 }
 function carContact(a,dt){
 const q=a.o.position
 a.cooldown=Math.max(0,(a.cooldown||0)-dt)
 if(range(q,p)>7){a.inContact=false;return}
 if(a.cooldown||!a.o.visible||!['car','rickshaw'].includes(s.mode))return
 const normal=playerContact(s,a)
 if(!normal)return
 normal.normalize()
 const forward=-s.speed*(Math.sin(s.yaw)*normal.x+Math.cos(s.yaw)*normal.z)
 const closing=forward+(a.parked?0:a.v*(Math.sin(a.o.rotation.y)*normal.x+Math.cos(a.o.rotation.y)*normal.z))
 if(closing<.45){a.stun=.08;a.push=new V();return}
 if(!a.inContact&&a.driver.visible&&Math.abs(s.speed)>=8)event('voice','bump')
 a.inContact=true
 nudge(a,normal,Math.max(0,forward)*.57+Math.min(closing,6)*.38)
 if(closing<2)return
 burst(q.x,.48,q.z,8);s.health=Math.max(1,s.health-1.56);S(190,.31,'noise',.8)
 if(forward>0)s.speed*=Math.max(.14,1-.86*forward/Math.max(.1,Math.abs(s.speed)))
 if(closing>12&&s.job!==0){heat(1);notify('PATROL ALERT   /   GET CLEAR',2)}
 }
 function street(dt){
 for(let a of traffic){
 let q=a.o.position
 if(a.wrecked){
  if(range(q,p)<115)continue
  a.wrecked=null;a.parked=false;a.started=false;a.stun=a.cooldown=0
  a.driver.visible=true;a.bulletDamage=0;a.setModel(a.homeModel);a.patrol.visible=false;a.at=a.homeAt
 }
 if(a.parked){
  if(a.stun>0)drift(a,dt)
  const dist=range(q,p);a.o.visible=dist<90;carContact(a,dt)
  if(dist>114&&range(p,{x:a.vert?a.lane:a.homeAt,z:a.vert?a.homeAt:a.lane})>105){
   a.parked=false;a.started=false;a.driver.visible=true;a.bulletDamage=0;a.setModel(a.homeModel);a.patrol.visible=false;a.at=a.homeAt
  }
  continue
 }
 if(a.stun>0){
  a.o.visible=range(q,p)<190;drift(a,dt);carContact(a,dt);continue
 }
 a.at+=a.dir*a.v*dt
 let max=a.market?534:a.vert?710:659,min=a.market?6:a.vert?-715:6
 if(a.at>max||a.at<min){a.dir*=-1;a.at=clamp(a.at,min,max)}
 let lane=a.lane+(a.vert?1:-1)*a.dir*3.48
 let x=a.vert?lane:a.at,z=a.vert?a.at:lane
 if(!a.started){q.set(x,.04,z);a.o.rotation.y=a.vert?(a.dir>0?PI:0):-a.dir*PI/2;a.started=true}
 let prev=q.clone()
 q.add(tmp.set(x,.04,z).sub(q).clampLength(0,dt*(a.v+2)))
 a.o.rotation.y+=wrap((a.vert?(a.dir>0?PI:0):-a.dir*PI/2)-a.o.rotation.y)*Math.min(1,dt*4)
 let d=range(q,p)
 a.o.visible=d<(s.fast?68:155)
 carContact(a,dt)
 if(a.o.visible&&s.mode==='foot'&&d<3.21){a.at-=a.dir*a.v*dt;q.copy(prev)}
 }
 impact.advance(dt)
 if(s.heat){
 let nearest=Infinity
 for(let i=0;i<s.heat;i++){
 let c=cops[i],q=c.o.position,d=range(q,p)
 if(c.wrecked)continue
 nearest=Math.min(nearest,d);c.hit-=dt;if(c.bounce>.02){q.addScaledVector(tmp.set(c.pushX??Math.sin(c.o.rotation.y),0,c.pushZ??Math.cos(c.o.rotation.y)),c.bounce*dt);c.bounce*=Math.exp(-3.7*dt)}
 let angle=Math.atan2(q.x-p.x,q.z-p.z)
 c.o.rotation.y+=clamp(wrap(angle-c.o.rotation.y),-dt*2.8,dt*2.8)
 let dir=c.o.rotation.y
 c.v=lerp(c.v,Math.min(30+3*s.heat,9+.74*d),dt*1.38)
 if(c.hit<0){let x=q.x-Math.sin(dir)*c.v*dt,z=q.z-Math.cos(dir)*c.v*dt
 if(!block(x,z,.96)&&!wet(x,z))q.set(x,.04+deckHeight(x,z),z)
 else c.o.rotation.y+=dt*1.2
 }
 if(c.hit<0&&(['car','rickshaw'].includes(s.mode)?d<6&&playerContact(s,c):touches(q,c.o.rotation.y,p,.35))){
 if(s.mode==='car'&&Math.abs(s.speed)>18&&s.heat<5)heat(1)
 const outward=q.clone().sub(p);outward.y=0;outward.normalize()
 c.pushX=outward.x;c.pushZ=outward.z
 c.hit=1.7;c.v=-5;c.bounce=Math.min(14,6+Math.abs(s.speed)*.4);hit(12,q.x,q.z)
 burst(q.x,.68,q.z)
 if(s.mode==='car'||s.mode==='rickshaw')s.speed*=.71
 }
 c.siren.color.set(Math.sin(s.time*21)>0?0x176dff:0xff1c39);c.siren.intensity=35
 if(Math.floor(s.time*2)!==Math.floor((s.time-dt)*2)&&i===0&&nearest<91)S(610,.49,'sine',.072,920)
 }
 escapeTimer=nearest>56?escapeTimer+dt:Math.max(0,escapeTimer-dt*.4);s.escape=escapeTimer
 if(escapeTimer>6){clearHeat();s.money+=300;save();notify('PATROL LOST   +₹300')}
 }
 }
 function step(dt,input){
 s.time+=dt;s.bonus=Math.max(0,s.bonus-dt)
 if(s.intro>0){s.intro=Math.max(0,s.intro-dt);return}
 grace-=dt;s.damage=Math.max(0,s.damage-dt*1.93)
 let {gas,turn,boost,brake,lift}=input
 s.brake=brake
 if(s.mode==='foot')onFoot(dt,gas,turn,boost)
 else if(s.mode==='jet')fly(dt,gas,turn,boost,lift,brake)
 else drive(dt,gas,turn,boost,brake)
 if(s.mode!=='jet'){street(dt);resolveVehicles(s)}
 ride.update(dt,bikeImpact);weapons.step(dt);damage.step(dt);driversAI.update(dt)
 for(let a of fx)if(a.t>0){
 a.t-=dt;a.o.visible=a.t>0;a.o.position.addScaledVector(a.v,dt);a.v.y-=dt*12;a.o.scale.setScalar(Math.max(0,a.size*a.t*2))
 }
 if(s.job!==-1){
 s.remain-=dt
 if(s.remain<=0){fail('Time expired');return}
 if(s.job===5){if(s.step>=7)complete()}
 else{
 let m=missions[s.job],q=target()
 if(s.mode===m.ride&&q.distanceTo(p)<(m.ride==='jet'?228:m.ride==='car'?7.2:24)){
 s.step++;S(715,.28,'sine',.38,1310)
 if(s.step===m.points.length){if(s.job===4&&!s.sonicRun)fail("Mach 1 required");else complete()}
 }
 }
 }
 if(s.mode==='car'&&s.job<0){
 for(let i=0;i<traps.length;i++){
 if(s.traps&(1<<i))continue
 let trap=traps[i],dist=range(p,trap)
 if(dist<9&&Math.abs(s.speed)*3.6>=135){
 s.traps|=1<<i;s.money+=750;S(720,.35,'triangle',.4,1100)
 notify('SPEED CAMERA   /   '+Math.round(Math.abs(s.speed)*3.6)+' KM/H   +₹750',3);save()
 }
 }}
 if(s.way&&range(s.way,p)<10){s.way=null;notify('DESTINATION REACHED')}
 nearby()
 }
 function visual(camera,dt,night,look,tilt){
 for(const a of traffic)if(a.o.visible)driversAI.detail(a,range(p,a.o.position)<11)
 for(const a of cops)if(a.o.visible)driversAI.detail(a,range(p,a.o.position)<11)
 for(const list of [rigs,people])for(let a of list){
  a.original??=a.skin.geometry
  a.skin.geometry=a!==hero&&s.fast&&range(p,a.o.position)>7.5?reduced(a.original):a.original
 }
 for(let a of rigs)if(a!==hero){
  a.o.visible=s.mode!=='jet'&&range(p,a.o.position)<(s.fast?33:78)
  if(a.o.visible){a.pose(s.time+a.id,'foot');a.footShade.visible=true}
 }
 if(s.mode!=='rickshaw')hero.pose(s.time,s.mode,steer,s.aiming,s.mode==='foot'&&s.swing>s.time)
 weapons.visual()
 hero.footShade.visible=s.mode==='foot'&&!s.swim&&p.y<.14
 for(let b of skiffs)b.o.visible=b===boat&&s.mode==='boat'||range(p,b.o.position)<(s.fast?138:690)
 let flying=s.mode==='jet',foot=s.mode==='foot',ship=s.mode==='boat'
 for(let l of headlights){l.visible=!s.fast||s.mode==='car'&&l.position.x>0;l.intensity=night*370}
 runwayJet.root.visible=!flying&&range(p,hangar)<380
 if(flying)jet.update(s.time,s.speed,s.boost,Math.abs(s.bank),Math.exp(-((s.speed-340)**2)/1250),resetTrail,false)
 resetTrail=false
 let q=target()||s.way;gate.visible=!!q&&s.job!==5&&s.mode!=='rickshaw'
 if(gate.visible){
 gate.position.copy(q)
 let r=s.job<0?3.1:flying?181:ship?13:6.38
 gate.scale.setScalar(r);gate.rotation.y=Math.atan2(p.x-q.x,p.z-q.z)
 }
 let aim=s.job===-1&&foot&&!s.near&&!auto.wrecked&&range(p,auto.o.position)<65
 sign.visible=aim;if(aim){sign.position.copy(auto.o.position);sign.position.y=2.58+.13*Math.sin(4*s.time);sign.rotation.y=s.yaw}
 let view=s.camera,angle=s.yaw+look
 let zoom=s.mode==='rickshaw'&&s.type<2?[6.04,8.5,5.8][view]:flying?[26,40,28][view]:foot?[4.35,6.72,3.8][view]:ship?(boat.sail?[16,21,12]:[10,15,9])[view]:[7.88,11.7,7.44][view]
 if(foot&&view===2)zoom=1.37
 if(s.aiming){zoom=2.02;angle=s.yaw+look}
 if(foot&&weapons.slot&&!s.aiming){view=0;zoom=3;angle=s.yaw;tilt=0}
 if(view===2)angle+=flying?1.24+.38*Math.sin(s.time*.4):PI
 let height=s.mode==='rickshaw'&&s.type<2?[2.69,3.86,2.04][view]:flying?[6.92,11,6][view]:foot?[2.23,3.65,2.13][view]:ship&&boat.sail?[6,8,6][view]:[3.13,5.55,2.46][view]
 if(s.aiming)height=1.77
 let aimY=flying?0:foot?1.28:ship?.86:1.01
 if(!foot&&!flying&&!ship&&seaRoad(p.x,p.z)){aimY=1.78;height=3.46}
 let focus=p.clone();focus.y+=aimY+(s.swim?1.25:0)
 let delta=new V(0,height-aimY+tilt*zoom,zoom)
 delta.applyEuler(new T.Euler(flying?s.pitch:0,angle,0,'YXZ'))
 if(!flying){
 for(let i=1;i<=18;i++){
 let pos=tmp.copy(focus).addScaledVector(delta,i/18)
 if(block(pos.x,pos.z,.15,pos.y)){delta.multiplyScalar(Math.max(.17,(i-1)/18));break}
 }
 }
 camera.position.copy(focus).add(delta);camera.position.y=Math.max(camera.position.y,.61)
 if(view!==2)focus.addScaledVector(new V(-Math.sin(angle),0,-Math.cos(angle)),flying?0:foot?1.78:3.88)
 if(s.aiming){
 let shoulder=new V(.53,.123,0).applyAxisAngle(up,s.yaw)
 camera.position.add(shoulder);focus.add(shoulder)
 }
 if(foot&&weapons.slot&&!s.aiming){
  camera.position.add(new V(.57,0,0).applyAxisAngle(up,s.yaw));camera.position.y=p.y+1.61
  focus.copy(p).add(new V(.57,1.23,-12).applyAxisAngle(up,s.yaw))
 }
 camera.lookAt(focus)
 if(flying&&view!==2){camera.rotateX(.138);camera.rotateZ(s.bank*.16)}
 camera.fov=lerp(camera.fov,(flying?63:59)+(s.boost?7:0)+(camera.aspect<1?13:0),Math.min(1,dt*6))
 if(s.intro>0){
 let progress=1-s.intro/3.4
 let az=1.05+1.57*progress+s.yaw
 let len=(flying?44:ship?13:8.4)*(1.2-progress*.4)
 let dir=new V(Math.sin(az)*len,len*(.21+.16*(1-progress)),Math.cos(az)*len)
 let point=p.clone().add(new V(0,flying?0:1,0))
 camera.position.copy(point).add(dir);camera.lookAt(point)
 }
 // Improve depth precision as altitude rises, retaining a close near plane on foot.
 camera.near=flying?clamp(camera.position.y*.016,.65,9):.26
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
 ride.visual(camera,dt,steer,s.brake,look,tilt,night)
 camera.updateMatrixWorld()
 audio()?.fly(flying?s.speed:Math.abs(s.speed)*7,s.boost,!foot)
 }
 return {s,summon,atStand,switchActor,step,visual,action,reset,startJob,target,nearby,tune,fix,repairCar:()=>{auto.bulletDamage=0;damage.repair()},cyclePaint,save,heat,entry,clearHeat}
}

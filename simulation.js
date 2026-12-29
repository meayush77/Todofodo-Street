import {overlap} from './impact'
import {posts} from './impact'
;(async()=>{
let assert=require('assert')
const spoken=[]
global.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
global.speechSynthesis={getVoices:()=>[],speak:u=>{spoken.push(u.text);u.onend?.()},cancel:()=>{}}
console.time('buildWorld')
await play('foot')
console.timeEnd('buildWorld')
assert(s)
const input={turn:0,lift:0,gas:0,boost:false,brake:false}
function tick(n=1,x={}){for(let i=0;i<n&&screen==='playing';i++)game.step(1/90,{...input,...x})}
function render(){
 game.visual(camera,.033,0,0,0);world(camera.position,12,0,quality,s.mode==='jet');draw();scene.updateMatrixWorld()
 let count=0,tri=0
 let fr=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 scene.traverseVisible(o=>{if(o.isMesh&&fr.intersectsObject(o)){
 count++;tri+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3*(o.count||1)
 }})
 console.log('Frame',s.mode,'draw calls',count,'visible triangles',tri)
}
tick();render()
assert.equal(s.near,ride)
assert.equal(new Set(s.crew.map(a=>a.o)).size,10)
for(let i=0;i<10;i++){
 choose(i);assert.equal(s.playerId,i);assert.equal(s.hero.o.name,cast[i])
 assert(s.hero.skin.isSkinnedMesh&&s.hero.skin.skeleton.bones.length===15)
 assert(s.hero.skin.material.map?.isTexture&&s.hero.skin.geometry.attributes.skinWeight)
 assert(s.crew.every(a=>a.o.parent===scene&&a.o.visible))
 press('KeyE');tick();assert.equal(s.mode,'rickshaw');assert(ride.active.driver===s.hero)
 assert(s.hero.o.parent===ride.active.cab);assert(s.crew.filter(a=>a.o.parent===scene).length===9)
 choose((i+1)%10);assert.equal(ride.active.driver.id,(i+1)%10)
 press('KeyE');tick();assert.equal(s.mode,'foot');assert.equal(s.near,ride)
 console.log('Loaded and seated',i,cast[i])
}
press('KeyE')
tick(340,{gas:1});assert.equal(s.type,1);assert.equal(s.job,-1);assert.equal(screen,'playing');assert(!('phase' in s))
press('KeyM');assert.equal(screen,'map');press('KeyM')
assert.equal(s.mode,'rickshaw')
free('foot');assert.equal(s.near,s.car)
press('KeyE');assert.equal(s.mode,'car')
tick(150,{gas:1});render();assert(s.p.z<480)
press('KeyM');assert.equal(screen,'map');press('KeyM')
press('KeyB');tick(70,{gas:1});render();assert.equal(s.mode,'boat')
press('KeyJ');press('KeyH');tick(235);render();assert.equal(s.speed,340)
press('KeyQ');tick(35);assert(s.roll>1);press('KeyE');tick();assert.equal(s.mode,'foot')
for(let m=0;m<6;m++){
 runJob(m)
 let n=0
 while(screen==='playing'&&n++<12000){
 let q=game.target()
 if(m===5){tick(1,{brake:true});continue}
 if(!q)break
 let d=q.clone().sub(s.p)
 s.yaw=Math.atan2(-d.x,-d.z)
 if(s.mode==='jet')s.pitch=Math.atan2(d.y,Math.hypot(d.x,d.z))
 tick(1,{gas:1,boost:true})
 }
 console.log('Mission',m,'result',$('title').textContent,'steps',n,'pos',s.p.toArray(),'hp',s.health);assert.equal($('title').textContent,'Mission complete')
}
free('car');s.health=1;s.yaw=-Math.PI/2
tick(400,{gas:1,boost:true});console.log('Collision',screen,s.health,s.p.toArray())
free('foot');render();assert.equal(s.health,100)

free('car');game.entry('car',new V(141,.04,270));s.money=4000
assert(game.cyclePaint());assert(game.tune());assert(game.fix())
assert.equal(s.money,2800)
game.heat(2);tick(75);assert.equal(s.heat,2)
free('jet');press('KeyH');tick(222);assert.equal(s.speed,340)
tick(30,{gas:-1});assert(!s.hold)
touch=true;innerWidth=810;innerHeight=390;fit();free('boat');tick(50);render()
free('foot');tick();render();pause();resume();assert.equal(screen,'playing')
console.log('Garage, patrol, throttle, narrow-screen HUD and pause tests passed')
for(let i=0;i<10;i++){game.switchActor(i);tick(4);game.visual(camera,.016,0,0,0)}
game.entry('foot',new V(-24,.04,455));game.action('KeyZ');game.action('Space');assert.equal(s.photos,1)
game.heat(5);assert.equal(s.cops.filter(a=>a.o.visible).length,5)
let route=gps(new V(140,0,-190),new V(140,0,-370))
console.log(route.map(p=>p.toArray()));assert(route.some(p=>[0,300].includes(p.x)))
console.log('Character selection, camera, five-star patrol and bridge routing OK')
// validate stations
changeStation();assert.equal(station,1);changeStation();assert.equal(station,2);changeStation();assert.equal(station,-1);changeStation();assert.equal(station,0)
free('car')
let startBalance=s.money
game.entry('car',new V(0,.04,236));s.speed=43;tick(36,{gas:1})
assert(s.traps&1);assert.equal(s.money,startBalance+750)
free('foot')
let skiff=s.skiffs.find(a=>a.sail)
game.entry('foot',skiff.o.position.clone());tick(1)
assert.equal(s.near,skiff);press('KeyE');tick(20,{gas:1});assert.equal(s.mode,'boat');assert.equal(s.boat,skiff)
free('foot');game.heat(1);s.cops[0].o.position.copy(s.p).add(new V(0,0,2))
s.car.o.position.x+=12
game.nearby();press('KeyE');assert.equal(s.mode,'car');assert(s.car.patrol.visible);assert.equal(s.heat,4)
free('foot');assert(!s.car.patrol.visible)
game.startJob(2);game.action('Space');assert.equal(s.intro,0);tick(30,{gas:1})
assert(s.remain<77);free('foot')
weather.mode=2;weather.flash=true;stormTick(new V(0,3,480),new V(0,0,-1),2,1,0,2,null)
assert(weather.pulse>.9);weather.flash=false;stormTick(new V(0,3,480),new V(0,0,-1),2.2,.2,0,2,null);assert.equal(weather.pulse,0)
console.log('Station selection, speed reward, sailing, patrol car, scene skip and lightning toggle passed.')
// Isolate contacts from road traffic while keeping the game's normal 90 Hz integration.
free('car')
let laneCar=s.traffic[0]
for(const a of s.traffic){a.at=100;a.started=false;a.stun=0;a.cooldown=0}
Object.assign(laneCar,{dir:-1,at:481.77,lane:0,vert:true,v:0,started:false})
game.entry('car',new V(-3.48,.04,486));s.speed=16
tick(1)
assert(laneCar.stun>0)
let zHit=laneCar.o.position.z
for(let i=0;i<75;i++){tick();assert(laneCar.o.visible)}
assert(zHit-laneCar.o.position.z>.2&&zHit-laneCar.o.position.z<4.5)
console.log('Bumper contact moved target by', (zHit-laneCar.o.position.z).toFixed(2),'metres without hiding it')
game.clearHeat()
const victim=s.people.find(n=>!n.down)
Object.assign(victim,{x:2,z:420,dir:1,lock:0,hp:2})
game.entry('car',new V(.58,.04,422.4));s.speed=18;tick(2)
assert(!victim.down&&victim.hp===2)
game.entry('car',new V(2,.04,422.3));s.speed=19;tick(1)
assert(victim.down)
game.clearHeat()
game.entry('foot',new V(2,.04,425));tick(90)
assert(victim.loot.visible&&victim.o.visible)
let settled=victim.o.position.clone(),money=s.money
game.entry('foot',new V(2,.04,421));tick(55)
assert(victim.o.position.equals(settled));assert(!victim.loot)
assert.equal(s.money,money+50);tick(43);assert.equal(s.money,money+50)
let pedestrian=s.people.find(n=>!n.down)
Object.assign(pedestrian,{x:2,z:419.31,dir:1,lock:0,hp:2})
press('KeyF');tick(12);assert.equal(pedestrian.hp,2)
tick(37);pedestrian.z=420;press('KeyF');tick(16);assert.equal(pedestrian.hp,1)
game.clearHeat();tick(46);press('KeyF');tick(18);assert(pedestrian.down)
game.clearHeat();free('car')
let lamp=posts.find(a=>!a.axis&&a.o.position.x===9&&a.o.position.z>350)
assert(lamp);let lp=lamp.o.position
game.entry('car',new V(lp.x,.04,lp.z+2.32));s.speed=8;tick()
assert.equal(s.health,98.75);s.speed=0;tick(75)
assert(lamp.angle>1.48);assert.equal(s.health,98.75)
console.log('Near miss, fall, persistent body, single payout, melee contact and breakaway lamp passed')


game.clearHeat();free('foot')
game.entry('foot',new V(-3.8,.04,481.5),Math.PI)
tick(115,{gas:1});assert(s.p.z<483.3,'walking through bonnet')
game.heat(3)
for(let c of s.cops.slice(0,3))c.o.position.set(-3.8,.04,486)
tick(90)
for(let [i,c] of s.cops.slice(0,3).entries()){
 assert(!overlap(s.car.o.position,0,c.o.position,c.o.rotation.y))
 for(let b of s.cops.slice(0,i))assert(!overlap(b.o.position,b.o.rotation.y,c.o.position,c.o.rotation.y))
}
console.log('Bonnet and three-patrol separation passed')
game.clearHeat()

// Undo the artificial all-cars-in-one-lane collision fixture before testing theft.
for(const a of s.traffic)if(a.market){a.at=a.homeAt;a.started=false;a.stun=0}
free('foot');game.atStand();tick()
assert.equal(missions.length,6)
assert(s.traffic.every(a=>a.driver.visible&&a.driver.parent===a.body))
assert(s.cops.every(a=>a.driver.visible))
for(const a of [...s.traffic,...s.cops]){
 a.driver.geometry.computeBoundingBox()
 const top=a.driver.geometry.boundingBox.max.y+a.driver.position.y
 assert(top<=a.seatY+.98&&top>=a.seatY+.72,'Driver head must be inside cabin')
}
const geometries=new Set()
scene.traverse(o=>{if(o.isMesh)geometries.add(o.geometry)})
for(const g of geometries)assert(g.attributes.position.array.every(Number.isFinite),'Non-finite vertex position')
console.log('Finite positions in '+geometries.size+' geometries and driver seat heights passed')
const first=s.traffic.find(a=>a.market)
const beside=first.o.position.clone();beside.x-=1.76
game.entry('foot',beside);tick(1);assert.equal(s.near,first)
const model=first.model
press('KeyE');tick(1)
assert.equal(s.mode,'car');assert.equal(s.car.model,model)
assert(!first.driver.visible&&first.parked&&s.drivers.pool.some(a=>a.o.visible))
assert(s.hero.o.parent===s.car.o&&s.heat>=2)
console.log('All moving cars have drivers. Market driver exit, parked-car swap and pursuit passed.')
game.clearHeat();free('car')
assert(!mobile.unlocked);assert(!mobile.unlock('bogus'))
assert(mobile.unlock('allcars'));assert(mobile.unlocked);resume()
for(let i=0;i<names.length;i++){
 assert(game.summon(i));assert.equal(s.car.model,i)
 assert(s.hero.o.parent===s.car.o)
 const pos=s.p.clone();tick(25,{gas:1});assert(s.p.distanceTo(pos)>.01)
}
assert(mobile.unlock('THAR'));assert.equal(s.car.model,3)
console.log('ALLCARS and all '+names.length+' driveable models passed')
game.heat(3);mobile.unlock('CLEAR');assert.equal(s.heat,0)
s.health=33;mobile.unlock('FIXIT');assert.equal(s.health,100)
const bal=s.money;mobile.unlock('PAISA');assert.equal(s.money,bal+5000)
free('foot');game.atStand();tick()
const dummy=s.people[0]
for(let i=1;i<=4;i++){
 Object.assign(dummy,{x:473.8,z:507,down:false,lock:0,hp:2,dir:1})
 s.yaw=0;tick(1)
 press('Digit'+(i+1));assert.equal(s.weapons.slot,i)
 press('KeyX');tick(1);assert(dummy.hp<2||dummy.down)
 tick(75);game.clearHeat()
}
for(let i=0;i<10;i++){
 choose(i);press('Digit'+(6+i%2));press('KeyX');assert(s.weapons.live>0)
 tick(158);assert.equal(s.weapons.live,0)
 game.clearHeat()
}
console.log('Four firearms, bomb and RDX across all ten players, cooldowns and cleanup passed')
// Test speech dispatch without depending on an installed voice.
assert.equal(voiceMode,'Calls only')
assert.deepEqual(spoken,[],'Unexpected speech during gameplay')
console.log('PASS Calls only kept all six events, driving, collisions and thefts silent')
voiceMode='Calls + events'
free('car')
for(const a of s.traffic){a.at=100;a.started=false;a.stun=0;a.cooldown=0}
function contact(speed){
 Object.assign(laneCar,{dir:-1,at:481.77,lane:0,vert:true,v:0,started:false,stun:0,cooldown:0,parked:false})
 laneCar.driver.visible=true
 game.entry('car',new V(-3.48,.04,486));s.speed=speed
 tick();assert(laneCar.stun>0)
 game.clearHeat()
}
function separate(){
 laneCar.stun=0;laneCar.at=400;laneCar.started=false
 tick();assert(!laneCar.inContact)
}
separate();contact(0);assert.equal(spoken.length,0)
separate();contact(3);assert.equal(spoken.length,0)
separate();contact(16);assert.equal(spoken.length,1)
s.time+=31;contact(16);assert.equal(spoken.length,1)
separate();contact(16);assert.equal(spoken.length,2)
assert.notEqual(spoken[0],spoken[1])
for(let i=0;i<100;i++){s.time+=.25;event('voice','bump')}
assert.equal(spoken.length,2)
s.time+=6;event('voice','taken');assert.equal(spoken.length,3)
s.time+=31;event('voice','taken');assert.equal(spoken.length,3)
voiceMode='Off';event('voice','bump');assert.equal(spoken.length,3)
console.log('PASS opt-in voice only for separated hard impacts or takeovers, with a 30s cooldown. No repeats on continuous contact, low speed, idle or Off.')
// Run the actual on-foot controls and simulation. Keep unrelated traffic away.
function clearRoad(){
 free('foot')
 for(const a of s.traffic)Object.assign(a,{at:100,started:false,stun:0,cooldown:0,parked:false})
 game.entry('car',new V(-3.48,.045,447),0)
 game.entry('foot',new V(-3.48,.045,486),0)
 tick(1)
 assert.equal(s.wrecks.length,0)
}
function toss(key){press('Digit'+key);press('KeyX');assert.equal(s.weapons.live,1)}
for(const key of [6,7]){
 for(let i=0;i<names.length;i++){
  clearRoad()
  s.car.setModel(i)
  s.car.o.position.z=480;s.car.o.rotation.y=i*.52
  toss(key);tick(86)
  assert(s.car.wrecked&&!s.car.o.visible&&s.wrecks.length===1,names[i]+' direct contact')
  const shell=s.wrecks[0]
  assert(shell.o.parent===scene&&shell.o.visible&&shell.shell.children.length>0)
  game.clearHeat();tick(20)
  game.entry('foot',new V(-3.48,.045,483.6),0)
  game.nearby();assert.notEqual(s.near,s.car)
  press('KeyE');assert.equal(s.mode,'foot')
  toss(key);tick(165)
  assert(s.wrecks.length===1&&s.wrecks[0]===shell)
  assert(mobile.unlock('FIXIT'))
  assert(!s.car.wrecked&&s.car.o.visible&&s.wrecks.length===0&&!shell.o.parent)
 }
 clearRoad()
 Object.assign(laneCar,{dir:1,at:476,lane:-6.96,vert:true,v:5,started:false})
 laneCar.driver.visible=true
 tick();toss(key);tick(90)
 assert(laneCar.wrecked&&!laneCar.o.visible&&!laneCar.driver.visible)
 assert.equal(s.wrecks.length,1)
 const pos=laneCar.o.position.clone()
 tick(125);assert(pos.equals(laneCar.o.position))
 clearRoad()
 Object.assign(laneCar,{parked:true,started:true})
 laneCar.o.position.set(-3.48,.045,479)
 laneCar.driver.visible=false
 tick();toss(key);tick(90)
 assert(laneCar.wrecked&&s.wrecks.length===1)
 clearRoad()
 toss(key)
 const unit=s.cops[0];unit.o.position.set(-3.48,.045,477);unit.o.rotation.y=PI
 tick(80)
 assert(unit.wrecked&&!unit.o.visible&&!unit.driver.visible&&!unit.siren.intensity)
 game.clearHeat();tick();assert.equal(s.wrecks.length,1)
 game.heat(1);assert(unit.o.visible&&!unit.wrecked&&unit.driver.visible)
 clearRoad();toss(key);tick(170)
 assert(!s.car.wrecked&&s.wrecks.length===0&&s.weapons.live===0)
 console.log('PASS key '+key+' direct hits on nine models, moving and parked traffic, patrol, wreck persistence, repair, missed throw and reset')
}
for(const key of [6,7]){
 clearRoad()
 s.car.o.position.set(1.68,.045,475);s.car.o.rotation.y=0
 toss(key);press('Digit2');tick(170)
 assert.equal(!!s.car.wrecked,key===7,'Area check should use original throw after switching equipment')
}
assert(game.summon(3));assert(s.car.o.visible&&!s.car.wrecked&&s.wrecks.length===1)
free('foot');assert.equal(s.wrecks.length,0)
console.log('PASS separate blast areas, loadout switching during flight and replacement car after destruction')
clearRoad()
s.car.o.position.z=478
laneCar.parked=true;laneCar.o.position.set(.1,.045,478);laneCar.o.rotation.y=0
tick();toss(7);tick(90);game.clearHeat()
assert.equal(s.wrecks.length,2)
assert(s.car.wrecked&&laneCar.wrecked)
const spare=s.traffic[1]
Object.assign(spare,{parked:true,started:true})
spare.o.position.set(-.75,.04,486);spare.o.rotation.y=0;spare.driver.visible=false
tick();assert.equal(s.near,spare);press('KeyE');tick()
assert.equal(s.mode,'car');assert(!s.car.wrecked&&s.car.o.visible&&spare.wrecked&&!spare.o.visible)
game.entry('foot',new V(-3.48,.045,630));tick(2)
assert.equal(s.wrecks.length,0)
clearRoad()
s.car.o.position.z=481.2
tick();assert.equal(s.near,s.car)
toss(6);press('KeyE');tick(60)
assert.equal(screen,'dialog');assert.equal(s.health,0)
assert(s.car.wrecked)
free('car');assert(s.car.o.visible&&!s.car.wrecked&&s.health===100)
console.log('PASS simultaneous damage, switching cars after a wreck, distance cleanup and restart after entering a car during a throw')
releaseChecks(assert,clearRoad,tick,toss)
})().catch(e=>{console.error(e);process.exitCode=1})

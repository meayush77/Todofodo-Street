// Also run these scenarios from npm test, after the original gameplay suite.
import {footprint} from './collision'
import {block,wet} from './coast'
function releaseChecks(assert,clearRoad,tick,toss){
 const q=s.traffic.slice(0,4)
 // Same fixture as the 0.278 m penetration observed with the v2 release.
 for(const reverse of [false,true]){
  clearRoad()
  const sign=reverse?-1:1
  game.entry('car',new V(-3.48,.045,490),0)
  s.car.setModel(7)
  for(const [i,n] of q.entries()){
   n.setModel(7);n.parked=n.started=true;n.driver.visible=false;n.o.visible=true
   n.o.rotation.y=0;n.o.position.set(-3.48,.045,490-sign*(5+i*5))
  }
  s.speed=sign*23
  let worst=0
  const orig=q[0].o.position.z
  for(let j=0;j<100;j++){
   tick(1,{gas:sign})
   const line=[s.car,...q]
   for(let i=0;i<4;i++){
    const gap=(line[i].o.position.z-line[i+1].o.position.z)*sign
    worst=Math.max(worst,4.88-gap)
    assert(line[i].o.visible&&line[i+1].o.visible)
   }
  }
  assert.equal(worst,0)
  assert((orig-q[0].o.position.z)*sign>1)
  console.log('4 pickups',reverse?'reverse':'forward','peak body overlap',worst,'m, first car moved',Math.abs(orig-q[0].o.position.z).toFixed(2),'m')
 }
 let tests=0
 for(let id=0;id<9;id++)for(let j=0;j<9;j++)for(const angle of [0,.52,Math.PI/2]){
  clearRoad()
  game.entry('car',new V(-3.48,.045,490),0)
  s.car.setModel(id)
  const other=q[0]
  other.setModel(j);other.parked=other.started=other.o.visible=true;other.driver.visible=false
  other.o.rotation.y=angle;other.o.position.set(-3.48,.045,484.3)
  s.speed=32
  for(let f=0;f<26;f++){
   tick()
   assert(!overlap(s.p,s.yaw,other.o.position,angle,...footprint(s.car),...footprint(other)),'Contact pair '+id+' / '+j+' angle '+angle)
  }
  assert(other.o.position.z<484.25&&other.o.visible)
  tests++
 }
 console.log('PASS bench 1 / physical separation across',tests,'fleet and angle pairs plus forward and reverse queues')
 for(const mode of ['car','rickshaw']){
  clearRoad()
  const n=s.people.find(v=>!v.down)
  Object.assign(n,{x:2,z:421,dir:1,lock:0,hp:2})
  game.entry(mode,new V(2,.045,425),0)
  s.speed=21;tick(52)
  assert(n.down&&n.roadFall&&n.pivot.rotation.x< -1.54)
  assert(s.p.z<n.o.position.z)
  const pos=n.o.position.clone();tick(55);assert(pos.equals(n.o.position))
 }
 console.log('PASS bench 2 / car and auto pedestrian strikes, fall and rest, plus earlier melee, near miss and single payout checks')
 for(let key=2;key<=5;key++){
  clearRoad()
  s.car.o.position.z=478;s.car.o.rotation.y=1.57
  press('Digit'+key);press('KeyX');tick(1)
  assert(s.car.bulletDamage>0&&!s.car.wrecked,'first shot '+key)
  for(let j=0;j<10&&!s.car.wrecked;j++){tick(67);press('KeyX');game.clearHeat()}
  assert(s.car.wrecked&&s.wrecks.length===1)
 }
 clearRoad()
 s.car.o.position.z=478
 toss(8);tick(105);assert(!s.car.wrecked&&s.weapons.live===1)
 press('Digit2');press('KeyX');assert(s.car.wrecked&&s.weapons.live===0,'shoot remote')
 clearRoad()
 for(let j=0;j<4;j++){s.yaw=j*.35;press('Digit8');press('KeyX');tick(64);game.clearHeat()}
 tick(184);assert.equal(s.weapons.live,4)
 press('KeyL');assert.equal(s.weapons.live,0)
 clearRoad();toss(6);tick(6);press('KeyL');assert.equal(s.weapons.live,0)
 console.log('PASS bench 3 / four guns, impact throws, missed throws, shooting a remote and triggering four remotes together')
 clearRoad()
 const a=new V(-185,0,176),b=new V(-185,0,-540)
 const route=gps(a,b)
 assert(route.length>1&&route.every(p=>p.x===-185))
 assert(!wet(-185,-280)&&seaRoad(-185,-280))
 assert(!block(476,-390,1.3)&&block(454,-527,1))
 cityStart(-188,116,'Bridge test')
 let top=0
 for(let i=0;i<1650&&s.p.z> -510;i++){
  tick(1,{gas:1});top=Math.max(top,s.p.y)
  assert(Math.abs(s.p.y-.045-deckHeight(s.p.x,s.p.z))<.001)
  assert(s.health===100&&screen==='playing')
 }
 assert(s.p.z<=-510&&top>7)
 console.log('PASS bench 4 / drive the Sea Link, GPS, BKC colliders, water, deck height and all six mission paths')
 clearRoad()
 const unique=new Set()
 for(let i=0;i<10;i++){
  choose(i)
  assert.equal(s.hero.face.parent,s.hero.head)
  const face=s.hero.face.getObjectByName('Projected face '+i)
  assert(face.geometry.attributes.position.count>1500)
  unique.add(face.material.map)
  for(const mode of ['foot','car','foot']){
   game.entry(mode,new V(-3.48,.045,480),0)
   game.visual(camera,.016,1,0,0);s.hero.o.updateMatrixWorld(true)
   assert(face.matrixWorld.elements.every(Number.isFinite))
  }
 }
 assert.equal(unique.size,10)
 console.log('PASS bench 5 / ten separate projected head meshes, face textures and rig parenting through seat switches')
 bikeChecks(assert,clearRoad,tick)
}

function bikeChecks(assert,clearRoad,tick){
 const flow=s.ride.flow
 const cases=[
  ['car',478.52,446,0,27,10,'rear'],
  ['rickshaw',478.52,446,0,15,10,'auto rear'],
  ['car',481.48,488,0,22,11,'head-on'],
  ['car',478.52,437,0,-12,10,'reverse'],
  ['car',474.5,441.5,-Math.PI/2,20,10,'side'],
  ['car',478.52,446,0,64,10,'boost']
 ]
 for(const [mode,x,z,yaw,speed,id,label] of cases){
  clearRoad()
  const b=flow.bikes[id],origin=b.p.clone()
  game.entry(mode,new V(x,.045,z),yaw);s.speed=speed
  const size=mode==='car'?footprint(s.car):[.81,1.55]
  let hits=0,health=s.health
  for(let i=0;i<110;i++){
   // Stop before the opposite shop wall on this perpendicular approach.
   if(label==='side'&&i===18)s.speed=0
   tick()
   if(s.health<health)hits++
   health=s.health
   assert(!overlap(s.p,s.yaw,b.p,b.yaw,...size,b.down?.58:.344,1),'Bike penetrated vehicle: '+label)
  }
  assert(b.down&&b.age>.5&&b.p.distanceTo(origin)>1,'Bike did not move: '+label)
  assert(b.rider.distanceTo(b.p)>1,'Rider failed to separate: '+label)
  assert.equal(hits,1,'Wrong impact count: '+label)
  assert(health>=98)
  console.log('PASS motorcycle /',label,'displacement',b.p.distanceTo(origin).toFixed(2),'m, damage events',hits)
 }
 clearRoad()
 game.entry('car',new V(476.5,.045,446),0);s.speed=25;tick(45)
 assert.equal(s.health,100);assert(!flow.bikes.some(b=>b.down))
 clearRoad()
 game.entry('car',new V(481.48,.045,488),0);tick(100)
 assert.equal(s.health,100);assert(!flow.bikes.some(b=>b.down))
 const b=flow.bikes[11]
 assert(!overlap(s.p,s.yaw,b.p,b.yaw,...footprint(s.car),.344,1))
 s.speed=9;tick(10);assert(b.down)
 s.speed=0;tick(450)
 const stop=b.p.clone();tick(360)
 assert(b.down&&b.p.distanceTo(stop)<.002)
 free('foot');assert(!flow.bikes.some(b=>b.down))
 console.log('PASS motorcycle / clean miss, stopped car, moving off, settling, persistence, reset')
}

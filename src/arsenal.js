import {deckHeight} from './mumbai'
// Arcade combat. All distances, effects and timers are in-game values.
import * as T from 'three'
import {scene,group,mesh,lit,box,V,PI,oval} from './models'
export const loadout=['Hands','Pistol','SMG','Shotgun','Carbine','Bomb','RDX','Remote']
const cadence=[.45,.28,.104,.72,.18,.85,.74,.64],reach=[1,35,26,17,58,0,0,0]
export function arsenal(s,impact,heat,burst,S,audio,notify,block,damage){
 const root=group(),models=[],up=new V(0,1,0),forward=new V()
 const flash=oval(root,lit(0xffdb76),0,0,0,.086,.084,.194)
 const path=box(scene,lit(0xffe294),0,0,0,.012,.012,1)
 let slot=0,next=0,hit=0,shine=0,selected=0
 path.visible=flash.visible=false
 function prop(i){
  const o=group(root)
  if(i===5){oval(o,0x4b6948,0,0,0,.092,.1,.09);box(o,0xcba653,0,.1,0,.076,.045,.053)}
  else if(i>=6){box(o,i===7?0x06706c:0xa33526,0,0,0,.21,.12,.16);box(o,0x292c30,0,0,0,.065,.14,.18);box(o,lit(i===7?0x70ffeb:0xeaff7b),0,.076,0,.038,.018,.056)}
  else{
   const len=[0,.24,.425,.78,.685][i]
   box(o,i===3?0x733b25:0x242e39,0,0,-len*.29,.081,.1,len)
   box(o,0x131822,0,-.094,0,.064,.174,.079).rotation.x=-.17
   if(i>1){box(o,0x394653,0,.064,-.09,.06,.055,.15);box(o,0x222629,0,-.103,-.136,.079,.161,.077).rotation.x=.29}
   box(o,0x111316,0,.018,-len*.819,.047,.048,.103)
   o.userData.end=-len*.819-.1
  }
  o.visible=false;return o
 }
 for(let i=1;i<=7;i++)models[i]=prop(i)
 const ammo=Array.from({length:10},()=>({o:null,life:0,v:new V()}))
 const flashes=Array.from({length:4},()=>{
  const o=group()
  const glow=mesh(o,new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0xff8732,transparent:true,depthWrite:false}))
  const circle=mesh(o,new T.RingGeometry(.92,1,28),new T.MeshBasicMaterial({color:0xffda78,transparent:true,side:T.DoubleSide,depthWrite:false}))
  circle.rotation.x=-PI/2;o.visible=false;return {o,glow,circle,t:0}
 })
 function equip(i){
  if(!Number.isInteger(i)||i<0||i>7||s.mode!=='foot')return
  slot=i;s.aiming=false;models.forEach((m,j)=>m.visible=j===i)
  notify(i?loadout[i]+'    /    '+(i>4?'Throw  •  Unlimited':'Fire  •  Unlimited'):'Hands   /   Punch',1.3)
 }
 function explosion(q,slot,direct){
  const fx=flashes[selected++%4];fx.o.visible=true;fx.o.position.copy(q);fx.o.position.y=deckHeight(q.x,q.z)+.2;fx.t=.53
  audio()?.blast();burst(q.x,fx.o.position.y+.56,q.z,22,.95)
  for(const n of s.people)if(n.o.visible&&!n.down&&n.o.position.distanceTo(q)<5.3)impact.strike(n,8)
  damage.blast(q,slot===7?6:slot,direct)
 }
 function pop(b,target){
  if(!b.o?.visible)return
  b.life=0;b.o.visible=false;b.waiting=false;b.host=null
  explosion(b.o.position,b.slot,target)
 }
 function detonate(){
  if(s.mode!=='foot'||s.intro)return
  const active=ammo.filter(b=>b.life>0)
  if(!active.length){notify('No active throws   /   8  Remote',1.4);return}
  for(const b of active)pop(b,b.host?.o.visible?b.host:null)
 }
 function fire(){
  if(s.mode!=='foot'||s.intro>0||s.swim||s.aiming||s.time<next)return
  next=s.time+cadence[slot]
  if(!slot){impact.punch();return}
  forward.set(-Math.sin(s.yaw),0,-Math.cos(s.yaw))
  if(slot>=5){
   const b=ammo.find(x=>x.life<=0);if(!b){notify('10 active  /  L or BOOM to clear');return}
   b.o?.removeFromParent();b.o=models[slot].clone();scene.add(b.o)
   b.o.visible=true;b.o.position.copy(s.p).addScaledVector(forward,.75);b.o.position.y+=1.3
   b.v.copy(forward).multiplyScalar(slot===5?11:8.3);b.v.y=4.1
   b.waiting=false;b.host=null;b.slot=slot;b.life=slot===5?1.33:1.64;S(340,.19,'sine',.18,126)
   heat(1);return
  }
  const from=s.p.clone().add(new V(.33,1.36,-.86).applyAxisAngle(up,s.yaw))
  let dist=reach[slot],best,car,charge
  for(let d=.6;d<dist;d+=.64)if(block(from.x+forward.x*d,from.z+forward.z*d,.05,from.y)){dist=d;break}
  for(const n of s.people){
   if(n.down||!n.o.visible)continue
   const X=n.x-from.x,Z=n.z-from.z,d=X*forward.x+Z*forward.z
   const side=Math.abs(X*forward.z-Z*forward.x)
   if(d>-.47&&d<dist&&side<(slot===3?1.43:.6)){dist=Math.max(.14,d);best=n}
  }
  // Compare the nearest intersections along the aim line in car-local axes.
  for(const a of [s.car,...s.traffic,...s.cops,...s.wrecks])if(a.o.visible){
   const q=a.o.position
   if(Math.abs(q.y-s.p.y)>2.1)continue
   const yaw=a.o.rotation.y,dx=from.x-q.x,dz=from.z-q.z,C=Math.cos(yaw),D=Math.sin(yaw)
   let lo=0,hi=dist
   for(const [offset,dir,extent] of [[dx*C-dz*D,forward.x*C-forward.z*D,a.bounds?.halfWidth||1.1],
      [dx*D+dz*C,forward.x*D+forward.z*C,a.bounds?.halfLength||2.38]]){
    if(Math.abs(dir)<.0001){if(Math.abs(offset)>extent)hi=-1;continue}
    const n=(-extent-offset)/dir,f=(extent-offset)/dir
    lo=Math.max(lo,Math.min(n,f));hi=Math.min(hi,Math.max(n,f))
   }
   if(hi>=lo&&lo<dist){dist=Math.max(.04,lo);best=null;car=a.kind==='car'?a:null}
  }
  for(const b of ammo)if(b.life>0){
   const q=b.o.position,X=q.x-from.x,Z=q.z-from.z,d=X*forward.x+Z*forward.z
   if(d>0&&d<dist+.14&&Math.abs(X*forward.z-Z*forward.x)<.61){
    charge=b;best=car=null;dist=d
   }
  }
  if(charge){pop(charge,charge.host);hit=s.time+.17}
  else if(best){impact.strike(best,slot===3||slot===4?7:3);hit=s.time+.17}
  else if(dist<reach[slot]){
   const contact=from.clone().addScaledVector(forward,dist)
   burst(contact.x,contact.y,contact.z,6,.38)
   if(car){
    hit=s.time+.17
    if(!car.bulletDamage)heat(1)
    car.bulletDamage=(car.bulletDamage||0)+[0,20,12,50,34][slot]
    if(car.bulletDamage>=100)explosion(contact,5,car)
    else notify('Vehicle   /   '+(100-car.bulletDamage)+'% remaining',.65)
   }
  }
  path.visible=true;shine=s.time+.077;path.position.copy(from).addScaledVector(forward,dist*.5)
  path.rotation.y=s.yaw;path.scale.z=dist
  S(slot===3?563:1284,slot===3?.31:.11,'noise',.81);S(126,.116,'sine',.42,34)
 }
 function step(dt){
  path.visible=s.time<shine
  for(const b of ammo)if(b.life>0){
   const q=b.o.position
   if(b.waiting){
    if(b.host){
     if(!b.host.o.visible||b.host.wrecked||b.host.model!==b.model||b.host.o.position.distanceToSquared(q)>36){
      b.host=null;q.y=deckHeight(q.x,q.z)+.15
     }else q.copy(b.offset).applyAxisAngle(up,b.host.o.rotation.y).add(b.host.o.position)
    }
    continue
   }
   b.life-=dt;b.v.y-=11*dt
   q.addScaledVector(b.v,dt);b.o.rotation.x+=dt*5
   const floor=deckHeight(q.x,q.z)+.14
   if(q.y<floor){q.y=floor;b.v.multiplyScalar(.42);b.v.y*=-.47}
   const wall=block(q.x,q.z,.1,q.y)
   const direct=wall?null:damage.intercept(q)
   if(wall||direct||b.life<=0){
    if(b.slot!==7){pop(b,direct);continue}
    b.waiting=true;b.life=1;b.o.rotation.set(0,0,0)
    if(direct){
     b.host=direct;b.model=direct.model;q.y=Math.min(q.y,direct.o.position.y+direct.bounds.height+.1)
     b.offset=q.clone().sub(direct.o.position).applyAxisAngle(up,-direct.o.rotation.y)
    }else q.y=floor
    notify('Remote ready   /   L or BOOM',1.5)
   }
  }
  for(const f of flashes)if(f.t>0){
   f.t-=dt;f.o.visible=f.t>0;let u=1-f.t/.53
   f.glow.scale.setScalar(.61+Math.sin(PI*u)*1.68)
   f.circle.scale.setScalar(.61+u*4.5);f.glow.material.opacity=.78*(1-u);f.circle.material.opacity=1-u
  }
 }
 function visual(){
  root.visible=slot>0&&s.mode==='foot'&&!s.swim&&!s.aiming
  if(!root.visible)return
  s.hero.pose(s.time,'foot',0,true);s.hero.camera.visible=false
  root.position.copy(s.p).add(new V(.25,1.4*s.hero.o.scale.y,-.52).applyAxisAngle(up,s.yaw))
  root.rotation.set(s.time<shine?.09:0,s.yaw,0,'YXZ')
  flash.visible=s.time<shine&&slot<5
  flash.position.z=models[slot].userData.end||0
 }
 function clear(){
  for(const b of ammo){b.life=0;if(b.o)b.o.visible=false}
  for(const f of flashes){f.t=0;f.o.visible=false}
  shine=hit=next=0
 }
 return {equip,fire,step,visual,clear,detonate,get slot(){return slot},get hit(){return s.time<hit},get live(){return ammo.filter(b=>b.life>0).length}}
}

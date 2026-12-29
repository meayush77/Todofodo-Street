import {overlap} from './impact'
import {V} from './models'

// Include bumper lips and spare wheels. The player, moving traffic and police
// must use the same footprint in the impact test and in the position solver.
export function footprint(a){
 const b=a.bounds
 return b?[Math.max(1.11,b.halfWidth+.06),b.halfLength+(a.model===3?.34:.094)]:[1.15,2.5]
}
const autoSize=[.81,1.55]
export function playerContact(s,a){
 return overlap(s.p,s.yaw,a.o.position,a.o.rotation.y,...(s.mode==='rickshaw'?autoSize:footprint(s.car)),...footprint(a))
}
export function nudge(a,normal,velocity){
 a.push=normal.clone().normalize().multiplyScalar(Math.min(13,Math.max(0,velocity)))
 a.spin=0;a.stun=.91;a.cooldown=.98
}
export function drift(a,dt){
 const q=a.o.position
 q.addScaledVector(a.push,dt);a.push.multiplyScalar(Math.exp(-dt*3.6))
 a.stun=Math.max(0,a.stun-dt)
 if(!a.stun&&!a.parked)a.at=a.vert?q.z:q.x
}
// Resolve multiple touching vehicles together. An impact cooldown must never
// suspend separation. Contacts against an immovable object pin the first car,
// so the correction propagates forward through a queue instead of oscillating.
export function resolveVehicles(s){
 const p=s.p,dynamic=[],fixed=[]
 function add(a,arr,size){
  const q=a.o.position
  arr.push({o:a.o,q,y:a.o.rotation.y,size:size||footprint(a),pinned:false})
 }
 for(const list of [s.traffic,s.cops])for(const a of list){
  if(a.o.visible&&a.o.position.distanceToSquared(p)<74*74)add(a,dynamic)
 }
 if(!dynamic.length)return
 if(!s.car.wrecked)add(s.car,fixed)
 add({o:s.ride.active.root},fixed,autoSize)
 for(const w of s.wrecks)add(w,fixed)
 if(s.mode==='foot')fixed.push({q:p,y:0,size:[.32,.32]})
 function contact(a,b){
  if(Math.abs(a.q.x-b.q.x)>6||Math.abs(a.q.z-b.q.z)>6)return null
  return overlap(a.q,a.y,b.q,b.y,...a.size,...b.size)
 }
 for(let pass=0;pass<24;pass++){
  let changed=false
  for(const a of dynamic){
   a.pinned=false
   for(const b of fixed){
    const d=contact(b,a)
    if(d){a.q.add(d);a.pinned=true;changed=true}
   }
  }
  for(let i=0;i<dynamic.length;i++)for(let j=i+1;j<dynamic.length;j++){
   const a=dynamic[i],b=dynamic[j],d=contact(a,b)
   if(!d)continue
   changed=true
   if(a.pinned&&!b.pinned){b.q.add(d);b.pinned=true}
   else if(b.pinned&&!a.pinned){a.q.sub(d);a.pinned=true}
   else{a.q.addScaledVector(d,-.5);b.q.addScaledVector(d,.5)}
  }
  if(!changed)break
 }
}

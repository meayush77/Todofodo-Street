import {reduced} from './lod'
// One baked seated mesh per traffic car. Displaced drivers use a short-lived pool of animated rigs.
import * as T from 'three'
import {person,freeze} from './rig'
import {scene,V,mesh} from './models'
const outfits=[0xe65835,0x28bdba,0xffb230,0x5473b9,0xc44881,0xf3ece6]
export function drivers(){
 const base=person(outfits[0],0xc78b67,false,new T.Group())
 base.pose(0,'car')
 const full=freeze(base),pose=reduced(full),pool=outfits.map(c=>person(c,0xc78b67))
 pool.forEach(a=>a.o.visible=false)
 const up=new V(0,1,0)
 function add(car,id){
  car.driverId=id%pool.length
  car.driver=mesh(car.body,pose,pool[car.driverId].skin.material,.406,car.seatY-.91,car.seatZ)
  car.driver.name='Seated driver'
  car.driver.castShadow=false
 }
 function exit(car,player){
  const a=pool[car.driverId],q=car.o.position
  car.driver.visible=false
  a.o.visible=true;a.age=0;a.o.position.copy(q)
  a.vel=new V(1,0,0).applyAxisAngle(up,car.o.rotation.y)
  if(a.vel.dot(player.clone().sub(q))>0)a.vel.negate()
  a.o.position.addScaledVector(a.vel,1.33)
  a.o.rotation.y=Math.atan2(-a.vel.x,-a.vel.z)
 }
 function detail(a,near){
  a.driver.geometry=near?full:pose
 }
 function update(dt){
  for(const a of pool)if(a.o.visible){
   a.age+=dt;a.o.position.addScaledVector(a.vel,dt*2.37)
   a.move(a.age*9,2.37);a.pose(a.age,'foot')
   if(a.age>2.4)a.o.visible=false
  }
 }
 return {add,exit,update,pool,detail}
}

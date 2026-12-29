import * as T from 'three'
import {scene,group,V,clamp} from '../models'
import {traffic,flock} from './traffic'
import {impacts} from './rain'
import {weather} from '../weather'
import {street} from './street'
import {buildRide} from './vehicles'
export const avenue=480,stand=new V(475.4,.043,510)
export function shift(s){
 const active=buildRide(scene,1)
 const lightsOnAuto=[];active.root.traverse(o=>{if(o.isLight)lightsOnAuto.push(o)})
 const district=group(scene,avenue),road=street(district),moving=group(district),flow=traffic(moving,s,avenue),birds=flock(moving),spray=impacts(moving)
 const local={x:0,z:0}
 // Pool a few lights around the active block. Fixed signs remain visible at distance.
 const lights=[0xffbd7b,0xffbd7b,0x34cfff,0xff2564,0xff6737,0x19abff].map((color,i)=>{
  let light=new T.PointLight(color,0,i<2?14:11,1.72);light.name='Market lamp'
  district.add(light);return light
 })
 function inDistrict(){
  local.x=s.p.x-avenue;local.z=s.p.z;local.time=s.time;local.type=s.mode==='car'?2:s.type
  local.fast=s.fast;local.speed=s.speed;local.bump=s.bump;local.yaw=s.yaw
  local.driving=s.mode==='car'||s.mode==='rickshaw'
  return s.mode!=='jet'&&Math.abs(local.x)<64&&local.z>-60&&local.z<600
 }
 function update(dt,onImpact){
  if(!inDistrict()){s.bump=0;return}
  flow.advance(dt,local,onImpact)
  if(local.driving){
   s.speed=local.speed
   const y=Math.abs(local.x)<8&&local.z>0&&local.z<540?road.height(local.x,local.z):0
   s.bump=T.MathUtils.lerp(local.bump,y,1-Math.exp(-dt*24))
  }
 }
 function drawDistrict(dt,cam,night){
  moving.visible=inDistrict()
  road.update(local.z,s.fast,moving.visible)
  lights.forEach((light,i)=>{
   const k=i%2?1:-1,step=i<2?20:16,offset=i<2?18:i<4?4:12
   let z=Math.round((local.z-2-offset)/step)*step+offset
   light.position.set(k*(i<2?6.89:8.37),i<2?5.94:2.55,z)
   const atten=clamp((550-z)/20,0,1)*clamp(z/12,0,1)
   light.visible=!s.fast||i<2;light.intensity=moving.visible?(.28+.72*night)*(i<2?78:49)*atten:0
  })
  road.light(night)
  if(!moving.visible)return
  flow.draw(local);birds(dt,local);spray(local,dt,weather.rain)
 }


 s.type=1;s.bump=0
 function reset(){
  flow.reset()
  active.bind(null);active.root.position.copy(stand);active.root.rotation.y=0
  active.animate(0,0,0,false,0)
 }
 function visual(cam,dt,steer,brake,look,tilt,night){
  drawDistrict(dt,cam,night)
  const riding=s.mode==='rickshaw'
  for(const o of lightsOnAuto)o.visible=!s.fast||riding
  active.root.visible=riding||active.root.position.distanceTo(s.p)<(s.fast?48:125)
  if(riding){
   active.root.position.copy(s.p);active.root.rotation.y=s.yaw
   active.animate(dt,s.speed,steer,brake,s.bump)
  }
 }
 reset()
 return {reset,visual,update,road,flow,active,bind:active.bind}
}

import {footprint} from '../collision'
import {overlap} from '../impact'
import {reduced} from '../lod'
import * as T from 'three'
import {V,paint,PI,clamp} from '../models'
import {person,freeze} from '../rig'
import {randomGenerator} from './street'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

function pool(stage,g,m,n){
 const o=new T.InstancedMesh(g,m,n),temp=new T.Object3D()
 o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.frustumCulled=false;o.castShadow=o.receiveShadow=true
 stage.add(o)
 return {o,begin(){o.count=0},place(x,y,z,angle=0,scale=1,lean=0,shade){
  temp.position.set(x,y,z);temp.rotation.set(0,angle,lean,'YXZ');temp.scale.setScalar(scale);temp.updateMatrix()
  if(shade){o.setColorAt(o.count,shade);o.instanceColor.needsUpdate=true}
  o.setMatrixAt(o.count++,temp.matrix);o.instanceMatrix.needsUpdate=true
 }}
}
export function motorbike(){
 const parts=[]
 function piece(g,x,y,z,col){
  g.translate(x,y,z)
  const a=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3),c=new T.Color(col)
  for(let i=0;i<a.count;i++)a.setXYZ(i,c.r,c.g,c.b)
  g.setAttribute('color',a);parts.push(g)
 }
 for(let z of [-.675,.675]){
  piece(new T.TorusGeometry(.25,.07,9,24).rotateY(PI/2),0,.32,z,0x14131e)
  piece(new T.CylinderGeometry(.196,.196,.08,16).rotateZ(PI/2),0,.32,z,0x847972)
  for(let k of [-1,1])piece(new T.CylinderGeometry(.027,.027,.66,8).rotateX(z<0?.29:-.5),k*.1,.59,z*.84,0xceccc8)
 }
 piece(new T.SphereGeometry(1,14,8).scale(.222,.225,.338),0,.765,-.228,0xcc3a25)
 piece(new T.BoxGeometry(.348,.35,.53),0,.5,.13,0x443c3c)
 piece(new T.BoxGeometry(.38,.143,.705),0,.789,.36,0x251d2b)
 piece(new T.BoxGeometry(.687,.041,.056),0,1.057,-.49,0xc4cabc)
 piece(new T.CylinderGeometry(.087,.063,.81,12).rotateX(PI/2),.186,.38,.449,0xc1b8a4)
 return mergeGeometries(parts)
}
// Positions are in world space for collision. Only instance transforms are district-local.
export function traffic(stage,world,avenue){
 const two=pool(stage,motorbike(),new T.MeshStandardMaterial({vertexColors:true,metalness:.38,roughness:.42}),12)
 const rig=person(0xf79543,0xad6e47,false,new T.Group())
 rig.skin.geometry=reduced(rig.skin.geometry);rig.pose(0,'cycle')
 const rider=pool(stage,freeze(rig),rig.skin.material,12)
 rig.move(0,0);rig.pose(0,'foot')
 const fallen=pool(stage,freeze(rig),rig.skin.material,12)
 const bikes=Array.from({length:12},(_,id)=>({id,p:new V(),velocity:new V(),rider:new V(),drift:new V()}))
 function start(b,z=22+42*b.id,dir=b.id%2?1:-1){
  b.p.set(avenue+dir*1.48,0,z);b.v=dir*7;b.yaw=dir>0?PI:0
  b.velocity.set(0,0,0);b.down=false;b.age=0;b.side=1
 }
 function reset(){for(const b of bikes)start(b)}
 function knock(b,n,force){
  b.down=true;b.age=0
  const side=Math.abs(n.x)>.05?Math.sign(n.x):Math.sign(b.p.x-avenue)||1
  b.side=side*Math.cos(b.yaw)
  b.velocity.copy(n).multiplyScalar(Math.min(16,3+force*.58))
  // Clear the bumper sideways, even for a broadside hit.
  b.velocity.x+=side*5.3*Math.abs(n.z)
  b.velocity.z+=b.v*(.22+.75*Math.abs(n.x))
  b.rider.copy(b.p);b.drift.copy(b.velocity).multiplyScalar(.65)
  b.drift.x-=side*6.8;b.v=0
 }
 function slide(b,dt){
  b.age+=dt
  b.p.addScaledVector(b.velocity,dt);b.velocity.multiplyScalar(Math.exp(-2.5*dt))
  b.rider.addScaledVector(b.drift,dt);b.drift.multiplyScalar(Math.exp(-2.3*dt))
 }
 function contact(b,s,size,onImpact){
  const n=overlap(world.p,s.yaw,b.p,b.yaw,...size,b.down?.58:.344,1)
  if(!n)return
  b.p.add(n)
  if(b.down||!s.driving)return
  n.normalize()
  const push=-s.speed*(n.x*Math.sin(s.yaw)+n.z*Math.cos(s.yaw))
  const closing=push-n.z*b.v
  if(push<.6||closing<1.2)return
  // A tipped bike has a wider footprint. Resolve it in the same physics step.
  const extra=overlap(world.p,s.yaw,b.p,b.yaw,...size,.58,1)
  if(extra)b.p.add(extra)
  knock(b,n,closing)
  s.speed*=.87
  onImpact?.(b.p,closing)
 }
 return {bikes,reset,
  advance(dt,s,onImpact){
   const size=s.driving?(world.mode==='rickshaw'?[.81,1.55]:footprint(world.car)):[.32,.32]
   for(const b of bikes){
    if(b.down){
     if(b.age>8&&Math.abs(b.p.z-s.z)>85){
      start(b,s.z>270?10:530,s.z>270?1:-1);continue
     }
     slide(b,dt)
    }else{
     b.p.z+=dt*b.v
     if(b.p.z>532||b.p.z<8)start(b,clamp(b.p.z,8,532),-Math.sign(b.v))
    }
    if(Math.abs(b.p.z-s.z)<6&&Math.abs(b.p.x-world.p.x)<6)contact(b,s,size,onImpact)
   }
  },
  draw(s){
   two.begin();rider.begin();fallen.begin()
   for(const b of bikes){
    const range=s.fast?38:75
    if(Math.abs(b.p.z-s.z)<range){
     const t=Math.min(1,b.age/.42),lean=b.side*t*t*(3-2*t)*PI/2
     const shift=Math.sin(lean)
     two.place(b.p.x-avenue+.52*shift*Math.cos(b.yaw),.014+.34*shift*shift,b.p.z,b.yaw,1,lean)
     if(!b.down)rider.place(b.p.x-avenue,.02,b.p.z+.19*Math.sign(b.v),b.yaw,.93)
    }
    if(b.down&&Math.abs(b.rider.z-s.z)<range){
     const t=Math.min(1,b.age/.48),lean=-b.side*t*PI/2
     fallen.place(b.rider.x-avenue+.8*Math.sin(lean)*Math.cos(b.yaw),.02+.19*t+.46*Math.sin(PI*t),b.rider.z,b.yaw,.93,lean)
    }
   }
  }
 }
}
export function flock(stage){
 const rand=randomGenerator(),count=28,black=paint(0x353345,.12,.58)
 const body=pool(stage,new T.SphereGeometry(1,7,5).scale(.092,.099,.202),black,count)
 const wingGeo=new T.ConeGeometry(.136,.56,4).rotateZ(-PI/2).scale(1,.19,1).translate(.275,0,.039)
 const wing=pool(stage,wingGeo,paint(0x757893),count*2)
 let origin=NaN
 let birds=Array.from({length:count},(_,i)=>({p:new V((rand()-.5)*12,5.39+rand()*3,-20-rand()*12),v:new V(rand()*2,rand()-.5,-3.5-rand()*2)}))
 return (dt,s)=>{
  if(!Number.isFinite(origin)||Math.abs(origin-s.z)>85){
   for(const bird of birds)bird.p.z=s.z-19-rand()*12
  }
  origin=s.z
  body.begin();wing.begin()
  birds.forEach(({p,v},i)=>{
   let coh=new V(),ali=new V(),sep=new V(),n=0
   for(let other of birds){
    let d=p.distanceToSquared(other.p);if(!d||d>22)continue
    n++;coh.add(other.p);ali.add(other.v)
    if(d<1.7)sep.addScaledVector(p.clone().sub(other.p),2/Math.max(.04,d))
   }
   if(n){
    v.addScaledVector(coh.multiplyScalar(1/n).sub(p),dt*.56)
    v.addScaledVector(ali.multiplyScalar(1/n).sub(v),dt*.7)
    v.addScaledVector(sep,dt*2.2)
   }
   v.x+=dt*(Math.sin(s.time*.9)*2.4-.37*p.x)
   v.y+=dt*(6.3+Math.sin(i+s.time)-p.y)
   v.z+=dt*(-4.8-v.z);v.clampLength(2,7.7);p.addScaledVector(v,dt)
   if(p.z>s.z+6||p.z<s.z-61)p.z=s.z-26-rand()*9
   const angle=Math.atan2(-v.x,-v.z)
   body.place(p.x,p.y,p.z,angle)
   for(let k of [-1,1])wing.place(p.x,p.y,p.z,angle+(k===1?0:PI),1,.84*Math.sin(s.time*11+i))
  })
 }
}

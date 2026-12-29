import * as T from 'three'
import {V,PI} from '../models'
import {randomGenerator} from './street'
// Short crowns of spray on the moving roof and on nearby paving.
export function impacts(stage){
 const rand=randomGenerator(451),n=190,drops=Array.from({length:n},(_,i)=>({age:rand(),relative:i<24,p:new V()}))
 const geo=new T.RingGeometry(.66,1,9).rotateX(-PI/2)
 const mat=new T.MeshBasicMaterial({color:0xbadfff,transparent:true,opacity:.4,depthWrite:false,side:T.DoubleSide})
 const rings=new T.InstancedMesh(geo,mat,n)
 stage.add(rings);rings.frustumCulled=false;rings.count=0
 const work=new T.Object3D()
 return (s,dt,strength)=>{
  rings.count=0
  if(strength<.08)return
  for(const d of drops){
   d.age+=dt*(d.relative?4.3:3.2)
   if(d.age>=1||!d.ready){
    if(d.ready)d.age%=1
    d.ready=true
    if(d.relative)d.p.set((rand()-.5)*1.08,.014,(rand()-.5)*.69)
    else d.p.set((rand()-.5)*15.3,.035,s.z+6-rand()*20)
   }
   let r=(.2+d.age)*(d.relative?.038:.126)
   if(d.relative&&!s.driving)continue
   if(d.relative){
    const offset=s.type===0?.46:0,h=[2.12,2.08,1.435,1.407][s.type]
    work.position.copy(d.p);work.position.z+=offset;work.position.applyAxisAngle(up,s.yaw)
    work.position.add(new V(s.x,h+s.bump,s.z))
   }else work.position.copy(d.p)
   work.scale.setScalar(r);work.updateMatrix()
   rings.setMatrixAt(rings.count++,work.matrix)
  }
  mat.opacity=.285*strength;rings.instanceMatrix.needsUpdate=true
 }
}
const up=new V(0,1,0)

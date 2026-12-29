// Use the same 3D rig, skin, outfit and head as the street, lit for inspection.
import * as T from 'three'
import {actor,cast} from './cast'
export function showroom(renderer){
 const stage=new T.Scene(),cam=new T.PerspectiveCamera(33,1,.04,6)
 const rigs=[]
 const fill=new T.HemisphereLight(0xd9eaff,0xffbc8e,1.41)
 stage.add(fill)
 function key(color,value,x,y,z){
  const l=new T.DirectionalLight(color,value)
  l.position.set(x,y,z);stage.add(l)
 }
 key(0xffeed6,1.61,2,2,-4);key(0x88e3ff,3.1,-2,2,1.5);key(0xffab72,1.64,2,1,2)
 stage.background=new T.Color(0x102735)
 let current
 return (id,angle,time,aspect)=>{
  if(current)current.o.visible=false
  if(!rigs[id]){
   const rig=rigs[id]=actor(id);stage.add(rig.o)
   rig.o.name=cast[id]+' / preview'
  }
  current=rigs[id];current.o.visible=true;current.o.rotation.y=angle
  current.pose(time,'foot')
  const h=current.o.scale.y,cy=1.602*h
  cam.aspect=aspect;cam.updateProjectionMatrix()
  cam.position.set(0,1.68*h,-Math.max(1.14,.68/aspect)*h);cam.lookAt(0,cy,0)
  renderer.setRenderTarget(null);renderer.render(stage,cam)
 }
}

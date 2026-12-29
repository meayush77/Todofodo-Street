import {face} from './faces'
import * as T from 'three'
import {assets} from './fleet'
import {group,blob,scene,PI,clamp,box,paint,oval} from './models'
const smooth=(lo,hi,v)=>T.MathUtils.smoothstep(v,lo,hi)
function weights(g){
 if(g.attributes.skinIndex)return
 const pos=g.attributes.position,ids=new Uint16Array(pos.count*4),w=new Float32Array(ids.length)
 for(let i=0;i<pos.count;i++){
  let X=pos.getX(i),x=Math.abs(X),y=pos.getY(i),leg=X<0?9:12,arm=X<0?3:6
  function pair(a,b,v){ids[i*4]=a;ids[i*4+1]=b;w[i*4]=1-v;w[i*4+1]=v}
  if(y>1.285&&x>.135){
   if(x<.355)pair(1,arm,smooth(.137,.269,x))
   else if(x<.65)pair(arm,arm+1,smooth(.414,.529,x))
   else pair(arm+1,arm+2,smooth(.674,.747,x))
  }else if(y>1.48)pair(1,2,smooth(1.52,1.607,y))
  else if(y>1.)pair(0,1,smooth(1.,1.25,y))
  else if(y>.68)pair(leg,0,smooth(.785,1.006,y))
  else if(y>.25)pair(leg+1,leg,smooth(.388,.546,y))
  else pair(leg+2,leg+1,smooth(.08,.17,y))
 }
 g.setAttribute('skinIndex',new T.BufferAttribute(ids,4));g.setAttribute('skinWeight',new T.BufferAttribute(w,4))
}
function fabric(asset,female,color,tone){
 const mat=new T.MeshStandardMaterial({...asset.material,roughness:.94})
 mat.customProgramCacheKey=()=>'streetwear'+female
 mat.onBeforeCompile=s=>{
  s.uniforms.cloth={value:new T.Color(color)}
  s.uniforms.tone={value:new T.Color(tone)}
  s.vertexShader='varying vec3 restPt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrestPt=position;')
  s.fragmentShader='varying vec3 restPt;uniform vec3 cloth,tone;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec3 src=diffuseColor.rgb;
   float skin=smoothstep(.01,.15,src.r-src.b);
   float clothArea=${female?'smoothstep(.017,.06,src.g-src.r)':'smoothstep(.001,.01,src.b-src.r)'};
   vec3 result=mix(src,src*tone*vec3(1.48,2.63,3.76),skin);
   if(restPt.y>1.0)result=mix(result,cloth*clamp((src.g+src.b)*${female?'2.0':'11.0'}+.13,.08,1.18),clothArea);
   else if(restPt.y>.17)result=mix(result,vec3(.04,.078,.13)*(.23+src.b*3.),.61);
   if(restPt.y>1.68&&src.r<.19)result*=.37;
   diffuseColor.rgb=result;`)
 }
 return mat
}
export function person(color,tone=0xb27853,female=false,root=scene){
 const asset=assets[female?4:3],g=asset.g;weights(g)
 const o=group(root),footShade=blob(o,1.22,1.05),pivot=group(o),skin=new T.SkinnedMesh(g,fabric(asset,female,color,tone))
 pivot.add(skin);skin.frustumCulled=true;skin.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.45);skin.castShadow=skin.receiveShadow=true
 const bones=[],centers=[]
 function joint(x,y,z,parent){
  const bone=new T.Bone(),pos=new T.Vector3(x,y,z)
  bone.position.copy(pos);if(parent!=null)bone.position.sub(centers[parent])
  ;(bones[parent]||skin).add(bone);bones.push(bone);centers.push(pos)
 }
 joint(0,.92,.021);joint(0,1.095,.032,0);joint(0,1.56,.012,1)
 for(let k of [-1,1]){
  joint(.221*k,1.445,.063,1);joint(.472*k,1.426,.085,bones.length-1);joint(.707*k,1.419,.057,bones.length-1)
 }
 for(let k of [-1,1]){
  joint(.105*k,.9,.015,0);joint(.126*k,.464,.052,bones.length-1);joint(.15*k,.095,.072,bones.length-1)
 }
 skin.updateMatrixWorld(true);skin.bind(new T.Skeleton(bones))
 const head=bones[2],torso=bones[1]
 function move(t,speed,jump,swim){
  const amt=clamp(Math.abs(speed)*.3,0,1)
  torso.rotation.set(-amt*.11,Math.sin(t)*.083*amt,0)
  bones[0].position.y=.92+amt*Math.abs(Math.cos(t))*.034
  head.rotation.set(0,0,0)
  for(let i=0;i<2;i++){
   const k=i*2-1,a=3+i*3,l=9+i*3,stride=Math.sin(t+i*PI)*amt
   bones[a].rotation.set(swim?t:-stride*.59-.108,0,-k*(jump?.81:1.345))
   bones[a+1].rotation.y=k*(.24+amt*.54)
   bones[l].rotation.x=jump?.44+.3*i:stride*.62
   bones[l+1].rotation.x=jump?-.93:-.083-amt*Math.max(0,-Math.cos(t+i*PI))*.73
  }
 }
 function pose(t,mode,steer=0,aim=false,punch=0){
  let sit=['car','boat','cycle','seat'].includes(mode)
  if(sit)move(0,0)
  head.rotation.y=Math.sin(t*1.6)*.076
  torso.rotation.z=.012*Math.sin(t*2.4)
  if(sit)torso.rotation.x=mode==='cycle'?-.3:.03
  for(let i=0;i<2;i++){
   let k=i*2-1,a=3+i*3,l=9+i*3
   if(sit){
    const pedaling=mode==='cycle'?Math.sin(t)*k*.48:0
    bones[l].rotation.x=1.33+pedaling;bones[l+1].rotation.x=-1.16-pedaling*.8
   }
   if(sit||aim||(punch&&i)){
    let relax=mode==='seat'
    bones[a].rotation.set(aim||punch?1.52:relax?.48:1.09+steer*k*.24,0,-k*(aim||punch?1.744:1.5))
    bones[a+1].rotation.y=k*(punch?.12:relax?.81:.47)
   }
  }
  footShade.visible=!sit
 }
 move(0,0)
 return {o,pivot,skin,footShade,head,torso,bones,move,pose}
}
// Bake an animated pose for GPU instancing without one skeleton draw per passerby.
export function freeze(rig){
 const obj=rig.skin;rig.o.updateMatrixWorld(true);obj.skeleton.update()
 const geo=obj.geometry.clone(),p=geo.attributes.position,n=geo.attributes.normal
 const v=new T.Vector3(),u=new T.Vector3()
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);u.fromBufferAttribute(n,i).add(v)
  obj.applyBoneTransform(i,v);obj.applyBoneTransform(i,u);u.sub(v).normalize()
  p.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i,u.x,u.y,u.z)
 }
 geo.deleteAttribute('skinIndex');geo.deleteAttribute('skinWeight');geo.computeBoundingSphere()
 return geo
}
export function outfit(index,values){
 const [shirt,sleeve,trim,tone,spec,beard,h]=values
 const rig=person(shirt,tone,index===6),{o,head,bones}=rig
 o.scale.set(index===6?.94:1.04,h,1)
 face(rig,index,tone)
 const camera=group(bones[2],0,.1,-.235);rig.camera=camera
 box(camera,0x101723,0,0,0,.16,.096,.073)
 oval(camera,paint(0x467396,.67,.14),0,0,-.047,.045,.045,.032)
 let pose=rig.pose;rig.pose=(...params)=>{camera.visible=!!params[3];pose(...params)}
 return rig
}

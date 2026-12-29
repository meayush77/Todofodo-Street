// Compact reader for the single-primitive GLBs bundled in this project.
import * as T from 'three'
import {scene,group,mesh,box,lit,paint,blob,PI,car as lowCar} from './models'
export const assets=[]
async function unpack(data,id){
 const raw=atob(data),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0)),b=bytes.buffer
 const end=20+new DataView(b).getUint32(12,true)
 const gltf=JSON.parse(new TextDecoder().decode(bytes.subarray(20,end)))
 const g=new T.BufferGeometry()
 for(let [i,name] of ['position','normal','uv','index'].entries()){
  let a=gltf.accessors[i],buf=gltf.bufferViews[a.bufferView],stride=[3,3,2,1][i]
  let Kind=i===3?(a.componentType===5125?Uint32Array:Uint16Array):Float32Array
  let attr=new T.BufferAttribute(new Kind(b,end+8+(buf.byteOffset||0)+(a.byteOffset||0),stride*a.count),stride)
  if(i===3)g.setIndex(attr);else g.setAttribute(name,attr)
 }
 g.rotateY(PI);g.computeBoundingBox()
 let size=g.boundingBox.getSize(new T.Vector3()),center=g.boundingBox.getCenter(new T.Vector3())
 g.translate(-center.x,-g.boundingBox.min.y,-center.z)
 if(id<3)g.scale(...[[2.22,1.32,4.73],[2.27,1.28,4.7],[2.19,1.73,4.85]][id].map((m,i)=>m/size.getComponent(i)))
 else g.scale(...Array(3).fill(1.82/size.y))
 const [map,orm,normalMap]=await Promise.all(gltf.images.map(async(item,i)=>{
  if(typeof Image==='undefined')return new T.Texture()
  let buf=gltf.bufferViews[item.bufferView],start=end+8+buf.byteOffset
  const blob=new Blob([bytes.subarray(start,start+buf.byteLength)],{type:item.mimeType})
  let image
  if(typeof createImageBitmap==='function')image=await createImageBitmap(blob,{resizeWidth:1024,resizeHeight:1024,colorSpaceConversion:'none'})
  else{image=new Image();image.src=URL.createObjectURL(blob);await image.decode();URL.revokeObjectURL(image.src)}
  const m=new T.Texture(image);m.flipY=false;m.needsUpdate=true;if(!i)m.colorSpace=T.SRGBColorSpace;return m
 }))
 return {g,material:{map,normalMap,roughnessMap:orm,metalnessMap:orm}}
}
export async function prepare(){
 if(assets.length)return
 for(const [i,data] of window.CITY_ASSETS.entries())assets[i]=await unpack(data,i)
}
export function carSkin(i,tint){
 const skin=new T.MeshPhysicalMaterial({...assets[i].material,clearcoat:.72,clearcoatRoughness:.19,roughness:.91,metalness:.66})
 if(tint&&i!==2){
  skin.customProgramCacheKey=()=>'coach'+i
  skin.onBeforeCompile=s=>{
   s.uniforms.tint={value:tint}
   let mask=i===0?'min(src.r,src.g*1.9)-src.b*1.5':'src.b-src.r*1.48'
   s.fragmentShader='uniform vec3 tint;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec3 src=diffuseColor.rgb;
   float paintZone=smoothstep(.028,.23,${mask});
   diffuseColor.rgb=mix(src,tint*clamp(${i===0?'src.g*1.53':'src.b*1.22'}+.1,.12,1.2),paintZone);`)
  }
 }
 return skin
}
import {makeCar} from './coach'
export function car(color,police=false,simple=false,root=scene,id=police?2:0){
 return makeCar(color,police,simple,root,id,assets,carSkin)
}

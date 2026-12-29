import {detail} from './surfaces'
import * as T from 'three'
export const PI=Math.PI, V=T.Vector3, clamp=T.MathUtils.clamp, lerp=T.MathUtils.lerp
export const scene=new T.Scene()
export function group(p=scene,x=0,y=0,z=0){let o=new T.Group();o.position.set(x,y,z);p.add(o);return o}
let cache=new Map()
export function paint(c,metalness=0,roughness=.73){
 if(c?.isMaterial)return c
 let k=c+'|'+metalness+'|'+roughness
 if(!cache.has(k))cache.set(k,new T.MeshStandardMaterial({color:c,roughness,metalness}))
 return cache.get(k)
}
export function lit(c){let k='b'+c;if(!cache.has(k))cache.set(k,new T.MeshBasicMaterial({color:c}));return cache.get(k)}
export function mesh(p,g,m,x=0,y=0,z=0){
 let o=new T.Mesh(g,paint(m));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o
}
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,9),barrel=new T.CylinderGeometry(1,1,1,16)
export function box(p,c,x,y,z,w,h,d){let o=mesh(p,cube,c,x,y,z);o.scale.set(w,h,d);return o}
export function oval(p,c,x,y,z,w,h,d){let o=mesh(p,sphere,c,x,y,z);o.scale.set(w,h,d);return o}
export function tube(p,c,x,y,z,r,h,b=r,n=16){let o=mesh(p,b===r?barrel:new T.CylinderGeometry(r,b,h,n),c,x,y,z);if(r===b)o.scale.set(r,h,r);return o}
export function canvas(w,h,draw){
 let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h)
 let m=new T.CanvasTexture(a);m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4;return m
}
const rubber=0x181922,chrome=paint(0xc6d4e1,.84,.22),shade=paint(0x101b26,.48,.13),glass=detail(new T.MeshPhysicalMaterial({color:0x2e5265,metalness:.29,roughness:.21,transparent:true,opacity:.64,clearcoat:1,depthWrite:false,side:T.DoubleSide}),'glass')
let shadow
export function blob(p,w,h){
 if(!shadow)shadow=new T.MeshBasicMaterial({map:canvas(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#100616ab');g.addColorStop(.6,'#160d20a0');g.addColorStop(1,'#16081600');c.fillStyle=g;c.fillRect(0,0,128,128)}),transparent:true,depthWrite:false})
 let o=mesh(p,new T.PlaneGeometry(w,h),shadow,0,.044,0);o.rotation.x=-PI/2;o.castShadow=false;return o
}
// Faceted cross sections with curved shoulders, ordered front to back.
function coach(p,m,rows){
 let v=[],ix=[],l=8
 rows.forEach(([z,b,t,w,a],i)=>{
 let h=t-b
 for(let [x,y] of [[-w*.88,b],[-w,b+.22*h],[-w,b+.73*h],[-a,t],[a,t],[w,b+.73*h],[w,b+.22*h],[w*.88,b]])v.push(x,y,z)
 if(i)for(let j=0;j<l;j++){let k=i*l+j,r=i*l+(j+1)%l;ix.push(k-l,k,r,r,r-l,k-l)}
 })
 for(let j=1;j<7;j++){let k=(rows.length-1)*8;ix.push(0,j,j+1,k,k+j+1,k+j)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g=g.toNonIndexed();g.computeVertexNormals()
 let d=paint(m);d.side=T.DoubleSide;return mesh(p,g,d)
}
let plate
export function car(color,police=false,simple=false){
 const o=group(),body=group(o),wheels=[],coat=new T.MeshPhysicalMaterial({color,metalness:.42,roughness:.255,clearcoat:.94,clearcoatRoughness:.1})
 blob(o,3.3,6.5)
 coach(body,coat,[[-2.35,.18,.57,.93,.87],[-2.08,.15,.79,1.08,.92],[-1.36,.17,.9,1.1,.95],[-.64,.18,.88,1.03,.94],[.58,.18,.87,1.055,.93],[1.39,.16,.98,1.135,.94],[2.04,.17,.94,1.1,.99],[2.29,.22,.88,1.02,.94]])
 coach(body,glass,[[-1.27,.74,.83,.94,.9],[-.4,.78,1.34,.9,.704],[.46,.77,1.36,.91,.71],[1.37,.78,.94,.94,.82]])
 coach(body,coat,[[-.45,1.314,1.36,.72,.69],[.21,1.34,1.406,.749,.666],[.62,1.31,1.356,.724,.692]])
 box(body,rubber,0,.248,2.285,1.96,.22,.08)
 box(body,rubber,0,.64,2.288,1.91,.3,.06)
 box(body,rubber,0,.366,-2.34,1.71,.23,.06)
 box(body,coat,0,.942,2.11,2.11,.066,.185)
 box(body,shade,0,.925,1.7,1.31,.065,.662)
 if(!plate)plate=new T.MeshBasicMaterial({map:canvas(256,60,c=>{c.fillStyle='#ffedd0';c.fillRect(0,0,256,60);c.fillStyle='#192029';c.font='bold 36px sans-serif';c.fillText('GA 08 AS 27',15,43)})})
 mesh(body,new T.PlaneGeometry(.55,.139),plate,0,.492,2.334)
 let tails=new T.MeshBasicMaterial({color:0xff273e})
 for(let s of [-1,1]){
 box(body,tails,s*.562,.735,2.331,.801,.057,.035)
 box(body,tails,s*.77,.645,2.332,.375,.035,.03)
 box(body,lit(0xffffd5),s*.714,.603,-2.321,.464,.073,.075).rotation.y=-s*.141
 box(body,coat,s*.83,1.109,-.858,.052,.067,1.01).rotation.x=-.54
 box(body,shade,s*.912,1.061,.347,.071,.54,.063)
 box(body,coat,s*1.065,.96,-.648,.286,.117,.163)
 box(body,rubber,s*1.039,.236,.025,.064,.133,2.61)
 if(!simple){
 box(body,rubber,s*1.06,.59,.79,.05,.318,.36).rotation.x=.4
 box(body,chrome,s*1.048,.79,.294,.02,.037,.195)
 for(let k of [.63,.846]){
 let exhaust=tube(body,chrome,s*k,.325,2.357,.095,.14);exhaust.rotation.x=PI/2
 tube(body,rubber,s*k,.325,2.431,.073,.016).rotation.x=PI/2
 }
 }
 for(let z of [-1.47,1.49]){
 let hub=group(o,s*1.018,.39,z),r=group(hub);wheels.push({hub,r,z})
 tube(r,rubber,0,0,0,.391,.293).rotation.z=PI/2
 tube(r,chrome,s*.151,0,0,.278,.019).rotation.z=PI/2
 tube(r,shade,s*.165,0,0,.244,.025).rotation.z=PI/2
 if(!simple)for(let k=0;k<6;k++)box(r,chrome,s*.182,0,0,.019,.472,.031).rotation.x=k*PI/6
 tube(r,chrome,s*.193,0,0,.073,.02).rotation.z=PI/2
 }}
 if(!simple)for(let k=0;k<7;k++)box(body,rubber,0,.972,1.38+k*.096,1.24,.036,.046)
 let patrol=police||!simple?group(body):null
 if(patrol){
 patrol.visible=police
 box(patrol,shade,0,1.43,0,1.56,.1,.34)
 for(let s of [-1,1]){
 box(patrol,0x133466,s*1.04,.61,0,.033,.29,1.886)
 box(patrol,lit(s===1?0xff1838:0x38aaff),s*.42,1.52,0,.804,.15,.306)
 }}
 return {o,body,patrol,wheels,coat,tails,kind:'car',v:0,damage:0}
}
export function launchBoat(sailColor){
 const o=group()
 coach(o,0xe9e4d6,[[-3,-.11,.96,.08,.1],[-1.68,-.26,.83,.94,.94],[.4,-.28,.78,1.16,1.16],[2.5,-.19,.74,1.12,1.12]])
 box(o,0x744937,0,.819,.67,1.94,.1,3.05)
 box(o,glass,0,1.097,-.62,1.85,.47,.095).rotation.x=.45
 for(let s of [-1,1]){
 box(o,0x0a7187,s*1.13,.481,.53,.087,.26,3.88)
 box(o,0xfef4c1,s*.52,1.1,.914,.74,.53,.334)
 box(o,rubber,s*.42,.54,2.68,.58,1.14,.52)
 }
 if(sailColor){
 tube(o,0x5d4a3a,0,4.4,-.67,.051,7.8)
 let rig=new T.BufferGeometry()
 rig.setAttribute('position',new T.Float32BufferAttribute([0,1.67,-.62,0,8.3,-.62,-.75,1.67,2.45],3))
 rig.computeVertexNormals()
 let canvasMat=paint(sailColor).clone();canvasMat.side=T.DoubleSide
 mesh(o,rig,canvasMat)
 }
 return {o,kind:'boat',sail:!!sailColor,v:0}
}
let floral
function textile(){
 if(floral)return floral
 floral=new T.MeshStandardMaterial({map:canvas(512,512,c=>{
 c.fillStyle='#08747b';c.fillRect(0,0,512,512)
 for(let i=0;i<64;i++){
 c.save();c.translate((i%8)*64+30,Math.floor(i/8)*64+31);c.rotate(i*4.31);c.fillStyle=i%3?'#d7d6a9':'#62a69b'
 for(let j=0;j<6;j++)for(let s of [-1,1]){
 c.beginPath();c.ellipse(s*6,j*7-19,12-j,.99+j*.22,-s*.71,0,PI*2);c.fill()
 }c.restore()
 }
 })});return floral
}
export function person(shirt,skin=0xa86646,hair=0x211716){
 const o=group(),torso=group(o,0,.955,0),arms=[],legs=[],cloth=shirt||textile(),jeans=0x192436
 const footShade=blob(o,1.35,1.02)
 oval(torso,jeans,0,-.03,0,.21,.153,.149)
 tube(torso,cloth,0,.246,0,.248,.203,.209,10).scale.z=.64
 oval(torso,cloth,0,.424,0,.273,.139,.164)
 oval(torso,cloth,0,.114,0,.228,.17,.157)
 tube(torso,skin,0,.566,0,.092,.18)
 let head=group(torso,0,.728,-.022)
 oval(head,skin,0,0,0,.144,.19,.146)
 oval(head,skin,0,-.057,-.069,.125,.121,.103)
 oval(head,hair,0,.103,.024,.163,.132,.152)
 oval(head,hair,0,.026,.067,.148,.142,.108)
 if(!shirt){
 for(let i=-2;i<=2;i++)oval(head,hair,.047*i,.174-i*.008,-.051,.066,.062,.112).rotation.x=.37
 box(head,shade,0,.003,-.151,.27,.057,.036)
 oval(head,skin,0,-.04,-.166,.03,.04,.028)
 oval(head,0x3e251e,0,-.134,-.067,.102,.054,.089)
 }
 for(let s of [-1,1]){
 let a=group(torso,.241*s,.422,0),l=group(o,s*.108,.921,0)
 a.rotation.z=s*.105
 arms.push(a)
 oval(a,cloth,0,-.093,0,.092,.174,.105)
 oval(a,skin,0,-.257,0,.069,.153,.076)
 let elbow=group(a,0,-.34,0);elbow.rotation.x=.274
 oval(elbow,skin,0,-.125,0,.056,.167,.061)
 oval(elbow,skin,0,-.294,0,.058,.091,.059)
 if(!shirt&&s===-1)tube(elbow,0xffbf56,0,-.227,0,.065,.045)
 oval(l,jeans,0,-.211,0,.106,.286,.119)
 let k=group(l,0,-.408,0);oval(k,jeans,0,-.204,0,.081,.248,.096)
 oval(k,0xf3ece2,0,-.414,-.055,.097,.087,.172)
 box(k,0xccb699,0,-.468,-.052,.174,.048,.273)
 legs.push([l,k])
 }
 return {o,torso,footShade,head,arms,legs,move(t,s,jump=false,swim=false){
 let amount=Math.min(1,Math.abs(s)/4),phase=t
 legs.forEach(([l,k],i)=>{
 let f=Math.sin(phase+i*PI)
 l.rotation.x=jump?.31+i*.38:f*amount*.82
 k.rotation.x=jump?-.82:-.079-Math.max(0,-Math.cos(phase+i*PI))*.94*amount
 arms[i].rotation.x=swim?phase+i*PI:jump?.45:-f*amount*.72+.081
 })
 torso.position.y=.955+Math.abs(Math.sin(phase))*.048*amount
 torso.rotation.y=.116*Math.sin(phase)*amount;torso.rotation.x=-.21*amount
 head.rotation.y=.077*Math.sin(phase*.48)
 }}
}

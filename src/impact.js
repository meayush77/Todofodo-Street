import * as T from 'three'
import {group,box,mesh,canvas,PI,V,scene,clamp,lit} from './models'
export const posts=[]
export function post(x,z,side){
 const o=group(scene,x,0,z)
 box(o,0x354448,0,3.35,0,.154,6.7,.154)
 box(o,0x324651,-side*.85,6.68,0,1.88,.172,.24)
 box(o,lit(0xffdc8e),-side*1.58,6.55,0,.76,.12,.34)
 posts.push({o,angle:0})
}
// Circle against the nearest point on a rotated footprint. Steps are <= 1/90 s.
export function touches(p,yaw,q,r,w=1.12,h=2.39){
 const dx=q.x-p.x,dz=q.z-p.z,c=Math.cos(yaw),v=Math.sin(yaw)
 return Math.hypot(Math.max(0,Math.abs(dx*c-dz*v)-w),Math.max(0,Math.abs(dx*v+dz*c)-h))<=r
}
// Minimum separating axis for oriented vehicle footprints. Treat a cooldown as
// an audio/damage throttle only. Position constraints run on every step.
export function overlap(p,yaw,q,yaw2,w=1.12,h=2.39,w2=1.12,h2=2.39){
 const dx=q.x-p.x,dz=q.z-p.z
 if(Math.abs(dx)>6||Math.abs(dz)>6)return null
 let depth=Infinity,nx=0,nz=0
 for(let a of [yaw,yaw+PI/2,yaw2,yaw2+PI/2]){
  const c=Math.cos(a),v=-Math.sin(a),sep=dx*c+dz*v
  const d=w*Math.abs(Math.cos(a-yaw))+h*Math.abs(Math.sin(a-yaw))+w2*Math.abs(Math.cos(a-yaw2))+h2*Math.abs(Math.sin(a-yaw2))-Math.abs(sep)
  if(d<=0)return null
  if(d<depth){depth=d;nx=c*(sep<0?-1:1);nz=v*(sep<0?-1:1)}
 }
 return new V(nx*(depth+.009),0,nz*(depth+.009))
}
export const bumpers=(...a)=>!!overlap(...a)
export function contacts(s,people,heat,burst,S,notify,save){
 let rand=Math.random,index=0
 const blood=new T.MeshBasicMaterial({map:canvas(256,256,c=>{
  c.fillStyle='#8f1024';for(let j=0;j<137;j++){
   let a=rand()*PI*2,r=rand()*117,sz=r<44?rand()*21:rand()*5
   c.beginPath();c.arc(128+Math.cos(a)*r,128+Math.sin(a)*r,sz,0,PI*2);c.fill()
  }
 }),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
 const mat=new T.SpriteMaterial({map:canvas(128,128,c=>{
  c.fillStyle='#096a49';c.beginPath();c.arc(64,64,57,0,PI*2);c.fill()
  c.strokeStyle='#86ffb8';c.lineWidth=7;c.stroke();c.font='bold 81px Arial';c.textAlign='center';c.fillStyle='#fff3c4';c.fillText('₹',64,93)
 }),depthWrite:false})
 let splatter=Array.from({length:28},()=>{
  let o=mesh(scene,new T.PlaneGeometry(1.63,1.44),blood);o.rotation.x=-PI/2;o.castShadow=o.visible=false;return o
 })
 const dots=Array.from({length:48},()=>{
  let o=mesh(scene,new T.IcosahedronGeometry(.041,0),0x94101a)
  o.visible=o.castShadow=false;return {o,v:new V()}
 })
 const dist=q=>Math.hypot(q.x-s.p.x,q.z-s.p.z)
 function strike(n,force){
  const q=n.o.position
  if(n.down||n.lock>0)return
  n.hp=(n.hp??2)-(force>=6.4?2:1);n.lock=.64
  let spot=splatter[index++%splatter.length];spot.position.set(q.x,.039,q.z);spot.rotation.z=rand()*6;spot.visible=true;spot.scale.setScalar(n.hp>0?.49:.86)
  for(let i=0;i<16;i++){
   let d=dots[(index%3)*16+i];d.o.visible=true;d.o.position.copy(q);d.o.position.y=1.1
   d.v.randomDirection().multiplyScalar(1.58+rand()*2.3);d.v.y+=1.34
  }
  heat(1);S(122,.21,'noise',.49,55)
  if(n.hp<=0){
   n.down=true;n.age=0;n.move(0,0);n.o.rotation.y=s.yaw+(s.speed<0?PI:0)
   n.loot=new T.Sprite(mat);n.loot.scale.setScalar(.67);scene.add(n.loot);n.loot.visible=false
   n.loot.position.copy(q);n.loot.position.y=.94
  }
 }
 function punch(){
  if(s.time<(s.swing||0)||s.swim||s.p.y>.56)return
  s.swing=s.time+.45;s.check=s.time+.119
 }
 function advance(dt){
  let best=null,range=1.028,check=s.check>0&&s.time>=s.check
  for(let d of dots)if(d.o.visible){d.o.position.addScaledVector(d.v,dt);d.v.y-=dt*12;if(d.o.position.y<.035)d.o.visible=false}
  for(let a of posts){
   const q=a.o.position,d=dist(q)
   a.o.visible=d<140
   if(!a.axis&&(s.mode==='car'||s.mode==='rickshaw')&&Math.abs(s.speed)>1.8&&d<3&&touches(s.p,s.yaw,q,.126,...(s.mode==='rickshaw'&&s.type<2?[.72,1.31]:[]))){
    a.axis=new V(-Math.cos(s.yaw),0,Math.sin(s.yaw)).multiplyScalar(Math.sign(s.speed))
    a.rate=1.35;s.health=Math.max(1,s.health-1.25);s.speed*=.972;burst(q.x,.58,q.z);S(220,.39,'noise',.85)
   }
   if(a.axis&&a.angle<1.543){
    a.rate+=7*dt;a.angle=Math.min(1.543,a.angle+dt*a.rate)
    a.o.quaternion.setFromAxisAngle(a.axis,a.angle)
   }
  }
  for(let n of people){
   let o=n.o,q=o.position
   n.lock=Math.max(0,(n.lock||0)-dt)
   if(n.down){
    n.age+=dt;let t=clamp(n.age/(n.roadFall?.23:.621),0,1);t=t*t*(3-2*t)
    n.pivot.rotation.x=-(n.roadFall?.34*(1-t):0)-PI/2*t;q.y=.04+.168*t;n.footShade.visible=false
    o.visible=dist(q)<74
    if(n.loot){
     n.loot.visible=n.age>.53&&o.visible;n.loot.position.y=.98+.085*Math.sin(4*s.time)
     if(n.age>1.25&&dist(q)<1.86){
      scene.remove(n.loot);n.loot=null;s.money+=50;save();notify('+₹50   •   CASH');S(739,.4,'sine',.39,1040)
     }
    }
    continue
   }
   let d=dist(n);o.visible=d<(s.fast?29:70)
   if(!o.visible)continue
   if(!n.lock){
    n.z+=dt*n.dir*1.27
    if(n.market){
    if(n.z>524||n.z<12){n.dir*=-1;n.z=clamp(n.z,12,524)}
   }else if(Math.abs(n.z)>746||(n.z>-327&&n.z< -234)){
     n.dir=n.z>746||n.z< -280&&n.z> -327?-1:1
     n.z=n.z>746?745.99:n.z< -746?-745.99:n.dir===1?-233.99:-327.01
    }
    n.phase+=dt*4.8;n.move(n.phase,1.97)
   }
   n.pivot.rotation.x=Math.sin(n.lock*PI/.64)*.43
   q.set(n.x,.04,n.z);o.rotation.y=n.dir===1?PI:0
   if((s.mode==='car'||s.mode==='rickshaw')&&d<3.4&&Math.abs(s.speed)>1.7){
    const b=s.car.bounds,small=s.mode==='rickshaw'
    const contact=touches(s.p,s.yaw,q,.239,small?.73:b.halfWidth,small?1.45:b.halfLength+.05)
    if(contact&&!n.contact){
     const speed=Math.abs(s.speed)
     if(speed>=6.4)n.lock=0
     strike(n,speed)
     if(n.down){
      n.roadFall=true;s.speed*=.952
      n.pivot.rotation.x=-.34
     }
    }
    n.contact=contact
   }else n.contact=false
   if(check&&s.mode==='foot'&&d<range&&!n.lock){
    const dx=q.x-s.p.x,dz=q.z-s.p.z
    if(-dx*Math.sin(s.yaw)-dz*Math.cos(s.yaw)>.47*d&&Math.abs(dx*Math.cos(s.yaw)-dz*Math.sin(s.yaw))<.52){range=d;best=n}
   }
  }
  if(check){s.check=0;if(best)strike(best,3)}
 }
 return {punch,advance,strike}
}

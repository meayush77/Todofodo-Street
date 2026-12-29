// Arcade vehicle damage. Wrecks keep the actual car silhouette but never its driver,
// patrol lamps or physics controller. Geometry and the two burnt materials are shared.
import * as T from 'three'
import {scene,group,blob,canvas,paint,mesh,PI} from './models'
import {touches} from './impact'

export function carDamage(s,burst,notify,block,fail){
 const wrecks=[],steel=paint(0x51443c,.39,.73),soot=paint(0x1f2023,.22,.95)
 const cars=[s.car,...s.traffic,...s.cops]
 const glow=canvas(96,96,c=>{
  const gradient=c.createRadialGradient(48,48,1,48,48,47)
  for(const [d,color] of [[0,'#ffffffff'],[.36,'#ffffffd9'],[.68,'#ffffff61'],[1,'#ffffff00']])gradient.addColorStop(d,color)
  c.fillStyle=gradient;c.fillRect(0,0,96,96)
 })
 // Recycle flame and smoke sprites even when the throw button stays down.
 const fires=Array.from({length:4},()=>{
  const root=group();root.visible=false
  const lit={map:glow,transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending}
  const spill=mesh(root,new T.PlaneGeometry(7,8),new T.MeshBasicMaterial({...lit,color:0xff6316}),0,.095,0)
  spill.rotation.x=-PI/2;spill.castShadow=spill.receiveShadow=false
  const puffs=Array.from({length:16},(_,i)=>{
   const smoke=i>=9
   const sprite=new T.Sprite(new T.SpriteMaterial({...lit,blending:smoke?T.NormalBlending:T.AdditiveBlending,
    color:smoke?(i%2?0x1c1b23:0x514b4b):i%3?0xff4506:0xffbf31}))
   root.add(sprite)
   return {sprite,smoke,phase:i*.618,dx:Math.sin(i*11)*.56,dz:Math.cos(i*17)*1.28}
  })
  return {root,puffs,spill,age:0}
 })
 let cursor=0
 function ignite(a){
  const o=group();o.position.copy(a.o.position);o.rotation.y=a.o.rotation.y
  blob(o,3.9,6.7)
  const shell=a.outer.clone()
  shell.traverse(part=>{if(part.isMesh)part.material=part.material===a.coat||part.material.isMeshPhysicalMaterial?steel:soot})
  o.add(shell)
  const wreck={o,shell,age:0,bounds:a.bounds,model:a.model}
  wrecks.push(wreck)
  a.wrecked=wreck;a.o.visible=false
  if(a.driver)a.driver.visible=false
  if(a.siren)a.siren.intensity=0
  const f=fires[cursor++%fires.length]
  f.base=a.bounds.height*.76
  f.root.position.copy(o.position);f.root.rotation.y=o.rotation.y;f.root.visible=true;f.age=0
  burst(o.position.x,o.position.y+1.15,o.position.z,28,1.6)
 }
 function remove(w){
  const i=wrecks.indexOf(w)
  if(i===-1)return
  w.o.removeFromParent();wrecks.splice(i,1)
  for(const f of fires)if(f.root.position.distanceToSquared(w.o.position)<.01)f.root.visible=false
 }
 function repair(){
  if(!s.car.wrecked)return
  remove(s.car.wrecked);s.car.wrecked=null;s.car.o.visible=true
 }
 function close(a,q,r){
  const p=a.o.position,b=a.bounds
  return a.o.visible&&!a.wrecked&&Math.abs(p.x-q.x)<r+3&&Math.abs(p.z-q.z)<r+3&&
   touches(p,a.o.rotation.y,q,r,b.halfWidth,b.halfLength)
 }
 function intercept(q){
  // Forgive slight overthrows at roof level with the game's fixed vertical aim.
  for(const a of cars)if(close(a,q,.13)&&q.y<=a.o.position.y+a.bounds.height+.78)return a
 }
 function blast(q,slot,direct){
  let count=0,playerLost=false
  for(const a of cars){
   if(a.wrecked||!a.o.visible)continue
   if(a!==direct){
    if(!close(a,q,slot===6?5.1:3.45))continue
    const p=a.o.position,dx=p.x-q.x,dz=p.z-q.z
    let blocked=false
    for(let t=.1;t<1;t+=.1)if(block(q.x+dx*t,q.z+dz*t,.05,.9)){blocked=true;break}
    if(blocked)continue
   }
   if(a===s.car&&s.mode==='car')playerLost=true
   ignite(a);count++
  }
  if(count)notify(count===1?'CAR DESTROYED':count+' CARS DESTROYED',2.1)
  if(playerLost){s.health=0;s.speed=0;fail('Vehicle wrecked')}
 }
 function step(dt){
  for(let i=wrecks.length-1;i>=0;i--){
   const w=wrecks[i],dist=w.o.position.distanceToSquared(s.p)
   if(dist>110*110){remove(w);continue}
   w.age+=dt
   const t=Math.min(1,w.age/.68),hop=Math.sin(PI*t)
   w.shell.scale.y=1-.21*t
   w.shell.position.y=.76*hop+.051*t
   w.shell.rotation.z=.19*hop+.052*t
   w.shell.rotation.x=.092*hop
  }
  for(const f of fires)if(f.root.visible){
   const t=f.age+=dt
   if(t>9){f.root.visible=false;continue}
   const flash=Math.max(0,1-t/.62),fire=Math.min(1,Math.max(0,(5.3-t)*.5))
   f.spill.material.opacity=(.46+.05*Math.sin(t*19))*fire+.55*flash
   for(const {sprite,smoke,phase,dx,dz} of f.puffs){
    const u=(phase+t*(smoke?.39:1.84))%1
    const size=smoke?1.7+u*2.7:fire*(1.87-u*1.1)+flash*1.9
    sprite.visible=smoke?t>.14:fire>0
    sprite.position.set(dx+u*(smoke?1.1:.15),f.base+u*(smoke?4.5:1.86+flash*.9),dz+.16*Math.sin(t*7+phase))
    sprite.scale.set(size,size*(smoke?1:1.77),1)
    sprite.material.opacity=smoke?.87*(1-u*u)*Math.min(1,9-t,t*2):(.97+flash)*(1-u*.47)*fire
   }
  }
 }
 function clear(){
  for(const w of wrecks)w.o.removeFromParent()
  wrecks.length=0
  for(const f of fires)f.root.visible=false
  for(const a of cars)a.bulletDamage=0
  for(const a of cars)if(a.wrecked){
   a.wrecked=null
   if(a.driver)a.driver.visible=!a.parked
   a.o.visible=!s.cops.includes(a)
  }
 }
 return {wrecks,intercept,blast,step,clear,repair}
}

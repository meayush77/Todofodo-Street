import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {group,box,oval,tube,mesh,lit,paint,canvas,PI,V,blob} from '../models'
import {car} from '../fleet'


export const choices=[
 ['Pedal • Cycle',32,'Three wheels, painted bench and a pedal crank.'],
 ['Mango • Auto',56,'A covered three-wheeler with a tight turning circle.'],
 ['Indigo • Taxi',80,'A quick coupe for longer fares.'],
 ['Comet • GT',130,'A fast fare with a drifting tail.']
]
const chrome=paint(0xd4e4ee,.85,.18),rubber=paint(0x181720,.06,.88),iron=paint(0x23202b,.63,.38)
const bright=(col,n=2.8)=>{const a=new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:n,roughness:.22});return a}
export function rounded(p,m,x,y,z,w,h,d,r){
 return mesh(p,new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z)
}
export function strut(p,a,b,r,m){
 let d=new V(...b).sub(new V(...a)),c=new V(...a).addScaledVector(d,.5)
 let bar=tube(p,m,c.x,c.y,c.z,r,d.length())
 bar.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize());return bar
}
function arch(p,m,z,y,w,r){
 const path=[[-w,.59,z],[-w,y-.16,z],[-w+.074,y-.046,z],[-w+.22,y,z],[0,y+.025,z],[w-.22,y,z],[w-.074,y-.046,z],[w,y-.16,z],[w,.59,z]]
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(path.map(a=>new V(...a))),44,r,8),m)
}
function decal(p,x,y,z,w,h,draw,em=.08){
 const map=canvas(768,Math.round(768*h/w),draw)
 const a=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:em,roughness:.35})
 return mesh(p,new T.PlaneGeometry(w,h),a,x,y,z)
}
function wheel(p,x,y,z,r,thin){
 const o=group(p,x,y,z)
 let tire=mesh(o,new T.TorusGeometry(r-(thin?.035:.08),thin?.035:.08,13,40),rubber)
 tire.rotation.y=PI/2;tire.scale.z=thin?1:1.19
 let radius=r-(thin?.066:.14)
 mesh(o,new T.TorusGeometry(radius,.023,7,36),chrome).rotation.y=PI/2
 for(let j=0;j<(thin?12:4);j++){
  let s=box(o,chrome,0,0,0,thin?.009:.084,radius*2,thin?.008:.044)
  s.rotation.x=j*PI/(thin?12:4)
 }
 tube(o,iron,0,0,0,thin?.045:.105,.23).rotation.z=PI/2
 for(let k of [-1,1])tube(o,chrome,k*.12,0,0,.038,.025).rotation.z=PI/2
 return o
}
export function buildRide(stage,type){
 const cycle=type===0,auto=type===1,lights=bright(0xff1427),white=bright(0xffefb0,3)
 let root=group(stage),cab=group(root),wheels=[],driver,head,front,passengerSeat,model,travel=0
 if(type>=2){
  model=car(type===2?0x0c9eae:0x201b39,false,false,cab,type===2?1:0)
  wheels=model.wheels.map(a=>a.r)
  rounded(cab,white,0,1.356,-.04,.84,.236,.32,.072)
  decal(cab,0,1.36,.126,.61,.176,(c,w,h)=>{
   c.fillStyle='#ffed84';c.fillRect(0,0,w,h);c.fillStyle='#132238';c.font='bold 188px Arial';c.textAlign='center';c.fillText('T A X I',w/2,h*.84)
  },.62)
  for(let k of [-1,1]){
   for(let j=0;j<3;j++)rounded(cab,lights,k*(.59+j*.122),.737,2.235-j*.038,.083,.193,.045,.021).rotation.z=-.35
   if(type===3)strut(cab,[k*.86,.82,1.76],[k*.86,1.14,1.98],.032,chrome)
  }
  if(type===3)rounded(cab,iron,0,1.14,1.99,2.07,.07,.264,.032)
  passengerSeat=new V(-.34,-.57,.09)
 }else{
  const green=new T.MeshPhysicalMaterial({color:cycle?0x007672:0x008957,metalness:.36,roughness:.3,clearcoat:1})
  const gold=paint(0xffac13,.32,.24),cover=paint(cycle?0x151f4b:0x191c2d,.12,.54)
  const seat=paint(0xad293a,.04,.54),hi=cycle?2.06:2.02,axle=cycle?.59:.61
  const back=cycle?1:1.12
  blob(root,2.7,4)
  rounded(cab,iron,0,.43,.21,1.18,.14,2.12,.064)
  rounded(cab,green,0,.68,.67,1.32,.66,.74,.135)
  rounded(cab,seat,0,.82,.42,1.19,.17,.61,.07)
  rounded(cab,seat,0,1.11,.77,1.19,.58,.14,.056).rotation.x=.14
  for(let k of [-1,1]){
   wheels.push(wheel(cab,k*axle,.345,.59,.345,cycle))
   rounded(cab,green,k*.628,.68,.57,.222,.154,.815,.073)
   rounded(cab,green,k*.62,.718,.26,.078,.39,.92,.039)
   strut(cab,[k*.61,.95,-.16],[k*.61,.95,.86],.029,chrome)
   strut(cab,[k*.61,.62,-.16],[k*.61,.95,-.16],.024,chrome)
   rounded(cab,green,k*.692,.42,.992,.17,.45,.073,.034)
   rounded(cab,rubber,k*.606,.19,.982,.225,.27,.036,.017)
  }
  const nose=cycle?-1.27:-1.08
  front=group(cab,0,0,nose)
  wheels.push(wheel(front,0,.345,0,.345,cycle))
  for(let k of [-1,1])strut(front,[k*.112,.33,0],[k*.051,1.02,.16],.027,chrome)
  strut(front,[-.37,1.095,.16],[.37,1.095,.16],.034,iron)
  strut(cab,[0,.45,.4],[0,.84,-.48],.052,iron)
  rounded(cab,iron,0,.825,-.435,cycle?.293:1.16,.13,.4,.055)
  strut(cab,[0,.57,-.28],[0,1.03,nose+.16],.045,green)
  if(auto){
   rounded(cab,green,0,.809,-1.03,1.319,.62,.55,.23)
   rounded(cab,gold,0,1.138,-1.075,1.319,.24,.39,.101)
   rounded(cab,green,0,.649,-1.086,.324,.19,.786,.085)
   const glass=new T.MeshPhysicalMaterial({color:0x4783a1,roughness:.14,metalness:.25,transparent:true,opacity:.43,side:T.DoubleSide})
   rounded(cab,glass,0,1.517,-1.087,1.167,.702,.033,.015).rotation.x=.252
   for(let k of [-1,1]){
    strut(cab,[k*.591,1.127,-1.182],[k*.59,1.893,-.962],.064,gold)
    strut(cab,[k*.61,1.17,-1.096],[k*.853,1.464,-1.024],.016,chrome)
    oval(cab,chrome,k*.844,1.46,-1.024,.119,.099,.058)
    oval(cab,white,k*.43,.88,-1.281,.123,.12,.051)
    rounded(cab,green,k*.58,.639,-.475,.11,.35,.84,.05)
    strut(cab,[k*.611,.62,-.31],[k*.611,1.96,-.31],.035,chrome)
   }
   rounded(cab,gold,0,1.9,-.72,1.392,.213,.958,.106)
  }else oval(front,white,0,.874,.023,.085,.085,.1)
  // A rolled soft top with a real open rear window and piping.
  const roofZ=auto?.009:.43,len=auto?2.24:1.16
  rounded(cab,cover,0,hi-.102,roofZ,1.431,.32,len,.159)
  for(let z of [back-.01,cycle?-.054:-.317])arch(cab,chrome,z,hi-.09,.635,.027)
  for(let k of [-1,1]){
   rounded(cab,cover,k*.646,1.489,.969,.141,.829,.165,.067)
   rounded(cab,cover,k*.664,1.753,roofZ,.098,.34,len-.036,.048)
   strut(cab,[k*.712,1.78,roofZ-len*.467],[k*.712,1.78,roofZ+len*.467],.016,gold)
   strut(cab,[k*.652,.376,1.156],[k*.652,1.79,1.156],.018,chrome)
  }
  rounded(cab,cover,0,1.832,1.018,1.356,.276,.18,.087)
  arch(cab,gold,1.121,hi-.076,.676,.016)
  rounded(cab,green,0,.818,1.039,1.37,.836,.202,.09)
  rounded(cab,gold,0,1.075,1.142,1.255,.423,.04,.018)
  decal(cab,0,1.074,1.165,1.22,.397,(c,w,h)=>{
   let gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#ab1d32');gr.addColorStop(.55,'#fb6720');gr.addColorStop(1,'#ffc027')
   c.fillStyle=gr;c.fillRect(0,0,w,h);c.strokeStyle='#ffd775';c.lineWidth=10;c.strokeRect(7,7,w-14,h-14)
   c.textAlign='center';c.fillStyle='#fffce6';c.font='900 79px Arial';c.shadowColor='#490d17';c.shadowOffsetY=5
   c.fillText('MUMBAI   •   AUTO',w/2,97)
   c.font='bold italic 70px Georgia';c.fillStyle='#ffe791';c.fillText('Bambai',w/2,184)
   for(let i=0;i<2;i++){
    c.save();c.translate(i?w-125:125,167);c.fillStyle='#004858'
    for(let j=0;j<8;j++){c.rotate(PI/4);c.beginPath();c.ellipse(0,19,10,25,0,0,2*PI);c.fill()}
    c.fillStyle='#ffdc81';c.beginPath();c.arc(0,0,10,0,2*PI);c.fill();c.restore()
   }
  },.3)
  decal(cab,0,.625,1.15,.49,.138,(c,w,h)=>{
   c.fillStyle='#ffe99c';c.fillRect(0,0,w,h);c.fillStyle='#190f21';c.font='bold 112px Arial';c.textAlign='center';c.fillText('MH  01   2841',w/2,h*.72)
  })
  for(let k of [-1,1]){
   for(let [r,z,m] of [[.106,1.142,chrome],[.079,1.169,lights]])oval(cab,m,k*.474,.635,z,r,r,.033)
   oval(cab,bright(0xff6315),k*.476,.806,1.152,.083,.03,.018)
   strut(cab,[k*.689,.294,.96],[k*.68,.294,1.21],.024,chrome)
  }
  strut(cab,[-.681,.294,1.211],[.681,.294,1.211],.031,chrome)
  passengerSeat=new V(0,-.074,.437)
 }
 head=new T.SpotLight(0xffe6bb,75,19,.62,.5,1.55)
 head.position.set(0,.85,-(type<2?1.36:2.37));head.target=group(cab,0,0,-7);cab.add(head)
 // Bundle static panels and struts. Steering, wheel spin and lights stay independent.
 for(const part of [cab,front,...wheels]){
  if(!part)continue
  const byMaterial=new Map()
  for(const o of part.children)if(o.isMesh&&!o.material.transparent&&o.geometry.attributes.uv){
   const list=byMaterial.get(o.material)||[];list.push(o);byMaterial.set(o.material,list)
  }
  for(const [mat,list] of byMaterial)if(list.length>1){
   const geometries=list.map(o=>{
    o.updateMatrix()
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
    g.clearGroups();return g.applyMatrix4(o.matrix)
   })
   const g=mergeGeometries(geometries)
   if(g){for(const o of list)o.removeFromParent();mesh(part,g,mat)}
  }
 }
 let rear=new T.PointLight(0xff2435,3,3);rear.position.set(0,.6,type<2?1.47:2.55);cab.add(rear)
 function animate(dt,v,turn,brake,bump){
  wheels.forEach(w=>w.rotation.x-=v*dt/.345)
  if(front)front.rotation.y=-turn*.4
  travel+=dt*v
  if(driver)driver.pose(travel*1.58,cycle?'cycle':'car',turn)
  lights.emissiveIntensity=brake?6:2.25;rear.intensity=brake?10:2.7
  cab.rotation.z=turn*Math.min(Math.abs(v)*.014,cycle?.19:auto?.11:.042)+bump*.28
  cab.position.y=bump
 }
 function bind(actor){
  driver=actor
  if(!actor)return
  cab.add(actor.o)
  actor.o.position.set(type<2?0:.33,type<2?.812-.89*actor.o.scale.y:-.63,type<2?-.43:.06)
  actor.o.rotation.set(0,0,0)
  actor.pose(travel*1.58,cycle?'cycle':'car')
 }
 return {root,cab,animate,passengerSeat,bind,get driver(){return driver}}
}

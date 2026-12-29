// Each car has the same local axes: right = +X, bonnet = -Z.
// Build once per model, then share the three body batches between all instances.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {group,mesh,paint,blob,lit,box,PI} from './models'
export const names=['Sona GT','Ocean RS','Patrol Interceptor','Sahyadri 4×4','Konkan Hatch','Fort Sedan','Gateway MPV','Deccan Pickup','Dadar Compact SUV']
// half length, half track, belt line, roof height, base of windshield, tail of cabin, rake, axle, tyre radius
const specs=[
 [2.33,1.00,.82,1.38,-1.09,1.52,.69,1.4,.36],
 [2.29,1.01,.81,1.36,-1.02,1.41,.68,1.4,.36],
 [2.39,.98,.99,1.69,-1.04,1.55,.48,1.43,.37],
 [2.03,.93,1.17,1.95,-.98,1.94,.18,1.31,.428],
 [1.88,.852,.93,1.57,-1.14,1.73,.51,1.23,.325],
 [2.28,.91,.94,1.50,-1.17,1.46,.52,1.42,.335],
 [2.37,.94,1.04,1.87,-1.44,2.19,.54,1.51,.37],
 [2.44,.95,1.11,1.85,-1.26,.68,.32,1.55,.407],
 [2.01,.914,1.01,1.77,-1.12,1.82,.41,1.29,.38]]
const cache=[],dark=0x171d26,silver=0xafbabe,black=0x101318
const glass=new T.MeshStandardMaterial({color:0x92ced7,transparent:true,opacity:.15,depthWrite:false,roughness:.19,metalness:.23,side:T.DoubleSide})
const trims=new T.MeshStandardMaterial({vertexColors:true,roughness:.44,metalness:.26})
const led=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
const wheelGeo=new Map()
function wheels(r){
 if(wheelGeo.has(r))return wheelGeo.get(r)
 let parts=[]
 function add(g,color,x=0){
  g.translate(x,0,0);parts.push(colorize(g,color))
 }
 add(new T.CylinderGeometry(r,r,.235,18).rotateZ(PI/2),0x161a20)
 for(const k of [-1,1]){
  add(new T.CylinderGeometry(r*.638,r*.638,.02,18).rotateZ(PI/2),0x505966,k*.122)
  add(new T.TorusGeometry(r*.62,.014,4,18).rotateY(PI/2),silver,k*.138)
  for(let j=0;j<5;j++)add(new T.BoxGeometry(.022,r*.99,.039).rotateX(j*PI/5),0xbcc2c7,k*.146)
  add(new T.CylinderGeometry(.062,.062,.033,9).rotateZ(PI/2),black,k*.154)
 }
 const g=mergeGeometries(parts);wheelGeo.set(r,g);return g
}
function colorize(g,c){
 if(g.index)g=g.toNonIndexed()
 const col=c?.isColor?c:new T.Color(c),a=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
 for(let i=0;i<a.count;i++)a.setXYZ(i,col.r,col.g,col.b)
 g.setAttribute('color',a);g.clearGroups();return g
}
function model(id){
 if(cache[id])return cache[id]
 const [l,w,h,t,f,b,rake,ax,r]=specs[id],jeep=id===3,pick=id===7,sport=id<2,short=sport||id===5
 const bottom=jeep?.32:.21,roof=jeep||pick?.965:.852
 const paint=[],fixed=[],glassParts=[],bulbs=[]
 function put(g,c,x,y,z,rot=0){
  if(rot)g.rotateX(rot)
  g.translate(x,y,z)
  if(c==='glass')glassParts.push(g.index?g.toNonIndexed():g)
  else if(c===null)paint.push(g.index?g.toNonIndexed():g)
  else if(c?.isColor)bulbs.push(colorize(g,c))
  else fixed.push(colorize(g,c))
 }
 function rect(c,x,y,z,W,H,D,round=0,rot=0){
  put(round?new RoundedBoxGeometry(W,H,D,1,round):new T.BoxGeometry(W,H,D),c,x,y,z,rot)
 }
 function strut(c,p,q,W){
  const a=new T.Vector3(...p),d=new T.Vector3(...q).sub(a)
  const g=new T.BoxGeometry(W,d.length(),W)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()))
  put(g,c,...a.addScaledVector(d,.5).toArray())
 }
 function pane(...p){
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([p[0],p[1],p[2],p[0],p[2],p[3]].flat(),3));g.computeVertexNormals()
  glassParts.push(g)
 }
 const B=b-(short?.57:jeep?.065:.19),F=f+rake,W=w*roof
 if(id>=3){
  rect(null,0,(bottom+h)/2,0,w*2,h-bottom,l*2,jeep?.097:.167)
  rect(null,0,h-.025,(-l+f)/2,w*1.86,.126,l+f-.035,.051,-.059)
  rect(black,0,bottom+.028,0,w*2+.02,.121,l*1.96,.05)
  rect(dark,0,(h+bottom)/2,-l-.01,w*1.03,(h-bottom)*.62,.049,.023)
  for(let k=-3;k<=3;k++)rect(jeep?silver:0x3e4750,k*w*.116,h-.325,-l-.042,.042,.288,.031)
  rect(dark,0,bottom+.073,-l-.031,w*2,.16,.14,.06)
  rect(black,0,bottom+.052,l-.016,w*2,.13,.123,.042)
  rect(silver,0,bottom+.061,-l-.112,w*.9,.059,.02)
  rect(0xffefd5,0,bottom+.17,l+.03,.48,.118,.025)
  rect(0x151b22,0,bottom+.187,l+.045,.34,.017,.013)
  if(pick)rect(black,0,h+.002,(b+l)/2,w*1.77,.016,l-b-.18)
  if(jeep){
   put(new T.CylinderGeometry(.398,.398,.23,22).rotateX(PI/2),dark,0,1.02,l+.132)
   put(new T.CylinderGeometry(.228,.228,.26,16).rotateX(PI/2),0x4b5360,0,1.02,l+.138)
   put(new T.TorusGeometry(.21,.022,5,18),silver,0,1.02,l+.28)
   for(let i=0;i<5;i++)put(new T.BoxGeometry(.03,.396,.025).rotateZ(PI*i/5),silver,0,1.02,l+.27)
   put(new T.CylinderGeometry(.064,.064,.046,9).rotateX(PI/2),dark,0,1.02,l+.285)
   rect(0xeb1f25,0,1.53,l+.1,.34,.054,.042)
  }
 }
 rect(jeep||id===8?black:null,0,t,(F+B)/2,W*2+.088,.112,B-F+.139,.048)
 rect(black,0,h-.032,(b+f)/2,1.915*w,.079,b-f)
 pane([-w,h,f],[w,h,f],[W,t,F],[-W,t,F])
 pane([-w,h,b],[w,h,b],[W,t,B],[-W,t,B])
 put(new T.TorusGeometry(.167,.021,5,19).rotateX(-.36),dark,.406,t-.474,-.47)
 rect(black,.406,t-.47,-.47,.264,.043,.046)
 const bright=new T.Color(3.2,3,2.25),red=new T.Color(3.3,.034,.018)
 for(let k of [-1,1]){
  const x=k*w
  pane([x,h,f],[x,h,b],[k*W,t,B],[k*W,t,F])
  strut(null,[x,h,f],[k*W,t,F],.077)
  strut(jeep?black:null,[x,h,b],[k*W,t,B],jeep?.165:.127)
  const post=Math.min(.45,B-.14)
  strut(black,[x,h,post],[k*W,t,post],.08)
  rect(silver,x,h,f+(b-f)/2,.031,.032,b-f)
  rect(dark,k*(w+.087),h+.09,f+.293,.214,.115,.133,.046)
  rect(0xaacdd2,k*(w+.087),h+.095,f+.36,.167,.078,.012)
  rect(0x2b303a,k*.414,h-.024,.29,.55,.39,.186,.062,-.19)
  rect(0x242831,k*.414,h+.188,.36,.249,.153,.132,.05)
  if(id>=3){
   rect(0x4f565b,x,h-.137,.193,.044,.044,.179)
   if(!jeep&&!pick)rect(silver,x,h-.137,b*.773,.044,.041,.186)
   rect(black,x,bottom+.055,0,.104,.06,ax*1.5)
   if(!jeep)rect(bright,k*(w-.276),h-.184,-l+.004,.411,.115,.079,.032)
   else{
    put(new T.CylinderGeometry(.167,.167,.075,16).rotateX(PI/2),black,k*.669,h-.293,-l-.019)
    put(new T.CylinderGeometry(.121,.121,.08,16).rotateX(PI/2),bright,k*.669,h-.293,-l-.024)
   }
   rect(red,k*(w-.205),h-.186,l-.012,jeep?.156:.34,jeep?.248:.108,.105,.041)
   for(const z of [-ax,ax]){
    let g=new T.TorusGeometry(r+.043,.055,5,16,PI).rotateY(PI/2)
    put(g,dark,x,r,z)
   }
   if(id===6||id===8)rect(dark,k*W*.78,t+.091,(F+B)/2,.04,.071,B-F-.06)
  }else rect(red,k*.72,h-.128,l-.12,.36,.056,.058)
 }
 return cache[id]={body:mergeGeometries(paint),details:mergeGeometries(fixed),lamps:mergeGeometries(bulbs),windows:mergeGeometries(glassParts)}
}
export function makeCar(color,police,simple,root,id,assets,carSkin){
 const o=group(root),body=group(o),outer=group(body),patrol=group(body),wheels=[]
 blob(o,3.6,6.5);patrol.visible=police
 for(let k of [-1,1])box(patrol,lit(k<0?0xfe1843:0x208dff),.23*k,1.83,0,.43,.09,.23)
 const coat=new T.MeshStandardMaterial({color,metalness:.45,roughness:.275})
 const tails=new T.MeshBasicMaterial({color:0xff182c})
 let glb
 const a={o,body,outer,coat,tails,patrol,wheels,kind:'car',v:0,setModel(i){
  if(a.model===i)return
  const spec=specs[i];if(!spec)throw Error('Unknown vehicle '+i)
  glb?.dispose();outer.clear();wheels.length=0;a.model=i
  const [l,w,h,t,f,b,rake,ax,r]=spec
  a.bounds={halfWidth:w+.085,halfLength:l,height:t}
  a.seatY=t-.969;a.seatZ=i<=1?.021:.002
  const shape=model(i)
  if(i<3){
   // Retain the detailed imported bodywork below the glass line.
   const g=assets[i].g
   if(!g.userData.lower){
    const cut=g.clone(),pos=cut.attributes.position
    for(let j=0;j<pos.count;j++)if(pos.getY(j)>h)pos.setY(j,h-.02)
    cut.computeVertexNormals();g.userData.lower=cut
   }
   glb=carSkin(i,coat.color);mesh(outer,g.userData.lower,glb)
  }
  mesh(outer,shape.body,coat);mesh(outer,shape.details,trims)
  mesh(outer,shape.lamps,led);mesh(outer,shape.windows,glass).castShadow=false
  if(i>=3)for(const k of [-1,1])for(const z of [-ax,ax]){
   const hub=group(outer,k*w,r,z),rot=mesh(hub,wheelsFor(r),trims)
   wheels.push({hub,r:rot,z})
  }
  box(outer,tails,0,h-.036,l+.006,.51,.032,.02)
  if(a.driver)a.driver.position.set(.406,a.seatY-.91,a.seatZ)
 }}
 a.setModel(id);return a
}
const wheelsFor=wheels

import {metropolis,seaRoad} from './mumbai'
import {post} from './impact'
import {rims,ocean} from './shoreline'
import {registerBlock} from './rays'
import {weather} from './weather'
import {detail} from './surfaces'
import * as T from 'three'
import {scene,clamp,lerp,PI,V,canvas,paint,lit,group,mesh,oval,tube,box} from './models'
const X=[0,140,300,480,670,870],Z=[-720,-555,-370,-190,0,180,360,540,720]
export const bridges=[0,300,670],xs=X,zs=Z
export const between=(x,a,b)=>x>=a&&x<=b
export const waterway=(x,z)=>ocean(x,z)||(between(z,-318,-242)&&!bridges.some(b=>Math.abs(x-b)<9))
export const wet=(x,z)=>!seaRoad(x,z)&&waterway(x,z)
export function road(x,z){
 if(seaRoad(x,z))return true
 return X.some(a=>Math.abs(a-x)<8&&Math.abs(z)<731&&!(a===870&&z>0)&&(!between(z,-367,-193)||bridges.includes(a)))||
 Z.some(a=>Math.abs(a-z)<8&&x> -8&&x<(a>0?678:878))
}
const colliders=new Map()
export function wall(x,z,w,d,h,color){
 registerBlock(x,z,w,d,h,color)
 let b={x,z,w:w*.5,d:d*.5,h}
 for(let i=Math.floor((x-w*.5)/40);i<=Math.floor((x+w*.5)/40);i++)
 for(let k=Math.floor((z-d*.5)/40);k<=Math.floor((z+d*.5)/40);k++){
 let key=i+100*k;if(!colliders.has(key))colliders.set(key,[]);colliders.get(key).push(b)
 }
}
export function block(x,z,r=1,y=0){
 for(let i=Math.floor((x-r)/40);i<=Math.floor((x+r)/40);i++)
 for(let j=Math.floor((z-r)/40);j<=Math.floor((z+r)/40);j++){
 let list=colliders.get(i+j*100)
 if(list)for(let b of list)if(y<b.h&&Math.abs(b.x-x)<b.w+r&&Math.abs(b.z-z)<b.d+r)return b
 }
}
let seed=308
const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)]
const light=new V(-.54,.272,-.806).normalize()
function atmosphere(renderer){
 const noise=canvas(512,512,(c,n)=>{
 let a=c.createImageData(n,n)
 for(let i=0;i<a.data.length;i+=4){a.data[i]=255*rand();a.data[i+1]=255*rand();a.data[i+2]=255*rand();a.data[i+3]=255}
 c.putImageData(a,0,0)
 });noise.colorSpace=T.NoColorSpace
 const u={sun:{value:light},time:{value:0},noiseTex:{value:noise},night:{value:0},haze:{value:new T.Color(0xf2c4ac)}}
 const vs='varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}'
 let common=`
 uniform vec3 sun,haze;uniform float time,night;uniform sampler2D noiseTex;varying vec3 wp;
 float n(vec2 p){return texture2D(noiseTex,p/512.).r;}
 float fb(vec2 v){return n(v)*.49+n(v*2.13)*.25+n(v*4.32)*.159+n(v*8.57)*.073+n(v*16.)*.028;}
 vec3 sky(vec3 d){
 float y=max(.0,d.y),s=distance(sun,d);
 vec3 zenith=mix(vec3(.033,.256,.49),vec3(.004,.006,.034),night);
 vec3 h=mix(haze,vec3(.97,.35,.214),max(.0,1.-s)*(1.-night));
 vec3 c=mix(zenith,h,exp(-y*3.98));
 vec2 uv=d.xz*2.7/(y+.076)+time*.027;
 float q=fb(uv+fb(uv*.6)*1.7);
 float a=smoothstep(.49,.76,q)*smoothstep(.013,.18,y);
 vec3 cloud=mix(vec3(1.14,.77,.617),vec3(.24,.28,.41),smoothstep(.51,.86,q));
 c=mix(c,cloud*mix(1.,.07,night),a);
 c+=vec3(1.,.51,.19)*(1.-night)*(.73*exp(-s*4.6)+1.77*exp(-s*23.)+6.*(1.-smoothstep(.031,.035,s)))*(1.-.78*a);
 c+=night*vec3(2.,2.,1.82)*(1.-smoothstep(.031,.033,s));
 return c;
 }`
 const final=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
 function shader(code){return new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:common+code+final,side:T.DoubleSide})}
 const dome=new T.Mesh(new T.SphereGeometry(13300,36,20),shader('void main(){gl_FragColor=vec4(sky(normalize(wp-cameraPosition)),1.);'))
 dome.renderOrder=-99;dome.material.depthWrite=false;scene.add(dome)
 let water=new T.Mesh(new T.PlaneGeometry(25000,25000,242,242),shader(`
 void main(){
 vec3 d=normalize(wp-cameraPosition);
 vec2 p=wp.xz;
 if(p.x>-59.&&p.x<966.&&abs(p.y)<800.&&abs(p.y+280.)>38.) discard;
 vec2 q=p*vec2(1.5,3.6);
 float wind=time*.67;
 float f=fb(q*.29+wind)*.75+fb(q*1.7-wind)*.25;
 vec3 N=normalize(vec3((f-.5)*.43,1.,(fb(q*.72-vec2(wind,0.))-.5)*.38));
 vec3 v=reflect(d,N);
 float k=pow(max(.0,dot(v,sun)),520.);
 float fres=pow(1.-clamp(dot(-d,N),0.,1.),3.);
 vec3 sea=mix(vec3(.005,.13,.17),vec3(.007,.49,.44),exp(-abs(p.x+59.)*.03))*(1.-night*.8);
 float edge=p.x+59.+(13.*pow(abs(sin((p.y-417.)*.012)),2.)+7.*pow(abs(sin((p.y-417.)*.028)),2.))*(1.-pow(abs(sin((p.y+800.)*.0009817477)),36.));
 float wave=sin(edge*2.2+time*1.65+f*3.);
 sea=mix(sea,vec3(.015,.55,.47)*(1.-.82*night),.63*exp(-abs(edge)*.084));
 float surf=(1.-smoothstep(0.,7.,min(abs(edge),min(abs(abs(p.y)-800.),abs(p.x-966.)))))*smoothstep(.44,.93,f+.31*wave);
 vec3 c=mix(sea,sky(v),.13+.58*fres)+vec3(1.,.62,.28)*k*3.+surf*.74;
 gl_FragColor=vec4(mix(c,haze,1.-exp(-distance(wp,cameraPosition)*.00045)),1.);
 `))
 water.material.vertexShader='uniform float time; varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;wp.y+=.12*sin(time*1.3+wp.z*.058+wp.x*.066)+.08*cos(time*.96+wp.x*.038);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}'
 const oceanDetail=water.geometry,oceanLite=new T.PlaneGeometry(25000,25000,44,44)
 water.rotation.x=-PI/2;water.position.y=-.31;scene.add(water)
 // Render the sky into the reflection probe used by glass and car paint.
 let capture=new T.Scene(),cube=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,type:T.HalfFloatType})
 if(!renderer.extensions.has('EXT_color_buffer_float'))cube.texture.type=T.UnsignedByteType
 const probe=new T.CubeCamera(1,15500,cube),copy=dome.clone()
 copy.material=shader('void main(){vec3 d=normalize(wp-cameraPosition);gl_FragColor=vec4(mix(vec3(.095,.06,.05),sky(d),smoothstep(-.12,.1,d.y)),1.);')
 capture.add(copy,probe);probe.update(renderer,capture);scene.environment=cube.texture
 let hemi=new T.HemisphereLight(0xfffaf0,0xd89884,1.24),sun=new T.DirectionalLight(0xffdbac,3.12)
 scene.add(hemi,sun,sun.target)
 sun.castShadow=true;sun.shadow.bias=-.00024;sun.shadow.normalBias=.026
 Object.assign(sun.shadow.camera,{left:-49,right:49,top:49,bottom:-49,near:1,far:310})
 sun.shadow.camera.updateProjectionMatrix()
 scene.fog=new T.FogExp2(0xeebba6,.0024)
 let lastQuality=-1
 return (eye,t,night,quality,flying)=>{
 for(let block of clocks)block.material.color.setScalar(.15+night*2.61)
 u.time.value=t;u.night.value=night;dome.position.copy(eye)
 light.set(-.54,.272+.45*Math.max(0.,Math.cos((weather.cycling?t:0)*.034-1.57))*(1.-night),-.806).normalize()
 weather.sun.copy(light)
 water.geometry=quality===0?oceanLite:oceanDetail
 filterScenery(eye,quality===0&&!flying)
 for(const [o,r] of roads)o.visible=flying||quality>0||o.position.distanceTo(eye)<r+177
 for(const m of districts){
  const sphere=m.boundingSphere
  m.visible=flying||quality>0||eye.distanceTo(sphere.center)<sphere.radius+176
 }
 for(let a of chunks){
 let d=eye.distanceTo(a.center)
 a.merged.count=d>(quality?310+quality*115:181)?a.far:d>(quality?139+quality*64:98)?a.cut:a.full
 }
 u.haze.value.set(0xf5c7ac).lerp(new T.Color(0x344775),night).lerp(new T.Color(0x657f8b),weather.rain*(.54-night*.42));scene.fog.color.copy(u.haze.value)
 scene.fog.density=flying?.00061:quality===0?.0095:.00245
 sun.target.position.copy(eye);sun.target.position.y=0
 sun.position.copy(sun.target.position).addScaledVector(light,145)
 sun.color.set(0xffd7a3).lerp(new T.Color(0xb0c7ff),night)
 const city=clamp((76-Math.abs(eye.x-480))/48,0,1)*clamp((eye.z+20)/20,0,1)*clamp((560-eye.z)/20,0,1)
 if(city>0&&!flying){
  const moon=new V(.19,.90,.38).normalize()
  sun.position.copy(sun.target.position).addScaledVector(light.clone().lerp(moon,city).normalize(),145)
 }
 sun.intensity=(3.54-night*2.93)*(1.-.77*weather.rain)+city*night*1.32;hemi.intensity=1.35-night*.99+city*night*.93;scene.environmentIntensity=.76-night*.58+city*night*.24;scene.fog.density*=1+weather.rain*.92;if(!flying)scene.fog.density=Math.min(scene.fog.density,.0031+weather.rain*.0011)
 sun.castShadow=!flying&&quality>0
 if(lastQuality!==quality){
 lastQuality=quality;sun.shadow.mapSize.setScalar(quality===2?2048:1024)
 if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
 }
 }
}
function surface(col,grain,lines=false){
 let map=canvas(512,512,(c,n)=>{
 c.fillStyle=col;c.fillRect(0,0,n,n)
 for(let j=0;j<37500;j++){c.fillStyle=rand()>.5?'#ffffff18':'#1710102a';c.fillRect(rand()*n,rand()*n,1+rand()*grain,1+rand()*grain)}
 if(lines){
 c.fillStyle='#f8eacc';c.fillRect(24,0,4,n);c.fillRect(484,0,4,n)
 c.fillStyle='#e3d7ae';for(let y=0;y<512;y+=128)c.fillRect(254,y+12,5,62)
 for(let i=0;i<4;i++){c.fillStyle='#00000019';c.fillRect(87+i*91,0,16,n)}
 }})
 return new T.MeshStandardMaterial({map,roughness:lines?.37:.83,metalness:lines?.22:0})
}
const chunks=[],clocks=[],districts=[],spread=[],roads=[]
// Filter world-wide palm and prop batches only when switching view cells.
// Keep large land, bridge and coast segments even when their origin is far away.
let lastCell=''
function filterScenery(eye,active){
 const cell=active?Math.round(eye.x/24)+','+Math.round(eye.z/24):'full'
 if(cell===lastCell)return
 lastCell=cell
 for(const {obj,matrices,colors} of spread){
  const m=obj.instanceMatrix,c=obj.instanceColor
  let count=0
  for(let i=0;i<matrices.length;i+=16){
   if(active&&(matrices[i+12]-eye.x)**2+(matrices[i+14]-eye.z)**2>185**2&&
    Math.abs(matrices[i])+Math.abs(matrices[i+2])+Math.abs(matrices[i+8])+Math.abs(matrices[i+10])<45)continue
   const j=3*i/16
   m.array.set(matrices.subarray(i,i+16),count*16)
   c.array.set(colors.subarray(j,j+3),count*3);count++
  }
  obj.count=count;m.needsUpdate=c.needsUpdate=true
 }
}
function batch(parent){
 // Combine repeated architecture into instanced batches with per-instance colours.
 const list=new Map()
 parent.updateMatrixWorld()
 parent.traverse(o=>{
 if(!o.isMesh)return
 let m=o.material,key=(o.userData.bark?'trunk':'')+o.geometry.id+'/'+(m.map?m.id:m.isMeshBasicMaterial?'lit':'mat')
 if(!list.has(key))list.set(key,[])
 list.get(key).push(o)
 })
 for(let items of list.values()){
 // Place structural pieces first in the instance buffer. At distance draw
 // only the shell, roof and large frames, keeping the skyline intact.
 let detailed=!parent.userData.persistent&&items.length>700&&items[0].geometry.type==='BoxGeometry'
 if(detailed)for(let part of items)part.userData.size=part.scale.x*part.scale.y+part.scale.y*part.scale.z+part.scale.x*part.scale.z
 if(detailed)items.sort((a,b)=>b.userData.size-a.userData.size)
 let a=items[0],m=a.material.map?a.material:a.material.isMeshBasicMaterial?lit(0xffffff):paint(0xffffff)
 if(!m.isMeshBasicMaterial&&!m.map){
 m=detail(m.clone(),a.userData.bark?'bark':'concrete')
 m.side=T.DoubleSide
 }
 let merged=new T.InstancedMesh(a.geometry,m,items.length)
 items.forEach((o,i)=>{merged.setMatrixAt(i,o.matrixWorld);merged.setColorAt(i,o.material.color)})
 merged.castShadow=!m.isMeshBasicMaterial;merged.receiveShadow=true;scene.add(merged)
 merged.computeBoundingSphere()
 if(!parent.userData.persistent)districts.push(merged)
 else if(items.length>12)spread.push({obj:merged,matrices:merged.instanceMatrix.array.slice(),colors:merged.instanceColor.array.slice()})
 if(detailed){
 let cut=items.findIndex(o=>o.userData.size<4.4),far=items.findIndex(o=>o.userData.size<30)
 if(cut>0&&far>0)chunks.push({merged,cut,far,full:items.length,center:merged.boundingSphere.center})
 }
 if(m.isMeshBasicMaterial&&!m.map)clocks.push(merged)
 }
 parent.removeFromParent()
}
let fronds,pole
function palm(p,x,z,h=10){
 if(!fronds){
 let v=[],ix=[]
 function tri(a,b,c){let k=v.length/3;v.push(...a,...b,...c);ix.push(k,k+1,k+2)}
 for(let j=0;j<13;j++){
 let a=2.4*j,reach=3.05+rand()*1.69,lift=.6+rand()*3.9
 function at(t,b=0,s=0){return [Math.sin(a)*reach*t+Math.cos(a)*b,lift*t-3.9*t*t+s,Math.cos(a)*reach*t-Math.sin(a)*b]}
 for(let i=0;i<8;i++){
 let t=i/8,r=t+1/8,w=.654*Math.pow(Math.sin(PI*(t+.028)),.55)
 for(let s of [-1,1]){
 let u=at(t+.138,w*s,-.32),e=at(r+.119,w*s,-.32)
 tri(at(t),at(r),u);tri(at(r),u,e)
 }
 }}
 fronds=new T.BufferGeometry();fronds.setAttribute('position',new T.Float32BufferAttribute(v,3));fronds.setIndex(ix);fronds.computeVertexNormals()
 pole=new T.CylinderGeometry(.143,.25,1,7)
 }
 let trunk=mesh(p,pole,0x856243,x,h/2,z)
 trunk.userData.bark=true;trunk.scale.y=h;trunk.rotation.z=.123
 let crown=mesh(p,fronds,pick([0x447c43,0x407b49,0x376938,0x5e8537]),x-.122*h,h*.99,z)
 crown.rotation.y=rand()*PI*2;crown.scale.setScalar(.74+rand()*.49)
}
const walls=[0x159596,0xefba4d,0xe46e45,0x72a7bb,0xffdbac,0xefa08c,0xcb5240,0x48ac92],cream=0xffedcf,roof=0xb45138
function house(p,x,z,a,floors){
 let o=group(p,x,0,z);o.rotation.y=a
 let c=pick(walls),w=13+rand()*6,d=12,h=floors*3.8,wood=pick([0x266262,0x345352,0x833938,0x345172])
 wall(x,z,Math.abs(a)===PI/2?d:w,Math.abs(a)===PI/2?w:d,h+2,c)
 box(o,c,0,h/2,0,w,h,d)
 box(o,cream,0,.27,0,w+.19,.54,d+.25)
 for(let s of [-1,1]){
 box(o,cream,s*(w*.5-.24),h/2,6.035,.51,h,.21)
 let e=box(o,roof,0,h+.92,s*3.22,w+1.14,.285,6.82);e.rotation.x=s*.27
 }
 box(o,cream,0,h,0,w+.49,.28,12.59)
 for(let j=0;j<floors;j++){
 let y=j*3.8
 for(let k=-2;k<=2;k++){
 let u=k*w*.185,t=k===0&&j===0
 box(o,cream,u,y+1.75,6.1,1.81,2.49,.18)
 box(o,t?wood:0x254350,u,y+(t?1.41:1.75),6.225,1.49,t?2.82:2.16,.145)
 if(!t){
 box(o,cream,u,y+1.74,6.325,.068,2.16,.065)
 box(o,cream,u,y+1.84,6.326,1.46,.068,.066)
 if(rand()<.44)box(o,lit(0xffc063),u,y+1.74,6.304,1.43,2.1,.015)
 for(let s of [-1,1])box(o,wood,u+s*.996,y+1.75,6.23,.439,2.21,.142)
 }
 }
 if(j===0){
 box(o,cream,0,.13,6.7,3.82,.32,1.49)
 box(o,roof,0,3.27,6.55,w+.17,.13,1.77).rotation.x=.18
 }else{
 box(o,cream,0,y,6.6,w+.36,.205,1.55)
 box(o,wood,0,y+.96,7.29,w,.085,.096)
 for(let k=-9;k<=9;k++)box(o,wood,k*w/19,y+.42,7.27,.065,.94,.074)
 }
 for(let s of [-1,1])for(let k of [-1,0,1]){
 box(o,cream,s*(w/2+.047),y+1.83,k*3, .1,2.33,1.66)
 box(o,wood,s*(w/2+.12),y+1.83,k*3,.09,2,1.37)
 }
 }
}
function sign(p,x,y,z,text,a=0,color='#164447'){
 let tex=canvas(512,128,c=>{
 c.fillStyle=color;c.fillRect(0,0,512,128);c.strokeStyle='#ffe0a9';c.lineWidth=4;c.strokeRect(8,8,496,112)
 c.fillStyle='#fff7d5';c.textAlign='center';c.font='bold 52px sans-serif';c.fillText(text,256,83,465)
 })
 let o=mesh(p,new T.PlaneGeometry(5,1.25),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}),x,y,z)
 o.rotation.y=a;return o
}
function church(p,x,z){
 let o=group(p,x,0,z);o.rotation.y=-PI/2
 wall(x,z,30,38,26)
 box(o,cream,0,8,0,30,16,23)
 for(let s of [-1,1]){
 box(o,0xfff4da,s*13,11,8,7.6,22,12)
 for(let y of [4,13,19])box(o,0x524439,s*13,y,14.1,2.48,4,.26)
 for(let y of [9,16,22])box(o,0xe8d7be,s*13,y,8,8.2,.63,12.71)
 tube(o,cream,s*13,23.7,8,.08,3.56,4.31,4).rotation.y=PI/4
 }
 for(let i=0;i<6;i++)box(o,cream,0,16+i,6,19-2.84*i,1.1,12)
 for(let s of [-1,0,1])box(o,0x684232,s*5,3.4,11.8,3.24,6.61,.55)
 box(o,cream,0,23.6,10,.42,5,.55);box(o,cream,0,24.4,10,2.69,.36,.56)
 for(let i=0;i<8;i++)box(o,0xe6d9c7,0,.12+.18*i,17-.53*i,18,.28,1.15)
 tube(o,0x273446,0,13,12,1.65,.35).rotation.x=PI/2
}
export function buildCoast(renderer){
 let sky=atmosphere(renderer)
 let grass=surface('#7b9250',8),asphalt=surface('#494858',1,true),sand=surface('#e6be88',4),runway=surface('#545363',2)
 detail(asphalt,'asphalt');detail(runway,'concrete');detail(sand,'sand')
 function ground(m,x,z,w,d,y=0,a=0,tile=18){
 let geo=new T.PlaneGeometry(a?d:w,a?w:d,Math.ceil((a?d:w)/28),Math.ceil((a?w:d)/28)),uv=geo.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(a?d:w)/tile,uv.getY(i)*(a?w:d)/tile)
 let plane=mesh(scene,geo,m,x,y,z);plane.rotation.order='YXZ';plane.rotation.set(-PI/2,a,0,'YXZ')
 plane.castShadow=false;roads.push([plane,Math.max(w,d)/2])
 }
 rims(scene,sand)
 let base=group();base.userData.persistent=true
 for(let [lo,hi] of [[-800,-318],[-242,800]]){
 let z=(hi+lo)/2,d=hi-lo
 ground(grass,479,z,974,d,-.083)
 ground(sand,-33.5,z,51,d,-.008)
 box(base,0xcfac81,453,-.61,z,1025,.8,d)
 }
 for(let x of X){
 if(x===480){
 for(const [a,b] of [[-730,-363],[-197,0],[540,730]])ground(asphalt,x,(a+b)/2,16,b-a,.01,0,16)
 for(const k of [-1,1])for(let z of [90,270,450])wall(x+k*14.29,z,7.28,160,15)
 continue
 }
 let lo=-730,hi=x===870?8:730
 if(bridges.includes(x))ground(asphalt,x,0,16,1460,.01,0,16)
 else for(let [a,b] of [[lo,-363],[-197,hi]])ground(asphalt,x,(a+b)/2,16,b-a,.01,0,16)
 }
 for(let z of Z){
 let end=z>0?670:870
 for(let i=1;i<X.length&&X[i]<=end;i++){
 let a=X[i-1],b=X[i]
 ground(asphalt,(a+b)/2,z,b-a-16,16,.015,PI/2,16)
 }
 }
 // Three bridges over the river. Pylons and fan cables leave the roadway clear.
 for(let x of bridges){
 box(base,0x8e8580,x,-.29,-280,18,.57,82)
 for(let s of [-1,1]){
 box(base,cream,x+s*8.56,.53,-280,.39,1.04,82);wall(x+s*8.56,-280,.42,82,1.22)
 box(base,cream,x+s*8.47,16,-280,1.12,33,1.63)
 for(let j=-4;j<=4;j++)if(j){
 let span=j*9,h=30-Math.abs(j)*1.6
 let cable=box(base,cream,x+s*8.5,h/2,-280+span/2,.095,Math.hypot(h,span),.11)
 cable.rotation.x=Math.atan2(span,-h)
 }
 }
 }
 // Boardwalk, seaside trees, striped parasols and beach loungers.
 for(let z=-782;z<780;z+=14){
 if(between(z,-325,-235)||Math.abs(z-180)<15||Math.abs(z+555)<15)continue
 palm(base,-15-rand()*8,z,7+rand()*7)
 if(rand()<.49){
 let x=-35-rand()*12
 box(base,0x885c37,x,1.2,z,.083,2.4,.083)
 let cap=tube(base,pick([0xf66532,0x26b6b9,0xffc64c]),x,2.45,z,.085,.74,2.1,10)
 for(let j of [-1,1]){
 box(base,cream,x+.4,.225,z+j*1.5,2.37,.36,.79)
 box(base,0x359693,x+1.22,.54,z+j*1.5,.83,.093,.78).rotation.z=.59
 }
 }
 if(rand()<.68&&Math.abs(z-180)>16&&Math.abs(z+555)>16){box(base,cream,-9.75,.35,z,.48,.7,11.8);wall(-9.75,z,.45,11.8,.77)}
 }
 for(let x of X.slice(0,-1)){
 for(let z=-729;z<731;z+=25){
 if(x===480&&z>0&&z<540)continue
 if(!road(x,z)||Z.some(a=>Math.abs(z-a)<12)||between(z,-327,-235))continue
 let s=rand()<.5?1:-1
 post(x+s*9,z,s)
 if(rand()<.52)palm(base,x+12,z,6+rand()*5)
 }}
 // A district is built a block at a time, then batched by geometry.
 const sites=[]
 for(let j=0;j<X.length-1;j++)for(let i=0;i<Z.length-1;i++){
 let a=X[j],b=X[j+1],lo=Z[i],hi=Z[i+1]
 if(lo===-370||(a===670&&lo>=0))continue
 let blockRoot=group()
 for(let z=lo+24;z<hi-17;z+=23){
 for(let s=0;s<2;s++){
 let x=s?b-22:a+22
 if((s?b:a)===480&&lo>=0&&hi<=540)continue
 if(lo<=-555&&[300,480,670].includes(s?b:a))continue
 if(a===300&&lo===-190&&!s&&Math.abs(z+92)<37)continue
 if(a===140&&lo===180&&!s&&Math.abs(z-270)<34)continue
 if(rand()<.15)palm(blockRoot,x,z,9)
 else{
 house(blockRoot,x,z,s?PI/2:-PI/2,1+Math.floor(rand()*(j>=2?4:2)))
 if(!s&&j===0&&sites.length<10&&i%2===0&&rand()<.4)sites.push([x-7.4,z])
 }
 }}
 for(let x=a+46;x<b-38;x+=24){
 for(let s of [-1,1])house(blockRoot,x,s===1?hi-22:lo+22,s===1?0:PI,1+Math.floor(rand()*2))
 }
 for(let j=0;j<6;j++)palm(blockRoot,a+35+rand()*(b-a-70),lo+42+rand()*(hi-lo-84),8+rand()*8)
 batch(blockRoot)
 }
 sites.forEach(([x,z],i)=>sign(scene,x,3.67,z,['MARE CAFÉ','COCO BAKES','SEA SALT','MARINE DRIVE','CASA LUZ'][i%5],-PI/2))
 church(base,336,-92)
 // Stalls along the promenade. Slatted wood, scalloped sun awnings,
 // and pots of bougainvillea break up the repeated old-town frontage.
 for(let [id,z] of [458,334,132,48,-117,-430,-681].entries()){
 let x=-27,stall=group(base,x,0,z);stall.rotation.y=PI/2
 let hue=[0xdd583f,0x138983,0xe7aa37][id%3]
 box(stall,0x995638,0,.58,0,6,1.16,2.48)
 box(stall,cream,0,1.2,.38,6.24,.1,2.24)
 for(let k of [-1,1])for(let j of [-1,1])box(stall,0x704b30,k*2.83,1.65,j*1.12,.123,3.3,.123)
 for(let j=-5;j<6;j++){
 let col=j%2?cream:hue
 box(stall,col,j*.614,3.21,.18,.615,.1,4.13).rotation.x=.143
 box(stall,col,j*.614,2.77,2.23,.614,.32,.119)
 box(stall,j%3===0?0xd44030:0xe9ad39,j*.46,1.36,.84,.41,.24,.59)
 }
 sign(scene,x+2.32,2.82,z,['MANGO BAR','OCEAN CLUB','CASA SOL'][id%3],PI/2)
 wall(x,z,3,6,3.4,hue)
 }
 const flowerGeom=new T.IcosahedronGeometry(1,0)
 for(let z of [470,447,401,286,211,56,-78,-153,-505,-620]){
 for(let k=0;k<32;k++){
 let x=14.13+rand()*.57,h=4.1+Math.sin(k*.49)*.39-rand()*.84
 let o=mesh(base,flowerGeom,k%3===0?0x3b762e:k%2?0xde3e74:0x9c235e,x,h,z-3.7+k*.223)
 o.scale.set(.28,.33+rand()*.3,.44)
 }
 }
 // West headland light.
 let lx=-46,lz=-635
 tube(base,cream,lx,8,lz,2.25,16,3.16,20)
 tube(base,0xb93321,lx,10,lz,2.56,2.45,2.68,20)
 tube(base,0x343844,lx,16,lz,3.15,.68)
 tube(base,lit(0xffd77b),lx,17.6,lz,1.58,3.04)
 tube(base,0xc13d2d,lx,19.23,lz,.09,1.9,2.41,16)
 wall(lx,lz,6,6,20,cream)
 // Garage
 box(base,0x11616a,168,3.1,270,20,6.2,34);wall(168,270,20,34,6.4)
 for(let z of [260,270,280])box(base,0x303d4c,157.9,2.34,z,.17,4.6,7.8)
 sign(scene,157.65,5.46,270,'COAST GARAGE',-PI/2,'#ad462d')
 // Airport
 ground(runway,819,395,52,650,.024,0,42)
 ground(runway,753,540,141,22,.026,0,22)
 for(let z=92;z<704;z+=24){
 box(base,cream,819,.042,z,.72,.03,12)
 for(let s of [-1,1])box(base,lit(0xffb24a),819+25*s,.16,z,.4,.28,.4)
 }
 for(let z of [117,655])for(let s=-5;s<=5;s++)if(s)box(base,cream,819+s*3,.04,z,1.43,.03,26)
 for(let z of [227,332,439]){
 box(base,0x718089,754,7.5,z,43,15,69);wall(754,z,43,69,16)
 box(base,0x314758,775.6,6,z,.3,12,59)
 }
 tube(base,cream,714,14,470,4,28)
 box(base,0x284455,714,29,470,13,6,13)
 box(base,cream,714,32,470,15,.9,15);wall(714,470,9,9,33)
 sign(scene,714,29,476.64,'SANTACRUZ')
 // Timed roadside cameras. Their coordinates also drive the HUD.
 for(let [x,z] of [[0,220],[300,-472],[670,447]]){
 for(let side of [-1,1]){
 let p=x+side*8.65
 box(base,0x233644,p,2.71,z,.25,5.42,.27)
 box(base,lit(0x78ffe7),p,4.77,z,.43,1.02,.44)
 }
 sign(scene,x+8.6,3.55,z,'135 KM/H',0,'#872a49')
 sign(scene,x-8.6,3.55,z,'135 KM/H',PI,'#872a49')
 }
 // Marina
 box(base,0x9c7047,-67,.059,422,25,.2,4.15)
 for(let x=-78;x< -55;x+=4)for(let s of [-1,1])box(base,0x775138,x,.14,422+s*1.8,.32,1,.32)
 batch(base)
 // Both reflected and front-facing leaves catch sunlight.
 paint(0xffffff).side=T.DoubleSide
 for(let i=0;i<55;i++){
 let a=rand()*PI*2,x=450+Math.cos(a)*1700,z=Math.sin(a)*1850
 if(x< -200)continue
 let g=new T.SphereGeometry(1,36,20),pos=g.attributes.position
 let sx=280+rand()*360,sy=178+rand()*223,sz=350+rand()*320
 for(let j=0;j<pos.count;j++){
 let u=pos.getX(j)*sx,v=pos.getZ(j)*sz
 let w=pos.getY(j)*sy*(1+.1*Math.sin(u*.019)*Math.sin(v*.024)+.036*Math.cos(u*.061+v*.038)+.025*Math.sin(v*.13))
 pos.setXYZ(j,u,w,v)
 }
 g.computeVertexNormals()
 let hill=mesh(scene,g,pick([0x406750,0x426759,0x2f5758]),x,-83,z)
 hill.castShadow=false
 }
 const skyline=metropolis(wall)
 return (eye,t,night,quality,flying)=>{sky(eye,t,night,quality,flying);skyline(night,weather.rain)}
}

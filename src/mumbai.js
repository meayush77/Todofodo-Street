import * as T from 'three'
import {scene,V,PI,mesh,canvas} from './models'
export const seaRoutes=[[-185,-555,-185,180],[-185,180,0,180],[-185,-555,0,-555]]
export function seaRoad(x,z){
 return Math.abs(x+185)<=8.35&&z>=-563.35&&z<=188.35||
  x>=-185&&x<=0&&(Math.abs(z+555)<=8.35||Math.abs(z-180)<=8.35)
}
export function deckHeight(x,z){
 return Math.abs(x+185)<14?Math.max(0,Math.min(7.2,(z+555)*.076,(180-z)*.076)):0
}
const shade={value:1},rain={value:0}
function glass(){
 return new T.ShaderMaterial({
 uniforms:{night:shade,rain},
 vertexShader:`
 varying vec2 cell;varying vec3 facade;varying vec3 world;varying vec3 side;
 void main(){
  vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.);
  world=wp.xyz;side=normal;
  vec2 size=vec2(abs(normal.x)>.5?length(instanceMatrix[2].xyz):length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
  cell=uv*max(vec2(1.),floor(size/vec2(1.98,3.34)));
  facade=instanceColor;
  gl_Position=projectionMatrix*viewMatrix*wp;
 }`,
 fragmentShader:`
 uniform float night,rain;
 varying vec2 cell;varying vec3 facade;varying vec3 world;varying vec3 side;
 float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 void main(){
  vec2 panel=floor(cell),f=fract(cell);
  vec3 ray=normalize(cameraPosition-world);
  float d=distance(world,cameraPosition);
  float rnd=hash(vec2(floor(panel.x*.34),panel.y)+17.*facade.b);
  float rand=hash(panel+28.5*facade.x);
  float ribbon=step(.59,facade.g);
  vec3 frame=mix(vec3(.27,.33,.41),vec3(.93,.95,1.),ribbon);
  float horizontal=step(f.y,.08+.15*ribbon)+step(.95,f.y);
  float vertical=step(f.x,.038)+step(.95,f.x);
  vec3 tint=mix(vec3(.039,.094,.159),vec3(.20,.35,.43),facade.x);
  vec3 pane=tint*(.6+.28*rand+.42*abs(side.z))*(1.-night*.72);
  pane+=vec3(.14,.26,.39)*smoothstep(.04,.85,-ray.y)*(.72-night*.51);
  float lit=step(.54+.19*facade.z,rnd)*step(.11,rand);
  vec3 windowLight=mix(vec3(1.,.66,.32),vec3(.56,.86,1.),step(.38,hash(panel.yy+facade.x)));
  pane+=windowLight*lit*(.31+.98*night)*(.24+.68*rand)*(.72+.28*f.y);
  float mask=clamp(horizontal+vertical,0.,1.);
  vec3 col=mix(pane,frame*(1.-night*.72)*(.8+.22*abs(side.x)),mask);
  if(abs(side.y)>.5)col=vec3(.14,.17,.2);
  col=mix(col,vec3(.07,.12,.18),.4*(1.-smoothstep(0.,58.,world.y)));
  float fog=1.-exp(-d*d*mix(.0000034,.00000042,step(160.,cameraPosition.y))*(1.+rain*.5));
  col=mix(col,mix(vec3(.69,.53,.44),vec3(.044,.085,.17),night),fog);
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
}
function boxes(list,mat){
 const geo=new T.BoxGeometry(),o=new T.InstancedMesh(geo,mat,list.length)
 const obj=new T.Object3D()
 list.forEach(([x,y,z,w,h,d,c,q],i)=>{
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.quaternion.identity()
  if(q)obj.quaternion.copy(q)
  obj.updateMatrix();o.setMatrixAt(i,obj.matrix);o.setColorAt(i,c?.isColor?c:new T.Color(c))
 })
 o.receiveShadow=true;scene.add(o)
 return o
}
export function metropolis(wall){
 let seed=197
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const towers=[],concrete=[],lights=[],bridge=[],bulbs=[],paint=[]
 const white=0xe5f2ff,ice=0x93eaff,slate=0x38495b
 function highrise(x,z,w,d,h,kind){
  const tint=new T.Color(rand(),kind===1?.91:.32,rand())
  const trim=[white,0xffd995,ice,0xbfffee][kind]
  const crown=Math.max(2.1,h*.048)
  wall(x,z,w,d,h+crown,0x60809a)
  towers.push([x,h/2,z,w,h,d,tint])
  concrete.push([x,h+.09,z,w+.8,.53,d+.8,white],[x,h+crown/2,z,w*.76,crown,d*.72,slate])
  lights.push([x,h-.43,z,w+.32,.56,d+.32,trim],[x,h+crown,z,w*.77,.28,d*.73,trim])
  if(kind===2){
   const height=h*.2
   towers.push([x,h+height/2,z,w*.68,height,d*.72,tint])
   lights.push([x,h+height,z,w*.69,.57,d*.73,ice])
   wall(x,z,w*.68,d*.72,h+height,0x60809a)
  }
  for(const k of [-1,1]){
   concrete.push([x+k*w*.49,h*.5,z,1.02,h,d+.56,0xc1d0db])
   if(kind!==1)lights.push([x+k*(w*.5+.54),h*.51,z+d*.48,.21,h*.96,.28,trim])
  }
  if(kind===1)for(let y=8;y<h-1;y+=7.2)concrete.push([x,y,z,w+1.1,.64,d+.87,white])
  if(h>108){
   concrete.push([x,h+8,z,.39,17,.39,white])
   lights.push([x,h+16.6,z,1.02,1.27,1.02,0xff3138])
  }
 }
 const xs=[0,140,300,480,670,870]
 for(let i=0;i<5;i++)for(const z of [-720,-555,-190,0,180,360,540]){
  if(i===4&&z>=0)continue
  const x=xs[i],w=xs[i+1]-x,tech=i>=2&&z<0
  const n=w>155?2:1
  for(let j=0;j<n;j++)for(const f of [0,1]){
   let X=x+w*(n===1?.5:j?.667:.333),Z=z+(f?114:56)
   if(i===1&&z===180&&X<195||i===2&&z===-190&&j===0)continue
   const h=(tech?83:i===0?42:57)+rand()*(tech?100:77)
   highrise(X,Z,24+rand()*14,26+rand()*11,h,Math.floor(rand()*4))
  }
 }
 // White office fronts and arcades along the two sides of the BKC boulevard.
 for(let x of [300,480,670])for(let side of [-1,1])for(let start of [-720,-555]){
  const span=start===-720?165:185
  concrete.push([x+side*11.5,.023,start+span/2,6.91,.14,span-18,0x829398])
  for(let i=0;i<35;i++){
   const z=start+10+i*4.1
   concrete.push([x+side*8.18,.111,z,.22,.24,4.09,i%2?0xffcd4c:0x1f2534])
  }
  for(let j=0;j<4;j++){
   const X=x+side*26,Z=start+28+j*36
   highrise(X,Z,25,29,34+rand()*62,j%3)
   concrete.push([x+side*12.4,4.6,Z,4.3,.34,27,white])
   lights.push([x+side*10.2,4.5,Z,.16,.27,27,ice])
   for(const k of [-1,1])for(const n of [4,11]){
    concrete.push([x+side*10.58,2.21,Z+n*k,.36,4.4,.46,white])
    lights.push([x+side*10.336,2.27,Z+n*k,.067,4.06,.13,0xffdea1])
   }
   for(const n of [-9,9]){
    concrete.push([x+side*9.34,.43,Z+n,1.18,.78,4,0x3d5058],[x+side*9.34,1.05,Z+n,1,.55,3.86,0x235847])
   }
   lights.push([x+side*13.423,2.2,Z,.18,3.95,8,0xffc996])
  }
 }
 // Mumbai market has older shop fronts under a second line of modern towers.
 for(let k of [-1,1])for(let z of [34,135,221,316,403,493]){
  highrise(480+k*30,z,18,23,37+rand()*58,k>0?2:0)
 }
 const up=new V(0,1,0)
 function strut(list,c,a,b,w,d=w){
  const m=a.clone().lerp(b,.5),dir=b.clone().sub(a)
  list.push([m.x,m.y,m.z,w,dir.length(),d,c,new T.Quaternion().setFromUnitVectors(up,dir.normalize())])
 }
 // Western bypass. Elevate the middle span so the boat route remains usable.
 const road=[]
 for(let z=-555;z<180;z+=5){
  const y=deckHeight(-185,z),end=deckHeight(-185,z+5)
  strut(road,0x566274,new V(-185,y-.28,z),new V(-185,end-.28,z+5),17.6,.67)
  if(z%10===0)strut(paint,0xffe1a1,new V(-185,y+.076,z),new V(-185,mix(y,end,.7)+.076,z+3.5),.18,.026)
  for(const k of [-1,1]){
   const x=-185+k*8.55
   strut(paint,white,new V(-185+k*7.7,y+.078,z),new V(-185+k*7.7,end+.078,z+5),.13,.029)
   if(k<0||z>=-545&&z<170){
    strut(bridge,white,new V(x,y+.49,z),new V(x,end+.49,z+5),.48,1.07)
    strut(bulbs,ice,new V(x,y+1.07,z),new V(x,end+1.07,z+5),.34,.09)
   }
   if(z%25===0){
    bridge.push([x,y+4.35,z,.165,8.7,.165,slate],[x-k*1.1,y+8.6,z,2.36,.2,.2,white])
    bulbs.push([x-k*1.6,y+8.46,z,1.4,.15,.41,0xffeac0],[x,y+1,z,.29,.59,.59,white])
   }
  }
 }
 for(const z of [180,-555]){
  road.push([-96,-.26,z,196,.63,17.4,0x2d3849])
  for(const k of [-1,1]){
   bridge.push([-102,.47,z+8.57*k,148,1.02,.48,white])
   bulbs.push([-102,1.016,z+8.57*k,148,.08,.36,ice])
   wall(-102,z+8.57*k,148,.55,1.34)
  }
  for(let x=-172;x<-10;x+=9)paint.push([x,.074,z,4,.025,.16,white])
 }
 for(const k of [-1,1])wall(-185+k*8.6,-187.5,.54,714,8.5)
 for(const z of [-397,-192,13]){
  for(const k of [-1,1]){
   const x=-185+k*10.4,apex=new V(-185+k*1.5,92,z)
   strut(bridge,white,new V(x,-3,z),new V(x,32,z),2.54,4.5)
   strut(bridge,white,new V(x,31,z),apex,2.59,4.5)
   strut(bulbs,white,new V(x-k*1.31,31,z),apex.clone().add(new V(-k,0,0)),.27,4.63)
   for(let n=1;n<=12;n++)for(const sign of [-1,1]){
    const a=new V(-185+k*(1.8+n*.55),90-n*3.7,z),b=new V(-185+k*8.6,0,z+sign*(14+n*6.84))
    b.y=deckHeight(b.x,b.z)+.98
    strut(bridge,white,a,b,.148)
    if(n%3===0)strut(bulbs,0xffdfaa,a,b,.19)
   }
   bulbs.push([apex.x,92.1,z,.72,.81,.7,0xff3129])
  }
  bridge.push([-185,90,z,5,3.2,4.47,white])
 }
 // Backlit wayfinding gantries, with uprights outside the traffic lanes.
 function sign(x,y,z,text,small){
  const map=canvas(768,192,c=>{
   c.fillStyle='#065366';c.fillRect(0,0,768,192)
   c.strokeStyle='#e0fbff';c.lineWidth=5;c.strokeRect(6,6,756,180)
   c.fillStyle='white';c.textAlign='center';c.font='bold 70px Arial';c.fillText(text,384,93,700)
   c.font='bold 37px Arial';c.fillStyle='#9affed';c.fillText(small,384,150,700)
  })
  const sign=mesh(scene,new T.PlaneGeometry(10.6,2.65),new T.MeshBasicMaterial({map,toneMapped:false}),x,y,z)
  sign.castShadow=false
  concrete.push([x,y,z-.119,10.8,2.83,.16,slate],[x,y+1.5,z-.28,16.68,.21,.23,white])
  for(const k of [-1,1])concrete.push([x+k*8.22,y/2+.76,z-.24,.26,y+1.57,.29,white])
 }
 sign(-185,deckHeight(-185,69)+7.8,69,'BANDRA   ↑','SEA LINK    /    NORTHBOUND')
 sign(480,8.1,-434,'BKC   ↑','TECH PARK    •    BUSINESS DISTRICT')
 sign(300,8,-626,'KURLA   ↑','BANDRA KURLA COMPLEX')
 boxes(towers,glass())
 const pale=new T.MeshStandardMaterial({color:0xffffff,roughness:.63,emissive:0x202a37})
 boxes(concrete,pale);boxes(bridge,pale);boxes(road,new T.MeshStandardMaterial({roughness:.32,metalness:.23}))
 boxes(lights,new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}))
 boxes(bulbs,new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}))
 boxes(paint,new T.MeshBasicMaterial({color:0xfff1d4}))
 return (night,r)=>{shade.value=night;rain.value=r}
}
const mix=T.MathUtils.lerp

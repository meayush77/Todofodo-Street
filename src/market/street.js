import * as T from 'three'
import {V,group,box,mesh,lit,paint,canvas,PI,clamp,lerp} from '../models'
import {strut} from './vehicles'
const signNames=['Colaba Café','SAFFRON','NOVA OPTICS','Blue Bay','LIME & CO','KONKAN','FORT BOOKS','Riviera','FILM CLUB','MARÉ','BOMBAY BAKES','TARA']
const colors=[0xed3b2d,0xf42750,0x31cefa,0x00bbbd,0x00bdef,0xf82760,0x14c5ee,0xf36c16,0x8c56fa,0x00c8a5,0xff3726,0x1579ce]
export function randomGenerator(seed=87){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const rand=randomGenerator()
const white=new T.Color(0xffffff)
export function batch(stage,geo,material,list,cast=true){
 const obj=new T.InstancedMesh(geo,material,list.length),temp=new T.Object3D()
 list.forEach(([x,y,z,w=1,h=1,d=1,ry=0,col=0xffffff,rz=0,rx=0],i)=>{
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz,'YXZ');temp.updateMatrix()
  obj.setMatrixAt(i,temp.matrix);obj.setColorAt(i,white.set(col))
 })
 obj.castShadow=cast;obj.receiveShadow=cast;stage.add(obj);return obj
}
function facade(i){
 const map=canvas(1024,512,(c,w,h)=>{
  let face='#'+colors[i].toString(16).padStart(6,'0')
  c.fillStyle='#180f19';c.fillRect(0,0,w,h)
  c.fillStyle=face;c.fillRect(9,7,w-18,122)
  c.lineWidth=4;c.strokeStyle='#ffecc9';c.strokeRect(16,14,w-32,108)
  c.font='bold '+(i%3===0?'italic 90px Georgia':'81px Arial')
  c.fillStyle='#fffce6';c.textAlign='center';c.shadowColor='#482037';c.shadowBlur=6;c.fillText(signNames[i],w/2,99,908)
  c.shadowBlur=0
  let gr=c.createLinearGradient(0,152,0,h)
  gr.addColorStop(0,'#ffedcd');gr.addColorStop(.2,['#f1bb8d','#9ed7e7','#f49f79'][i%3]);gr.addColorStop(.98,'#4a3342')
  c.fillStyle=gr;c.fillRect(20,153,984,336)
  for(let k=0;k<6;k++){
   const l=23+165*k
   if(k===i%4+1){
    c.fillStyle='#382838';c.fillRect(l,197,163,313)
    c.fillStyle='#967363';c.fillRect(l+14,211,136,283)
    c.fillStyle='#352a32';c.fillRect(l+19,220,126,244)
    c.fillStyle='#eee9be';c.fillRect(l+6,327,29,5)
   }else{
    for(let j=0;j<4;j++){
     let y=240+j*73
     c.fillStyle='#302139';c.fillRect(l,y,150,9)
     for(let n=0;n<9;n++){
      let ht=17+rand()*34;c.fillStyle=['#25998f','#374973','#c53d1f','#7c352a','#ffe075','#dba18d','#fcfee4'][Math.floor(rand()*7)]
      c.fillRect(l+17*n,y-ht,14,ht);c.fillStyle='#fff7d577';c.fillRect(l+17*n,y-ht*.75,14,ht*.4)
     }
    }
   }
   c.fillStyle='#271a27';c.fillRect(l+157,154,8,345)
   c.fillStyle='#fffbcf';c.fillRect(l+19,156,112,9)
  }
 })
 return new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.91,roughness:.43})
}
function upper(){
 const map=canvas(1024,512,(c,w,h)=>{
  c.fillStyle='#ddd4cc';c.fillRect(0,0,w,h)
  for(let i=0;i<4600;i++){
   c.fillStyle='rgba(62,43,36,'+rand()*.24+')';c.fillRect(rand()*w,rand()*h,2+rand()*13,2+rand()*6)
  }
  for(let x of [74,405,732]){
   c.fillStyle='#867367';c.fillRect(x-19,78,249,369)
   c.fillStyle='#463f47';c.fillRect(x-8,85,228,341)
   c.fillStyle='#1a1927';c.fillRect(x,93,211,327)
   for(let k=0;k<2;k++)for(let j=0;j<3;j++){
    c.fillStyle=['#28344a','#364251','#1f2933','#d5854b'][Math.floor(rand()*4)];c.fillRect(x+10+100*k,105+j*104,90,93)
   }
   c.fillStyle='#ede0cd';c.fillRect(x-24,427,257,15)
   for(let k=0;k<12;k++){c.fillStyle='#422d2980';c.fillRect(x+18*k,442,5,rand()*51)}
  }
  c.fillStyle='#6e5142';c.fillRect(0,476,w,9);c.fillRect(0,14,w,12)
 })
 return new T.MeshStandardMaterial({map,roughness:.84})
}
// The surface and the suspension sample the same displacement field.
function asphalt(stage){
 const w=256,h=512,heights=new Float32Array(w*h),gray=new Uint8Array(w*h)
 const holes=[[-3.4,-6,.74],[.66,8,.56],[3.84,2,.39],[-.94,-11,.32],[-5,13,.63],[2.6,12,.78]]
 for(let i=0;i<heights.length;i++){
  let x=(i%w)*16/w-8,z=Math.floor(i/w)*30/h-15
  let y=rand()*.006
  for(let [u,v,r] of holes){
   let d=Math.hypot(x-u,(z-v)*.82)/r+rand()*.19
   if(d<1)y-=(1-d*d)*.115
   else if(d<1.15)y+=rand()*.029
  }
  heights[i]=y
 }
 function fracture(x,y,a,steps,fork){
  for(let j=0;j<steps;j++){
   x+=Math.cos(a);y+=Math.sin(a);a+=(rand()-.5)*1.15
   if(x<2||x>=w-2||y<2||y>=h-2)break
   let k=Math.floor(y)*w+Math.floor(x);heights[k]-=.021
   if(fork&&j%16===4)fracture(x,y,a+1.2,11,false)
  }
 }
 for(let i=0;i<25;i++)fracture(rand()*w,rand()*h,rand()*6,48,true)
 for(let i=0;i<gray.length;i++)gray[i]=clamp(Math.round(183+heights[i]*1300),0,255)
 const field=new T.DataTexture(gray,w,h,T.RedFormat)
 field.wrapS=field.wrapT=T.RepeatWrapping;field.magFilter=field.minFilter=T.LinearFilter;field.needsUpdate=true
 let map=canvas(2048,4096,(c,W,H)=>{
  c.fillStyle='#393844';c.fillRect(0,0,W,H)
  for(let y=0;y<H;y+=80)for(let x=0;x<W+72;x+=128){
   let l=74+rand()*27;c.fillStyle='rgb('+l+','+(l-3)+','+(l+5)+')';c.fillRect(x-((y/80)%2)*64,y,126,78)
  }
  for(let i=0;i<gray.length;i++){
   if(gray[i]<175){c.fillStyle='rgba(19,14,23,'+Math.min(.86,(182-gray[i])*.019)+')';c.fillRect(i%w*8,(i/w|0)*8,9,9)}
   c.fillStyle=rand()<.5?'#ffc4ad2a':'#140e2166';c.fillRect(i%w*8+rand()*5,(i/w|0)*8+rand()*6,1+rand()*3,rand()*3)
  }
 })
 map.flipY=false
 let mat=new T.MeshStandardMaterial({map,displacementMap:field,displacementScale:255/1300,displacementBias:-183/1300,roughness:.265,metalness:.21,bumpMap:map,bumpScale:.135})
 let g=new T.PlaneGeometry(16,30,w/2,h/2);g.rotateX(-PI/2)
 for(let i=0;i<g.attributes.uv.count;i++)g.attributes.uv.setY(i,1-g.attributes.uv.getY(i))
 g.attributes.uv.needsUpdate=true
 // Fixed tiles on the three blocks of the existing road. No camera-relative recycling.
 const tiles=Array.from({length:18},(_,i)=>{
  const o=mesh(stage,g,mat,0,.014,i*30+15);o.castShadow=false;o.name="Crawford paving"
  return o
 })
 const far=new T.PlaneGeometry(16,30,8,12);far.rotateX(-PI/2)
 for(let i=0;i<far.attributes.uv.count;i++)far.attributes.uv.setY(i,1-far.attributes.uv.getY(i))
 const mid=new T.PlaneGeometry(16,30,42,80);mid.rotateX(-PI/2)
 for(let i=0;i<mid.attributes.uv.count;i++)mid.attributes.uv.setY(i,1-mid.attributes.uv.getY(i))
 stage.userData.road=(z,fast,near)=>tiles.forEach(o=>{
  const dist=Math.abs(o.position.z-z)
  o.geometry=near&&dist<(fast?33:65)?(fast?mid:g):far
 })
 return (x,z)=>heights[Math.floor(T.MathUtils.euclideanModulo(z,30)*h/30)*w+clamp(Math.floor((x+8)*w/16),0,w-1)]
}
export function street(stage){
 const height=asphalt(stage),chunks=[]
 for(let n=0;n<12;n++){
  const side=group(stage),walls=[],bright=[],panels=Array.from({length:12},()=>[]),faces=[],lamps=[],flags=[],lines=[],beams=[]
  side.position.z=30+(n%4)*40+Math.floor(n/4)*180
  chunks.push(side)
  const add=(x,y,z,w,h,d,c)=>walls.push([x,y,z,w,h,d,0,c])
  const glow=(x,y,z,w,h,d,c)=>bright.push([x,y,z,w,h,d,0,c])
  for(let k of [-1,1]){
   add(k*9.5,.085,0,3.06,.177,40,0x8e7d7a)
   for(let m=0;m<40;m++)add(k*7.98,.109,m-19.5,.18,.203,.978,m%2?0xc2aa83:0x343545)
   for(let j=0;j<5;j++){
    let z=8*j-16,i=(j*7+n*3+(k+1)*2)%12
    const stories=1+Math.floor(rand()*3),h=4+stories*3.56
    let col=[0xc69774,0x9498a9,0xc9a88d,0xb6846b,0x779093,0xd8b884][(rand()*6)|0]
    const angle=-k*PI/2
    add(k*14.29,h/2,z,7,h,7.995,col)
    add(k*14.29,h,z,7.51,.29,8.06,0x6c564b)
    panels[i].push([k*10.76,2.11,z,7.55,3.81,1,angle])
    for(let f=0;f<stories;f++){
     let y=5.78+3.56*f
     faces.push([k*10.76,y,z,7.9,3.56,1,angle,col])
     for(let m=-1;m<=1;m++){
      if(rand()<.45)glow(k*10.74,y,z+m*2.55,.02,1.89,1.31,rand()<.7?0x9a5931:0x445a73)
     }
     add(k*10.62,y+1.73,z,.52,.175,8.12,0xb4a59b)
     if(rand()<.72){
      add(k*10.24,y-1.67,z,1.12,.173,7.65,0x897168)
      for(let m=0;m<18;m++)add(k*9.756,y-1.16,z+m*.424-3.62,.042,1.01,.049,0x342d31)
      for(let b of [-1.25,-.69])add(k*9.756,y+b,z,.088,.076,7.76,0x382c36)
     }
     if(rand()<.8){
      add(k*10.4,y+.34,z+3.35,.64,.66,.91,0xaeaba0)
      for(let m=-2;m<=2;m++)add(k*10.06,y+.34+m*.084,z+3.35,.028,.042,.66,0x383646)
     }
    }
    add(k*10.57,2.12,z+3.887,.539,4.18,.46,0x90735e)
    for(let m=0;m<14;m++){
     let c=m%2===0?0xffdbc4:colors[i]
     walls.push([k*9.91,2.995,z-3.51+m*.54,1.74,.085,.546,0,c,k*.19])
     add(k*9.084,2.733,z-3.51+m*.54,.086,.27,.538,c)
    }
    glow(k*10.025,2.775,z,.065,.072,6.93,colors[i])
    for(let a=0;a<4;a++){
     let x=k*(9.44+rand()*.48),h=.34+rand()*.72,zz=z-3+a*.78
     add(x,h*.5+.184,zz,.61,h,.68,0x994b26)
     for(let f=1;f<4;f++)add(x-k*.309,h*f/4+.182,zz,.019,.032,.68,0xde8d4b)
    }
    if(j%2===0){
     let s=z+3.36
     add(k*9.43,5.77,s,2.3,.071,.085,0x28202a)
     add(k*8.52,4.72,s,.99,2.02,.172,0x22152e)
     glow(k*8.52,4.72,s+.095,.85,1.91,.03,colors[i])
     for(let m=0;m<3;m++)glow(k*8.52,4.134+m*.59,s+.12,.41,.17,.03,0xffefb5)
    }
   }
   for(let z of [-12,8]){
    let pole=k*8.194,tip=k*6.89
    lamps.push([pole,3.35,z,.071,6.7,.071])
    add(k*7.58,6.67,z,1.41,.084,.1,0x322a30)
    add(tip,6.59,z,.84,.142,.45,0x2a2531)
    glow(tip,6.48,z,.76,.106,.42,0xffce8b)
    beams.push([tip,3.272,z,2.65,6.42,2.65])
   }
   for(let m=0;m<5;m++)add(k*(8.52+.29*m),6.05+.315*m,0,.026,.03,40,0x16111e)
  }
  for(let z of [-5,15])for(let q=0;q<32;q++){
   let x=(q-15.5)*.65,y=7.21+x*x*.013
   lines.push([x,y,z,.671,.022,.032,0,0x231823,x*.026])
   flags.push([x,y-.221,z,.401,.452,1,0,[0xfa4831,0xffbe38,0x008f97,0xfbe1b4][q%4],x*.026])
   glow(x,y-.039,z,.075,.08,.075,0xffdf90)
  }
  batch(side,cube,dull,walls);batch(side,cube,dull,lines,false);batch(side,cube,light,bright,false)
  batch(side,pipe,dull,lamps);batch(side,flag,pennant,flags,false)
  panels.forEach((p,i)=>{if(p.length)batch(side,plane,signs[i],p,false)})
  batch(side,plane,masonry,faces,false);batch(side,cone,shaft,beams,false)
 }
 return {height,light(night){
  for(const sign of signs)sign.emissiveIntensity=.27+night*.91
  light.color.setRGB(.79+night*1.95,.78+night*1.85,.72+night*1.67)
 },update(z,fast,near){
  stage.userData.road(z,fast,near);chunks.forEach(o=>{o.visible=!fast||!near||Math.abs(o.position.z-z)<111})
 }}
}
const cube=new T.BoxGeometry(),pipe=new T.CylinderGeometry(1,1,1,10),plane=new T.PlaneGeometry()
const flag=new T.BufferGeometry()
flag.setAttribute('position',new T.Float32BufferAttribute([-.5,.5,0,.5,.5,0,0,-.5,.15],3));flag.computeVertexNormals()
const dull=new T.MeshStandardMaterial(),pennant=new T.MeshStandardMaterial({side:T.DoubleSide})
const light=new T.MeshBasicMaterial({color:new T.Color(1.96,1.92,1.87)})
const signs=signNames.map((v,i)=>facade(i)),masonry=upper()
// Depth-tested conical volume. Integrate haze in the post pass, feather the cone near its rim.
const cone=new T.CylinderGeometry(.042,1,1,24,1,true)
const shaft=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`varying float weight;void main(){
 mat4 modelView=modelViewMatrix*instanceMatrix;
 vec4 p=modelView*vec4(position,1.);vec3 N=normalize(mat3(modelView)*normal);
 weight=pow(abs(dot(normalize(p.xyz),N)),1.6)*pow(uv.y,1.5);
 gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying float weight;void main(){gl_FragColor=vec4(1.,.64,.26,weight*.24);}`})

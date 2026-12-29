// Landmarks in the ten supplied portraits, normalized to a 256-square image.
// Left/right pupil, nose, lips, chin, temple half-width, brow line, jaw and hair.
import * as T from 'three'
import {group,mesh,oval,paint,PI} from './models'
const heads=[
 [118,63,144,65,130,78,129,92,127,124,27.4,34,1.00,0x201b18,.034,.2],
 [102,114,150,111,127,147,129,170,132,209,46,68,1.02,0x17141a,.036,-.32],
 [116,77,139,76,128,91,129,103,130,130,25,45,.96,0x1d1716,.033,.1],
 [112,81,137,77,124,94,126,108,129,139,26,52,.96,0xb4a994,.015,.32],
 [116,82,143,85,128,100,127,113,126,143,28,68,1.05,0x121119,.027,-.08],
 [110,97,161,102,133,125,130,145,129,174,54,63,1.08,0x18131a,.034,.24],
 [125,92,146,88,138,110,135,125,131,141,21,57,.91,0x19111b,.016,.15],
 [49,98,82,88,63,121,73,145,80,186,39,56,.96,0x241c1a,.032,-.34],
 [120,82,150,84,132,107,133,126,132,156,32,60,1.03,0x1a1512,.031,.04],
 [145,77,173,92,149,106,147,121,138,142,32,58,1.04,0x201b1c,.029,-.28]
]
const maps=[],bodies=new WeakMap()
export async function prepareFaces(){
 if(maps.length===10)return
 const textures=await Promise.all(heads.map(async(_,i)=>{
  if(typeof Image==='undefined')return new T.Texture()
  const img=new Image();img.src=window.PORTRAITS[i];await img.decode()
  const tex=new T.Texture(img);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true
  return tex
 }))
 maps.splice(0,maps.length,...textures)
}
// Remove the generic head triangles only on cast members. The NPC asset stays intact.
function torso(g){
 if(bodies.has(g))return bodies.get(g)
 const body=new T.BufferGeometry()
 for(const [k,v] of Object.entries(g.attributes))body.setAttribute(k,v)
 const p=g.attributes.position,idx=g.index.array,keep=[]
 for(let i=0;i<idx.length;i+=3){
  if((p.getY(idx[i])+p.getY(idx[i+1])+p.getY(idx[i+2]))/3<1.556)keep.push(idx[i],idx[i+1],idx[i+2])
 }
 body.setIndex(keep);bodies.set(g,body);return body
}
function grid(parent,mat,n,m,vertex){
 const p=[],uv=[],rgb=[],idx=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const [x,y,z,u,v,c]=vertex(i/n,j/m)
  p.push(x,y,z);uv.push(u,1-v);rgb.push(...c)
  const k=j*(n+1)+i
  if(j&&i)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
 }
 const geo=new T.BufferGeometry()
 for(const [key,a,size] of [['position',p,3],['uv',uv,2],['color',rgb,3]])geo.setAttribute(key,new T.Float32BufferAttribute(a,size))
 geo.setIndex(idx);geo.computeVertexNormals()
 return mesh(parent,geo,mat)
}
const mix=T.MathUtils.lerp,smooth=T.MathUtils.smoothstep
function sample(rows,h){
 let k=1
 while(k<rows.length-1&&h>rows[k][0])k++
 const a=rows[k-1],b=rows[k],f=(h-a[0])/(b[0]-a[0])
 return a.map((v,i)=>mix(v,b[i],f))
}
export function face(rig,id,tone){
 const [lx,ly,rx,ry,nx,ny,mx,my,cx,cy,w,top,jaw,hair,crest,lean]=heads[id]
 const root=group(rig.head,0,0,-.011),ex=(lx+rx)/2,ey=(ly+ry)/2
 const angle=Math.atan2(ry-ly,rx-lx),cos=Math.cos(angle),sin=Math.sin(angle)
 const skin=new T.Color(tone),cap=paint(hair,0,.79)
 rig.skin.geometry=torso(rig.skin.geometry)
 rig.face=root;root.name='Portrait rig '+id
 oval(root,tone,0,.009,.011,.058,.059,.064)
 const collar=new T.Mesh(new T.CylinderGeometry(.079,.09,.036,32),paint(0x292631))
 collar.scale.set(1.05,1,1);collar.position.set(0,-.018,.011);root.add(collar)
 for(const k of [-1,1])oval(root,tone,k*.084,.102,.001,.013,.031,.021)
 // Closed head surface with a shaped jaw, eye sockets, cheeks, bridge, lips and brow.
 const rows=[[0,.019,.035,cx,cy,.38],[.018,.045,.087,cx,cy,.65],[.043,.063*jaw,.096,mx,my+(cy-my)*.54,.84],
  [.066,.074*jaw,.103,mx,my,.93],[.092,.081,.103,nx,ny,.98],[.118,.086,.103,ex,ey+(ny-ey)*.38,1],
  [.136,.087,.1,ex,ey,1],[.16,.088,.104,ex,ey-(ey-top)*.38,1],[.202,.084,.093,ex,top,.94],[.231,.063,.074,ex,top,.8],[.252,.002,.004,ex,top,.2]]
 const material=new T.MeshStandardMaterial({map:maps[id],vertexColors:true,roughness:.9,side:T.DoubleSide})
 // Blend to skin colour at the temples to avoid wrapping the photo around the skull.
 material.onBeforeCompile=shader=>{
  shader.uniforms.complexion={value:skin}
  shader.fragmentShader='uniform vec3 complexion;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    vec3 photo=texture2D(map,vMapUv).rgb;
    float luma=dot(photo,vec3(.31,.56,.13));
    if(vColor.b>.5)photo=mix(photo,complexion*luma*2.1,.88);
    diffuseColor.rgb=mix(complexion,photo,vColor.r);
    totalEmissiveRadiance+=diffuseColor.rgb*.23;
  `).replace('#include <color_fragment>','')
 }
 // An oblique photograph has a wider near cheek. Each row below maps left
 // temple, centre line and right temple independently onto the curved shell.
 const profile=id===6?[
  [0,126,133,139,135,140,135],[.025,118,134,141,133,135,131],
  [.066,117,135,146,128,124,121],[.092,117,136,149,114,111,108],
  [.136,116,135,151,94,91,89],[.167,118,135,150,78,76,74],[.252,124,134,144,57,56,56]
 ]:id===7?[
  [0,69,75,82,177,186,180],[.023,58,74,97,174,176,162],
  [.066,50,69,111,152,145,133],[.092,44,61,117,131,124,114],
  [.136,43,61,113,101,95,78],[.17,40,59,108,82,77,57],[.252,49,70,98,51,45,42]
 ]:null
 const front=grid(root,material,56,38,(u,v)=>{
  const h=v*.252,theta=(u-.5)*2*PI,S=Math.sin(theta),C=Math.cos(theta)
  const [,width,d,tx,ty,extent]=sample(rows,h)
  const X=width*S
  const bump=(a,b,c,e)=>Math.exp(-(((Math.abs(X)-a)/c)**2+((h-b)/e)**2))
  const shape=.022*bump(0,.095,.013,.017)+.012*bump(0,.118,.011,.033)-.008*bump(.035,.135,.024,.013)+.004*bump(.042,.109,.024,.019)+.004*bump(.012,.066,.025,.008)
  const z=C>=0?-d*Math.pow(C,.71)-shape*C:-C*(.111-.035*(1-v))*(1-smooth(h,.196,.254))
  let dx=S*w*extent
  // Hold the eye line level and compensate for the foreshortened cheek
  // in the two three-quarter reference portraits.
  const skew=1-smooth(Math.abs(S),.43,1)
  const fade=smooth(C,id===7||id===6?.34:.21,id===7||id===6?.68:.52)*smooth(h,.005,.02)*(1-smooth(h,.178,.212))
  if(profile){
   const [,l,mid,r,yl,ym,yr]=sample(profile,h)
   const side=Math.abs(S)
   return [X,h,z,mix(mid,S<0?l:r,side)/256,mix(ym,S<0?yl:yr,side)/256,[fade,1,0]]
  }
  const px=mix(tx,ex-(ty-ey)*sin,.12)
  return [X,h,z,(px+dx*cos)/256,(ty+dx*sin*(.62+.38*skew))/256,[fade,1,id===1||id===5?1:0]]
 })
 front.name='Projected face '+id
 const hairMat=new T.MeshStandardMaterial({color:hair,roughness:.73,vertexColors:true,side:T.DoubleSide})
 grid(root,hairMat,72,19,(u,v)=>{
  const t=(u-.5)*2*PI,C=Math.cos(t),S=Math.sin(t),fringe=id===8||id===4
  const line=.061+.133*smooth(C,-.4,.91)-(fringe?.024:0)*Math.max(C,0)+.006*Math.sin(t*4+id)
  const a=v*PI*.5,f=Math.sin(a),curl=Math.sin(22*t+5*v+id)+.6*Math.cos(13*t-6*v)
  const r=Math.cos(a)*(.096+[.014,.025,.02,.008,.018,.028,.013,.023,.026,.022][id]*Math.sin(3*a)+curl*.002)
  const tint=1.04+.35*curl+.2*Math.cos(37*t+v*12)
  return [S*r+lean*f*.07,mix(line,.253+crest,f)+.003*curl*(1-f),-C*r*1.27+.004-(id===1||id===3||id===5?.047:.023)*f,0,0,[tint,tint,tint]]
 })
 if(id===6){
  for(const k of [-1,1]){
   oval(root,cap,k*.082,.034,.005,.032,.176,.075)
   oval(root,cap,k*.074,-.018,-.036,.019,.174,.039)
  }
 }
 if(id===6||id===3||id===5)for(const k of [-1,1])oval(root,0x171622,k*.111,.106,.006,.023,.049,.046)
}

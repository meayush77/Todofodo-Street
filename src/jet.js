import * as T from 'three'
const V=T.Vector3, PI=Math.PI
export function aircraft(scene){
 const root=new T.Group();scene.add(root)
 function mat(color,metalness=.52,roughness=.41){
 const m=new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide})
 return m
 }
 const silver=mat(0x9ca9b1),grey=mat(0x627384),dark=mat(0x283440),edge=mat(0xc1cace),black=mat(0x10171e),orange=mat(0xff5b0d,.25),metal=mat(0x5c5757,.9,.3)
 const glass=mat(0x19324a,.93,.14);glass.envMapIntensity=1.42
 function part(g,m,x=0,y=0,z=0,parent=root){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o
 }
 function box(x,y,z,a,b,c,m){return part(new T.BoxGeometry(a,b,c),m,x,y,z)}
 function line(pts,m=dark,r=.014){
 let path=new T.CatmullRomCurve3(pts.map(p=>new V(...p)),false,'catmullrom',.01)
 return part(new T.TubeGeometry(path,pts.length*2,r,5,false),m)
 }
 function loft(slices,m,x=0){
 let pts=[],ix=[],n=36
 slices.forEach(([z,y,w,h],i)=>{
 for(let j=0;j<n;j++){
 let a=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n
 pts.push(x+Math.cos(a)*w,y+Math.sin(a)*h,z)
 if(i)ix.push(k-n,l-n,k,k,l-n,l)
 }})
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(ix);g.computeVertexNormals()
 return part(g,m)
 }
 function foil(points,m,thick=.17){
 let v=[],ix=[],l=points.length
 for(let p of points)v.push(...p)
 for(let [x,y,z] of points)v.push(x,y-thick,z+.025)
 for(let j=1;j<l-1;j++)ix.push(0,j,j+1,l,l+j+1,l+j)
 for(let j=0;j<l;j++){let k=(j+1)%l;ix.push(j,l+j,k,k,l+j,l+k)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g=g.toNonIndexed();g.computeVertexNormals();return part(g,m)
 }
 loft([[-11,0,.014,.014],[-9.7,.05,.45,.39],[-8.05,.1,.81,.68]],grey)
 loft([[-8.05,.1,.82,.69],[-6,.09,1.06,.92],[-4,.06,1.24,1.08],[-1,0,1.64,1.12],[2,0,1.71,.99],[4,0,1.55,.76],[6.2,.04,1.16,.48],[7.35,.02,.01,.02]],silver)
 loft([[-7.72,.7,.02,.02],[-6.15,.87,.77,.55],[-4.9,.88,.87,.75],[-3.46,.88,.77,.68],[-1.58,.85,.42,.28],[-.84,.84,.15,.06]],black)
 loft([[-7.53,.75,.02,.02],[-6.13,.98,.735,.57],[-5,.99,.81,.746],[-3.65,1.02,.72,.601],[-1.72,.98,.32,.03]],glass)
 loft([[-5.61,.99,.802,.716],[-5.49,.99,.808,.725]],dark)
 loft([[-2,.86,.31,.43],[.25,.86,.51,.48],[3,.71,.36,.29],[5.6,.51,.05,.03]],grey)
 let hot=[],glows=[],lights=[]
 const flameShader=`
 varying vec2 v;uniform float t,boost;
 void main(){
 float z=v.y, w=abs(v.x-.5)*2.;
 float d=abs(fract(z*4.-t*.93)-.5)*2.;
 float gas=smoothstep(.86,.05,w)*(1.-z);
 float shock=(1.-smoothstep(.09,.45,abs(w-d*.56)))*gas;
 vec3 color=mix(vec3(.36,.34,1.),vec3(1.,.37,.06),smoothstep(0.,.36,z));
 gl_FragColor=vec4(color*gas*.6+vec3(.55,.4,.27)*shock,boost);
 }`.replace('smoothstep(.86,.05,w)','(1.-smoothstep(.05,.86,w))')
 function label(text){
 const c=document.createElement('canvas');c.width=512;c.height=256
 const b=c.getContext('2d');b.fillStyle='#d4dee2';b.font='bold 140px sans-serif';b.fillText(text,90,168);b.fillRect(88,188,310,8)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide})
 }
 let number=label('027')
 for(let s of [-1,1]){
 let pts=(a,y=.17)=>a.map(([x,z])=>[x*s,y,z])
 // Strakes, swept main planes, ailerons and contrasting leading edges.
 foil(pts([[.54,-7.9],[1.1,-6.2],[2.27,-3.9],[7.27,2.91],[7.15,4.16],[1.2,4.7]]),grey,.24)
 foil(pts([[1,-5.83],[2.19,-3.87],[7.15,2.94],[7.03,4.02],[2,3.97]],.194),silver,.03)
 foil(pts([[1.15,-5.79],[2.25,-3.91],[7.28,2.93],[7.2,3.18],[2.15,-3.43]],.216),edge,.04)
 foil(pts([[2.29,2.73],[6.89,3.43],[6.82,4.05],[2.2,4.5]],.226),grey,.08)
 foil(pts([[6.1,1.48],[6.41,1.91],[6.24,4.22],[5.92,4.24]],.248),orange,.02)
 foil(pts([[6.61,2.17],[7.28,2.94],[7.18,4.18],[6.52,4.19]],.243),dark,.04)
 for(let p of [[[2.06,-2.2],[5.83,2.63],[2.2,2.17],[2.06,-2.2]],[[4.45,2.57],[4.38,4.24]],[[3.3,-.69],[3.2,2.3]],[[5.46,2.2],[5.46,3.25]]])line(pts(p,.242),grey,.012)
 foil(pts([[1.05,2.7],[2.29,3.43],[4.15,6.48],[4,7.71],[1.24,6.76]],.33),grey)
 foil(pts([[1.8,3.39],[2.23,3.64],[4.05,6.51],[1.7,5.94]],.35),silver,.05)
 foil(pts([[3.73,5.96],[4.16,6.49],[4.,7.72],[3.65,7.61]],.37),dark,.045)
 // Twin canted vertical fins.
 let fin=(arr,m,off=0)=>foil(arr.map(([y,z])=>[(1.52+.36*y+off)*s,y,z]),m,.115)
 fin([[.21,.55],[.46,1.3],[3.64,4.32],[3.64,5.64],[.22,6.51]],dark)
 fin([[.54,1.33],[3.6,4.38],[3.6,4.57],[.47,1.86]],grey,.021)
 fin([[3.29,4.01],[3.67,4.33],[3.67,5.69],[3.29,5.78]],orange,.04)
 fin([[.48,5.42],[3.06,5.33],[3.06,5.82],[.48,6.48]],grey,.03)
 let tag=part(new T.PlaneGeometry(1.79,.87),number,s*2.363,2.19,4.4)
 tag.rotation.order='ZXY';tag.rotation.z=-s*.346;tag.rotation.y=s*PI/2
 // Intakes, engines, nozzle petals, lit turbine and crossed exhaust billboards.
 let X=1.055*s
 loft([[-4.6,-.34,.01,.01],[-4.45,-.28,.983,.73],[-3.7,-.26,1.03,.78],[1,-.09,.995,.971],[4,0,.938,.915],[5.51,0,.855,.842]],grey,X)
 loft([[-4.67,-.32,.81,.6],[-4.58,-.32,.86,.62]],black,X)
 box(X,-.31,-4.61,1.34,1.01,.02,black)
 loft([[5.4,0,.9,.885],[5.71,0,.91,.89],[6.04,0,.875,.858],[6.88,0,.781,.77]],metal,X)
 for(let i=0;i<24;i++){
 let a=i*PI/12
 let rib=box(X+Math.cos(a)*.84,Math.sin(a)*.84,6.34,.057,.173,.98,i%2?dark:metal)
 rib.rotation.order='ZXY';rib.rotation.z=a;rib.rotation.y=-.115
 }
 for(let z of [5.55,5.78,6.87]){
 let rim=part(new T.TorusGeometry(z>6?.76:.89,.039,6,40),z>6?black:grey,X,0,z)
 }
 const burn=new T.MeshBasicMaterial({color:0xffaa44})
 hot.push(burn)
 part(new T.CircleGeometry(.733,44),burn,X,0,6.79)
 for(let r of [.33,.5,.61])part(new T.TorusGeometry(r,.022,6,40),new T.MeshBasicMaterial({color:0xffe69b}),X,0,6.82)
 const plume=new T.Group();root.add(plume);plume.position.set(X,0,6.85)
 let shader=new T.ShaderMaterial({uniforms:{t:{value:0},boost:{value:1}},transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:flameShader})
 for(let k=0;k<3;k++){
 let m=part(new T.PlaneGeometry(1.94,1),shader,0,0,.5,plume)
 m.rotation.order='ZXY';m.rotation.x=PI/2;m.rotation.z=k*PI/3
 }
 let c=document.createElement('canvas');c.width=c.height=128
 let b=c.getContext('2d'),g=b.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#fff');g.addColorStop(.21,'#ff9c3a9a');g.addColorStop(1,'#ff410000');b.fillStyle=g;b.fillRect(0,0,128,128)
 let sprite=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),blending:T.AdditiveBlending,depthWrite:false}))
 sprite.position.set(X,0,7.15);root.add(sprite);glows.push({sprite,plume,shader})
 // Underwing stores, navigation lights and spine vents.
 for(let x of [3.52,5.44]){
 box(x*s,-.22,1.74,.16,.58,1.84,grey)
 loft([[-.51,-.51,.005,.005],[.31,-.51,.142,.142],[3.74,-.51,.142,.142],[3.89,-.51,.06,.06]],edge,x*s)
 box(x*s,-.51,3.44,.63,.039,.55,dark)
 }
 for(let z=0;z<7;z++)box(s*1.142,.871,2.4+.15*z,.53,.065,.068,dark)
 lights.push(part(new T.SphereGeometry(.087,10,8),new T.MeshBasicMaterial({color:s>0?0x45ffad:0xff2015}),s*7.23,.23,3.28))
 }
 // Turbulent, translucent condensation around the shoulders. Airflow goes along +Z.
 let cone=new T.Mesh(new T.CylinderGeometry(9.6,1.14,7.8,88,16,true),new T.ShaderMaterial({
 uniforms:{t:{value:0},density:{value:0}},side:T.DoubleSide,transparent:true,depthWrite:false,
 vertexShader:`varying vec2 v;uniform float t;void main(){
 v=uv;vec3 p=position;p.xz*=1.+.038*sin(v.x*81.68+t*5.)*v.y+.025*cos(v.x*43.98+v.y*12.-t*8.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec2 v;uniform float t,density;
 void main(){float a=v.x*6.28318;
 float n=.51+.25*sin(a*39.+sin(a*21.+t*4.)+v.y*5.)+.13*sin(a*89.-t*3.+v.y*13.)+.08*sin(a*233.);
 float f=smoothstep(.03,.32,v.y)*(1.-smoothstep(.53,1.,v.y+.12*n));
 gl_FragColor=vec4(.91,.965,1.,f*(.36+n*.43)*density);}`}))
 cone.rotation.x=PI/2;cone.position.z=1.2;root.add(cone)
 let trails=[]
 for(let side of [-1,1]){
 let n=56,geo=new T.BufferGeometry(),idx=[],pos=new T.BufferAttribute(new Float32Array(n*6),3),uv=[]
 for(let i=0;i<n;i++){let k=i*2;uv.push(0,i/n,1,i/n);if(i)idx.push(k-2,k-1,k,k,k-1,k+1)}
 geo.setAttribute('position',pos);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
 let mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{amount:{value:0}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 v;uniform float amount;void main(){gl_FragColor=vec4(.91,.97,1.,amount*(1.-v.y)*(1.-abs(v.x*2.-1.)));}'})
 let ribbon=new T.Mesh(geo,mat);ribbon.frustumCulled=false;scene.add(ribbon)
 trails.push({side,n,pos,points:[],mat,ribbon})
 }
 return {root,update(t,speed,boost,load,cloud,reset,menu){
 for(let {sprite,plume,shader} of glows){
 let f=boost?1:.4
 sprite.scale.setScalar(2.9+f*2.7+.17*Math.sin(57*t));sprite.material.opacity=f
 plume.scale.z=(boost?7.7:2.4)+.29*Math.sin(t*42);shader.uniforms.t.value=t;shader.uniforms.boost.value=f
 }
 lights.forEach(m=>m.scale.setScalar(t%1<.15?1.68:1))
 cone.visible=cloud>.01;cone.material.uniforms.density.value=cloud;cone.material.uniforms.t.value=t
 root.updateMatrixWorld()
 for(let {side,n,pos,points,mat,ribbon} of trails){
 ribbon.visible=!menu
 if(reset||menu)points.length=0
 if(menu)continue
 let tip=new V(7.16*side,.14,4.08).applyMatrix4(root.matrixWorld)
 points.unshift(tip);if(points.length>n)points.pop()
 let dir=new V(1,.46,0).applyQuaternion(root.quaternion)
 for(let i=0;i<n;i++){
 let p=points[Math.min(i,points.length-1)],w=.16+Math.min(i,points.length-1)*.023
 for(let j=0;j<2;j++){
 let k=w*(j?1:-1)
 pos.setXYZ(i*2+j,p.x+dir.x*k,p.y+dir.y*k+.26*Math.sin(Math.min(i,points.length-1)*.25+t*8),p.z+dir.z*k)
 }}
 pos.needsUpdate=true;mat.uniforms.amount.value=.33+.57*load
 }
 }}
}

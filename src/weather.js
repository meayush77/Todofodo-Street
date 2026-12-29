import {bakeHierarchy,lighting} from './rays'
import * as T from 'three'
import {scene,V,PI,clamp,lerp,group,mesh,lit} from './models'
export const weather={mode:2,flash:true,rain:.84,pulse:0,bolt:new T.Vector3(),cells:[new T.Vector3(),new T.Vector3(),new T.Vector3()],night:0,sun:new T.Vector3(-.54,.272,-.806).normalize()}
export function storms(stage=scene){
 const w=weather
 const fill=new T.DirectionalLight(0xb9d8ff,0)
 fill.castShadow=true;fill.shadow.mapSize.set(1024,1024)
 Object.assign(fill.shadow.camera,{left:-62,right:62,bottom:-62,top:62,near:.5,far:600})
 fill.shadow.camera.updateProjectionMatrix();fill.shadow.normalBias=.04;fill.shadow.bias=-.00039
 stage.add(fill,fill.target)
 const strike=group(stage),core=lit(0xffffff).clone()
 core.color.setRGB(16,23,32)
 const layers=[]
 let next=1.8,last=-100,thunder=-1
 function branch(a,b,num,rad,fork=true){
 let pts=[a]
 for(let j=1;j<num;j++){
 let p=a.clone().lerp(b,j/num)
 p.x+=(Math.random()-.5)*rad*42;p.z+=(Math.random()-.5)*rad*33
 pts.push(p)
 if(fork&&j%5===1)branch(p,p.clone().add(new V((Math.random()-.5)*129,-48,27)),7,rad*.47,false)
 }
 pts.push(b)
 let o=mesh(strike,new T.TubeGeometry(new T.CatmullRomCurve3(pts,false,'catmullrom',.05),num*2,rad,5),core)
 o.castShadow=false;o.frustumCulled=false
 }
 // Rain remains local to the camera while the cell footprint moves in world space.
 let positions=new Float32Array(2*3*1900)
 for(let i=0;i<1900;i++){
 let x=Math.random()*48-24,y=Math.random()*31,z=Math.random()*48-24
 positions.set([x,y,z,x-.12,y-.76,z-.034],6*i)
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(positions,3))
 const rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xb0dcfa,transparent:true,opacity:.28,depthWrite:false}));rain.frustumCulled=false;stage.add(rain)
 return (eye,dir,t,dt,night,quality,audio)=>{
 w.night=night
 w.cells.forEach((v,i)=>{
 let x=[0,440,775][i],z=[491,-527,180][i]
 let r=270+125*Math.cos(.064*t+2.48*i)
 v.set(x+174*Math.sin(.036*t+i),z+190*Math.sin(.053*t+1.2*i),w.mode===1?0:r)
 })
 if(w.mode===2)w.cells[0].set(eye.x,eye.z,480)
 let rainStrength=0
 for(let v of w.cells)rainStrength=Math.max(rainStrength,clamp((v.z-Math.hypot(eye.x-v.x,eye.z-v.y))/146,0,1))
 rainStrength*=1-clamp((eye.y-326)/162,0,1)
 w.rain=lerp(w.rain,rainStrength,1-Math.exp(-dt*1.25))
 if(w.mode===1){w.rain=0;last=-100;thunder=-1}
 if(t>next&&w.flash&&w.rain>.55){
 last=t;next=t+7+Math.random()*8
 w.bolt.copy(eye).addScaledVector(dir,210)
 w.bolt.x+=Math.cos(t*4)*81;w.bolt.y=0
 while(strike.children.length){let m=strike.children.pop();m.geometry.dispose()}
 branch(w.bolt.clone().add(new V(46,512,-18)),w.bolt.clone(),52,.69)
 thunder=t+.77
 }
 if(thunder>0&&t>=thunder){thunder=-1;audio?.tone(126,2.7,'noise',1.55);audio?.tone(56,1.5,'sine',.41,25)}
 let dtb=t-last
 w.pulse=w.flash?Math.exp(-dtb*4.8):0
 fill.intensity=w.pulse*12;fill.castShadow=quality>0&&w.flash;fill.shadow.autoUpdate=false;fill.shadow.needsUpdate=w.pulse>.004||!fill.shadow.map
 fill.target.position.set(eye.x,Math.max(0,eye.y-5),eye.z)
 fill.position.copy(w.bolt);fill.position.y=eye.y+175
 strike.visible=w.pulse>.135
 rain.visible=w.rain>.045;rain.material.opacity=w.rain*.35
 rain.position.set(eye.x,eye.y-8,eye.z)
 if(rain.visible){
 for(let i=1;i<positions.length;i+=6){
 positions[i]-=dt*31;if(positions[i]<0)positions[i]+=31
 positions[i+3]=positions[i]-.78
 }
 geo.attributes.position.needsUpdate=true
 }
 return w
 }
}
// Packed 3D value noise. Cloud density is sampled along each view ray.
function field(){
 let n=64,data=new Uint8Array(n*n*n)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*255
 let t=new T.Data3DTexture(data,n,n,n)
 t.format=T.RedFormat;t.magFilter=t.minFilter=T.LinearFilter
 t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.needsUpdate=true;return t
}
let vertex='varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
let common=`
varying vec2 v;
uniform sampler2D rgba,depthTex,clouds;
uniform highp sampler3D noiseVolume;
uniform mat4 inverseProj,worldMat,proj;
uniform vec3 eye,bolt,cell[3],solar;
uniform vec2 pixel;
uniform float tick,rain,pulse,night,grade;
float sat1(float a){return clamp(a,0.,1.);}
float rand1(vec2 a){return fract(52.982*fract(dot(a,vec2(.06711,.00584))));}
vec3 viewAt(vec2 a){
 vec4 p=inverseProj*vec4(a*2.-1.,texture2D(depthTex,a).x*2.-1.,1.);
 return p.xyz/p.w;
}
float cloudiness(vec3 p){
 vec3 q=(p+vec3(tick*3.,0.,tick*.71))*.000148;
 float f=texture(noiseVolume,q).r*.54+texture(noiseVolume,q*2.1).r*.3+texture(noiseVolume,q*4.53).r*.16;
 float storm=0.;
 for(int i=0;i<3;i++)storm=max(storm,1.-smoothstep(.1,cell[i].z+430.,distance(cell[i].xy,p.xz)));
 storm*=step(1.,cell[0].z);
 return sat1((f-.51+.24*storm+.114*rain)*4.)*smoothstep(305.,368.,p.y)*(1.-smoothstep(501.,632.,p.y));
}`
let cloudFS=common+`
void main(){
 vec4 q=inverseProj*vec4(v*2.-1.,.4,1.);
 vec3 d=normalize(mat3(worldMat)*q.xyz);
 float y=abs(d.y)<.0001?.0001:d.y;
 float a=(305.-eye.y)/y,b=(632.-eye.y)/y;
 float start=max(0.,min(a,b)),end=min(3700.,max(a,b));
 if(start>=end){gl_FragColor=vec4(0.);return;}
 float n=grade>1.5?26.:grade>.5?16.:9.;
 float stride=(end-start)/n;
 vec3 scattered=vec3(0.);float trans=1.;
 float jitter=rand1(gl_FragCoord.xy)*.55;
 for(int i=0;i<26;i++){
 if(float(i)>=n||trans<.025)break;
 vec3 p=eye+d*(start+(float(i)+.15+jitter)*stride);
 float den=cloudiness(p);
 float ext=1.-exp(-den*.012*stride);
 float shadow=cloudiness(p+solar*71.);
 float f=exp(-shadow*1.87);
 vec3 energy=mix(vec3(.072,.107,.167),vec3(1.46,.97,.79),f*(.82-.46*rain))*(1.-night*.9);
 energy+=vec3(.6,.78,1.)*pulse*4.*exp(-distance(bolt.xz,p.xz)*.003);
 scattered+=energy*ext*trans;trans*=1.-ext;
 }
 gl_FragColor=vec4(scattered,1.-trans);
}`
let finishFS=common+`
#ifdef WORLD_RAYS
`+lighting+`
#endif

// Screen-space depth intersection of the reflection and diffuse rays.
vec4 ray(vec3 origin,vec3 dir,float jitter,int limit){
 float t=.15+jitter*.19;
 for(int i=0;i<22;i++){
 if(i>=limit)break;
 vec3 p=origin+dir*t;
 if(p.z>-.13)break;
 vec4 c=proj*vec4(p,1.);vec2 uv=c.xy/c.w*.5+.5;
 if(any(lessThan(uv,vec2(.001)))||any(greaterThan(uv,vec2(.999))))break;
 vec3 hit=viewAt(uv);float gap=hit.z-p.z;
 if(gap>0.&&gap<.145+t*.174){
 float edge=1.-smoothstep(.39,.5,max(abs(uv.x-.5),abs(uv.y-.5)));
 return vec4(min(texture2D(rgba,uv).rgb,vec3(3.)),edge);
 }
 t=t*1.24+.075;
 }
 return vec4(0.);
}
// Lens-space droplets with a stable per-cell seed, short runs and a refracted rim.
vec3 droplets(vec2 uv,float scale,float speed){
 vec2 p=(uv-.5)*vec2(pixel.y/pixel.x,1.)*scale;
 p.y+=tick*speed;
 vec2 cellId=floor(p);
 float seed=rand1(cellId+17.);
 vec2 f=fract(p)-.5+.52*(vec2(rand1(cellId),seed)-.5);
 f.y+=.06*sin(2.7*tick+seed*71.);
 f.y*=.78;
 float r=.061+.113*seed;
 float d=length(f)/r;
 float mask=step(.812,seed)*(1.-smoothstep(.79,1.,d));
 return vec3(f*mask*.044,mask*smoothstep(.34,.91,d)*max(0.,f.y*8.));
}
void main(){
 vec3 drop=(droplets(v,12.,.24)+droplets(v,22.,.048)*.55)*rain;
 vec2 sampleUV=clamp(v-drop.xy,.001,.999);
 vec3 p=viewAt(sampleUV),d=normalize(p),dir=mat3(worldMat)*d;
 vec3 wp=eye+mat3(worldMat)*p;
 float dist=length(p),rnd=rand1(gl_FragCoord.xy);
 vec3 color=texture2D(rgba,sampleUV).rgb;
 vec3 norm=normalize(cross(dFdx(p),dFdy(p))+vec3(1e-10));
 if(dot(norm,d)>0.)norm=-norm;
 vec3 N=mat3(worldMat)*norm;
 bool pavement=abs(wp.x-480.)<8.1&&wp.z>0.&&wp.z<540.&&abs(wp.y)<.166;
 if(dist<76.&&(grade>.5||pavement)){
 float occ=0.;
 for(int i=0;i<9;i++){
 float a=float(i)*2.4+rnd*1.3;
 vec2 offset=vec2(cos(a),sin(a))*pixel*clamp(142./dist,3.,42.)*(.16+.09*float(i));
 vec3 dv=viewAt(sampleUV+offset)-p;
 float l=length(dv);
 occ+=max(0.,dot(norm,dv)/max(l,.001)-.13)*(1.-smoothstep(.12,2.15,l));
 }
 color*=1.-min(.46,occ*.105);
 vec3 base=p+norm*.089;
 vec3 diff=normalize(norm+vec3(.35,.68,.28));
 vec4 bounce=ray(base,diff,rnd,11);
 color+=bounce.rgb*bounce.a*min(color,vec3(1.))*.24;
#ifdef WORLD_RAYS
 {
 vec3 second=normalize(norm+vec3(-.62,.29,-.53));
 vec4 bounce2=ray(base,second,1.-rnd,13);
 vec3 worldDir=normalize(N+vec3(-.82,.14,.18));
 vec3 origin=wp+N*.23;
 vec4 radiance=cityRay(origin,worldDir,56.);
 color+=radiance.rgb*radiance.a*min(color,vec3(1.))*.46*max(0.,dot(N,worldDir));
 color+=bounce2.rgb*bounce2.a*min(color,vec3(1.))*.18;
 }
#endif
 float flatness=smoothstep(.85,.99,N.y);
 float street=1.-smoothstep(.02,.16,color.g-color.b);
 float dryGround=step(wp.y,.002)*step(-.18,wp.y);
 float wet=flatness*(.12+rain*.51)*mix(.29,1.,street)*(1.-dryGround*.94);
 if(pavement){
  float puddle=texture(noiseVolume,vec3(wp.x*.034,wp.z*.011,.64)).r;
  wet=(.36+.53*rain)*(.61+.39*puddle);
  vec3 ground=vec3(.019*sin(wp.x*23.+wp.z*4.),1.,.009*sin(wp.z*49.));
  norm=normalize(transpose(mat3(worldMat))*ground);
  base=p+norm*.042;
 }
 float glass=step(color.r*1.48,color.b)*.29;
 float met=max(wet,glass);
 if(met>.03){
 vec3 r=reflect(d,norm);
 vec4 spec=ray(base,r,rnd*.46,grade<.5?14:22);
#ifdef WORLD_RAYS
 if(spec.a<.96){
 vec4 outOfView=cityRay(wp+N*.16,mat3(worldMat)*r,100.);
 spec=mix(outOfView,vec4(spec.rgb,1.),spec.a);
 }
#endif
 color=mix(color,spec.rgb,spec.a*met*(.48+.52*pow(1.-abs(dot(d,norm)),3.)));
 }
 }
 if(dist>255.){
 float plane=(dir.y>0.?305.-eye.y:632.-eye.y)/(dir.y+.000001);
 vec4 cl=texture2D(clouds,v)*smoothstep(0.,110.,dist-max(0.,plane));
 color=color*(1.-cl.a)+cl.rgb;
 }
 vec3 scatter=vec3(0.);
 float len=min(dist,620.);
 float beam=pow(max(0.,dot(dir,solar)),12.);
 int sampleCount=grade<.5?4:9;
 for(int i=0;i<9;i++){
 if(i>=sampleCount)break;
 vec3 point=eye+dir*len*(float(i)+rnd)/float(sampleCount);
 float mist=(.16+texture(noiseVolume,(point+tick)*.0016).r)*exp(-max(0.,point.y)*.012);
 float shaft=texture(noiseVolume,(point+solar*(370.-point.y)/solar.y)*.00025).r;
 vec3 boltRay=vec3(.54,.73,1.)*pulse*exp(-length(point.xz-bolt.xz)*.017)*7.;
 scatter+=mist*(boltRay+vec3(.29,.39,.55)*rain+beam*shaft*vec3(1.,.59,.29)*(1.-night));
 }
 color+=scatter*.00135*min(len,96.)/float(sampleCount);
 // More samples near the source retain the shape of a small tail lamp.
 vec3 glow=vec3(0.);
 for(int i=0;i<16;i++){
 float f=float(i)+.5;
 vec2 delta=vec2(cos(2.4*f),sin(2.4*f))*pixel*f*(.40+.060*f);
 vec3 col=texture2D(rgba,sampleUV+delta).rgb;
 glow+=clamp(col-vec3(.76),0.,2.3)*(1.24-.033*f);
 }
 if(abs(eye.x-480.)<47.&&eye.z>0.&&eye.z<540.&&eye.y<19.){
 // March in camera space to integrate the two rows of pools in the airborne rain.
 float span=min(dist,40.);
 vec3 mistLight=vec3(0.);
 for(int i=0;i<18;i++){
  vec3 q=eye+dir*span*(float(i)+.5)/18.;
  float dy=6.49-q.y;
  vec2 lateral=vec2(abs(q.x-480.)-6.89,mod(q.z-8.,20.)-10.);
  float radial=length(lateral);
  float cone=1.-smoothstep(.04,.22+max(0.,dy)*.44,radial);
  float haze=cone*step(0.,dy)*exp(-.54*abs(dy))*step(10.,abs(mod(q.z+90.,180.)-90.));
  mistLight+=vec3(1.,.64,.26)*haze;
 }
 color+=mistLight*span*.022;
 }
 color+=vec3(.21,.34,.48)*drop.z;
 color+=glow*mix(.021,.032,night);
 float vig=dot(v-.5,v-.5);
 gl_FragColor=vec4(color*(1.046-.49*vig),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
export function pipeline(renderer,cam,stage=scene){
 let target=new T.WebGLRenderTarget(2,2,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
 target.depthTexture=new T.DepthTexture(2,2,T.UnsignedIntType)
 const fog=new T.WebGLRenderTarget(2,2,{depthBuffer:false})
 let u={},state={city:bakeHierarchy(),rgba:target.texture,depthTex:target.depthTexture,clouds:fog.texture,noiseVolume:field(),worldMat:cam.matrixWorld,proj:cam.projectionMatrix,inverseProj:cam.projectionMatrixInverse,eye:cam.position,pixel:new T.Vector2(),bolt:weather.bolt,cell:weather.cells,solar:weather.sun,tick:0,night:0,pulse:0,rain:0,grade:0}
 for(let [k,v] of Object.entries(state))u[k]={value:v}
 let pass=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
 let materials=[cloudFS,finishFS].map(fragmentShader=>new T.ShaderMaterial({uniforms:u,vertexShader:vertex,fragmentShader,depthTest:false,depthWrite:false}))
 let full=new T.ShaderMaterial({uniforms:u,vertexShader:vertex,fragmentShader:finishFS,depthTest:false,depthWrite:false,defines:{WORLD_RAYS:1}})
 let quad=new T.Mesh(new T.PlaneGeometry(2,2),materials[0]);pass.add(quad)
 return (time,grade)=>{
 let width=renderer.domElement.width,height=renderer.domElement.height
 target.setSize(width,height);let scale=grade===2?.53:grade===1?.35:.24
 fog.setSize(Math.max(2,Math.ceil(width*scale)),Math.max(2,Math.ceil(height*scale)))
 u.pixel.value.set(1/width,1/height);u.grade.value=grade;u.tick.value=time
 for(let k of ['night','pulse','rain'])u[k].value=weather[k]
 renderer.setRenderTarget(target);renderer.render(stage,cam)
 quad.material=materials[0];renderer.setRenderTarget(fog);renderer.render(pass,camera)
 quad.material=grade===2?full:materials[1];renderer.setRenderTarget(null);renderer.render(pass,camera)
 }
}

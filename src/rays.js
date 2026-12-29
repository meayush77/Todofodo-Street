import * as T from 'three'
// Static city acceleration structure for the Ultra lighting pass. Each leaf
// stores a building envelope or structural wall and a diffuse reflectance.
// The third texel points to the first node outside that subtree. Misses can
// advance there directly, avoiding a dynamic stack in the fragment shader.
const objects=[]
export function registerBlock(x,z,w,d,h,albedo=0xbeb4a5){
 if(h<1)return
 const c=new T.Color(albedo)
 objects.push({x,z,w,d,h,c:[c.r,c.g,c.b]})
}
export function bakeHierarchy(){
 const packed=[]
 function split(list){
 const lower=[Infinity,0,Infinity],upper=[-Infinity,0,-Infinity]
 for(let o of list){
 lower[0]=Math.min(lower[0],o.x-o.w/2);lower[2]=Math.min(lower[2],o.z-o.d/2)
 upper[0]=Math.max(upper[0],o.x+o.w/2);upper[1]=Math.max(upper[1],o.h)
 upper[2]=Math.max(upper[2],o.z+o.d/2)
 }
 const here=packed.length
 const leaf=list.length===1
 packed.push(...lower,leaf?1:0,...upper,0,...(leaf?list[0].c:[0,0,0]),0)
 if(!leaf){
 let axis=upper[0]-lower[0]>upper[2]-lower[2]?'x':'z'
 list.sort((a,b)=>a[axis]-b[axis])
 let mid=list.length>>1
 split(list.slice(0,mid));split(list.slice(mid))
 }
 packed[here+11]=packed.length/12
 }
 if(objects.length)split(objects.slice())
 const width=768,height=Math.max(1,Math.ceil(packed.length/(4*width)))
 const data=new Float32Array(width*height*4);data.set(packed)
 let t=new T.DataTexture(data,width,height,T.RGBAFormat,T.FloatType)
 t.needsUpdate=true
 return t
}
export const lighting=/*glsl*/`
uniform highp sampler2D city;
vec4 nodeData(int i,int offset){
 int texel=i*3+offset;
 return texelFetch(city,ivec2(texel%768,texel/768),0);
}
vec4 cityRay(vec3 o,vec3 d,float maxD){
 if(o.y>50.||o.x< -155.||o.x>1080.||abs(o.z)>896.)return vec4(0.);
 vec3 inv=1./(d+vec3(1e-7));
 int node=0;int end=int(nodeData(0,2).a);
 vec3 albedo=vec3(0.);vec3 hn=vec3(0.);
 float t=maxD;
 for(int i=0;i<96;i++){
 if(node>=end)break;
 vec4 a=nodeData(node,0),b=nodeData(node,1),info=nodeData(node,2);
 vec3 u=(a.xyz-o)*inv,vv=(b.xyz-o)*inv;
 vec3 near3=min(u,vv),far3=max(u,vv);
 float lo=max(near3.x,max(near3.y,near3.z));
 float hi=min(far3.x,min(far3.y,far3.z));
 if(hi<max(.02,lo)||lo>t){node=int(info.a);continue;}
 if(a.w>.5&&lo>.03){
 t=lo;albedo=info.rgb;
 hn=-sign(d)*step(vec3(lo),near3);
 }
 node++;
 }
 if(t>=maxD)return vec4(0.);
 vec3 impact=o+d*t;
 float facade=step(.97,1.-abs(hn.y));
 float pane=facade*step(.29,fract((impact.x+impact.z)*.305))*step(.42,fract(impact.y/3.8));
 vec3 incoming=vec3(.24,.29,.37)*(1.-.81*night)+vec3(.96,.73,.52)*max(0.,dot(hn,solar))*(1.-night)*(.96-.67*rain);
 incoming+=pulse*vec3(.52,.68,.89)*1.34;
 vec3 result=mix(albedo*incoming,vec3(.026,.066,.088)+night*vec3(1.1,.49,.13),pane*.79);
 return vec4(result,1.-smoothstep(maxD*.65,maxD,t));
}
`

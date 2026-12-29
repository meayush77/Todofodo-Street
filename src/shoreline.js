// One outline for navigation, land meshes and the chart. The cut through
// the middle remains open to boats, with three road crossings.
import * as T from 'three'
const sq=x=>x*x, wave=x=>sq(Math.sin(x))
const western=z=>-59-(13*wave((z-417)*.012)+7*wave((z-417)*.028))*(1-wave((z+800)*Math.PI/3200)**18)
export function west(z){return western(z)}
export function east(z){return 966+(62+72*wave(z*.008)+27*wave(z*.025))*wave((z+800)*Math.PI/1600)}
export function north(x){return -800-(76+48*wave(x*.009)+26*wave(x*.026))*wave((x+59)*Math.PI/1025)}
export function south(x){return 800+(69+60*wave(x*.012)+14*wave(x*.027))*wave((x+59)*Math.PI/1025)}
export function ocean(x,z){
 if(z< -800||z>800)return x< -59||x>966||z<north(x)||z>south(x)
 return x<west(z)||x>east(z)
}
const strips=[]
export const shapes=[]
for(let [lo,hi] of [[-800,-318],[-242,800]]){
 const line=[]
 function edge(n,point){
 let section=[]
 for(let i=0;i<=n;i++){
 let [a,b,x,z]=point(i/n)
 section.push([a,b,x,z]);line.push([x,z])
 }
 strips.push(section)
 }
 if(lo===-800)edge(128,t=>{let x=-59+1025*t;return [x,-800,x,north(x)]})
 edge(150,t=>{let z=lo+(hi-lo)*t;return [966,z,east(z),z]})
 if(hi===800)edge(128,t=>{let x=966-1025*t;return [x,800,x,south(x)]})
 edge(180,t=>{let z=hi-(hi-lo)*t;return [-59,z,west(z),z]})
 shapes.push(line)
}
export function rims(scene,sand){
 const v=[],uv=[],idx=[]
 for(let section of strips){
 let count=0
 for(let [a,b,x,z] of section){
 let i=v.length/3
 v.push(a,-.014,b,x,-.187,z)
 uv.push(a/18,-b/18,x/18,-z/18)
 if(count++)idx.push(i-2,i,i-1,i-1,i,i+1)
 }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeVertexNormals()
 const rim=new T.Mesh(geo,sand)
 rim.receiveShadow=true;scene.add(rim)
}

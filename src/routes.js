import {seaRoutes} from './mumbai'
import {xs,zs,bridges} from './coast'
import {V} from './models'
const paths=[]
function link(a,b){paths.push([new V(...a),new V(...b)])}
for(let x of xs)for(let j=1;j<zs.length;j++)if(!(x===870&&zs[j]>0)&&!(zs[j]===-190&&!bridges.includes(x)))link([x,0,zs[j-1]],[x,0,zs[j]])
for(let z of zs)for(let i=1;i<xs.length;i++)if(!(z>0&&xs[i]===870))link([xs[i-1],0,z],[xs[i],0,z])
for(const [x,z,X,Z] of seaRoutes)link([x,0,z],[X,0,Z])
link([670,0,540],[819,0,540])
link([819,0,540],[819,0,80])
link([819,0,540],[819,0,710])
function closest(p){
 let result,best=Infinity
 for(let [a,b] of paths){
 let q=p.clone().clamp(a,b),d=p.distanceToSquared(q)
 if(d<best){best=d;result=q}
 }
 return result
}
const key=p=>p.x+','+p.z
export function gps(a,b){
 let x=closest(a),y=closest(b),adj={},cost={},via={},pending=new Map()
 function add(p,q){
 let k=key(p);(adj[k]??=[]).push(q);pending.set(k,p)
 }
 for(let [p,q] of paths){
 let list=[p,q]
 for(let n of [x,y])if(n.clone().clamp(p,q).equals(n))list.push(n)
 list.sort((a,b)=>p.distanceToSquared(a)-p.distanceToSquared(b))
 for(let i=1;i<list.length;i++){add(list[i-1],list[i]);add(list[i],list[i-1])}
 }
 cost[key(x)]=0
 while(pending.size){
 let best=Infinity,node
 for(let [k,p] of pending)if(cost[k]<best){best=cost[k];node=p}
 if(!node||key(node)===key(y))break
 let k=key(node);pending.delete(k)
 for(let p of adj[k]){
 let id=key(p),d=best+p.distanceTo(node)
 if(d<(cost[id]??Infinity)){cost[id]=d;via[id]=node}
 }}
 let route=[b,y]
 while(via[key(route.at(-1))])route.push(via[key(route.at(-1))])
 route.push(a)
 return route.reverse()
}
export const scenes=[
 ['Salt on the wind','Cross the Mithi before the city wakes up.'],
 ['The last delivery','Get the package to the garage on the south side.'],
 ['Offshore','Cut through the swells. Follow nine gold rings.'],
 ['Hot pursuit','Two patrol units are closing in. Head for the runway.'],
 ['Above the storm','Fly the coastal corridor and break Mach 1.'],
 ['Eyes in the sky','Intercept seven drones before they leave the coast.']
]
export const stamps=[
 ['Beach radios',-24,455],['Lighthouse lookout',-30,-621],['Old quarter',314,-93],['River walk',284,-342],['Sunset pier',-68,422],['Flight school',720,539]
].map(([name,x,z])=>({name,p:new V(x,1.14,z)}))

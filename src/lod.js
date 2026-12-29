// Coalesce triangles inside small spatial cells, preserving skin, UV and colour attributes.
import * as T from 'three'
const cache=new WeakMap()
export function reduced(g){
 if(cache.has(g))return cache.get(g)
 const p=g.attributes.position,indices=g.index.array,cells=new Map(),remap=[],selected=[],faces=[]
 for(let i=0;i<p.count;i++){
  const key=Math.round(p.getX(i)*27)+200*Math.round(p.getZ(i)*27)+40000*Math.round(p.getY(i)*27)
  // UV islands sharing one position must retain separate texture coordinates.
  const u=g.attributes.uv
  const k=key+10000000*(Math.floor(u.getX(i)*6)+8*Math.floor(u.getY(i)*6))
  if(!cells.has(k)){cells.set(k,selected.length);selected.push(i)}
  remap.push(cells.get(k))
 }
 for(let i=0;i<indices.length;i+=3){
  let a=remap[indices[i]],b=remap[indices[i+1]],c=remap[indices[i+2]]
  if(a!==b&&a!==c&&b!==c)faces.push(a,b,c)
 }
 const out=new T.BufferGeometry()
 for(const [key,attr] of Object.entries(g.attributes)){
  const n=attr.itemSize,raw=new attr.array.constructor(selected.length*n)
  selected.forEach((k,i)=>{for(let j=0;j<n;j++)raw[i*n+j]=attr.array[k*n+j]})
  out.setAttribute(key,new T.BufferAttribute(raw,n,attr.normalized))
 }
 out.setIndex(faces);out.computeVertexNormals();cache.set(g,out);return out
}

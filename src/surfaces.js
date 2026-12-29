import * as T from 'three'
import {weather} from './weather'
const library=new Map(),variants=new Set()
let current=-1,basePavement
export function detail(mat,kind){
 mat.userData.grain=kind;variants.add(mat);return mat
}
function generate(n,bark){
 // Wrapped height derivatives become tangent-space normals. The green
 // channel also modulates microsurface roughness.
 let data=new Uint8Array(n*n*4),seed=3571
 const mask=n-1, row=new Uint8Array(n)
 for(let i=0;i<n;i++)row[i]=(Math.sin(2*Math.PI*48*i/n)*43+Math.sin(2*Math.PI*24*i/n)*38+121)
 for(let y=0;y<n;y++){
 const warp=~~(n*.005*Math.sin(12*Math.PI*y/n))
 for(let x=0;x<n;x++){
 let i=4*(y*n+x)
 seed=(Math.imul(1664525,seed)+1013904223)>>>0
 let a=((seed>>>16)&127)-63,b=((seed>>>5)&127)-63
 if(bark){a=a*.35+row[(x+warp)&mask]-121;b=b*.37+row[(y*5)&mask]*.32-40}
 data[i]=128+a;data[i+1]=128+b;data[i+2]=Math.sqrt(Math.max(0,16129-a*a-b*b))+128;data[i+3]=255
 }}
 let tex=new T.DataTexture(data,n,n);tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true
 return tex
}
// Close-up aggregate and lane paint at roughly four millimetres per texel.
function roadColor(n){
 let data=new Uint8Array(n*n*4),seed=7142
 for(let x=0;x<n;x++){
 const u=x/n
 const tire=Math.max(0,Math.cos((u-.19)*8*Math.PI))**12
 const edge=Math.abs(Math.abs(u-.5)-.45)<.004
 for(let y=0;y<n;y++){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0
 const bit=seed>>>24,i=(x+n*y)*4
 const variation=(bit-128)*.13+((seed>>>8)&15)*.36-4
 const line=(edge||Math.abs(u-.5)<.005&&(y%(n/4))<n*.122)
 let col=line&&bit>7?212+variation:72+variation-tire*7+Math.sin((x+y*.105)*.021)*1.65
 data[i]=col;data[i+1]=col-(line?14:1);data[i+2]=col+(line?-42:13);data[i+3]=255
 }}
 let texture=new T.DataTexture(data,n,n)
 texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter
 texture.anisotropy=4;texture.generateMipmaps=true;texture.needsUpdate=true;return texture
}
export function surfaces(quality){
 if(current!==quality){
 current=quality
 for(let tex of library.values())tex.dispose()
 library.clear()
 let n=[512,2048,4096][quality]
 library.set('rock',generate(n,false));library.set('bark',generate(Math.min(n,1024),true))
 for(let mat of variants){
 let kind=mat.userData.grain,grain=library.get(kind==='bark'?'bark':'rock')
 if(kind==='asphalt'){
 basePavement??=mat.map
 if(quality===2){let road=roadColor(4096);library.set('pavement',road);mat.map=road}
 else mat.map=basePavement
 }
 mat.normalMap=grain;mat.roughnessMap=grain
 mat.normalScale.setScalar(({sand:.37,asphalt:.31,glass:.021,concrete:.23,bark:.79})[kind])
 mat.needsUpdate=true
 }}
 for(let m of variants)if(m.userData.grain==='asphalt')m.roughness=.95-weather.rain*.68
}

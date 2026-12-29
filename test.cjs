// Simulation checks run against the same gameplay and UI modules as the game.
// There is no GPU in this harness. Pixel output needs a real browser.
const fs=require('fs'),path=require('path'),esbuild=require('esbuild')
const src=path.resolve(__dirname,'src')
const game=fs.readFileSync(path.join(src,'main.js'),'utf8').replace('new T.WebGLRenderer','new Fake')
const checks=fs.readFileSync(path.resolve(__dirname,'regression.js'),'utf8')+'\n'+fs.readFileSync(path.resolve(__dirname,'simulation.js'),'utf8')
let noop=()=>{},ctx=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createLinearGradient(){return this},createRadialGradient(){return this},measureText:()=>({width:190})},{get:(o,n)=>o[n]||noop})
let obj={},el=()=>({classList:{add:noop,remove:noop,toggle:noop},style:{},getContext:()=>ctx,append:noop,firstChild:{style:{}},addEventListener:noop})
global.window=global;global.CITY_ASSETS=require('./assets.cjs');global.PORTRAITS=Array.from({length:10},(_,i)=>{
 const name=path.join(src,'portraits','id-00'+i+'.jpg')
 const jpg=fs.readFileSync(name)
 if(jpg.readUInt16BE(0)!==0xffd8)throw Error('Invalid portrait '+name)
 return 'data:image/jpeg;base64,'+jpg.toString('base64')
});global.innerWidth=1280;global.innerHeight=720;global.devicePixelRatio=1;global.addEventListener=noop
global.requestAnimationFrame=fn=>{if(fn.name!=='frame')fn(43)}
global.document={body:el(),getElementById:id=>obj[id]??=el(),querySelectorAll:()=>[],querySelector:el,createElement:el}
global.Fake=class{constructor(){this.domElement={width:1080,height:720};this.extensions={has:()=>false};this.shadowMap={}}setRenderTarget(){}setSize(){}setPixelRatio(){}render(sc,cam){sc.updateMatrixWorld()}}
esbuild.build({
 stdin:{contents:game+'\n;'+checks,resolveDir:src},bundle:true,platform:'node',write:false,
 plugins:[{name:'skip-gpu-capture',setup(builder){
 builder.onLoad({filter:/coast\.js$/},({path})=>({contents:fs.readFileSync(path,'utf8').replace('probe.update(renderer,capture);','')}))
 }}]
}).then(bundle=>new Function('require',bundle.outputFiles[0].text)(require))
.catch(e=>{console.error(e);process.exitCode=1})

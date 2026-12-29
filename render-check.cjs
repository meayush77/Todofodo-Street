// Optional local desktop WebGL smoke test. Build the HTML first.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const html=fs.readFileSync('Todu-Fodu-Streets.html','utf8')
const start=html.indexOf('];',html.indexOf('window.PORTRAITS='))+2
assert(start>1)
const app=fs.readFileSync('src/main.js','utf8').replace(/requestAnimationFrame\(frame\)\s*$/,'')+`
window.initGame=async()=>{
 $('roster').click();await Promise.all(all('[data-actor] img').map(im=>im.decode()))
 all('[data-actor]')[0].click();await play('foot');if(!s)throw Error($('body').innerText)
 await document.fonts.ready
 weather.flash=false
 for(let i=0;i<10;i++){press('KeyK');all('[data-actor]')[i].click();if(s.playerId!==i)throw Error('bad player')}
 choose(0);notice=0
}
window.shot=mode=>{
 if(mode.startsWith('face')){
  if(screen!=='faces')press('KeyI')
  const id=+mode.slice(4)
  changeFace(id-faceID);showRig(faceID,0,0,w/h)
  const gl=renderer.getContext()
  return {mode,GL:gl.getError(),name:$('faceName').textContent}
 }
 if(screen==='faces')press('Escape')

 if(mode==='bike'||mode==='autoHit'){
  free('foot')
  for(const a of s.traffic)Object.assign(a,{at:100,started:false,parked:false,stun:0})
  game.entry(mode==='bike'?'car':'rickshaw',new V(478.52,.045,446),0)
  s.speed=mode==='bike'?27:15
  const bike=s.ride.flow.bikes[10]
  const input={gas:0,turn:0,lift:0,brake:false,boost:false}
  for(let i=0;i<35&&!bike.down;i++)game.step(1/90,input)
  if(!bike.down||s.health>=100)throw Error('Missed motorcycle '+mode)
  s.speed=0
  for(let i=0;i<55;i++)game.step(1/90,input)
  if(!bike.down||bike.p.distanceTo(bike.rider)<1)throw Error('Missing rider separation '+mode)
 }
 if(mode==="front"){free("foot");game.atStand();s.weapons.equip(0);s.camera=2;notice=0}
 if(mode==='link')cityStart(-188,116,'SEA LINK')
 if(mode==='tech')cityStart(476,-389,'BKC')
 if(mode==='coast')cityStart(-3.8,470,'MARINE DRIVE')
 if(mode==='suv'){if(s.mode!=='car'||s.car.model!==3)throw Error('Garage failed');s.camera=2}
 if(mode==='driver'){
  free('foot');game.atStand()
  const a=s.traffic.find(v=>v.market)
  const q=a.o.position.clone();q.x-=1.8;game.entry('foot',q,-1.57)
  notice=0
 }
 if(mode==='take'){press('KeyE');if(s.mode!=='car'||!s.drivers.pool.some(v=>v.o.visible))throw Error('no driver exit')}
 if(mode==='gun'){free('foot');game.atStand();press('Digit3');press('KeyX')}
 if(mode==='bomb'||mode==='rdx'){
  free('foot')
  for(const a of s.traffic){a.at=100;a.started=false;a.stun=0;a.parked=false}
  s.car.setModel(mode==='bomb'?0:3)
  game.entry('car',new V(476.5,.045,487.5),1.23)
  game.entry('foot',new V(476.5,.045,495.5),0)
  press(mode==='bomb'?'Digit6':'Digit7');press('KeyX')
  for(let i=0;i<100&&!s.car.wrecked;i++)game.step(1/90,{gas:0,turn:0})
  if(!s.car.wrecked||s.wrecks.length!==1)throw Error('Car survived '+mode)
  for(let i=0;i<(mode==='bomb'?24:143);i++)game.step(1/90,{gas:0,turn:0})
 }
 if(mode==='repair'){
  mobile.unlock('FIXIT')
  if(s.car.wrecked||s.wrecks.length||!s.car.o.visible)throw Error('Repair failed')
 }
 if(mode==='high'){quality=1;fit();game.atStand()}
 if(mode==='mobile'){touch=true;quality=0;fit();resume();game.atStand()}
 game.step(.017,{gas:0,turn:0,lift:0,brake:false,boost:false})
 game.visual(camera,.017,1,mode==='suv'?-.8:mode==='driver'?.59:0,0)
 stormTick(camera.position,camera.getWorldDirection(new V()),s.time,.02,1,quality,sound)
 surfaces(quality);world(camera.position,s.time,1,quality,s.mode==='jet')
 renderFX(s.time,quality);draw()
 const gl=renderer.getContext();gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
 return {mode,player:s.playerId,GL:gl.getError(),draws:renderer.info.render.calls,triangles:renderer.info.render.triangles}
}
`
const code=require('esbuild').buildSync({stdin:{contents:app,resolveDir:path.resolve('src')},bundle:true,write:false,minify:true,target:'es2020'}).outputFiles[0].text
const tmp=path.resolve('test-'+process.pid+'.html')
fs.writeFileSync(tmp,html.slice(0,start)+code.replaceAll('</script','<\\/script')+'</script></body></html>')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
 try{
 const p=await b.newPage({viewport:{width:864,height:486}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log('EXCEPTION',e.message)})
 p.on('console',m=>{if(m.type()==='error'||m.text().includes('INVALID_')){errors.push(m.text());console.log(m.text().slice(0,600))}})
 p.setDefaultTimeout(170000)
 const snap=async n=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+n+'.jpg',quality:92})}
 const shot=async n=>{let data=await p.evaluate(n=>window.shot(n),n);console.log(data);assert.equal(data.GL,0);await snap(n)}
 await p.goto('file://'+tmp)
 await p.evaluate(()=>window.initGame())
 console.log('Loaded 10 portraits and switched all profiles')
 for(const mode of process.argv.slice(2))await shot(mode)
 assert.deepEqual(errors,[])
 console.log('PASS WebGL checks')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>fs.unlinkSync(tmp))

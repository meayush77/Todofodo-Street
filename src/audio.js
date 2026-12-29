import {radio} from './radio'
// Layer filtered wind, turbine harmonics, transients and cockpit alerts.
export function audio(){
 const ctx=new AudioContext(),out=ctx.createGain(),eng=ctx.createGain()
 out.connect(ctx.destination);out.gain.value=.45;eng.connect(out);eng.gain.value=0
 const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
 let a=noise.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 function source(to,hz,type,gain){
 let s=type==='noise'?ctx.createBufferSource():ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter()
 if(type==='noise'){s.buffer=noise;s.loop=true;f.frequency.value=hz;s.connect(f);f.connect(g)}
 else{s.type=type;s.frequency.value=hz;s.connect(g)}
 g.gain.value=gain;g.connect(to);s.start();return {s,f,g}
 }
 let wind=source(eng,600,'noise',.75),low=source(eng,57,'sine',.24),hi=source(eng,413,'triangle',.049)
 return {
 radio:radio(ctx,out,noise),
 mute(m){ctx.resume();out.gain.value=m?0:.45},
 fly(speed,burning,active){
 let t=ctx.currentTime
 eng.gain.setTargetAtTime(active?(burning?.82:.49):0,t,.1)
 wind.f.frequency.setTargetAtTime(160+1.9*speed,t,.1)
 low.s.frequency.setTargetAtTime(32+speed*.095,t,.09)
 hi.s.frequency.setTargetAtTime(280+speed*.93,t,.19)
 },
 tone(hz,d=.15,type='sine',gain=.34,end=hz){
 let {g,s}=source(out,hz,type,gain),t=ctx.currentTime
 if(s.frequency)s.frequency.exponentialRampToValueAtTime(end,t+d)
 g.gain.exponentialRampToValueAtTime(.001,t+d);s.stop(t+d)
 },
 blast(){this.tone(450,1.4,'noise',3);this.tone(99,.94,'sine',1.13,26)}
 }
}

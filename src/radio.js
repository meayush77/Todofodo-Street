// Original sixteen-bar arrangements. Scheduling follows the audio clock,
// so musical tempo is independent of renderer frame rate.
export const tracks=[
 {station:'Tide FM',song:'Salty Windows',bpm:99,wave:'sine',root:50,bass:[0,-3,5,-5],chords:[[0,3,7,10],[0,4,7,11],[0,3,7,10],[0,3,7,10]],mel:[7,-1,10,12,-1,15,14,10,7,5,-1,7,3,-1,5,-1]},
 {station:'Neon 91',song:'After Mandovi',bpm:123,wave:'triangle',root:45,bass:[0,7,8,5],chords:[[0,3,7],[0,3,7],[0,4,7],[0,4,7]],mel:[12,7,-1,15,10,7,3,5,12,7,10,-1,14,12,10,7]},
 {station:'Banyan Radio',song:'Paper Kites',bpm:84,wave:'sine',root:47,bass:[0,5,-2,3],chords:[[0,3,7,10],[0,3,7,10],[0,4,7,9],[0,4,7,11]],mel:[3,7,10,-1,14,12,7,-1,-1,10,5,7,-1,3,2,0]}
]
export function radio(ctx,out,noise){
 let channel=-1,next=0,beat=0,master,run=false
 const hz=n=>440*Math.pow(2,(n-69)/12)
 function voice(note,t,d,volume,type,drop=0){
 let gain=ctx.createGain(),e=gain.gain,osc=type==='noise'?ctx.createBufferSource():ctx.createOscillator()
 if(type==='noise'){osc.buffer=noise;let f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=note;osc.connect(f);f.connect(gain)}
 else{osc.type=type;osc.frequency.value=hz(note);osc.frequency.setValueAtTime(hz(note),t);if(drop)osc.frequency.exponentialRampToValueAtTime(drop,t+.115);osc.connect(gain)}
 e.setValueAtTime(.0001,t);e.exponentialRampToValueAtTime(volume,t+.011);e.exponentialRampToValueAtTime(.0001,t+d)
 gain.connect(master);osc.start(t);osc.stop(t+d+.01)
 }
 function schedule(){
 if(!run||channel<0||!master)return
 let a=tracks[channel],unit=30/a.bpm
 if(next<ctx.currentTime)next=ctx.currentTime+.02
 while(next<ctx.currentTime+.32){
 let k=beat%8,b=Math.floor(beat/8)%16,r=b%4,root=a.root+a.bass[r],t=next
 if(k===0||k===(channel===2?5:4)||channel===1&&k%2===0)voice(49,t,.32,.51,'sine',42)
 if(k%4===2)voice(1520,t,.17,.129,'noise')
 if(k%2||channel===1)voice(6800,t,.088,.059,'noise')
 if([0,3,5].includes(k))voice(root-12+(k===3?7:0),t,unit*2.67,.29,'triangle')
 if(k===0||k===6)for(let i=0;i<a.chords[r].length;i++)voice(root+a.chords[r][i],t+.021*i,unit*6,.086,'sine')
 let n=a.mel[beat%16]
 if(n>=0&&b!==7&&b!==15){
 voice(a.root+12+n+(b>=12?12:0),t,unit*2.92,.128,a.wave)
 voice(a.root+12+n,t+unit*1.5,unit*1.7,.048,'sine')
 }
 next+=unit;beat++
 }}
 setInterval(schedule,86)
 return (i,on)=>{
 if(i===channel&&on===run)return
 if(master){master.gain.setTargetAtTime(0,ctx.currentTime,.04);let old=master;setTimeout(()=>old.disconnect(),350)}
 if(channel!==i)beat=0
 channel=i;run=on;master=ctx.createGain();master.gain.value=.57;master.connect(out);next=ctx.currentTime+.03;schedule()
 }
}

import {cast} from './cast'
import {names} from './coach'
import {loadout} from './arsenal'
const get=id=>document.getElementById(id)
const contacts=cast.map((name,i)=>({name,ext:String(7101+i)}))
// Original in-game banter. Device speech uses installed voices and never makes a call.
const replies=[
 ['Bhai, steering ghumaa! Poora Mumbai nahi!','भाई, स्टीयरिंग घुमा! पूरा मुंबई नहीं!'],
 ['Bhai, map dekh. Hum phir usi signal pe hain!','भाई, मैप देख। हम फिर उसी सिग्नल पे हैं!'],
 ['Yeh shortcut tha? Petrol khatam ho gaya!','ये शॉर्टकट था? पेट्रोल खत्म हो गया!'],
 ['Left le, left! Arre, doosra left!','लेफ़्ट ले, लेफ़्ट! अरे, दूसरा लेफ़्ट!'],
 ['Chal, Marine Drive pe milte hain.','चल, मरीन ड्राइव पे मिलते हैं।'],
 ['Full speed baad mein, pehle seat belt!','फुल स्पीड बाद में, पहले सीट बेल्ट!'],
 ['Baarish shuru! Chai piyoge?','बारिश शुरू! चाय पियोगे?'],
 ['Phone mein ALLCARS daal. Garage khul jayega!','फ़ोन में ऑल कार्स डाल। गैराज खुल जाएगा!'],
 ['Arey yaar, meri parking kisne le li?','अरे यार, मेरी पार्किंग किसने ले ली?'],
 ['Gaadi hai ya rocket? Thoda aaram se!','गाड़ी है या रॉकेट? थोड़ा आराम से!']]
const reactions=[
 ['Arre, gaadi lag gayi kya? Sorry bhai!','अरे, गाड़ी लग गई क्या? सॉरी भाई!'],
 ['Bhai, brake bhi diya hai!','भाई, ब्रेक भी दिया है!'],
 ['Bumper gaya, confidence baaki hai!','बम्पर गया, कॉन्फिडेंस बाकी है!'],
 ['Kya yaar, nayi gaadi thi!','क्या यार, नई गाड़ी थी!']]
const theft=['Oye! Meri gaadi kahaan le jaa rahe ho?','ओए! मेरी गाड़ी कहाँ ले जा रहे हो?']
export function phoneUI({game,panel,resume,choose,notify,muted,sound}){
 const s=game.s
 let active=false,timer,elapsed,unlocked=false,line=0
 let nextReaction=0,lastReaction=null,callSilenced=false,playing=null
 try{unlocked=localStorage.getItem('TFG.allCars')==='1'}catch{}
 const synth=window.speechSynthesis
 function say(pair,i){
  if(muted()||document.hidden||!synth||!window.SpeechSynthesisUtterance)return
  try{
   const voices=synth.getVoices(),hi=voices.filter(v=>/^hi/i.test(v.lang)),en=voices.filter(v=>/^en[-_]IN/i.test(v.lang))
   const list=hi.length?hi:en
   const utter=new SpeechSynthesisUtterance(pair[hi.length||!en.length?1:0])
   if(list.length)utter.voice=list[i%list.length]
   utter.lang=utter.voice?.lang||'hi-IN';utter.rate=1+.035*(i%3);utter.pitch=.96+.06*(i%4)
   utter.onend=utter.onerror=()=>{if(playing===utter)playing=null}
   playing=utter;synth.speak(utter)
  }catch{playing=null}
 }
 function silence(){
  if(active)callSilenced=true
  if(playing){playing=null;synth.cancel()}
 }
 function stop(){
  silence()
  if(active){clearTimeout(timer);clearInterval(elapsed);active=false}
  document.querySelector('article').classList.remove('handset','motors')
 }
 function voice(type){
  if(active||document.hidden||s.time<nextReaction||synth?.speaking||synth?.pending)return
  if(type!=='taken'&&type!=='bump')return
  const msg=type==='taken'?theft:reactions[line%reactions.length]
  if(lastReaction===msg)return
  lastReaction=msg;nextReaction=s.time+30
  if(type==='bump')line++
  notify(msg[0],3.35);say(msg,line)
 }
 function card(title,body,actions,style='handset'){
  panel(title,body,actions)
  document.querySelector('article').classList.add(style)
 }
 function call(i){
  const c=contacts[i],msg=replies[i]
  card(c.name,'<section class="liveCall"><img src="'+window.PORTRAITS[i]+'"><small>TFG / '+c.ext+'</small><strong id="callTime">Calling…</strong><p id="said">Ringing…</p></section>',
   [['End call',open],i===s.playerId?['Play as '+c.name,resume]:['Switch to '+c.name,()=>{choose(i);resume()}],['Show location',()=>{s.way=s.crew[i].o.position.clone();resume();notify('Waypoint   /   '+c.name)}]])
  active=true;callSilenced=false;sound()?.tone(447,.53,'sine',.4);sound()?.tone(482,.5,'sine',.16)
  timer=setTimeout(()=>{
   if(!active)return
   get('said').textContent=msg[0]
   if(!callSilenced)say(msg,i)
   const start=Date.now()
   const tick=()=>{let t=Math.floor((Date.now()-start)/1000);get('callTime').textContent='Connected  •  '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
   tick();elapsed=setInterval(tick,1000)
  },850)
 }
 function unlock(code){
  code=code.trim().toUpperCase()
  if(code==='ALLCARS'){
   unlocked=true;try{localStorage.setItem('TFG.allCars','1')}catch{}
   sound()?.tone(565,.25,'sine',.48,960);garage('All nine cars unlocked');return true
  }
  if(code==='THAR'){
   if(game.summon(3))resume()
   else garage('Use the 4×4 code in free roam on a clear street.')
   return true
  }
  if(code==='CLEAR'){game.clearHeat();resume();notify('Patrol cleared');return true}
  if(code==='FIXIT'){game.repairCar();s.health=s.fuel=100;resume();notify('Repair complete');return true}
  if(code==='PAISA'){s.money+=5000;game.save();resume();notify('+₹5,000');return true}
  const i=contacts.findIndex(c=>c.ext===code)
  if(i>=0){call(i);return true}
  return false
 }
 function dial(){
  card('Dial & cheats','<p>Enter a four-digit game extension or a code.</p><input id="digits" autocomplete="off" autocapitalize="characters" maxlength="16" placeholder="ALLCARS" aria-label="Number or cheat code"><p id="feedback">ALLCARS · Unlock the fleet<br>THAR · Drive the 4×4<br>CLEAR · Lose patrols<br>FIXIT · Repair and refuel<br>PAISA · Add ₹5,000</p>',[['Send',submit],['Contacts',open],['Close',resume]])
  function submit(){if(!unlock(get('digits').value))get('feedback').textContent='Unknown extension or code. Try ALLCARS.'}
  get('digits').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();submit()}}
  get('digits').focus()
 }
 function garage(note=''){
  card('Motor pool','<p>'+ (note||(unlocked?'Choose a car to drive.':'Use ALLCARS on the dial pad to open every slot.'))+'</p><section class="gridcars">'+names.map((n,i)=>'<button data-car="'+i+'"><small>'+(unlocked||i===0?'DRIVE   /   0'+(i+1):'LOCKED')+'</small>'+n+'</button>').join('')+'</section>',[['Dial & cheats',dial],['Back to game',resume]],'motors')
  for(const b of document.querySelectorAll('[data-car]'))b.onclick=()=>{
   const i=+b.dataset.car
   if(!unlocked&&i){dial();return}
   if(game.summon(i))resume()
   else garage('Use free roam on a clear street. Finish your event or return to land first.')
  }
 }
 function open(){
  card('Contacts','<section class="apps"><button id="dial">Dial & cheats</button><button id="pool">Motor pool</button></section><section class="book">'+contacts.map(({name,ext},i)=>'<button data-call="'+i+'"><img src="'+window.PORTRAITS[i]+'"><span>'+name+'<small>TFG   '+ext+'</small></span><b>CALL</b></button>').join('')+'</section><small>Fictional calls · In-game numbers only</small>',[['Close phone',resume]])
  get('dial').onclick=dial;get('pool').onclick=()=>garage()
  for(const b of document.querySelectorAll('[data-call]'))b.onclick=()=>call(+b.dataset.call)
 }
 function kit(){
  card('Loadout','<p>X or Fire to use. 6 and 7 are automatic. Use 8 for remotes, then L or BOOM for all.</p><section class="gridcars">'+loadout.map((n,i)=>'<button data-kit="'+i+'"><small>'+(s.weapons.slot===i?'EQUIPPED':'KEY 0'+(i+1))+'</small>'+n+'</button>').join('')+'</section>',[['Back to game',resume]],'motors')
  for(const b of document.querySelectorAll('[data-kit]'))b.onclick=()=>{s.weapons.equip(+b.dataset.kit);resume()}
 }
 return {open,stop,silence,voice,dial,garage,kit,unlock,get unlocked(){return unlocked}}
}

const fs=require('fs'),sections=require('./src/guide.json')
const menu=sections.map(([title],i)=>'<a href="#t'+i+'">0'+(i+1)+' &nbsp; '+title+'</a>').join('')
const chapters=sections.map(([title,copy,rows],i)=>'<section id="t'+i+'"><small>0'+(i+1)+' &nbsp; / &nbsp; MUMBAI</small><h2>'+title+'</h2><p>'+copy+'</p><dl>'+rows.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl><a class="home" href="#start">Back to top ↑</a></section>').join('')
const content=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mumbai • Player guide</title>
<style>
*{box-sizing:border-box}body{background:#07141f;color:#fff7e7;margin:0;font:16px/1.55 system-ui,sans-serif}
main{max-width:930px;margin:auto;padding:36px 20px 64px}
header{position:relative;background:linear-gradient(142deg,#154a55,#0d2337);padding:clamp(21px,5vw,48px);border-radius:22px;isolation:isolate;overflow:hidden}
header svg{position:absolute;right:0;bottom:0;width:75%;z-index:-1;opacity:.45}h1,h2{letter-spacing:-.035em;line-height:1.1}h1{font-size:clamp(38px,6vw,69px);margin:16px 0}
h2{margin:10px 0 18px;font-size:clamp(25px,4vw,36px)}small,dt{font:bold 14px/1.5 ui-monospace,monospace;color:#81efde}small{letter-spacing:2px}
a,button{color:#cfe9e7;text-decoration:none}nav{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:18px 0}
nav a,button{background:#152d3b;border:1px solid #294657;padding:13px;border-radius:9px;font-size:15px;font-weight:600;cursor:pointer}
a:hover,button:hover{color:#ffa483}button{float:right;margin:0 0 8px 8px}
section{padding:30px 0;border-bottom:1px solid #526275;scroll-margin-top:10px}p{max-width:710px;color:#d7e8e8}
dl{background:#102331;border-radius:13px;overflow:hidden}dl div{display:grid;grid-template-columns:26% 1fr;padding:16px 20px;gap:12px;border-bottom:1px solid #ffffff14}
dd{margin:0}dt{color:#ffac85}header strong{color:#89ffec}.home{font-size:14px}
input{width:100%;font:inherit;padding:14px;border-radius:10px;border:1px solid #4a737f;background:#07141f;color:white}
[hidden]{display:none!important}@media(max-width:600px){nav,dl div{grid-template-columns:1fr}button{float:none;display:block}main{padding:18px 14px}}
@media print{body,main{background:white;color:#132731;font-size:10.5pt;margin:0;padding:0}header,svg,nav,input,button,.home,#empty{display:none}section,dl div{display:block!important;background:white}section{break-after:page;padding:0;border:0}section:last-of-type{break-after:auto}dl{background:white}dl div{break-inside:avoid;padding:7pt 0;border-bottom:1px solid #ccc}dt,small{color:#016474}p{color:#243644}h2{font-size:22pt}}
</style><main id="start"><header><button onclick="window.print()">Print or save PDF</button><small>TODU FODU GAMES</small><h1>Mumbai<br>Player guide</h1>
<p>Start with <strong>I</strong> for the 3D cast, <strong>Q</strong> for your kit and <strong>Y</strong> for codes.</p>
<svg viewBox="0 0 700 280" aria-hidden="true" fill="none" stroke="#80efe2" stroke-width="2"><path d="M-10 241H710 M392 243L433 35H438L479 243M553 243L587 93H591L626 243" stroke-width="7"/><path d="M191 239L433 44L228 239M274 239L433 64L317 239M358 239L433 89L521 239M440 56L562 239M587 98L485 239M687 239L591 98L661 239M518 239L587 118L642 239"/></svg></header>
<nav>${menu}</nav><input id="query" type="search" aria-label="Search the player guide" placeholder="Search for a control, player or cheat code…">
<p id="empty" hidden>No match. Try “car”, “remote” or “phone”.</p>${chapters}
<script>
const input=document.getElementById('query')
function search(){
 const term=input.value.trim().toLowerCase()
 let matches=0
 for(const s of document.querySelectorAll('section')){
  s.hidden=!s.textContent.toLowerCase().includes(term)
  if(!s.hidden)matches++
 }
 document.getElementById('empty').hidden=!!matches
}
input.addEventListener('input',search)
document.querySelector('nav').onclick=()=>{input.value='';search()}
</script></main></html>`
fs.writeFileSync('Todu-Fodu-Guide.html',content)

const fs=require('fs')
const js=require('esbuild').buildSync({entryPoints:['src/main.js'],bundle:true,target:'es2020',minify:true,write:false,legalComments:'inline'}).outputFiles[0].text
let data=file=>fs.readFileSync('src/'+file).toString('base64')
const portraits=Array.from({length:10},(_,i)=>'data:image/jpeg;base64,'+data('portraits/id-00'+i+'.jpg'))
let doc=fs.readFileSync('src/index.html','utf8').replace('%%COVER%%',()=>data('cover.png')).replace('%%FONT%%',()=>data('BebasNeue_400Regular.ttf')).replace('%%SIGN%%',()=>data('Caveat_700Bold.ttf')).replace('/*GAME*/',()=> 'window.CITY_ASSETS='+JSON.stringify(require('./assets.cjs'))+';window.PORTRAITS='+JSON.stringify(portraits)+';/*GAME*/').replace('/*GAME*/',()=>js.replace(/<\/script/gi,'<\\/script'))
fs.writeFileSync('Todu-Fodu-Streets.html',doc)

require('./guide.cjs')

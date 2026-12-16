import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {mkdirSync,writeFileSync,existsSync} from 'node:fs'
const out='.work/film'
for(const d of ['pages','tiles'])mkdirSync(out+'/'+d,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--force-color-profile=srgb']})
try {
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL('Render Atlas.html').href+'#1-1')
 await page.addStyleTag({content:'*{transition:none!important;caret-color:transparent!important}'})
 const catalog=await page.evaluate(async()=>{
   await document.fonts.ready
   await Promise.all(Object.keys(photos).map(id=>Atlas.photo(id).decode()))
   return Atlas.groups.flatMap(({rows},g)=>rows.map((row,j)=>({
      id:(g+1)+'-'+(j+1),category:terms[g][0],name:terms[g][j+1],
      time:parseFloat(row[1].match(/\b(\d+(?:\.\d+)?) s\b/)?.[1])||({'13-8':1.15,'13-9':1.4,'13-13':1.36,'13-14':1.35,'14-2':1.3,'14-8':1.39,'16-14':3.2})[(g+1)+'-'+(j+1)]||1.06
   })))
 })
 if(catalog.length!==345)throw Error('Incomplete catalog')
 writeFileSync(out+'/catalog.json',JSON.stringify(catalog))
 let n=0
 for(const row of catalog){
   const pageFile=out+'/pages/'+row.id+'.jpg',tileFile=out+'/tiles/'+row.id+'.jpg'
   n++
   if(!process.argv.includes('--force')&&existsSync(pageFile)&&existsSync(tileFile))continue
   const jpg=await page.evaluate(async({id,name,time})=>{
     history.replaceState(null,'','#'+id);dispatchEvent(new HashChangeEvent('hashchange'))
     if(document.querySelector('h1').textContent!==name)throw Error(id)
     const slider=document.querySelector('#time')
     slider.value=time;slider.dispatchEvent(new Event('input'))
     const still=!!document.querySelector('#studio.still')
     if(still)await Promise.all(Array.from(document.querySelectorAll('.pane img'),i=>i.decode()))
     await new Promise(requestAnimationFrame)
     const asset=document.querySelector('#right '+(still?'img':'canvas'))
     const tile=document.createElement('canvas');tile.width=480;tile.height=270
     const c=tile.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(asset,0,0,480,270)
     return tile.toDataURL('image/jpeg',.94).split(',')[1]
   },row)
   writeFileSync(tileFile,Buffer.from(jpg,'base64'))
   await page.screenshot({path:pageFile,type:'jpeg',quality:90,animations:'disabled'})
   if(n%25===0||n===345)console.log('Captured',n,'of',catalog.length)
 }
 if(errors.length)throw Error(errors.slice(0,4).join(' '))
}finally{await browser.close()}

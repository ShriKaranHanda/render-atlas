// Capture the real continuous atlas at a deterministic clock rate for the tour.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {mkdirSync,writeFileSync} from 'node:fs'
const dir='.work/film/scroll'
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--force-color-profile=srgb']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:810},deviceScaleFactor:1.5})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{
   window.tick=300
   const raf=requestAnimationFrame.bind(window)
   window.requestAnimationFrame=fn=>raf(()=>fn(tick))
 })
 await page.goto(pathToFileURL('Render Atlas.html').href)
 await page.addStyleTag({content:'*{transition:none!important;caret-color:transparent!important}html{scrollbar-width:none}'})
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all(Object.keys(photos).map(k=>Atlas.photo(k).decode()))})
 const center=async sel=>{const r=await page.locator(sel).boundingBox();return [r.x+r.width/2,r.y+r.height/2]}
 const meta={open:await center('[data-lesson="1-1"] .expand-lesson'),track:[]}
 const frame=async(n,y)=>{
    const path=String(n).padStart(4,'0')+'.jpg'
    await page.evaluate(async({n,y})=>{
      window.tick=300+n*1000/30
      window.scrollTo(0,y)
      const next=()=>new Promise(requestAnimationFrame)
      await next();await next()
      const pictures=[...document.querySelectorAll('.pictures')].filter(e=>{
        const rect=e.getBoundingClientRect()
        return rect.bottom>65&&rect.top<810
      })
      if(pictures.some(e=>!e.children.length)){await next();await next()}
      if(pictures.some(e=>!e.children.length))throw Error('Missing scene at '+n)
      await Promise.all([...document.querySelectorAll('.pictures img')].map(el=>el.decode()))
    },{n,y})
    if(errors.length)throw Error(errors.join(' '))
    await page.screenshot({path:dir+'/'+path,type:'jpeg',quality:96})
    meta.track.push({path,y})
 }
 for(let n=0;n<48;n++)await frame(n,0)
 await page.goto(pathToFileURL('Render Atlas.html').href+'#14-9')
 await page.reload()
 await page.waitForSelector('#backAtlas')
 await page.evaluate(()=>document.fonts.ready)
 meta.back=await center('#backAtlas')
 await page.click('#backAtlas')
 await page.waitForSelector('#atlas')
 const start=await page.evaluate(()=>scrollY)
 const section=async n=>page.locator('#section-'+n).evaluate(el=>el.getBoundingClientRect().top+scrollY-84)
 if(start<60000)throw Error('Failed to restore Game Feel')
 const segments=[[start,await section(15)],[await section(7),await section(7)+1550],[await section(8),await section(8)+980]]
 for(const [i,[begin,end]] of segments.entries()){
   for(let j=0;j<36;j++){
      const t=j/35,s=t*t*(3-2*t)
      await frame(48+i*36+j,Math.round(begin+(end-begin)*s))
   }
   console.log('Captured segment',i+1,'from',Math.round(begin),'to',Math.round(end))
 }
 writeFileSync(dir+'/track.json',JSON.stringify(meta))
 console.log('Gallery frames',meta.track.length,'open',meta.open,'back',meta.back)
}finally{await browser.close()}

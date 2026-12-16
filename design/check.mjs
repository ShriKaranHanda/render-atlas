import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--force-color-profile=srgb']})
try{
 const page=await browser.newPage({viewport:{width:1360,height:876},reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>{console.log(e.message.slice(0,350));errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,630))}})
 const out='.work/options/'
 mkdirSync(out,{recursive:true})
 await page.goto(pathToFileURL('Designs/Render-Atlas-Designs.html').href)
 await page.evaluate(()=>document.fonts.ready)
 const frame=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
 for(const [name,width,height] of [['wide',1360,876],['phone',390,844]]){
  await page.setViewportSize({width,height})
  for(const i of [0,1,2,3]){
   await page.keyboard.press(String(i+1))
   await page.waitForSelector('.hero .ready',{timeout:4500})
   await frame()
   await page.screenshot({path:out+name+i+'.jpg',quality:94})
   console.log(name,i,await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,document.querySelectorAll('.ready').length]))
   if(name==='wide'&&process.argv.includes('--all')){
     await page.evaluate(()=>document.querySelector('.shelf').scrollIntoView());await frame()
     await page.screenshot({path:out+'shelf'+i+'.jpg',quality:92})
     await page.locator('.zoom').first().click()
     await frame()
     await page.screenshot({path:out+'big'+i+'.jpg',quality:88})
     await page.keyboard.press('Escape')
   }
  }
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}

// Record interactions with the actual controls at a fixed time step. The 60 Hz
// cursor and camera get their coordinates from the rendered DOM in this pass.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {mkdirSync,writeFileSync} from 'node:fs'
const dir='.work/film/tour'
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--force-color-profile=srgb']})
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x))
const mix=(a,b,x)=>a+(b-a)*x
const along=(p,q,x)=>p.map((v,i)=>mix(v,q[i],smooth(x)))
try{
 const page=await browser.newPage({viewport:{width:1440,height:810},deviceScaleFactor:1.5,reducedMotion:'reduce'})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL('Render Atlas.html').href+'#1-1')
 await page.addStyleTag({content:'*{transition:none!important;caret-color:transparent!important}html{scrollbar-width:none}'})
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all(Object.keys(photos).map(k=>Atlas.photo(k).decode()))})
 const track=[],clicks=[],anchors={}
 const rect=async sel=>{
   const loc=page.locator(sel)
   await loc.waitFor({state:'visible',timeout:6000})
   const r=await loc.boundingBox()
   if(!r||r.y<0||r.y+r.height>812)throw Error('Outside viewport: '+sel+JSON.stringify(r))
   return r
 }
 const get=async(sel,x=.5,y=.5)=>{const r=await rect(sel);return [r.x+r.width*x,r.y+r.height*y]}
 const range=async(sel,x)=>{const r=await rect(sel);return [r.x+8+(r.width-16)*x,r.y+r.height/2]}
 const set=async(sel,v)=>page.locator(sel).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))},v)
 const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
 const press=async(x,y)=>{await page.mouse.click(x,y);await frame()}
 let lastPath,ptr=[960,690],keys=[[0,ptr]],down=false
 function move(t){let i=0;while(i+1<keys.length&&t>=keys[i+1][0])i++;const [a,p]=keys[i], [b,q]=keys[i+1]||[a+1,p];return along(p,q,(t-a)/(b-a))}
 const plan=(...newKeys)=>{keys.push(...newKeys)}
 const add=(k,v)=>{anchors[k]=v;return v}
 plan([.40,add('grip',await get('#grip'))],[.49,anchors.grip],[1.11,await get('#stage',.84)],[1.90,await get('#stage',.14)],[1.98,await get('#stage',.14)],[2.38,add('three',await get('[data-engine="three"]'))],[2.61,anchors.three],[3.13,add('cpp',await get('[data-engine="cpp"]'))],[3.36,anchors.cpp],[3.97,add('query',await get('#query',.24))])
 let current='';const result=id=>'#list button[data-id="'+id+'"]'
 for(let n=0;n<528;n++){
   const t=n/30
   let path=String(n).padStart(4,'0')+'.jpg'
   const [x,y]=ptr=move(t)
   await page.mouse.move(x,y)
   const click=async()=>{clicks.push(t);await press(x,y)}
   const grab=async()=>{down=true;clicks.push(t);await page.mouse.down()}
   const release=async()=>{down=false;await page.mouse.up()}
   const expect=async name=>{const value=await page.locator('h1').innerText();if(value!==name)throw Error('Expected '+name+' at '+n+', saw '+value)}
   if(n===12)await grab()
   if(n===57)await release()
   if(n===72||n===96){
     await click()
     const renderer=await page.locator('#credit').innerText()
     if(!renderer.startsWith(n===72?'Three.js':'C++'))throw Error(renderer)
   }
   if(n===120){await click();current='ocean';plan([4.62,ptr])}
   if(n>=123&&n<=135&&n%3===0)await page.keyboard.type(current[(n-123)/3])
   if(n===136)plan([5.13,add('ocean',await get(result('8-1'),.41))],[5.30,anchors.ocean])
   if(n===156){
     await click();await expect('FFT Ocean')
     plan([6,add('wave',await range('#strength',.55))],[6.08,anchors.wave],[6.43,await range('#strength',.075)],[7.19,await range('#strength',.965)],[7.37,await range('#strength',.965)],[7.95,add('open',await get('#openLive',.40))])
   }
   if(n>=156&&n<240)await set('#time',((t-5.2)*1.12+.24).toFixed(3))
   if(n===180)await grab()
   if(n===216)await release()
   if(n===240){
     await click();await rect('#viewport canvas')
     plan([8.58,add('dragStart',await get('#viewport',.31,.60))],[8.84,anchors.dragStart],
       [9.65,add('dragEnd',await get('#viewport',.685,.485))],[10.28,await get('#viewport',.22,.56)],
       [10.72,add('rough',await range('#roughness',.055))],[10.88,anchors.rough],[11.43,await range('#roughness',.81)],[11.5,await range('#roughness',.81)],
       [11.97,add('close',await get('#closeLive'))])
     add('live',await get('#viewport'))
   }
   if(n===264||n===324)await grab()
   if(n===309||n===344)await release()
   if(n===360){
     await click();plan([12.59,anchors.query],[13.27,anchors.query])
   }
   if(n===378){await click();current='juice'}
   if(n>=381&&n<=393&&n%3===0)await page.keyboard.type(current[(n-381)/3])
   if(n===394)plan([13.78,add('juice',await get(result('14-8'),.34))],[13.88,anchors.juice])
   if(n===414){
     await click();await expect('Juice')
     plan([14.7,add('gem',await get('#right',.6,.73))],[15.02,anchors.gem],[15.54,add('time',await get('#watch .moment'))],[15.66,anchors.time],
        [16.16,add('burst',await range('#strength',.55))],[16.23,anchors.burst],[16.69,await range('#strength',.955)],[16.85,await range('#strength',.955)],[17.43,add('next',await get('#next'))])
   }
   if(n>=414&&n<468)await set('#time',(.16+t-13.8).toFixed(3))
   if(n===468)await click()
   if(n===486)await grab()
   if(n===501)await release()
   if(n===525)await click()
   if(n===526)await expect('Haptics / Rumble')
   if(down||n>=156&&n<345||n>=414&&n<468)await frame()
   // Avoid encoding identical frames during cursor travel on static views.
   const change=n===0||down||[57,72,96,120,216,240,309,344,360,378,414,468,501,525].includes(n)||
     n>=123&&n<137||n>=156&&n<240||n>=381&&n<395||n>=414&&n<=468
   if(change){
     await page.screenshot({path:dir+'/'+path,type:'jpeg',quality:95})
     lastPath=path
   }
   track.push({path:lastPath,x,y,down})
   if(n%30===0)console.log(n,'/ 528',ptr.map(Math.round),await page.locator('h1').textContent())
   if(errors.length)throw Error(errors.join(','))
   if(n%30===0||n===527)writeFileSync(dir+'/track.json',JSON.stringify({track,clicks,anchors}))
 }
 console.log('Tour captured.',anchors)
}finally{await browser.close()}

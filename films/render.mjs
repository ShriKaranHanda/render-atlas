// Offline, fixed-frame rendering. Serve the portable app and the captures in
// this Playwright context only, then send rendered JPEGs straight to FFmpeg.
import {chromium} from 'playwright'
import {readFileSync,writeFileSync,mkdirSync,renameSync,existsSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const base='.work/film',read=p=>JSON.parse(readFileSync(base+'/'+p,'utf8'))
const mode=Number(process.argv[2]),length=[0,28,25,29.6][mode],fps=60,count=Math.round(fps*length)
const names=['','The-Reveal','The-Never-Ending-Slider','The-Speedrun']
assert.ok(length&&length<=30,'Use node films/render.mjs 1, 2 or 3')
const job='v'+mode,clip=base+'/'+job,output='Showcase/0'+mode+'-'+names[mode]+'.mp4'
const preview=process.argv.includes('--preview'),mux=process.argv.includes('--mux')
const input=process.argv.find(o=>o.startsWith('--times='))?.slice(8)
const stills=[
 [],
 [.2,1.45,2.62,3.62,4.85,5.7,...Array.from({length:16},(_,i)=>6.38+i*.75),18.3,19.1,20.32,21.9,23.1,24.15,24.99,25.57,26.1,27.85],
 [...Array.from({length:12},(_,i)=>i*1.875+.93),22.24,22.69,23.06,24.87],
 [.2,1.4,1.8,2.68,4.35,5.32,6.19,6.93,8.16,9.24,10.25,11.57,12.81,13.96,14.8,15.72,16.48,17.46,18.21,19.32,20.18,21.32,22.34,23.4,23.98,24.6,25,25.65,26.1,26.8,27.5,29.55]
][mode]
const times=input?input.split(',').map(Number):stills
mkdirSync('Showcase',{recursive:true})
function ffmpeg(args){
  const proc=spawn('ffmpeg',['-nostdin','-hide_banner','-loglevel','error','-y',...args],{stdio:['pipe','ignore','inherit']})
  proc.stdin.on('error',e=>console.error(e.message))
  return proc
}
async function finish(){
  const name=names[mode].replaceAll('-',' ')
  const temp=clip+'-mux.mp4'
  const proc=ffmpeg(['-i',clip+'.mp4','-i',clip+'.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k',
    '-ar','48000','-t',String(length),'-metadata','title=Render Atlas · '+name,'-metadata','artist=Karan Handa',
    '-metadata','comment=https://ratlas.shrikaranhanda.com','-movflags','+faststart',temp])
  assert.equal((await once(proc,'exit'))[0],0)
  renameSync(temp,output)
  console.log('Finished',output)
}
if(mux){await finish();process.exit(0)}
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--force-color-profile=srgb','--disable-background-timer-throttling']})
let proc
try{
  const page=await browser.newPage({viewport:{width:1440,height:810},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,140))})
  await page.route('**/*',route=>{
    const {pathname,origin}=new URL(route.request().url())
    if(origin==='http://film.local'){
      if(pathname==='/')return route.fulfill({path:'Render Atlas.html',contentType:'text/html; charset=utf-8'})
      if(/^\/(tiles|pages|scroll|tour)\/[\d-]+\.jpg$/.test(pathname))
        return route.fulfill({path:resolve(base+pathname),contentType:'image/jpeg'})
      if(pathname==='/favicon.ico')return route.fulfill({status:204})
    }
    return route.abort()
  })
  await page.goto('http://film.local/#1-1')
  await page.addScriptTag({path:'films/compose.js'})
  await page.evaluate(arg=>window.initShowcase(arg),{mode,catalog:read('catalog.json'),tour:read('tour/track.json'),scroll:read('scroll/track.json')})
  if(errors.length)throw Error(errors.slice(0,4).join(', '))
  if(preview){
    const sheet=await page.evaluate(times=>window.contactSheet(times),times)
    writeFileSync(clip+'-sheet.jpg',Buffer.from(sheet,'base64'))
    console.log(clip+'-sheet.jpg',times.length,'preview frames')
  }else{
    const temp=clip+'-video.mp4'
    proc=ffmpeg(['-f','image2pipe','-vcodec','mjpeg','-framerate',String(fps),'-i','pipe:0','-vf',
      'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
      '-c:v','libx264','-threads','5','-crf','16','-preset','fast','-g','120','-pix_fmt','yuv420p',
      '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-an',temp])
    const exit=once(proc,'exit')
    const start=performance.now()
    for(let i=0;i<count;i++){
      const data=await page.evaluate(frame=>window.videoFrame(frame/60),i)
      if(errors.length)throw Error(errors.slice(0,4).join(', '))
      if(proc.exitCode!==null||data.length<1024)throw Error('Bad frame '+i)
      if(!proc.stdin.write(Buffer.from(data,'base64')))await once(proc.stdin,'drain')
      if(i%60===59||i===count-1){
        const status=[job,i+1,'/',count,((i+1)*1000/(performance.now()-start)).toFixed(1),'fps'].join(' ')
        console.log(status);writeFileSync(clip+'-status.txt',status)
      }
    }
    proc.stdin.end()
    assert.equal((await exit)[0],0)
    renameSync(temp,clip+'.mp4')
    if(existsSync(clip+'.wav'))await finish()
  }
  assert.deepEqual(errors,[])
}finally{
  if(proc&&proc.exitCode===null)proc.kill()
  await browser.close()
}

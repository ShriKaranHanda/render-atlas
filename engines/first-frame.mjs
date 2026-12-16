// Render the first Opal pose from the same model, camera and shader as the
// homepage. Refresh this checked-in frame when the sculpture changes.
import {buildSync} from 'esbuild';
import {writeFileSync} from 'node:fs';
import {chromium} from 'playwright';

const source=buildSync({stdin:{contents:`
  import {display} from './src/space/core.mjs';
  import {pearl} from './src/space/sculptures.mjs';
  const canvas=document.createElement('canvas');
  canvas.width=1440;canvas.height=1200;
  display().draw(pearl(),canvas,{time:1.23,value:.62,on:true,yaw:0,tilt:0});
  const poster=document.createElement('canvas');
  poster.width=720;poster.height=600;
  const ctx=poster.getContext('2d');
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(canvas,0,0,poster.width,poster.height);
  window.poster=poster.toDataURL('image/webp',.86);
`,resolveDir:process.cwd()},bundle:true,format:'iife',write:false});
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--force-color-profile=srgb']});
try{
  const page=await browser.newPage();
  await page.addScriptTag({content:source.outputFiles[0].text});
  const url=await page.evaluate(()=>window.poster);
  if(!url?.startsWith('data:image/webp;base64,')||url.length<12000)throw Error('Missing sculpture frame');
  writeFileSync('assets/prism-first.webp',Buffer.from(url.split(',')[1],'base64'));
}finally{await browser.close()}

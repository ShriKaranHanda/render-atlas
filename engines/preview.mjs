import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage({viewport:{width:1500,height:665}});
 await page.goto(pathToFileURL('index.html').href);
 await page.evaluate(async()=>{
   const cards=[['blender','Blender Cycles','Diffuse bounces off','Five diffuse bounces'],['three','Three.js','Cool fill','Warm fill approximation'],['cpp','Raw C++','Diffuse bounces off','Five diffuse bounces']];
   document.body.innerHTML='<section>'+cards.map(([id,title,off,on])=>'<div><h2>'+title+'</h2>'+['direct','gi'].map((mode,j)=>'<figure><img src="media/'+id+'-'+mode+'.jpg"><figcaption>'+[off,on][j]+'</figcaption></figure>').join('')+'</div>').join('')+'</section>';
   await Promise.all([...document.images].map(el=>el.decode()));await document.fonts.ready;
 });
 await page.addStyleTag({content:`
  section{display:flex;padding:18px 22px 22px;gap:15px}
  section div{flex:1;min-width:0}
  h2{margin:0 0 13px;color:white;font-size:26px;font-weight:590;letter-spacing:-.04em}
  figure{margin:0 0 12px;position:relative}
  img{width:100%;border-radius:9px;display:block}
  figcaption{position:absolute;left:12px;top:12px;font-weight:550;font-size:17px;line-height:1.2;background:#111419dc;border-radius:6px;padding:7px 10px}
  figure+figure figcaption{color:#a6f4ca}
 `});
 await page.locator('section').screenshot({path:'Courtyard.jpg',quality:94});
}finally{await browser.close()}

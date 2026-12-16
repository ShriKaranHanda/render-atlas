import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
const browser=await chromium.launch({channel:'chrome'});
try{
  const page=await browser.newPage({viewport:{width:1520,height:1080}});
  await page.goto(pathToFileURL('index.html').href+'#2-15');
  await page.addStyleTag({content:`
    #ao-poster{display:grid;grid-template-columns:1fr 1fr;gap:20px;padding:22px;background:#151719;width:1520px;position:absolute;top:0;left:0;z-index:60}
    #ao-poster section{display:grid;grid-template-columns:60% 40%;gap:0;border-radius:12px;background:#22272a;overflow:hidden}
    #ao-poster h2{font-weight:570;font-size:29px;letter-spacing:-.02em;margin:12px 18px;grid-column:1/-1}
    #ao-poster h2 small{font-size:21px;margin-left:17px;color:#b8c3cb;font-weight:435}
    #ao-poster section h2 span{color:#a6f4ca}
    #ao-poster figure{grid-column:1/-1;margin:0;overflow:hidden}
    #ao-poster img{display:block;width:100%}
    #ao-poster .inset{aspect-ratio:4.8;grid-column:1;position:relative;border-top:4px solid #22272a}
    #ao-poster .inset:last-child{grid-column:2;aspect-ratio:3.2;border-left:4px solid #22272a}
    #ao-poster .inset img{position:absolute;width:225%;top:-330%;left:-70%}
    #ao-poster .inset:last-child img{width:315%;top:-407%;left:-126%}
    #ao-poster .inset::after{content:'AO only';position:absolute;left:7px;bottom:6px;color:white;background:#12151acc;border-radius:4px;font:500 15px Inter;padding:4px 8px}
    #ao-poster .inset:last-child::after{content:'Keys'}
  `});
  await page.evaluate(async()=>{
    const root=document.createElement('div');root.id='ao-poster';document.body.append(root);
    const views=[['off','AO off','Direct shadows remain'],['ssao','SSAO','Broad shading under the radio'],['hbao','HBAO','Darker gaps between keys'],['gtao','GTAO','Tighter shading by the mug']];
    root.innerHTML=views.map(([key,label,tip])=>'<section><h2><span>'+label+'</span><small>'+tip+'</small></h2><figure><img src="media/desk-'+key+'.jpg"></figure><figure class="inset"><img src="media/ao-'+(key==='off'?'ssao':key)+'.jpg" style="'+(key==='off'?'filter:brightness(0) invert(1)':'')+'"></figure><figure class="inset"><img src="media/desk-'+key+'.jpg"></figure></section>').join('');
    await document.fonts.ready;
    await Promise.all([...root.querySelectorAll('img')].map(img=>img.decode()))
  });
  await page.locator('#ao-poster').screenshot({path:'Ambient Occlusion.jpg',quality:96});
}finally{await browser.close()}

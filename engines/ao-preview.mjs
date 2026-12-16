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
  await page.evaluate(async()=>{
    await Atlas.meter.decode();
    const sheet=document.createElement('canvas');sheet.width=1560;sheet.height=793;
    sheet.id='ao-detail';
    sheet.style.cssText='display:block;position:absolute;z-index:65;left:0;top:0';
    document.body.append(sheet);
    const c=sheet.getContext('2d'),mint='#a6f4ca',white='#f8f9f9';
    function box(x,y,w,h,fill,r=0){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill()}
    function type(str,x,y,size,col,weight=520){c.font=weight+' '+size+'px Inter';c.fillStyle=col;c.fillText(str,x,y)}
    box(0,0,1560,793,'#121517');
    type('Ambient occlusion',28,57,40,white,680);
    type('Ambient light removed at the marked pixel',911,54,28,'#c7cece');
    const rows=[[817,591,232,147,939,647],[624,414,222,141,752,508]];
    for(const [n,method] of ['off','ssao','hbao','gtao'].entries()){
      const img=Atlas.photo('desk-'+method);await img.decode();
      const x=28+379*n;
      type(Atlas.desk.methods[method],x,119,31,n?mint:white,630);
      rows.forEach(([sx,sy,sw,sh,px,py],row)=>{
        const y=140+row*246,w=366,h=232;
        c.save();box(x,y,w,h,'#171d20',10);c.clip();
        c.drawImage(img,sx,sy,sw,sh,x,y,w,h);
        const a=x+(px-sx+.5)*w/sw,b=y+(py-sy+.5)*h/sh;
        const value=Atlas.meter.read(px,py)[method];
        c.beginPath();c.arc(a,b,13,0,2*Math.PI);c.strokeStyle='#12262d';c.lineWidth=7;c.stroke();
        c.strokeStyle=mint;c.lineWidth=3.5;c.stroke();
        box(x+12,y+h-58,100,46,'#11191cee',7);
        const num=value+'%';c.font='650 29px Inter';
        type(num,x+62-c.measureText(num).width/2,y+h-24,29,white,650);
        c.restore()
      });
    }
    type('Key gaps',28,681,30,mint,640);
    type('HBAO and GTAO add deeper shadows between the keys.',276,681,29,white);
    type('Mug handle',28,730,30,mint,640);
    type('Here SSAO adds the darkest patch on the desk inside the handle.',276,730,29,white);
    type('Matched C++ renders  ·  36 cm radius  ·  Same lighting and camera',28,776,23,'#a6b0b3');
  });
  await page.locator('#ao-detail').screenshot({path:'AO in practice.jpg',quality:98});
}finally{await browser.close()}

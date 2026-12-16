// Capture a real Three.js WebGL rasterization in a clean, local browser context.
import {chromium} from 'playwright';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage();
 page.on('console',m=>console.log(m.text()));
 await page.route('**/*',route=>{
    const path=new URL(route.request().url()).pathname;
    if(path==='/')return route.fulfill({body:'<!doctype html><title>Courtyard</title><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js"}}</script>',contentType:'text/html'});
    if(['/engines/webgl.mjs','/node_modules/three/build/three.module.js','/node_modules/three/build/three.core.js','/.work/room.json','/.work/room.bin'].includes(path))return route.fulfill({path:'.'+path});
    return route.abort();
 });
 await page.goto('http://studio.local/');
 await page.evaluate(async()=>{
    const s=await (await fetch('/.work/room.json')).json();
    const buf=await (await fetch('/.work/room.bin')).arrayBuffer();
    const {setup}=await import('/engines/webgl.mjs');
    const {r,scene,camera,materials,sun,ambient,bounce,capture}=setup(s,buf);
    window.shot=mode=>{
      const w=mode==='direct'?0:mode==='once'?.65:1;
      ambient.intensity=1.5*w;
      bounce.intensity=4*w;
      sun.intensity=mode==='sky'?0:1;
      if(mode==='sky'){ambient.intensity=.4;bounce.intensity=.45;}
      sun.shadow.radius=mode==='soft'?24:mode==='hard'?.1:3;
      materials[3].roughness=mode==='rough'?.57:.075;
      materials[3].metalness=mode==='matte'?0:1;
      capture();
      r.render(scene,camera);
      return r.domElement.toDataURL('image/jpeg',.965).split(',')[1];
    };
 });
 for(const mode of ['gi','direct','rough','matte','soft','hard','sky','once']){
   const data=await page.evaluate(mode=>window.shot(mode),mode);
   await writeFile('media/three-'+mode+'.jpg',Buffer.from(data,'base64'));
   console.log('Saved',mode);
 }
}finally{await browser.close()}

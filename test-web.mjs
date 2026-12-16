import {chromium} from 'playwright';
import {readdirSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {chapters} from './src/space/catalog.mjs';

// Exercise the exact production entry point, on its own origin.
// By default Playwright serves only known files from the web export.
const remote=process.env.ATLAS_URL;
const home=new URL(remote||'https://atlas.test/');
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
const errors=[],fetched=new Set();
if(!remote)page.setDefaultTimeout(12000);
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,510))});
page.on('pageerror',error=>errors.push(error.message));
page.on('response',r=>{
  if(r.status()>=400)errors.push(r.status()+' '+r.url());
  const {origin,pathname,searchParams}=new URL(r.url());
  if(origin===home.origin&&/^\/assets\/(?:app\.js|live\.js|style\.css|icon\.svg|media\/.+\.jpg)$/.test(pathname)){
    const revision=createHash('sha256').update(readFileSync('dist/web'+pathname)).digest('hex').slice(0,12);
    if(searchParams.get('v')!==revision)errors.push('Missing or stale version on '+pathname);
  }
  fetched.add(pathname);
});
const entry='index.html';
const paths=new Set(readdirSync('dist/web',{recursive:true}).filter(name=>name.includes('.')));
if(!remote)await page.route('**/*',route=>{
  const url=new URL(route.request().url());
  const path=url.pathname===home.pathname?entry:url.pathname.slice(1);
  if(url.origin===home.origin&&paths.has(path))return route.fulfill({path:'dist/web/'+path});
  return route.abort();
});
const go=async id=>{
  await page.goto(home.href+'#'+id);
  await page.waitForFunction(id=>location.hash==='#'+id&&document.querySelector('h1').textContent===(
    id==='engines'?'Compare engines':terms[id.split('-')[0]-1][id.split('-')[1]]),id);
};
const images=()=>page.locator('#stage img').evaluateAll(els=>Promise.all(els.map(async el=>{
  await el.decode();
  if(el.naturalWidth<960)throw Error(el.src);
  return new URL(el.src).pathname.split('/').pop()
})));
try{
  const response=await page.goto(home.href,{waitUntil:'load'});
  assert.equal(response.status(),200);
  assert.equal(new URL(page.url()).pathname,'/');
  const sculpture=page.locator('.sculpture canvas');
  await sculpture.waitFor({state:'visible'});
  await page.waitForFunction(()=>document.querySelector('.sculpture canvas').toDataURL('image/jpeg').length>10000);
  assert.equal(await page.locator('.sample canvas').count(),3);
  const pixel=el=>el.evaluate(c=>c.toDataURL('image/jpeg').slice(-24000));
  const opal=await pixel(sculpture);
  await page.click('[data-finish="1"]');
  await page.waitForFunction(opal=>document.querySelector('.sculpture canvas').toDataURL('image/jpeg').slice(-24000)!==opal,opal);
  await page.click('[data-finish="0"]');
  await page.click('[data-feature="1"]');
  assert.equal(await page.locator('[data-sample=material]').count(),1);
  await page.click('[data-feature="0"]');
  await page.click('[data-feature="4"]');
  await page.waitForURL('**#occlusion');
  const snapshots=()=>page.locator('.samples canvas').evaluateAll(els=>els.map(c=>c.toDataURL().length));
  const redraw=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  await redraw();const shaded=await snapshots();
  assert.equal(new Set(shaded).size,3);
  await page.click('[data-shade]');await redraw();
  assert.equal(new Set(await snapshots()).size,1,'Identical geometry with all shading turned off');
  await page.click('[data-guide]');await redraw();
  const guide=await snapshots();
  assert.ok(guide.every((length,j)=>length!==shaded[j]));
  await page.locator('.samples canvas').nth(1).press('ArrowLeft');await redraw();
  assert.ok((await snapshots()).every((length,j)=>length!==guide[j]),'All three cameras orbit together');
  await page.click('[data-zero]');await redraw();
  assert.deepEqual(await snapshots(),shaded);
  await page.click('[data-feature="0"]');
  await page.locator('.all-link').click();
  await page.waitForSelector('[data-lesson="1-1"] canvas:visible');
  const first=page.locator('[data-lesson="1-1"]');
  assert.equal(await page.locator('.tile').count(),345);
  assert.equal(await page.locator('.tile .split-point').count(),0,'No sliders for unopened comparisons');
  assert.equal(await first.locator('[data-symbol]').count(),0,'Nearby controls have icons');
  assert.equal(await page.locator('.chapter').count(),17);
  assert.equal(await page.locator('#chapterNav a').count(),17);
  assert.equal(await first.locator('h3').textContent(),'Global Illumination (GI)');
  assert.equal(await page.locator('footer a').getAttribute('href'),'https://github.com/ShriKaranHanda/render-atlas');
  assert.ok(await page.evaluate(async()=>{await document.fonts.ready;return document.fonts.check('14px Inter')}));
  assert.equal(fetched.has('/assets/live.js'),true);
  assert.equal([...fetched].filter(f=>f.endsWith('.jpg')).length,0);
  assert.equal(await page.evaluate(()=>Atlas3D.active),true);
  assert.equal(await page.locator('.tile .orbit-view').count(),345);
  assert.ok(![...fetched].some(path=>path.includes('/chapters-')),'Later scenes have not downloaded');
  // The web catalog is ready even while the 280 later scenes are on demand.
  // Compare every caption, time, play state and slider against the offline edition.
  const raw=['Definition','Cue','Before','After','Slider'];
  const expected=Object.values(chapters).flatMap(group=>group.map(s=>[s.text(raw),s.auto,s.start,s.value,s.note]));
  const actual=await page.evaluate(raw=>terms.flatMap(([, ...names],c)=>names.map((_,i)=>{
    const s=Atlas3D.spec(c,i);
    return [s.text(raw),s.auto,s.start,s.value,s.note];
  })),raw);
  assert.deepEqual(actual,expected);
  console.log('First page',home.href,'defaults to interactive 3D.');
  const canvas=first.locator('canvas:visible');
  const initial=await pixel(canvas);
  await canvas.press('ArrowRight');
  await page.waitForFunction(p=>document.querySelector('[data-lesson="1-1"] canvas:last-child').toDataURL('image/jpeg').slice(-24000)!==p,initial);
  await canvas.press('Home');
  await first.locator('[data-select="0"]').click();
  assert.equal(await first.locator('[data-select="0"]').getAttribute('aria-pressed'),'true');
  await first.locator('[data-action=mode]').click();
  const split=first.locator('.split-point'),box=await split.boundingBox();
  await page.mouse.click(box.x+box.width*.72,box.y+box.height*.5);
  assert.ok(Math.abs(Number(await split.inputValue())-72)<2);
  await first.locator('[data-render=three]').click();
  await first.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(el=>el.decode())));
  assert.match(await first.locator('img').first().getAttribute('src'),/three-direct/);
  await first.locator('[data-render=""]').click();
  assert.equal(await first.locator('canvas').count(),2);
  await first.locator('.adjust-value').fill('82');
  await first.locator('[data-action=mode]').click();
  assert.ok(await split.isEnabled());
  await first.locator('[data-action=save]').click();
  await page.click('#onlySaved');
  assert.equal(await page.locator('.tile:visible').count(),1);
  await page.click('#onlySaved');
  await page.click('#browse3d');
  await page.waitForSelector('#viewport canvas',{timeout:15000});
  await page.waitForFunction(()=>document.querySelector('#viewport canvas').toDataURL('image/jpeg').length>10000);
  assert.ok(fetched.has('/assets/live.js'));
  await page.click('#closeLive');
  await page.selectOption('#jump','8');
  await page.waitForSelector('[data-lesson="8-1"] canvas:visible');
  assert.equal(await page.locator('#chapterNav [aria-current]').textContent(),'Water');
  const y=await page.evaluate(()=>scrollY);
  assert.ok(y>10000);
  assert.equal(await first.locator('canvas').count(),0);
  await page.click('[data-lesson="8-1"] h3 a');
  await page.waitForSelector('#studio');
  assert.equal(await page.locator('h1').textContent(),'FFT Ocean');
  await page.click('#backAtlas');
  await page.waitForSelector('#atlas');
  assert.ok(Math.abs(y-await page.evaluate(()=>scrollY))<3);
  await page.keyboard.press('/');
  await page.keyboard.type('juice');
  await page.waitForSelector('[data-lesson="14-8"] canvas:visible');
  const juice=page.locator('[data-lesson="14-8"]');
  await juice.locator('[data-action=time]').click();
  assert.equal(await juice.locator('[data-action=play]').getAttribute('aria-label'),'Play');
  await page.click('#clearFeed');
  await page.waitForSelector('[data-lesson="1-1"] canvas');
  assert.equal(await first.locator('.adjust-value').inputValue(),'82');
  await page.selectOption('#jump','15');
  await page.click('[data-lesson="15-1"] [data-side="0"]');
  assert.equal(await page.locator('[data-lesson="15-1"] [data-select="0"]').getAttribute('aria-pressed'),'true');
  await page.click('[data-lesson="15-1"] [data-side="1"]');
  assert.equal(await page.locator('[data-lesson="15-1"] [data-select="1"]').getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('.listen-buttons [aria-pressed=true]').count(),1);
  await page.selectOption('#jump','1');
  await page.waitForSelector('[data-lesson="1-1"] canvas');
  assert.equal(await page.locator('.listen-buttons [aria-pressed=true]').count(),0);
  for(const width of [320,350,375,390,414,768,810,861,1024,1440]){
    await page.setViewportSize({width,height:812});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
      document.querySelector('#chapterNav').getBoundingClientRect().bottom<=document.querySelector('.browse-toolbar').getBoundingClientRect().bottom),'overflow at '+width);
  }
  if(!remote){
    // Visit every row, including offscreen canvases. A long page must not
    // allocate a separate pair of permanent graphics buffers for every lesson.
    const report=await page.evaluate(async()=>{
      const frame=()=>new Promise(requestAnimationFrame),seen=new Set();
      const cards=[...document.querySelectorAll('.tile')];
      let peak=0;
      for(let j=0;j<cards.length;j+=2){
        cards[j].scrollIntoView({block:'start'});
        await frame();await frame();
        const mounted=document.querySelectorAll('.pictures canvas,.pictures img');
        peak=Math.max(peak,mounted.length);
        for(const el of mounted){
          const card=el.closest('.tile');
          if(card.querySelector('[data-symbol]'))throw Error('Missing icon at '+card.dataset.lesson);
          seen.add(card.dataset.lesson);
        }
      }
      return {seen:seen.size,peak};
    });
    console.log('Scrolling coverage',report);
    assert.equal(report.seen,345);assert.ok(report.peak<32);
  }
  await go('1-1');
  assert.equal(await page.locator('#stage.orbitable canvas:visible').count(),2);
  await page.locator('[data-engine="blender"]').click();
  assert.deepEqual(await images(),['blender-direct.jpg','blender-gi.jpg']);
  await go('engines');
  const all=await page.locator('#scene option').evaluateAll(options=>options.map(o=>o.value));
  assert.equal(all.length,8);
  for(const scene of all){
    await page.selectOption('#scene',scene);
    await page.selectOption('#second','three');
    assert.deepEqual(await images(),['blender-'+scene+'.jpg','three-'+scene+'.jpg']);
    await page.selectOption('#second','cpp');
    assert.deepEqual(await images(),['blender-'+scene+'.jpg','cpp-'+scene+'.jpg']);
  }
  for(const id of ['4-11','10-2','10-4','10-9','10-14']){
    await go(id);
    await page.locator('[data-engine="blender"]').click();
    await images();
  }
  // Preview images belong to shared links. The atlas never downloads this on
  // first paint. Decode it here explicitly to verify the production target.
  const poster=await page.locator('meta[property="og:image"]').getAttribute('content');
  assert.equal(poster,'https://ratlas.shrikaranhanda.com/assets/prism.jpg');
  assert.deepEqual(await page.evaluate(async path=>{
    const img=new Image();img.src=path;await img.decode();
    return [img.naturalWidth,img.naturalHeight];
  },new URL(poster).pathname),[1920,1080]);
  const loaded=[...fetched].filter(p=>p.endsWith('.jpg')).sort();
  assert.deepEqual(loaded,[...paths].filter(p=>p.endsWith('.jpg')).map(p=>'/'+p).sort());
  await page.setViewportSize({width:375,height:812});
  await go('2-15');
  await page.click('#sampleGuide');
  assert.equal(await page.locator('#sampleGuide').getAttribute('aria-pressed'),'true');
  await page.click('#topicsCompare');
  assert.equal(await page.locator('#sampleGuide').getAttribute('aria-pressed'),'false');
  await page.click('#sampleGuide');
  assert.equal(await page.locator('#sampleGuide').getAttribute('aria-pressed'),'true');
  await page.selectOption('#other','2-14');
  assert.equal(await page.locator('#sampleGuide').count(),0);
  await page.selectOption('#other','2-17');
  assert.match(await page.locator('#watch').textContent(),/GTAO/);
  assert.equal(await page.locator('#sampleGuide').getAttribute('aria-pressed'),'false');
  await page.click('#sampleGuide');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.click('#backPair');
  assert.equal(await page.locator('#sampleGuide').getAttribute('aria-pressed'),'false');
  await go('14-8');await page.click('#watch .moment');
  await page.waitForFunction(()=>document.querySelector('#time').value==='1.4');
  await page.click('#mark');await page.reload();await page.waitForSelector('#mark.selected');
  assert.equal(await page.locator('h1').textContent(),'Juice');
  assert.deepEqual(errors,[]);
  console.log('Passed 30 renders, live WebGL, mobile AO comparison, time links and saved deep links.');
}finally{
  if(errors.length)console.error(errors.slice(0,6));
  await browser.close();
}

import {chromium} from 'playwright';
import {readdirSync} from 'node:fs';
import assert from 'node:assert/strict';

// Exercise the exact production entry point, including its extensionless path.
// By default Playwright serves only known files from the web export.
const remote=process.env.ATLAS_URL;
const home=new URL(remote||'https://atlas.test/render-atlas');
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
const errors=[],fetched=new Set();
page.on('pageerror',error=>errors.push(error.message));
page.on('response',r=>{
  if(r.status()>=400)errors.push(r.status()+' '+r.url());
  fetched.add(new URL(r.url()).pathname);
});
const entry='render-atlas.html';
const paths=new Set(readdirSync('dist',{recursive:true}).filter(name=>name.includes('.')));
if(!remote)await page.route('**/*',route=>{
  const url=new URL(route.request().url());
  const path=url.pathname===home.pathname?entry:url.pathname.slice(1);
  if(url.origin===home.origin&&paths.has(path))return route.fulfill({path:'dist/'+path});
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
  assert.equal(new URL(page.url()).pathname,'/render-atlas');
  assert.equal(await page.locator('h1').textContent(),'Global Illumination (GI)');
  assert.deepEqual(await images(),['blender-direct.jpg','blender-gi.jpg']);
  assert.equal(await page.locator('footer a').getAttribute('href'),'https://github.com/ShriKaranHanda/render-atlas');
  assert.ok(await page.evaluate(async()=>{await document.fonts.ready;return document.fonts.check('14px Inter')}));
  assert.equal(fetched.has('/render-atlas/live.js'),false);
  assert.equal([...fetched].filter(f=>f.endsWith('.jpg')).length,2);
  console.log('First page',home.href,'loaded only the two comparison renders');
  await page.click('#openLive');
  await page.waitForSelector('#viewport canvas',{timeout:15000});
  await page.waitForFunction(()=>document.querySelector('#viewport canvas').toDataURL('image/jpeg').length>10000);
  assert.ok(fetched.has('/render-atlas/live.js'));
  await page.click('#closeLive');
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
  const loaded=[...fetched].filter(p=>p.endsWith('.jpg')).sort();
  assert.deepEqual(loaded,[...paths].filter(p=>p.endsWith('.jpg')).map(p=>'/'+p).sort());
  await page.setViewportSize({width:375,height:812});
  await go('2-15');await page.click('#topicsCompare');
  await page.selectOption('#other','2-17');
  assert.match(await page.locator('#watch').textContent(),/GTAO/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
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

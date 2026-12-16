import assert from 'node:assert/strict';
import {readdirSync} from 'node:fs';
import {chromium,webkit} from 'playwright';

// Run the web export on a clean origin. A false positive here used to look
// like a successful page load with all the lessons, but no live models.
const home='https://atlas.test/';
const files=new Set(readdirSync('dist/web',{recursive:true}).filter(f=>f.includes('.')));
async function check(browser,mode){
  const mobile=mode==='reduced';
  const page=await browser.newPage({
    viewport:mobile?{width:390,height:844}:{width:1366,height:768},
    reducedMotion:'reduce'
  });
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,190))});
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    const file=url.pathname.slice(1)||'index.html';
    return url.origin===new URL(home).origin&&files.has(file)?
      route.fulfill({path:'dist/web/'+file}):route.abort();
  });
  await page.addInitScript(mode=>{
    const original=HTMLCanvasElement.prototype.getContext;
    window.attempts=[];
    HTMLCanvasElement.prototype.getContext=function(type,options){
      if(type==='webgl2'){
        const n=window.attempts.push({canvas:this,options});
        if(mode==='unavailable'&&!sessionStorage.retry)return null;
        if(mode==='reduced'&&options.antialias)return null;
        // Safari can supply an object but lose the context before Three.js
        // reads the vertex shader's precision. Reproduce that exact failure.
        if(mode==='cold'&&n===1)return {
          isContextLost:()=>false,getContextAttributes:()=>options,
          getShaderPrecisionFormat:()=>null
        };
      }
      return original.apply(this,arguments);
    };
  },mode);
  try{
    await page.goto(home);
    await page.locator('.headline').waitFor({state:'visible',timeout:6000});
    assert.equal(await page.locator('.tile').count(),345);
    const count=await page.evaluate(()=>new Set(attempts.map(a=>a.canvas)).size);
    assert.equal(count,{normal:1,cold:2,reduced:3,unavailable:3}[mode]);
    if(mode==='unavailable'){
      assert.equal(await page.locator('.prism-still').isVisible(),true);
      assert.equal(await page.locator('.tile .orbit-view').count(),0);
      assert.equal(await page.locator('#spotlight').count(),0);
      await page.evaluate(()=>{sessionStorage.retry='yes'});
      await Promise.all([page.waitForEvent('load'),page.click('#retryScenes')]);
    }
    await page.waitForFunction(()=>{
      const c=document.querySelector('.sculpture canvas');
      return c&&c.width>300&&c.toDataURL('image/jpeg').length>10000;
    },null,{timeout:10000});
    assert.equal(await page.locator('.tile .orbit-view').count(),345);
    assert.equal(await page.locator('.sample canvas').count(),3);
    const picture=()=>page.locator('.sculpture canvas').evaluate(c=>c.toDataURL('image/jpeg'));
    const before=await picture();
    await page.click('[data-finish="2"]');
    await page.waitForFunction(b=>document.querySelector('.sculpture canvas').toDataURL('image/jpeg')!==b,before,{timeout:5000});
    assert.deepEqual(errors,[]);
    console.log(browser.browserType().name(),mode,'passed');
  }finally{await page.close()}
}

for(const type of [webkit,chromium]){
  const browser=await type.launch(type===chromium?{channel:'chrome',args:['--enable-unsafe-swiftshader']}:{});
  try{
    for(const mode of ['normal','cold','reduced','unavailable'])await check(browser,mode);
  }finally{await browser.close()}
}

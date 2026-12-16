import assert from 'node:assert/strict';
import {mkdirSync,readdirSync} from 'node:fs';
import {chromium,webkit} from 'playwright';

// Run the web export on a clean origin. A false positive here used to look
// like a successful page load with all the lessons, but no live models.
const home='https://atlas.test/';
const files=new Set(readdirSync('dist/web',{recursive:true}).filter(f=>f.includes('.')));
function serve(route){
  const url=new URL(route.request().url());
  const file=url.pathname.slice(1)||'index.html';
  return url.origin===new URL(home).origin&&files.has(file)?
    route.fulfill({path:'dist/web/'+file}):route.abort();
}

// Hold both deferred scripts until the browser has painted the initial HTML.
// Observe every frame through the handoff, including a direct lesson link.
async function firstPaint(browser,width,hash=''){
  const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});
  const url=process.env.ATLAS_URL||home;
  const prefix='.work/paint/'+browser.browserType().name()+'-'+width+(hash||'-home');
  if(hash)await page.addInitScript(()=>{
    const request=window.requestAnimationFrame;
    window.requestAnimationFrame=fn=>{
      window.lastFrameRequest=performance.now();
      return request.call(window,fn);
    };
  });
  let release;
  const gate=new Promise(resolve=>{release=resolve});
  await page.route('**/*',async route=>{
    if(/\/assets\/(?:(app|live)\.js|inter\.woff2)$/.test(new URL(route.request().url()).pathname))await gate;
    return process.env.ATLAS_URL?route.continue():serve(route);
  });
  try{
    await page.goto(url+hash,{waitUntil:'commit'});
    // A direct lesson link has nothing to paint while both scripts are
    // held. WebKit can suspend animation frames until we release them.
    await page.waitForFunction(()=>document.readyState!=='loading',null,{polling:50});
    assert.equal(await page.locator('#sidebar,main').filter({visible:true}).count(),0);
    assert.equal(await page.locator('.headline').isVisible(),!hash);
    if(!hash){
      await page.locator('.prism-still img').evaluate(el=>el.decode());
      await page.evaluate(()=>{
        window.paint={count:0,errors:[]};
        const title=document.querySelector('.headline');
        const position=title.getBoundingClientRect();
        // A webfont swap can change the lettering without moving the block.
        const word=document.createRange();
        word.selectNodeContents(title.firstChild);
        const width=word.getBoundingClientRect().width;
        function watch(){
          const current=title.getBoundingClientRect();
          if(!title.isConnected||current.y!==position.y||current.x!==position.x)paint.errors.push('title moved');
          if(Math.abs(word.getBoundingClientRect().width-width)>.5)paint.errors.push('title font changed');
          if(document.querySelector('#sidebar').getClientRects().length||document.querySelector('main').getClientRects().length)paint.errors.push('lesson viewer visible');
          if(!document.querySelector('.prism-still')&&!document.querySelector('.sculpture canvas'))paint.errors.push('missing sculpture');
          paint.count++;
          paint.id=requestAnimationFrame(watch);
        }
        watch();
      });
      await page.waitForFunction(()=>paint.count>=4);
      assert.ok(await page.evaluate(()=>document.fonts.check('630 60px Inter','Graphics')),'headline font available on first paint');
      if(process.env.PAINT_SCREENSHOTS)await page.screenshot({path:prefix+'-initial.png',timeout:5000});
    }
    release();
    if(hash){
      await page.locator('main h1').waitFor();
      assert.equal(await page.locator('main h1').textContent(),'Real-time GI');
      assert.equal(await page.locator('#atlas').isVisible(),false);
      // A paused lesson should stop scheduling frames, then wake on input.
      const idle=()=>page.waitForFunction(()=>performance.now()-lastFrameRequest>140,null,{polling:50,timeout:5000});
      await idle();
      const picture=()=>page.locator('#stage canvas').last().evaluate(c=>c.toDataURL('image/jpeg'));
      const before=await picture();
      await page.locator('#strength').fill('5');
      await idle();
      assert.ok((await picture())!==before,'Paused scene redraws on input');
    }else{
      await page.locator('.prism-still').waitFor({state:'detached',timeout:20000});
      await page.locator('.sculpture canvas').waitFor();
      if(process.env.PAINT_SCREENSHOTS)await page.screenshot({path:prefix+'-live.png',timeout:10000});
      const {count,errors}=await page.evaluate(()=>{cancelAnimationFrame(paint.id);return paint});
      assert.deepEqual([...new Set(errors)],[]);
      console.log(browser.browserType().name(),width,count,'frames, stable homepage');
    }
  }finally{release();await page.close()}
}
async function check(browser,mode){
  const mobile=mode==='reduced';
  const page=await browser.newPage({
    viewport:mobile?{width:390,height:844}:{width:1366,height:768},
    reducedMotion:'reduce'
  });
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,190))});
  await page.route('**/*',serve);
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
    await page.locator('#atlas:not([aria-busy]) .headline').waitFor({state:'visible',timeout:6000});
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

async function deferredScenes(browser){
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  const chapter=request=>request.url().match(/\/chapters-(3-11|12-17)-/)?.[1];
  page.on('request',request=>{const id=chapter(request);if(id)requests.push(id)});
  let release,failLast=true;
  const hold=new Promise(resolve=>{release=resolve});
  await page.route('**/*',async route=>{
    const id=chapter(route.request());
    if(id==='3-11')await hold;
    if(id==='12-17'&&failLast){failLast=false;return route.abort()}
    return serve(route);
  });
  try{
    await page.goto(home);
    await page.locator('#atlas .sculpture canvas').waitFor();
    assert.deepEqual(requests,[],'No late scenes required on the homepage');
    assert.ok(await page.evaluate(()=>{
      const downloads=performance.getEntriesByType('resource').map(r=>r.name);
      const late=document.getElementById('scene-imports').content.querySelectorAll('link');
      return [...late].every(link=>!downloads.includes(new URL(link.getAttribute('href'),location.href).href));
    }),'Shared chapter dependencies also stay deferred');
    assert.equal(await page.locator('.tile').count(),345);
    const approaching=page.waitForRequest(/\/chapters-3-11-/);
    await page.evaluate(()=>{
      const section=document.querySelector('#section-3');
      scrollBy(0,section.getBoundingClientRect().top-innerHeight-850);
    });
    await approaching;
    assert.deepEqual(requests,['3-11']);
    assert.equal(await page.locator('#section-3 canvas').count(),0,'Prepare before mounting');
    await page.selectOption('#jump','8');
    const water=page.locator('[data-lesson="8-1"]');
    await water.locator('.scene-status').waitFor({state:'visible'});
    if(process.env.PAINT_SCREENSHOTS)await page.screenshot({path:'.work/paint/'+browser.browserType().name()+'-chapter.png'});
    await water.locator('.adjust-value').fill('42');
    await water.locator('h3 a').click();
    await page.locator('#stage .scene-status').waitFor({state:'visible'});
    await page.goto(home+'#1-1');
    await page.locator('#stage .scene-status').waitFor({state:'detached'});
    release();
    await page.waitForFunction(()=>!!Atlas3D.spec(7,0).make);
    assert.equal(await page.locator('h1').textContent(),'Global Illumination (GI)');
    assert.equal(await page.locator('#atlas .tile canvas').count(),0,'No stale cards after navigation');
    await page.click('#backAtlas');
    await water.locator('canvas:visible').waitFor();
    assert.equal(await water.locator('.adjust-value').inputValue(),'42');
    assert.deepEqual(requests,['3-11'],'Cards and focused lessons share one request');
    await page.goto(home+'#14-8');
    const reload=page.locator('#stage .scene-status button');
    await reload.waitFor({state:'visible'});
    await page.setViewportSize({width:390,height:844});
    await page.locator('[data-mode=wipe]').click();
    if(process.env.PAINT_SCREENSHOTS)await page.screenshot({path:'.work/paint/'+browser.browserType().name()+'-retry.png'});
    await reload.click();
    await page.waitForFunction(()=>window.Atlas3D?.spec(13,7)?.make&&
      !document.querySelector('#stage .scene-status')&&document.querySelector('#stage canvas').toDataURL('image/jpeg').length>10000);
    assert.equal(await page.locator('h1').textContent(),await page.evaluate(()=>terms[13][8]));
    assert.deepEqual(requests,['3-11','12-17','12-17'],'Retry a direct lesson without earlier chapters');
    assert.deepEqual(errors,[]);
    console.log(browser.browserType().name(),'chapter prefetch, slow jump, navigation and retry passed');
  }finally{release();await page.close()}
}

async function renderRecovery(browser){
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const transient=[],permanent=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.pathname.endsWith('/blender-gi.jpg')){
      transient.push(url);
      if(transient.length===1)return route.abort();
    }
    if(url.pathname.endsWith('/three-direct.jpg')){
      permanent.push(url);
      return route.abort();
    }
    return process.env.ATLAS_URL?route.continue():serve(route);
  });
  try{
    const url=process.env.ATLAS_URL||home;
    await page.goto(url+'#engines');
    await page.waitForFunction(()=>document.querySelector('#left img').naturalWidth>=960);
    await page.selectOption('#second','cpp');
    await page.waitForFunction(()=>document.querySelector('#right img').naturalWidth>=960);
    assert.equal(transient.length,2,'One retry and no redundant request on an unrelated control change');
    assert.equal(transient[1].searchParams.get('retry'),'1');
    assert.equal(transient[1].searchParams.get('v'),transient[0].searchParams.get('v'));
    await page.goto(url+'#section-1');
    const card=page.locator('[data-lesson="1-1"]');
    await card.locator('[data-render=three]').click();
    await page.waitForFunction(()=>{
      const first=document.querySelector('[data-lesson="1-1"] img');
      return first?.complete&&!first.naturalWidth&&first.src.includes('retry=1');
    });
    await card.locator('[data-render=""]').click();
    await card.locator('canvas:visible').waitFor();
    assert.equal(permanent.length,2,'A permanent failure does not cause a retry loop');
    assert.deepEqual(errors,[]);
    console.log(browser.browserType().name(),'comparison render retry and recovery passed');
  }finally{await page.close()}
}

async function scrolling(browser){
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'no-preference'});
  if(!process.env.ATLAS_URL)await page.route('**/*',serve);
  await page.addInitScript(()=>{
    window.draws=new WeakMap();
    const draw=CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage=function(...args){
      draws.set(this.canvas,(draws.get(this.canvas)||0)+1);
      return draw.apply(this,args);
    };
  });
  const exercise=async(selector,button)=>{
    const canvas=page.locator(selector);
    await canvas.evaluate(c=>c.scrollIntoView({block:'center'}));
    const running=since=>page.waitForFunction(({selector,since})=>
      draws.get(document.querySelector(selector))>since,{selector,since},{timeout:5000});
    await running(2);
    const held=await canvas.evaluate(async c=>{
      const tick=()=>new Promise(requestAnimationFrame);
      scrollBy(0,2);await tick();await tick();
      const before=draws.get(c);
      for(let i=0;i<18;i++){scrollBy(0,2);await tick()}
      return {before,after:draws.get(c)};
    });
    assert.equal(held.after,held.before,selector+' holds its frame while scrolling');
    await running(held.after);
    await page.locator(button).click();
    const paused=await canvas.evaluate(async c=>{
      const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
      await wait(160);
      const before=draws.get(c);
      scrollBy(0,8);await wait(330);
      return draws.get(c)===before;
    });
    assert.ok(paused,selector+' stays paused after scrolling');
  };
  try{
    await page.goto(process.env.ATLAS_URL||home);
    await exercise('.sculpture canvas','#turntable');
    await page.locator('.all-link').click();
    await exercise('[data-lesson="1-2"] canvas:last-child','[data-lesson="1-2"] [data-action=play]');
    console.log(browser.browserType().name(),'scroll pause, resume and manual pause passed');
  }finally{await page.close()}
}

mkdirSync('.work/paint',{recursive:true});
for(const type of [webkit,chromium]){
  const browser=await type.launch(type===chromium?{channel:'chrome',args:['--enable-unsafe-swiftshader']}:{});
  try{
    await firstPaint(browser,1512);
    await firstPaint(browser,390);
    await firstPaint(browser,1280,'#1-2');
    await scrolling(browser);
    await renderRecovery(browser);
    if(!process.env.ATLAS_URL)await deferredScenes(browser);
    if(!process.env.ATLAS_URL)for(const mode of ['normal','cold','reduced','unavailable'])await check(browser,mode);
  }finally{await browser.close()}
}

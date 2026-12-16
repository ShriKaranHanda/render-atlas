import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {mkdirSync,readdirSync} from 'node:fs';
import {checkExamples} from './checks.mjs';
import assert from 'node:assert/strict';
mkdirSync('.work',{recursive:true});
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1440,height:900}});
const errors=[];
page.setDefaultTimeout(6000);
page.on('pageerror',e=>{errors.push(e);if(errors.length<6)console.error(e)});
page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')errors.push(r.url().slice(0,180))});
const url=pathToFileURL('index.html').href;
const shot=async name=>{await page.waitForTimeout(220);await page.screenshot({path:'.work/'+name+'.png',fullPage:true})};
async function go(id){await page.goto(url+'#'+id);await page.waitForTimeout(100)}
async function testAO(){
 await page.click('#quickAO');await page.waitForSelector('#otherAO');
 await page.waitForFunction(()=>document.querySelector('#aoGrid output')?.textContent==='0% blocked');
 assert.deepEqual(await page.locator('#aoGrid output').allTextContents(),['0% blocked','27% blocked','97% blocked','95% blocked']);
 assert.equal(await page.locator('#meterToggle').getAttribute('aria-pressed'),'true');
 await page.click('#explain');await page.waitForSelector('#aoMethods canvas');
 assert.equal(await page.locator('#aoMethods canvas').count(),6);
 await page.locator('#strength').fill('50');
 await page.waitForFunction(()=>document.querySelector('#fromFoot').textContent.includes('25 cm'));
 await page.click('[data-plate=depth]');await shot('ao-three');
 await page.click('#practical');await page.waitForSelector('#aoGrid button');
 await page.click('#goDesk');await page.waitForSelector('[data-lab="engines/ao"][aria-pressed=true]');
 assert.deepEqual(await page.locator('#aoGrid label').allTextContents(),['Blender · Cycles AO','Three.js · SSAO','C++ · Ray-traced AO','Three.js · GTAO']);
 await page.click('[data-crop="Radio"]');await page.click('#meterToggle');await shot('ao-engines');
 assert.deepEqual(await page.locator('#aoGrid output').allTextContents(),['29% blocked','11% blocked','15% blocked','0% blocked']);
 await page.click('[data-mode=pair]');await page.selectOption('#aoA','three-ssao');await page.selectOption('#aoB','ssao');
 await page.click('#maskToggle');
 assert.equal(await page.locator('#aoGrid .pane').count(),0);
 assert.equal(await page.locator('#stage .reading').count(),2);
 await page.click('#crumb');await page.waitForSelector('#goDesk');
 await page.click('#otherAO');await page.waitForSelector('#aoExtra');
 assert.equal(await page.locator('#practical').getAttribute('aria-pressed'),'true');
 assert.deepEqual(await page.locator('#aoGrid label').allTextContents(),['AO off','SSAO','HBAO','GTAO']);
 await shot('ao-desk');
 await page.click('#meterToggle');
 const readings=()=>page.locator('#aoGrid output').allTextContents();
 await page.waitForFunction(()=>document.querySelector('#aoGrid output')?.textContent==='0% blocked');
 assert.deepEqual(await readings(),['0% blocked','7% blocked','15% blocked','7% blocked']);
 await page.click('[data-crop="Keys"]');await shot('ao-keys');
 const keys=await readings();
 assert.deepEqual(keys,['0% blocked','27% blocked','97% blocked','95% blocked']);
 await page.click('#maskToggle');assert.deepEqual(await readings(),keys);
 await page.selectOption('#aoExtra','rtao');assert.equal(await page.locator('#aoGrid label').nth(2).textContent(),'Ray-traced AO');
 await page.selectOption('#aoExtra','plus');assert.equal(await page.locator('#aoGrid label').nth(2).textContent(),'HBAO+ style');
 await page.selectOption('#aoExtra','hbao');
 await page.locator('#aoGrid button').nth(1).press('Shift+ArrowRight');
 assert.notDeepEqual(await readings(),keys);
 await page.click('#meterToggle');await page.click('#maskToggle');
 await page.locator('#aoGrid button').nth(2).click();
 assert.equal(await page.locator('#aoA').inputValue(),'off');assert.equal(await page.locator('#aoB').inputValue(),'hbao');
 await page.selectOption('#aoA','gtao');
 await page.click('[data-mode=pair]');await shot('ao-pair');
 await page.click('#explain');await page.waitForSelector('#aoLesson');
 await page.locator('#strength').fill('35');await page.click('[data-plate="depth"]');
 for(const id of ['2-23','2-17','2-16','2-18','2-14','2-15']){
   await page.selectOption('#aoLesson',id);
   await page.waitForFunction(id=>location.hash==='#'+id+'/explain'&&document.querySelector('#aoLesson').value===id,id);
   assert.equal(await page.locator('#strength').inputValue(),'35');
   assert.equal(await page.locator('#player').isVisible(),false);
   if(id==='2-17')await shot('ao-explanation')
 }
 await page.click('#switchView');
 await page.waitForSelector('#aoGrid button');await page.click('#next');
 await page.waitForFunction(()=>location.hash==='#2-16'&&document.querySelector('#aoExtra')?.value==='plus');
 assert.equal(await page.locator('#practical').getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator('#aoExtra').inputValue(),'plus');
 await page.keyboard.press('2');await page.waitForSelector('#aoLesson');
 await page.keyboard.press('1');await page.waitForSelector('#aoGrid button');
 await page.keyboard.press('/');await page.fill('#query','hbao');await page.keyboard.press('Enter');
 await page.waitForFunction(()=>location.hash==='#2-23');
 await page.click('#listhead button')
}
async function verifyLayout(width,height){
 await page.setViewportSize({width,height});
 await page.waitForTimeout(260); // Allow the navigation rail to finish its transition.
 const issues=await page.evaluate(()=>{
   const broken=[];
   for(const [c,[, ...names]] of terms.entries()){
     for(const [i,name] of names.entries())for(const explain of [false,true]){
       const id=(c+1)+'-'+(i+1)+(explain?'/explain':'');
       history.replaceState(null,'','#'+id);
       window.dispatchEvent(new HashChangeEvent('hashchange'));
       const get=s=>document.querySelector(s);
       const wrongStep=get(explain?'#explain':'#practical').getAttribute('aria-pressed')!=='true';
       const noView=!get('#stage').clientWidth&&!get('#aoGrid').clientWidth;
       const badCopy=!get('#def').textContent.trim()||/undefined|\[object Object\]/.test(get('article').textContent);
       const overflow=document.documentElement.scrollWidth-innerWidth;
       const collision=innerWidth>860&&get('article').getBoundingClientRect().left<get('#sidebar').getBoundingClientRect().right;
       const noContent=collision||!get('h1').textContent.includes(name)||get('#steps').clientWidth===0;
       if(wrongStep||noView||badCopy||overflow>1||noContent)broken.push({id,wrongStep,noView,badCopy,overflow,noContent})
     }
   }
   return broken;
 });
 console.log('Layout',width,issues.length,'issues');assert.deepEqual(issues.slice(0,6),[])
}
try{
 await page.goto(url);await shot('desktop');
 await page.click('#openLive');await page.waitForSelector('#viewport canvas',{timeout:6000});
 await shot('live');
 const fingerprint=()=>page.locator('#viewport canvas').evaluate(el=>el.toDataURL('image/jpeg').length);
 const before=await fingerprint();
 await page.locator('#fill').fill('0');await page.locator('#roughness').fill('0.65');
 await page.locator('#viewport').press('ArrowRight');await shot('moved');
 assert.notEqual(await fingerprint(),before);
 await page.click('#restore');await page.click('#closeLive');
 console.log(await page.title());
 await page.getByText('Three.js',{exact:true}).first().click({timeout:3000});
 await page.getByText('C++',{exact:true}).first().click();
 await page.locator('[data-engine=""]').click();await shot('illustration');
 await page.click('#engines');await shot('lab');
 await page.selectOption('#scene','soft');await page.selectOption('#second','cpp');
 await page.click('#crumb');await page.click('#next');
 await page.waitForTimeout(100);assert.equal(await page.locator('h1').textContent(),'Real-time GI');
 await page.click('#mark');await page.click('#saved');assert.equal(await page.locator('#list button').count(),1);
 await page.keyboard.press('/');await page.fill('#query','doppler');await page.keyboard.press('Enter');
 await page.waitForSelector('#listen button');await page.locator('#listen button').first().click();await shot('audio');
 await page.locator('#listen button').last().click();
 await go('14-13');await page.click('#moment');await shot('anticipation');
 assert.equal(await page.locator('#time').inputValue(),'1.06');
 assert.equal(await page.locator('#play').getAttribute('aria-label'),'Play');
 await page.emulateMedia({reducedMotion:'reduce'});await go('13-12');
 assert.equal(await page.locator('#time').inputValue(),'0.83');
 await page.emulateMedia({reducedMotion:'no-preference'});
 await go('5-1');await shot('material');
 await go('5-4');await page.click('#topicsCompare');await page.selectOption('#other','5-9');await shot('pair');
 assert.equal(await page.locator('#player').isVisible(),false);
 await page.click('#backPair');await page.click('#next');await page.waitForTimeout(100);
 assert.equal(await page.locator('h1').textContent(),'Detail Normal Maps');
 await go('1-1');await page.locator('[data-mode="b"]').click();
 assert.equal(await page.locator('#left').isVisible(),false);
 await page.locator('[data-mode="wipe"]').click();
 const stage=await page.locator('#stage').boundingBox();
 await page.mouse.click(stage.x+stage.width*.25,stage.y+60);
 assert.equal(await page.locator('#grip').getAttribute('aria-valuenow'),'25');
 await page.locator('[data-engine="three"]').click();await page.locator('#cross').click();
 await page.waitForSelector('#scene');assert.equal(await page.locator('#first').inputValue(),'three');
 await go('10-22');await shot('sharpen');
 await page.click('#zoomLens');
 assert.equal(await page.locator('#zoomLens').getAttribute('aria-pressed'),'true');
 await page.hover('#left',{position:{x:174,y:91}});await shot('inspector');
 await page.click('#explain');await page.waitForSelector('#explain[aria-pressed=true]');
 assert.equal(await page.locator('#explain').getAttribute('aria-pressed'),'true');
 await page.click('#next');await page.waitForSelector('#practical[aria-pressed=true]');
 assert.equal(await page.locator('#practical').getAttribute('aria-pressed'),'true');
 await testAO();

 await page.setViewportSize({width:390,height:844});await go('1-1');await shot('mobile');
 await go('16-10');await shot('mountain');
 await page.setViewportSize({width:1366,height:768});await go('1-1');await shot('laptop');
 assert.deepEqual(errors,[]);
 if(process.argv.includes('--quick'))process.exitCode=0;
 else{
 await page.goto(pathToFileURL('Render Atlas.html').href);
 await page.waitForSelector('h1');
 assert.equal(await page.locator('h1').textContent(),'Global Illumination (GI)');
 const stats=await page.evaluate(async()=>{
   const all=Object.keys(window.photos);await Promise.all(all.map(id=>Atlas.photo(id).decode()));
   return [all.length,Atlas.groups.length,document.documentElement.scrollWidth];
 });
 assert.deepEqual(stats.slice(0,2),[readdirSync('media').filter(n=>n.endsWith('.jpg')||n.endsWith('.png')).length,17]);console.log('Standalone',stats);
 assert.ok(stats[0]>=58);
 await page.click('#openLive');await page.waitForSelector('#viewport canvas',{timeout:6000});
 await page.waitForTimeout(500);assert.ok(await fingerprint()>10000);await page.click('#closeLive');
 await testAO();
 const matches=await page.evaluate(async()=>{
   await Atlas.meter.decode();
   return Atlas.radio.steps.every(({x,y,loss})=>{
     const m=Atlas.meter.read(x,y);
     return ['ssao','hbao','gtao','plus','rtao'].every((id,i)=>m[id]===loss[i]);
   });
 });
 assert.ok(matches,'Packed readings match the C++ samples');
 await verifyLayout(1366,768);await verifyLayout(390,844);
 await page.setViewportSize({width:1440,height:900});
 await checkExamples(page);
 assert.deepEqual(errors,[]);
 }
}finally{await browser.close()}

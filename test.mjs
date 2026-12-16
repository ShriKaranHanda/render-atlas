import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {mkdirSync,existsSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
mkdirSync('.work',{recursive:true});
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1440,height:900}});
const errors=[];
page.on('pageerror',e=>{errors.push(e);if(errors.length<6)console.error(e)});
page.on('requestfailed',r=>errors.push(r.url()));
const url=pathToFileURL('index.html').href;
const shot=async name=>{await page.waitForTimeout(220);await page.screenshot({path:'.work/'+name+'.png',fullPage:true})};
async function go(id){await page.goto(url+'#'+id);await page.waitForTimeout(100)}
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
 await go('14-8');await page.click('#watch .moment');
 await page.waitForFunction(()=>document.querySelector('#time').value==='1.4');
 assert.equal(await page.locator('#play').getAttribute('aria-label'),'Play');
 await shot('juice');
 await page.emulateMedia({reducedMotion:'reduce'});
 await go('14-13');assert.equal(await page.locator('#time').inputValue(),'1.06');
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
 
 await page.setViewportSize({width:390,height:844});await go('1-1');await shot('mobile');
 await go('16-10');await shot('mountain');
 await page.setViewportSize({width:1366,height:768});await go('1-1');await shot('laptop');
 assert.deepEqual(errors,[]);
 if(process.argv.includes('--quick'))process.exitCode=0;
 else{
 const results=await page.evaluate(async()=>{
   const report=[],mismatches=[],fixed={},noControl={};
   await Promise.all(['gi','standard','dof'].map(id=>Atlas.photo('blender-'+id).decode()));
   const f=document.createElement('canvas');f.width=960;f.height=540;
   const ctx=f.getContext('2d',{willReadFrequently:true});
   const show=document.createElement('canvas');show.width=1440;show.height=19*162;
   const d=show.getContext('2d');
   let shown=0;
   for(const [c,group] of Atlas.groups.entries()){
     for(const [i,row] of group.rows.entries()){
       const hash=[[],[]];
       for(let k=0;k<4;k++)for(let j=0;j<2;j++){
          ctx.save();ctx.fillStyle='#000';ctx.fillRect(0,0,960,540);
          group.draw(ctx,i,!!j,[i===13?2.06:.61,1.06,1.63,1.63][k],k===3?.92:.55);
          ctx.restore();
          if(!k&&[9,10,15].includes(c)){
            let x=(shown%3)*480+240*j,y=Math.floor(shown/3)*162;
            d.drawImage(f,x,y,240,135);d.fillStyle='white';d.font='14px sans-serif';
            if(!j)d.fillText(terms[c][i+1],x+3,y+151);
            else shown++;
          }
          const p=new Uint32Array(ctx.getImageData(0,0,960,540).data.buffer);
          let acc=0;for(let n=0;n<p.length;n+=41)acc=Math.imul(acc^p[n],16777619);
          hash[j].push(acc)
       }
       if(hash[0].join()===hash[1].join())mismatches.push([c,i,terms[c][i+1]]);
       if(hash.every(h=>h[0]===h[1]&&h[0]===h[2]))(fixed[c]??=[]).push(i);
       if(hash.every(h=>h[2]===h[3]))(noControl[c]??=[]).push(i);
       report.push(row.length)
     }
   }
   return {total:report.length,mismatches,fixed,noControl,preview:show.toDataURL('image/jpeg',.9).split(',')[1]}
 });
 writeFileSync('.work/camera.jpg',Buffer.from(results.preview,'base64'));delete results.preview;console.log(JSON.stringify(results));
 assert.equal(results.total,345);assert.deepEqual(results.mismatches,[]);
 await page.goto(pathToFileURL('Render Atlas.html').href);
 await page.waitForSelector('h1');
 assert.equal(await page.locator('h1').textContent(),'Global Illumination (GI)');
 const stats=await page.evaluate(async()=>{
   const all=Object.keys(window.photos);await Promise.all(all.map(id=>Atlas.photo(id).decode()));
   return [all.length,Atlas.groups.length,document.documentElement.scrollWidth];
 });
 assert.deepEqual(stats.slice(0,2),[30,17]);console.log('Standalone',stats);
 await page.click('#openLive');await page.waitForSelector('#viewport canvas',{timeout:6000});
 await page.waitForTimeout(500);assert.ok(await fingerprint()>10000);await page.click('#closeLive');
 assert.deepEqual(errors,[]);
 }
}finally{await browser.close()}

import {buildSync} from 'esbuild';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
const dest='.work/spatial/';
mkdirSync(dest,{recursive:true});
const source=buildSync({stdin:{contents:`
  import {chapters} from './src/space/catalog.mjs';
  import {display,dispose} from './src/space/core.mjs';
  Object.assign(window,{chapters,display,dispose});
`,resolveDir:process.cwd()},bundle:true,format:'iife',write:false});
const names=readFileSync('terms.txt','utf8').trim().split(/\n\s*\n/).map(s=>s.split(/\n- /));
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--force-color-profile=srgb']});
const errors=[],warnings=[],report={};
try{
  const page=await browser.newPage({viewport:{width:720,height:405}});
  page.on('pageerror',e=>{console.log(e.message.slice(0,420));errors.push(e.message)});
  page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.log(e.text().slice(0,1100))}});
  await page.addScriptTag({content:source.outputFiles[0].text});
  const groups=await page.evaluate(()=>{
    window.gpu=display();
    return Object.fromEntries(Object.entries(chapters).map(([k,a])=>[k,a.length]));
  });
  if(!process.argv.includes('--partial'))assert.equal(Object.keys(groups).length,names.length);
  const only=process.argv.slice(2).filter(a=>/^\d/.test(a));
  for(const [group,count] of Object.entries(groups)){
    assert.equal(count,names[group-1].length-1,'Chapter '+group);
    for(let i=1;i<=count;i++){
      const id=group+'-'+i;
      if(only.length&&!only.includes(group)&&!only.includes(id))continue;
      const out=await page.evaluate(({group,i,large,quick})=>{
        const spec=chapters[group][i-1],w=spec.make();
        const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
        canvas.width=large?800:352;canvas.height=canvas.width*9/16;
        const checks={};let tris=0,meshes=0;
        w.scene.traverse(o=>{if(o.isMesh||o.isPoints||o.isLine)meshes++});
        const take=(on=true,value=spec.value/100,time=spec.start,yaw=0,guide=false)=>{
          w.showGuide=guide;
          gpu.draw(w,canvas,{on,value,time,yaw,tilt:0});
          tris=Math.max(tris,gpu.r.info.render.triangles);
          return ctx.getImageData(0,0,canvas.width,canvas.height).data;
        };
        const thumb=()=>canvas.toDataURL('image/jpeg',.91).split(',')[1];
        const diff=(a,b)=>{
          let change=0;
          for(let j=0;j<a.length;j+=4)change+=Math.max(Math.abs(a[j]-b[j]),Math.abs(a[j+1]-b[j+1]),Math.abs(a[j+2]-b[j+2]));
          return Math.round(change*40000/a.length)/10000;
        };
        const initial=take(false);const before=thumb();
        const normal=take();const after=thumb();
        const guide=w.guide?(take(true,spec.value/100,spec.start,0,true),thumb()):null;
        checks.AB=diff(initial,normal);
        if(!quick){
          checks.angle=diff(normal,take(true,spec.value/100,spec.start,.65));
          checks.slider=diff(take(true,.06),take(true,.98));
          if(spec.auto)checks.animation=diff(normal,take(true,spec.value/100,spec.start+.57));
        }
        dispose(w);
        return {before,after,guide,meshes,tris,...checks};
      },{group,i,large:process.argv.includes('--large'),quick:process.argv.includes('--quick')}).catch(e=>{throw Error(id+' '+e.message.slice(0,650))});
      const {before,after,guide,...stats}=out;
      for(const [key,value] of Object.entries({a:before,b:after,g:guide}))if(value)writeFileSync(dest+id+key+'.jpg',Buffer.from(value,'base64'));
      report[id]=stats;
      if(!stats.meshes||['AB','slider','angle','animation'].some(k=>stats[k]<.2))warnings.push([id,stats]);
      assert.ok(!errors.length,'Console error at '+id);
    }
  }
  writeFileSync(dest+'report.json',JSON.stringify(report,null,1));
  console.log(Object.keys(report).length+' lesson pairs, '+errors.length+' errors. Small visual changes to review:',warnings.length);
  for(const row of warnings)console.log(row[0],JSON.stringify(row[1]));
  assert.ok(Object.keys(report).length);
  for(const [id,row] of Object.entries(report)){
    assert.ok(row.meshes>0,id+' has no 3D geometry');
    for(const key of ['AB','slider','angle','animation']){
      if(key in row)assert.ok(row[key]>.01,id+' has no observable '+key+' change');
    }
  }
  if(!only.length&&!process.argv.includes('--partial'))assert.equal(Object.keys(report).length,345);
}finally{await browser.close()}

// Render a synchronized portrait dolly for each third of the comparison shot.
// All cameras share the same original triangles, lens and animation curve.
import {geometry} from '../../engines/geometry.mjs';
import {resolve} from 'node:path';
import {mkdirSync,writeFileSync,existsSync,renameSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {buildSync} from 'esbuild';
import {chromium} from 'playwright';
const mode=process.argv[2],preview=process.argv.includes('--sample');
const base=resolve('.work/prism'),path=resolve(base,(preview?'draft-':'dolly-')+mode),room=resolve(base,'source-'+mode),fps=60,total=5*fps;
const width=640,height=1080;
const frames=preview?[0,150,299]:Array.from({length:total},(_,i)=>i);
mkdirSync(path,{recursive:true});mkdirSync(room+'/.work',{recursive:true});
const filename=index=>path+'/'+String(index).padStart(4,'0')+'.jpg';
const {scene,buf}=geometry();
const {mats,objects}=scene;
mats[0]=[.74,.63,.93,0,.75];mats[1]=[.188,.057,.59,0,.54];
mats[2]=[.97,.79,.99,1,.23];mats[4]=[.102,.065,.33,0,.31];
mats[5]=[1,.25,.48,1,.16];mats[6]=[.465,.442,.67,0,.59];
scene.power=[6.52,5.79,6.53];scene.sky=[.53,.71,1.23];
const track=Array.from({length:total},(_,j)=>{
  const f=j/(total-1),t=f*f*(3-2*f);
  return {eye:[-1.33+2.66*t,1.64+.45*t,7.38-.67*t],aim:[-.94+.89*t,1.41-.09*t,-.09],fov:34.6-2.1*t};
});
writeFileSync(room+'/.work/room.bin',Buffer.from(buf));
writeFileSync(room+'/.work/room.json',JSON.stringify(scene));
writeFileSync(room+'/drive.json',JSON.stringify({path,frames,track,width,height}));
const remaining=frames.filter(k=>!existsSync(filename(k))||preview);
const report=k=>{const message=mode+' '+(k+1)+'/'+total;writeFileSync(base+'/'+mode+'.status',message);if(k%12===0||k===total-1)console.log(message)};
if(mode==='blender'){
  execFileSync(process.env.BLENDER||'/Applications/Blender.app/Contents/MacOS/Blender',['-b','--factory-startup','--python-exit-code','1','-P',resolve('films/prism/cycles.py'),'--',String(width),'18'],{cwd:room,stdio:'inherit'});
}else if(mode==='cpp'){
  const exe=base+'/trace';
  execFileSync('clang++',['-std=c++17','-O3','-ffast-math','engines/path.cpp','-o',exe]);
  for(const index of remaining){
    const {eye,aim,fov}=track[index];
    writeFileSync(room+'/.work/room.txt',[eye,aim,fov,scene.sun,scene.power,scene.sky,mats.length,...mats,objects.length,...objects.map(o=>[o.m,o.n])].flat().join(' '));
    const pic=execFileSync(exe,['gi',String(width),process.env.SPP||'12',String(height)],{cwd:room,maxBuffer:width*height*4});
    execFileSync('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-vcodec','ppm','-i','-','-q:v','1','-pix_fmt','yuvj444p',filename(index)+'.tmp.jpg'],{input:pic});
    renameSync(filename(index)+'.tmp.jpg',filename(index));report(index);
  }
}else if(mode==='three'){
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--force-color-profile=srgb']});
  try{
    const page=await browser.newPage();
    page.on('pageerror',e=>console.error(e.message.slice(0,320)));
    const js=buildSync({stdin:{contents:"import * as T from 'three';import {setup} from './engines/webgl.mjs';import {geometry} from './engines/geometry.mjs';window.init=s=>setup(T,s,geometry().buf);",resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text;
    await page.addScriptTag({content:js});
    await page.evaluate(({scene:spec,width,height})=>{
      const {r,scene,camera,bounce,ambient,capture}=window.init(spec);
      r.setSize(width,height);camera.aspect=width/height;
      bounce.intensity=3.6;bounce.color.set(0x9f78ff);ambient.color.set(0xd4b3ff);ambient.intensity=1.35;
      // The knot is metal in this version. Give every reflector an environment
      // before capturing its reflection in the other two objects.
      capture();
      capture();
      window.frame=({eye,aim,fov})=>{
        camera.position.set(...eye);camera.lookAt(...aim);camera.fov=fov;camera.updateProjectionMatrix();
        r.render(scene,camera);
        return r.domElement.toDataURL('image/jpeg',.978).split(',')[1];
      };
    },{scene,width,height});
    for(const k of remaining){
      const jpg=await page.evaluate(t=>window.frame(t),track[k]);
      writeFileSync(filename(k),Buffer.from(jpg,'base64'));report(k);
    }
  }finally{await browser.close()}
}else throw Error('Choose blender, three or cpp');

// Offline, resumable 1080p renderer. Generate the 3D meshes, cameras and
// title passes in WebGL, then composite only matching native render frames.
import {buildSync} from 'esbuild';
import {chromium} from 'playwright';
import {mkdirSync,existsSync,readFileSync,writeFileSync,renameSync} from 'node:fs';
import {execFileSync} from 'node:child_process';

const args=process.argv.slice(2),test=args.includes('--test'),finish=args.includes('--encode');
const base='.work/prism',path=base+(test?'/drafts':'/frames');
const force=args.includes('--force');
const fmt=i=>String(i).padStart(4,'0'),out=f=>path+'/'+fmt(f)+'.jpg';
const frameArg=args.find(a=>a.startsWith('--frames='));
const frames=frameArg?frameArg.slice(9).split(',').flatMap(a=>{
  const [lo,hi=lo]=a.split('-').map(Number);
  if(!(lo>=0&&hi>=(lo|0)&&hi<1680))throw Error('Bad range '+a);
  return Array.from({length:hi-lo+1},(_,j)=>lo+j);
}):Array.from({length:1680},(_,i)=>i);
mkdirSync(path,{recursive:true});
const ffmpeg=(...command)=>execFileSync('ffmpeg',['-nostdin','-y','-loglevel','error',...command],{stdio:['ignore','ignore','inherit']});

function composite(f,alpha){
  const jpg=out(f),temp=jpg+'.temp.jpg',images=[],filters=[];
  if(f<180){
    const src=key=>base+'/'+(test?'sample-':'hook-')+key+'/'+fmt(test?(f<45?0:f<135?90:179):f)+'.jpg';
    const p=Math.min(1,Math.max(0,(f-12)/144)),edge=Math.round(1920*(1-p*p*(3-2*p)));
    if(edge===0||edge===1920){
      images.push(src(edge?'key':'studio'));
      filters.push('[0:v]scale=1920:1080,format=rgba[bg]');
    }else{
      images.push(src('key'),src('studio'));
      filters.push('[0:v]scale=1920:1080,format=rgba[left]',
        '[1:v]scale=1920:1080,format=rgba,crop='+(1920-edge)+':1080:'+edge+':0[right]',
        '[left][right]overlay=x='+edge+':format=rgb[bg]');
    }
  }else{
    for(const n of ['blender','three','cpp']){
      const i=f-1080,sample=i<75?0:i<225?150:299;
      const full=base+'/dolly-'+n+'/'+fmt(i)+'.jpg';
      images.push(!test||existsSync(full)?full:base+'/draft-'+n+'/'+fmt(sample)+'.jpg');
    }
    filters.push('[0:v][1:v][2:v]hstack=inputs=3,format=rgba[bg]');
  }
  if(!images.every(existsSync))return false;
  filters.push('[bg]['+images.length+':v]overlay=format=rgb,format=yuvj444p');
  ffmpeg(...images.flatMap(n=>['-i',n]),'-i',alpha,'-filter_complex',filters.join(';'),'-frames:v','1','-q:v','1',temp);
  renameSync(temp,jpg);return true;
}
async function render(){
  const js=buildSync({entryPoints:['films/prism/scene.mjs'],bundle:true,format:'iife',write:false}).outputFiles[0].text;
  const faces=JSON.parse(readFileSync(base+'/letters.json','utf8'));
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--force-color-profile=srgb','--disable-background-timer-throttling']});
  const errors=[];
  try{
    const page=await browser.newPage({viewport:{width:1920,height:1080}});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,960))});
    await page.addScriptTag({content:js});
    await page.evaluate(faces=>{window.take=window.prismMovie(faces)},faces);
    let pending=0,done=0;
    for(const f of frames){
      const pass=f<180||(f>=1080&&f<1380);
      const dest=pass?path+'/'+fmt(f)+'.png':out(f);
      if(!force&&existsSync(out(f))){done++;continue}
      if(!existsSync(dest)||force){
        const result=await page.evaluate(i=>window.take(i),f);
        if(errors.length||result.length<1000)throw Error(f+' '+errors.join('\n'));
        writeFileSync(dest+'.part',Buffer.from(result,'base64'));renameSync(dest+'.part',dest);
      }
      if(pass&&!composite(f,dest))pending++;
      else done++;
      if(test||(done+pending)%30===0)console.log('Frame',f,'/',done,'ready,',pending,'waiting for engine renders');
    }
    console.log('Finished',done,'frames.',pending,'pending.');
  }finally{await browser.close()}
}
if(!finish)await render();
else{
  if(test)throw Error('Only full renders can be encoded');
  for(let i=0;i<1680;i++)if(!existsSync(out(i)))throw Error('Missing frame '+i);
  const temp=base+'/reveal-temp.mp4',file='Showcase/Render-Atlas-The-Reveal-Prism.mp4';
  mkdirSync('Showcase',{recursive:true});
  // Do not let a JPEG's embedded display profile replace the video color tags.
  const grade=[
    'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709',
    'format=yuv420p','sidedata=mode=delete:type=ICC_PROFILE',
    'setparams=range=limited:color_primaries=bt709:color_trc=bt709:colorspace=bt709'
  ].join(',');
  ffmpeg('-framerate','60','-i',path+'/%04d.jpg','-i','.work/film/v1.wav','-map','0:v','-map','1:a',
    '-vf',grade,
    '-c:v','libx264','-threads','6','-preset','slow','-g','90','-crf','16','-color_primaries','bt709',
    '-color_trc','bt709','-colorspace','bt709','-c:a','aac','-b:a','256k','-t','28',
    '-metadata','title=Render Atlas · The Reveal · Prism','-metadata','artist=Karan Handa',
    '-metadata','comment=https://ratlas.shrikaranhanda.com','-movflags','+faststart',temp);
  renameSync(temp,file);console.log(file);
}

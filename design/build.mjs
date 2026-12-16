import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildSync} from 'esbuild';
const dir=dirname(fileURLToPath(import.meta.url)),out=resolve(dir,'../Designs');
const load=(p,enc='utf8')=>read(resolve(dir,p),enc);
let css='',notices='';
for(const [pkg,family,styles] of [
  ['instrument-serif','Instrument',['400-normal','400-italic']],['anton','Anton',['400-normal']],
  ['space-mono','Space',['400-normal','700-normal']],['pixelify-sans','Pixel',['700-normal']],
  ['press-start-2p','Press',['400-normal']]
]){
  const base='node_modules/@fontsource/'+pkg+'/';
  for(const s of styles){
    const [weight,style]=s.split('-');
    css+='@font-face{font-family:'+family+';font-weight:'+weight+';font-style:'+style+';src:url(data:font/woff2;base64,'+load(base+'files/'+pkg+'-latin-'+s+'.woff2','base64')+') format("woff2")}';
  }
  notices+='\n'+pkg+'\n'+load(base+'LICENSE');
}
css+='@font-face{font-family:Inter;font-weight:100 900;src:url(data:font/woff2;base64,'+load('../assets/inter.woff2','base64')+') format("woff2")}'+load('styles.css');
notices+='\n'+load('../assets/licenses.txt')+'\n'+load('../LICENSE');
const js=buildSync({entryPoints:[resolve(dir,'app.mjs')],bundle:true,format:'iife',write:false,minify:true,charset:'utf8',target:'es2022'}).outputFiles[0].text;
const page='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Render Atlas · Design previews</title><style>'+css+'</style></head><body><div id="switcher"></div><main></main><script>'+js.replaceAll('</script','<\\/script')+'</script><!--'+notices.replaceAll('--','- -')+'--></body></html>';
mkdirSync(out,{recursive:true});
write(resolve(out,'Render-Atlas-Designs.html'),page);
console.log(Math.round(page.length/1024)+' KiB offline design comparison');

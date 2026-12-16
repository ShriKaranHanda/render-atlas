import {readFileSync as read,writeFileSync as save,readdirSync,copyFileSync,mkdirSync,unlinkSync} from 'node:fs';
import {resolve,relative} from 'node:path';
import {build,transformSync} from 'esbuild';
import {packAreaLights} from './engines/pack-area-lights.mjs';
import {createHash} from 'node:crypto';
const terms=read('terms.txt','utf8').trim().split(/\n\s*\n/).map(s=>s.split(/\n- /));
const categories='sun eclipse diamond lamp-desk box boxes cloud-sun waves trees aperture scan-line person-standing sparkles gamepad-2 audio-lines map gauge'.split(' ');
const icons=[...categories,...'bookmark bookmarks library search panel-left menu x shuffle chevron-left chevron-right chevrons-left-right chevron-down arrow-left arrow-right grid-2x2 play pause rotate-ccw volume-2 square maximize minimize columns-2 split move-horizontal blend lightbulb eye layers-3 clapperboard image cube scan-eye circle-help sliders-horizontal check git-compare-arrows orbit code-xml book-open list list-filter keyboard'.split(' ')];
const dir='node_modules/lucide-static/';
const svg=icons.map(k=>{
  let s;
  try{s=read(dir+'icons/'+k+'.svg','utf8')}catch{return ''}
  return '<symbol viewBox="0 0 24 24" id="i-'+k+'">'+s.slice(s.indexOf('>',s.indexOf('<svg'))+1,s.lastIndexOf('</svg>'))+'</symbol>';
}).join('');
mkdirSync('assets',{recursive:true});
await build({entryPoints:['src/explore.mjs'],bundle:true,minify:true,outfile:'assets/live.js',format:'iife',legalComments:'inline',plugins:[packAreaLights]});
copyFileSync('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2','assets/inter.woff2');
let notices=['node_modules/@fontsource-variable/inter/LICENSE',dir+'LICENSE','node_modules/three/LICENSE'].map(p=>read(p,'utf8')).join('\n\n');
save('assets/licenses.txt',notices);
save('src/data.js','const terms='+JSON.stringify(terms,null,1)+';\nconst categoryIcons='+JSON.stringify(categories)+';\nconst symbols='+JSON.stringify(svg)+';\n');

const file=read('index.html','utf8').replace('<link rel="stylesheet" href="src/library.css">','')
  .replace('assets/prism-first.webp','data:image/webp;base64,'+read('assets/prism-first.webp').toString('base64'));
// Ship Inter with the cached stylesheet. Even a preloaded font can arrive
// after first paint and briefly change the width of the Prism headline.
const styles=read('src/style.css','utf8')
  .replace('../assets/inter.woff2','data:font/woff2;base64,'+read('assets/inter.woff2').toString('base64'))
  +'\n'+read('src/library.css','utf8');
const images=Object.fromEntries(readdirSync('media').filter(f=>f.endsWith('.jpg')).map(f=>[f.slice(0,-4),'data:image/jpeg;base64,'+read('media/'+f).toString('base64')]));
// file:// gives each sibling JPEG an opaque origin. Inline the three plates
// that the camera lessons need to read back from a canvas.
save('src/plates.js','window.photos='+JSON.stringify(Object.fromEntries(['gi','dof','standard'].map(k=>['blender-'+k,images['blender-'+k]])))+';\n');
if(process.argv.includes('--assets-only'))process.exit(0);
save('Render Atlas.html', file
  .replace('<script src="src/plates.js"></script>','')
  .replace('<link rel="stylesheet" href="src/style.css">',()=>'<style>'+styles+'</style>')
  .replace('<body>',()=>'<body><script>window.photos='+JSON.stringify(images)+'</script>')
  .replace(/<script src="(.*?)"><\/script>/g,(_,src)=>'<script>'+read(src,'utf8')+'</script>')
  .replace('</body>',()=>'<!--\n'+read('LICENSE','utf8')+'\n'+notices.replaceAll('--','- -')+'\n--></body>'));

// Keep the root-domain build separate from any previous subpath exports.
const root='assets/',out='dist/web/'+root;
mkdirSync(out+'media',{recursive:true});
for(const name of Object.keys(images))copyFileSync('media/'+name+'.jpg',out+'media/'+name+'.jpg');
copyFileSync('assets/inter.woff2',out+'inter.woff2');
// Extract only the overrides from each scene so the web catalog never needs
// to wait for a chapter download to show the correct labels or controls.
const {chapters}=await import('./src/space/catalog.mjs');
const later={};
for(const [n,lessons] of Object.entries(chapters)){
  if(n>2)later[n]=lessons.map(s=>[s.auto,s.value,s.start,s.note,...s.text([]).slice(1)]);
}
const {metafile:{outputs}}=await build({
  entryPoints:{live:'src/explore.mjs'},outdir:out,format:'esm',splitting:true,
  chunkNames:'chapters/[name]-[hash]',bundle:true,minify:true,legalComments:'inline',metafile:true,
  define:{LATER_LESSONS:JSON.stringify(later)},
  plugins:[packAreaLights,{name:'web-catalog',setup(build){
    build.onResolve({filter:/^\.\/catalog\.mjs$/},()=>({path:resolve('src/space/web-catalog.mjs')}));
  }}]
});
// Remove only stale, generated modules left by a previous web build.
for(const name of readdirSync(out+'chapters')){
  const path=out+'chapters/'+name;
  if(/^[\w-]+-[A-Z0-9]{8}\.js$/.test(name)&&!outputs[path])unlinkSync(path);
}
// Fetch a module's dependencies alongside it, even on a direct chapter jump.
function dependencies(path,files=new Set()){
  for(const item of outputs[path].imports){
    if(item.kind!=='import-statement'||files.has(item.path))continue;
    files.add(item.path);dependencies(item.path,files);
  }
  return files;
}
const preload=dependencies(out+'live.js');
const bundles=outputs[out+'live.js'].imports.filter(i=>i.kind==='dynamic-import');
const shared=bundles.map(i=>dependencies(i.path)).reduce((a,b)=>new Set([...a].filter(x=>b.has(x))));
const hint=path=>'<link rel="modulepreload" href="'+relative('dist/web',path)+'">';
const deferred=[...shared].filter(path=>!preload.has(path)).map(hint).join('');
copyFileSync('Prism.jpg',out+'prism.jpg');
save(out+'licenses.txt',read('LICENSE','utf8')+'\n'+notices);
const logo=file.match(/<svg width="33"[^]*?<\/svg>/)[0].replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ');
save(out+'icon.svg',logo);
const scripts=Array.from(file.matchAll(/<script src="(.*?)"><\/script>/g),m=>m[1])
  .filter(src=>!['src/plates.js','assets/live.js'].includes(src));
const revision=name=>createHash('sha256').update(read(out+name)).digest('hex').slice(0,12);
const versions=Object.fromEntries(Object.keys(images).map(id=>[id,revision('media/'+id+'.jpg')]));
const js=scripts.map(path=>read(path,'utf8')).join('\n;\n');
save(out+'app.js',transformSync(js,{minify:true,target:'es2022',charset:'utf8',define:{MEDIA_VERSIONS:JSON.stringify(versions)}}).code);
save(out+'style.css',transformSync(styles,{minify:true,loader:'css'}).code);
const asset=name=>root+name+'?v='+revision(name);
// Only assets referenced with a content revision are cached across visits.
// The homepage always revalidates so a new release is immediately visible.
save('dist/web/_headers',['style.css','app.js','live.js','icon.svg','media/*','chapters/*']
  .map(name=>'/'+root+name+'\n  Cache-Control: public, max-age=604800, immutable\n').join(''));
const home=JSON.parse(read('package.json','utf8')).homepage;
save('dist/web/index.html',file
  .replace('<link rel="stylesheet" href="src/style.css">',[
    '<link rel="canonical" href="'+home+'">',
    '<link rel="icon" href="'+asset('icon.svg')+'" type="image/svg+xml">',
    '<link rel="license" href="'+root+'licenses.txt">',
    '<meta property="og:title" content="Render Atlas">',
    '<meta property="og:description" content="See how 345 graphics and game development concepts work by changing one thing at a time.">',
    '<meta property="og:type" content="website">',
    '<meta property="og:url" content="'+home+'">',
    '<meta property="og:image" content="'+home+'/assets/prism.jpg">',
    '<meta property="og:image:width" content="1920">',
    '<meta property="og:image:height" content="1080">',
    '<meta property="og:image:alt" content="Render Atlas. Graphics in motion. An iridescent metal knot beside the title of the interactive 3D guide.">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<link rel="stylesheet" href="'+asset('style.css')+'">',
    '<script type="module" src="'+asset('live.js')+'"></script>'
  ].join('\n'))
  .replace(/<script src="(.*?)"><\/script>\n/g,'')
  // Let the stylesheet and small entry point start first. As soon as the
  // opening render arrives, fetch the larger modules and app in parallel.
  .replace('</body>',[
    ...Array.from(preload,hint),
    '<template id="scene-imports">'+deferred+'</template>',
    '<script defer data-root="'+root+'" src="'+asset('app.js')+'"></script>',
    '</body>'
  ].join('\n')));

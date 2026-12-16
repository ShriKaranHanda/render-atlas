import {readFileSync as read,writeFileSync as save,readdirSync,copyFileSync,mkdirSync} from 'node:fs';
import {buildSync} from 'esbuild';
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
buildSync({entryPoints:['src/explore.mjs'],bundle:true,minify:true,outfile:'assets/live.js',format:'iife',legalComments:'inline'});
copyFileSync('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2','assets/inter.woff2');
let notices=['node_modules/@fontsource-variable/inter/LICENSE',dir+'LICENSE','node_modules/three/LICENSE'].map(p=>read(p,'utf8')).join('\n\n');
save('assets/licenses.txt',notices);
save('src/data.js','const terms='+JSON.stringify(terms,null,1)+';\nconst categoryIcons='+JSON.stringify(categories)+';\nconst symbols='+JSON.stringify(svg)+';\n');

const file=read('index.html','utf8');
const images=Object.fromEntries(readdirSync('media').filter(f=>f.endsWith('.jpg')).map(f=>[f.slice(0,-4),'data:image/jpeg;base64,'+read('media/'+f).toString('base64')]));
for(const k of ['desk-loss','engine-loss'])images[k]='data:image/png;base64,'+read('media/'+k+'.png').toString('base64');
// file:// gives each sibling image an opaque origin. Inline the plates
// that the camera lessons and AO measurements need to read back from a canvas.
save('src/plates.js','window.photos='+JSON.stringify(Object.fromEntries(['blender-gi','blender-dof','blender-standard','log-light','desk-loss','engine-loss'].map(k=>[k,images[k]])))+';\n');
if(process.argv.includes('--assets-only'))process.exit(0);
save('Render Atlas.html', file
  .replace('<script src="src/plates.js"></script>','')
  .replace('<link rel="stylesheet" href="src/style.css">',()=>'<style>'+read('src/style.css','utf8').replace('../assets/inter.woff2','data:font/woff2;base64,'+read('assets/inter.woff2').toString('base64'))+'</style>')
  .replace('<body>',()=>'<body><script>window.photos='+JSON.stringify(images)+'</script>')
  .replace(/<script src="(.*?)"><\/script>/g,(_,src)=>'<script>'+read(src,'utf8')+'</script>')
  .replace('</body>',()=>'<!--\n'+notices.replaceAll('--','- -')+'\n--></body>'));

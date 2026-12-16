import {display,orbit,dispose} from '../src/space/core.mjs';
import {pearl,construct,terrain} from '../src/space/sculptures.mjs';
import {island} from '../src/space/island.mjs';
import {cloth,sparks,waves} from '../src/space/weather.mjs';

const options=['Phosphor','Print','Prism','Pixel'];
const icons={
  play:'<path d="M6 4 20 12 6 20Z" fill="currentColor" stroke="none"/>',
  pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  diagonal:'<path d="M5 19 19 5M6 5h13v13"/>',right:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
  rotate:'<path d="M6 7V2M6 7h5M6 7a8 8 0 1 1-2 8"/>',
  orbit:'<circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="12" ry="4.4" transform="rotate(-24 12 12)"/>',
  eye:'<path d="M2 12Q12-3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  logo:'<path d="m12 2 10 5-10 5L2 7z" fill="currentColor"/><path d="m2 12 10 5 10-5M2 17l10 5 10-5"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M20 4l-2 2M6 18l-2 2"/>',
  moon:'<path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z" fill="currentColor"/>',
  expand:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',
  github:'<path d="M8 21v-3c-4 1-5-2-5-2m14 5v-3.5c0-1.5-.4-2-1-2.5 3-.3 6-1.3 6-6 0-1-.5-2.4-1.5-3 .2-.8.4-2-.2-3.4-1 0-2.4.5-3.6 1.3A14 14 0 0 0 8 4C6 2.7 4.5 2.4 4 2.6 3.4 4 3.6 5 3.8 6 2.7 7 2.3 8 2.3 9c0 4.7 2.5 5.8 6 6-.6.5-1 1.2-1 2.5V21"/>',
  next:'<path d="m9 5 7 7-7 7"/>',prev:'<path d="m15 5-7 7 7 7"/>'
};
const ico=n=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[n]+'</svg>';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),main=$('main');
const home='https://ratlas.shrikaranhanda.com/';
const demos={
  land:[terrain,'Point clouds','Geometry','Relief',68,'A surface can be described by a cloud of points. Raise the peaks and turn them to see the gaps between samples.','6-3'],
  shape:[construct,'Modular objects','Geometry','Spacing',63,'An arch, a spiral and a stack of disks can form a single structure. Spread the pieces apart to see how it fits together.','6-17'],
  film:[pearl,'Thin-film iridescence','Materials','Film thickness',62,'A thin coating changes which colors reach you. Turn the sculpture and watch the highlights shift.','5-20'],
  isle:[island,'Time of day','Lighting','Sun height',84,'The same island can look like morning or twilight. Lower the sun and watch the cabin windows stand out.','1-42'],
  waves:[waves,'Gerstner waves','Water','Wave height',56,'A rolling wave lifts the boat and tilts its mast. Increase the height to see the water bunch up at the crest.','8-2'],
  cloth:[cloth,'Cloth in the wind','Animation','Wind speed',73,'The pole holds one edge still. Waves travel along the fabric and grow toward the free edge.','12-16'],
  sparks:[sparks,'Particle systems','Effects','Particle count',94,'One dot is barely visible. Thousands moving along spiral paths make a stream of light.','13-1']
};
const covers=['land','shape','film','isle'],lineups=[
  ['waves','film','isle','cloth','sparks','shape'],['film','waves','cloth','isle','sparks','land'],
  ['isle','waves','sparks','cloth','shape','land'],['waves','sparks','film','shape','cloth','land']
];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let style=-1,views=[],gpu,active,frame=0,visible=new Set(),stopAll=false;
const choice=(i,o)=>'<button data-design="'+i+'" aria-label="Design '+('ABCD'[i])+', '+o+'"><b>'+('ABCD'[i])+'</b><span>'+o+'</span></button>';
$('#switcher').innerHTML='<div class="picks"><span class="switch-heading">Choose a design</span>'+options.map((o,i)=>choice(i,o)).join('')+
  '<button id="hide" aria-label="Hide design picker" title="Hide design picker">'+ico('close')+'</button></div><button id="restore" hidden>Designs '+ico('plus')+'</button>';
$('#hide').onclick=()=>{$('.picks').hidden=true;$('#restore').hidden=false;document.body.classList.add('clean')};
$('#restore').onclick=()=>{$('.picks').hidden=false;$('#restore').hidden=true;document.body.classList.remove('clean')};
function choose(i){
  if(i===style)return;
  history.replaceState(null,'','#'+options[i].toLowerCase());build(i);
}
all('[data-design]').forEach(b=>b.onclick=()=>choose(+b.dataset.design));
window.addEventListener('hashchange',()=>build(index()));
function index(){return Math.max(0,options.findIndex(o=>o.toLowerCase()===location.hash.slice(1)))}
const atlas=(text,icon='diagonal')=>'<a class="open-site" href="'+home+'" target="_blank" rel="noopener">'+text+ico(icon)+'</a>';
const code='<a href="https://github.com/ShriKaranHanda/render-atlas" target="_blank" rel="noopener" class="code">'+ico('github')+'<span>GitHub</span></a>';
function controls(id,hero){
  const [,name,,param,value]=demos[id];
  const pause='<button class="start" title="Pause animation" aria-label="Pause '+name+'">'+ico('pause')+'</button>';
  const reset='<button class="reset" title="Reset view" aria-label="Reset '+name+'">'+ico('rotate')+'</button>';
  if(hero&&id==='film')return '<div class="hero-tools">'+['Opal','Chrome','Clay'].map((m,j)=>'<button class="finish" data-finish="'+j+'" aria-pressed="'+!j+'"><i></i>'+m+'</button>').join('')+pause+'</div>';
  if(hero&&id==='isle')return '<div class="hero-tools"><button class="day">'+ico('moon')+'Night</button>'+pause+'</div>';
  if(hero&&id==='shape')return '<div class="hero-tools"><button class="separate">'+ico('plus')+'Explode view</button>'+pause+'</div>';
  return '<div class="'+(hero?'hero-tools':'adjust')+'">'+pause+'<label>'+param+'<input type="range" min="0" max="100" value="'+value+'" aria-label="'+param+'"></label>'+reset+'</div>';
}
function exhibit(id,hero=false){
  return '<div class="object" data-demo="'+id+'"><div class="stage"><canvas tabindex="0" aria-label="Drag to orbit '+demos[id][1]+', or use the arrow keys"></canvas>'+
    (hero?'':'<button class="zoom" aria-label="Enlarge '+demos[id][1]+'" title="Larger view">'+ico('expand')+'</button>')+'</div>'+controls(id,hero)+'</div>';
}
function card(id,i){
  const [,name,category,,,explanation,lesson]=demos[id];
  return '<article data-group="'+category+'"><div class="eyeline"><span class="number">0'+(i+1)+'</span>'+category+'</div>'+exhibit(id)+
    '<div class="info"><h3>'+name+'</h3><p>'+explanation+'</p><a class="learn" target="_blank" rel="noopener" href="'+home+'#'+lesson+'">Open lesson '+ico('diagonal')+'</a></div></article>';
}
function hero(i){
  const cover=exhibit(covers[i],true);
  const scenes='<button class="explore">Try the scenes '+ico('right')+'</button>';
  const title='<h1>Render <em>Atlas</em></h1>';
  const copy='<p>Explore light, materials and motion through interactive 3D scenes.</p>';
  const hint='<span class="hint">'+ico('orbit')+'Drag to orbit</span>';
  if(i===0)return '<div class="hero">'+cover+'<div class="wrap hero-inner"><div class="kicker">'+ico('logo')+'A field guide to graphics</div>'+title+
    copy+'<div class="actions">'+scenes+atlas('All 345 lessons')+'</div></div>'+hint+'</div>';
  if(i===1)return '<div class="wrap"><div class="edition"><strong>'+ico('logo')+' Graphics &amp; game development</strong><div>'+atlas('Full atlas')+code+'</div></div>'+
    '<div class="hero"><div class="hero-inner">'+title+copy+'<div class="actions">'+scenes+'</div></div>'+
    '<div class="plate">'+cover+hint+'<span class="plate-id">FIG. 01 &nbsp; ASSEMBLY</span></div></div></div>';
  if(i===2)return '<div class="wrap"><div class="edition"><strong>'+ico('logo')+' Render Atlas</strong><div>'+code+atlas('All 345 lessons')+'</div></div>'+
    '<div class="hero"><div class="hero-inner"><h1>Graphics<br>in <em>motion.</em></h1>'+copy+
    '<div class="actions">'+scenes+'</div></div><div class="plate">'+cover+hint+'</div></div></div>';
  return '<div class="hero"><div class="scenery"><div class="clouds"></div><div class="ridges"></div></div><div class="wrap pixel-layout">'+
    '<div class="hero-inner"><div class="kicker">'+ico('gamepad')+'3D playground</div>'+title+copy+
    '<div class="actions">'+scenes+atlas('345 lessons')+'</div></div><div class="plate">'+cover+hint+'</div></div></div>';
}
icons.gamepad='<path d="M6 6H18L21 10V18H17L14 15H10L7 18H3V10L6 6Z"/><path d="M6 11H10M8 9V13M15 10H16M17 12H18"/>';
function build(i){
  if(active)zoomOut();observer.disconnect();visible.clear();
  for(const view of views)dispose(view.world);
  views=[];style=i;
  const name=options[style];
  document.body.className=(document.body.classList.contains('clean')?'clean ':'')+name.toLowerCase();
  document.title=name+' · Render Atlas';
  all('[data-design]').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  const heading=['Selected scenes','Scene index','Explore in 3D','Pick a scene'][i];
  main.innerHTML=hero(i)+'<div class="wrap shelf"><div class="section-head"><h2>'+heading+'</h2><div class="filters">'+
    ['All','Surfaces','Motion','Worlds'].map((s,k)=>'<button data-filter="'+k+'" aria-pressed="'+!k+'">'+s+'</button>').join('')+
    '</div></div><div class="collection">'+lineups[i].map(card).join('')+'</div>'+
    '<footer>'+atlas('Browse all 345 lessons')+code+'</footer></div>';
  scrollTo(0,0);
  all('.object').forEach(node=>{const view=setup(node);views.push(view);observer.observe(node)});
  $('.explore').onclick=()=>$('.shelf').scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
  all('[data-filter]').forEach(btn=>btn.onclick=()=>{
    const k=+btn.dataset.filter;
    all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));
    all('article').forEach(a=>a.hidden=k!==0&&![[],['Materials','Geometry'],['Effects','Animation','Water'],['Water','Lighting','Geometry']][k].includes(a.dataset.group));
  });
  request();
}
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
    const v=views.find(v=>v.node===entry.target);
    if(!v)continue;
    if(entry.isIntersecting){visible.add(v);v.dirty=true}
    else visible.delete(v);
  }
  request();
});
function setup(node){
  const id=node.dataset.demo,canvas=node.querySelector('canvas'),button=node.querySelector('.start');
  const state={time:1.23,value:demos[id][4]/100,yaw:0,tilt:0,on:true};
  const view={node,id,canvas,state,dirty:true,playing:!reduced.matches,last:0,hero:!!node.closest('.hero')};
  const dirty=()=>{view.dirty=true;request()};
  const toggle=()=>{
    button.innerHTML=ico(view.playing?'pause':'play');
    button.title=(view.playing?'Pause':'Play')+' animation';button.setAttribute('aria-label',button.title+' for '+demos[id][1]);
    dirty();
  };
  button.onclick=()=>{view.playing=!view.playing;toggle()};toggle();
  orbit(canvas,state,dirty);
  const input=node.querySelector('input');
  if(input){
    input.oninput=()=>{state.value=+input.value/100;dirty()};
    node.querySelector('.reset').onclick=()=>{
      state.yaw=state.tilt=0;state.time=1.23;input.value=demos[id][4];input.oninput();
    };
  }
  node.querySelectorAll('.finish').forEach(b=>b.onclick=()=>{
    view.world??=demos[id][0]();view.world.finish=+b.dataset.finish;node.querySelectorAll('.finish').forEach(e=>e.setAttribute('aria-pressed',String(e===b)));dirty();
  });
  const day=node.querySelector('.day');
  if(day)day.onclick=()=>{
    const night=document.body.classList.toggle('night');
    day.innerHTML=night?ico('sun')+'Day':ico('moon')+'Night';
    state.value=night?.03:.9;dirty();
  };
  const expand=node.querySelector('.separate');
  if(expand)expand.onclick=()=>{
    const far=state.value<.9;state.value=far?1:.1;
    expand.innerHTML=far?ico('minus')+'Assemble':ico('plus')+'Explode view';dirty();
  };
  const zoom=node.querySelector('.zoom');
  if(zoom)zoom.onclick=()=>active?zoomOut():zoomIn(view);
  return view;
}
function zoomIn(view){
  active=view;
  document.body.classList.add('viewing');view.node.classList.add('enlarged');
  const b=view.node.querySelector('.zoom');
  b.innerHTML=ico('close');b.setAttribute('aria-label','Close larger view');b.title='Close';
  view.dirty=true;request();
}
function zoomOut(){
  const view=active;active=null;
  document.body.classList.remove('viewing');view.node.classList.remove('enlarged');
  const b=view.node.querySelector('.zoom');b.innerHTML=ico('expand');b.setAttribute('aria-label','Enlarge '+demos[view.id][1]);b.title='Larger view';
  for(const other of views)other.dirty=true;request();
}
function request(){if(!frame&&!document.hidden)frame=requestAnimationFrame(paint)}
function paint(now){
  frame=0;
  if(document.hidden)return;
  const shown=active?[active]:[...visible];
  let animate=false;
  for(const view of shown){
    const {canvas,state,node}=view;
    if(view.playing)animate=true;
    if(!view.dirty&&(!view.playing||now-view.last<(view.hero||active?34:52)))continue;
    const {width,height}=canvas.getBoundingClientRect();if(!width||!height)continue;
    const scale=Math.min(devicePixelRatio*1.08,1.85,(active?1600:view.hero?1320:820)/width);
    if(canvas.width!==Math.round(width*scale)||canvas.height!==Math.round(height*scale)){
      canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
    }
    if(!view.world)view.world=demos[view.id][0]();
    if(view.playing)state.time+=Math.min(.085,(now-view.last)/1000);
    view.last=now;view.dirty=false;
    gpu.draw(view.world,canvas,state);
    node.classList.add('ready');
  }
  if(animate)request();
}
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='Escape'){if(active)zoomOut();else if($('.picks').hidden)$('#restore').click()}
  if(/^[1-4]$/.test(e.key))choose(+e.key-1);
});
addEventListener('resize',()=>{for(const view of views)view.dirty=true;request()});
document.addEventListener('visibilitychange',request);
try{gpu=display()}catch{stopAll=true}
if(stopAll)main.innerHTML='<p>These 3D previews need WebGL 2. Open this file in a browser with hardware acceleration enabled.</p>';
else build(index());

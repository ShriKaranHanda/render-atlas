;(async()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const ico=n=>'<svg class="icon" aria-hidden="true"><use href="#i-'+n+'"/></svg>';
const pad=n=>String(n).padStart(2,'0');
$('#sprite').innerHTML='<svg>'+symbols+'</svg>';
for(const e of all('[data-ico]'))e.innerHTML=ico(e.dataset.ico);
const space=window.Atlas3D;
if(space&&!space.active)await space.ready;
const groups=terms.map(([title,...names],c)=>({title,lessons:names.map((name,i)=>{
  const raw=Atlas.groups[c].rows[i],spec=space?.spec(c,i);
  return {c,i,name,id:(c+1)+'-'+(i+1),row:spec?spec.text(raw):raw,spec};
})}));
const flat=groups.flatMap(g=>g.lessons);
// The first suggested comparison should answer a likely question about the topic.
// These use the existing comparison menu and never change the order of the lessons.
const related=[
  ['1-2 1-3','Move the lamp. Does the patch of light follow it or stay on the floor?'],
  ['1-4 1-5','A lightmap stores light on a surface. A probe stores it at a point that moving objects can visit.'],
  ['1-6 1-7','Look at the dots in the room. A grid gives them places to measure. DDGI also updates their readings.'],
  ['1-9 1-10','Look at the walls. Surfels sit on surfaces. Voxels divide space into cubes.'],
  ['1-11 1-12','Narrow the camera view. Can the floor still pick up the red wall’s color?'],
  ['1-28 1-29','One question is whether you can see the lamp. The other is whether the light looks like it came from that lamp.'],
  ['1-34 1-35','Move the sliders. One method groups lights by screen position. The other also considers depth.'],
  ['2-5 2-6','Compare the base of the block with the far end of its shadow. Does the softness change with distance?'],
  ['2-15 2-16 2-17','The shade under the ball stays the same so you can compare how each method checks for objects that block light. Look at the marks near the gold point.'],
  ['2-18 2-19','Compare the thin rays with the wide cones. How much space does each check cover?'],
  ['3-1 3-7','Shrink both camera frames. Which method can still find the gold lamp outside the picture?'],
  ['3-3 3-4','A probe is a place to take a picture. The capture is the picture it keeps.'],
  ['4-11 4-12','Look at the stripes on each ball. Cleaning up one picture gets trickier when the object moves between pictures.'],
  ['5-4 5-9','Turn both sliders up. Which effect actually changes the outside edge?'],
  ['5-7 5-40','A height map shows how high each spot is. A curvature map shows where the shape bends.'],
  ['5-13 5-14','Look at the border between blue and gold. One material can cover another or gradually mix into it.'],
  ['5-23 5-25','Both let light through. Can you also see a clear pattern through the material?'],
  ['5-35 5-36','Compare a stripe projected over flat panels with one fitted around a corner.'],
  ['6-1 6-2','Increase both distances. One method simplifies a single object. The other simplifies a whole group.'],
  ['6-6 6-7','Read the labels above the trees. Where does the tree count come from? How many drawing instructions are sent?'],
  ['6-19 6-20','Look at trees inside the white lines. A wall can hide a tree even when it is in the camera’s field of view.'],
  ['7-2 7-3','Look at the blue across the whole sky, then at the pale glow around the sun.'],
  ['7-5 7-6','One slider moves the top of the mist. The other changes how quickly the mist thins as you climb.'],
  ['8-5 8-10','Look below the waterline. Refraction shows the part of the post underwater. Reflection shows a copy of the part above water.'],
  ['9-2 9-3','The green dots show points that move. The gold marks show where leaves turn.'],
  ['10-14 10-15','Depth of field describes what stays sharp. Bokeh describes how the blurry parts look.'],
  ['10-16 10-17','Watch the stairs behind the moving ball. Does the background blur too?'],
  ['11-1 11-6','Watch the dots. TAA collects them over several pictures. MSAA checks them together in one picture.'],
  ['11-2 11-9','Follow the ship. Reprojection lines up details from an earlier picture. Temporal upscaling uses those details to fill in missing pixels.'],
  ['11-3 11-13','Super resolution adds detail within a picture. Frame generation adds pictures between existing ones.'],
  ['11-4 11-11','FSR 2 needs to know which way the ship moved. Look at the arrows that supply that information.'],
  ['11-5 11-12','A game can draw fewer pixels during a busy scene. Upscaling helps fill the screen again.'],
  ['12-3 12-4','Watch the chest. What moves when the arm alone cannot reach the target?'],
  ['12-6 12-8','Pause and change the speed. The gold box picks one move. The green bars mix nearby moves.'],
  ['13-8 13-9','Fracture decides where the cuts go. Destruction lets the pieces break loose and fall.'],
  ['14-1 14-8','Watch the gold diamond. Compare a brief pause on contact with an immediate burst of sparks.'],
  ['14-5 14-6','Watch when Jump lights up. One press comes a little late, the other a little early.'],
  ['14-13 14-14','Watch just before the ball starts and just after it stops.'],
  ['15-1 15-2','Listen on headphones. Compare a sound traveling side to side with a sound circling your head.'],
  ['16-9 16-10','Which details simply furnish the lookout? Which suggest something happened here?'],
  ['17-5 17-6','Look for the red bars. Reusing work helps on the second visit. Doing it at load time can help on the first.']
].map(([ids,hint])=>({ids:ids.split(' '),hint}));
const pairFor=item=>related.find(group=>group.ids.includes(item.id));
function suggestedTopic(item){
  const ids=pairFor(item)?.ids;
  if(ids)return flat.find(x=>x.id===ids[(ids.indexOf(item.id)+1)%ids.length]);
  const lessons=groups[item.c].lessons;
  return lessons[(item.i+1)%lessons.length];
}
const defaults={'1-40':33,'1-42':85,'2-4':26,'5-9':72,'10-9':83};
const startingValue=item=>item.spec?.value??defaults[item.id]??55;
// In a topic comparison each lesson gets one panel. Use the map, loose tiles
// or separate roof parts when those are the most useful part of the lesson.
const exampleSide=item=>item.spec?1:['5-7','5-29','6-17'].includes(item.id)?0:1;
// For these examples the slider only affects the panel we leave out.
const fixedExample=item=>!item.spec&&['5-7','6-9','6-11','14-7','14-10'].includes(item.id);
const upscaling=item=>item.c===10&&item.i>=1&&item.i<=4;
const aoMethod=item=>item.c===1&&item.i>=14&&item.i<=16;
function comparisonClue(item,other){
  if(item.spec&&other.spec){
    if(upscaling(item)&&upscaling(other))return 'Both show the goal of upscaling a low-resolution picture. These models do not measure the quality of the actual products.';
    if(aoMethod(item)&&aoMethod(other))
      return 'Compare the grain under the orange ball and the dark seams along the steps. Drag either view to rotate both.';
    const group=pairFor(item);
    if(group?.ids.includes(other.id)){
      const cues={
        '4-11':'Cleaning up a single frame smooths noise. Combining frames also requires tracking the moving ball.',
        '5-13':'Paint covers metal on one object. On the other, a wider blend softens the change between materials.',
        '6-6':'The chip stores a tree count. Instancing uses one tree shape over and over.',
        '9-2':'The grass points move as the blades bend. Each leaf rotates around its own pivot.',
        '10-16':'Does the scenery behind the ball blur too?',
        '11-1':'Temporal AA combines samples across frames. MSAA takes several samples in the same frame.',
        '12-6':'Pause and change the speed. The ring picks one move. The bars mix nearby moves.'
      };
      return cues[group.ids[0]]||group.hint;
    }
    return 'Drag either scene to rotate both. Each slider changes just the example above it.';
  }
  if(upscaling(item)&&upscaling(other))return 'Both use the same ship to show how upscaling works. The sliders change the starting resolution. This example cannot show quality differences between products.';
  const group=pairFor(item);
  if(group?.ids.includes(other.id))return group.hint;
  return 'Compare the two pictures. The descriptions below explain what each one shows.';
}
const momentIn=text=>text.match(/\b(\d+(?:\.\d+)?) s\b/);
const renderer={blender:'Blender',three:'Three.js',cpp:'C++'};
const info={
  blender:'Blender Cycles follows rays through the room. Light can bounce off the floor and walls. The plaster has a fine texture.',
  three:'This Three.js scene uses extra lights to imitate bounced light. It uses saved views of the room for reflections.',
  cpp:'This small C++ program traces rays on the computer’s main processor. It simplifies the metals and smooths some of the grain.'
};
const sets={
  gi:['direct','gi','Direct light','Light bounces','Drag the divider across the white knot. In B the red wall and floor bounce warm light into its dark curves.'],
  bounce:['once','gi','One bounce','Up to five bounces','Find the top of the stairs. Each extra bounce lets more light reach around the corner in B.'],
  sun:['sky','gi','Sky only','Sky and sun','Look on the floor in B. Sunlight through the window adds long shadows that all point the same way.'],
  shadow:['hard','soft','Small light','Wide light','Follow the window’s shadow across the floor. The wider light in B gives the shadow a fuzzy edge.'],
  metal:['matte','gi','Pale nonmetal','Polished metal','Look at the middle ball. In B you can pick out the window and the walls in its shiny metal surface.'],
  gloss:['gi','rough','Polished','Rough','Find the window reflected in the middle ball. The clear rectangle in A spreads into a soft patch in B.'],
  noise:['noisy','denoised','Grainy picture','Cleaned picture','Look at the dark wall. B smooths away the speckles. Check the fine grooves below the knot to see how much detail survives.'],
  tone:['standard','gi','Standard','AgX','Look at the brightest parts of the white knot. B shows more shades of white, so it’s easier to see the curves.'],
  film:['standard','filmic','Standard','Filmic','Look at the bright side of the sculpture. In B it fades more gently into white and the whole room looks softer.'],
  focus:['gi','dof','More in focus','Less in focus','Look at the edges of the stairs in B. The steps soften behind the shiny ball, which stays sharp.'],
  ev:['gi','bright','Starting exposure','Brighter by 1.5 stops','The camera brightens the whole picture in B. Even the shadows brighten, but they stay in the same place.']
};
const studies={'1-1':'gi','1-13':'bounce','1-22':'sun','2-11':'shadow','3-7':'metal','3-10':'gloss','4-5':'gi','4-6':'metal','4-7':'shadow','4-10':'gi','4-11':'noise','5-2':'metal','5-27':'gloss','10-2':'tone','10-4':'film','10-5':'tone','10-9':'ev','10-14':'focus'};
const firstStudy=item=>!item.spec&&!['3-7','4-6','4-10','5-2','5-27','10-2','10-9'].includes(item.id)&&studies[item.id];
const standard=['gi','sun','shadow','metal','gloss','bounce'];
const views={gi:'Full lighting',direct:'Direct lighting',once:'Single bounce',sky:'Sky light',hard:'Hard shadows',soft:'Soft shadows',matte:'Pale nonmetal',rough:'Rough metal'};
const narrow=matchMedia('(max-width: 860px)');
const mobile=()=>narrow.matches;
const sidebar=$('#sidebar'),list=$('#list'),query=$('#query'),stage=$('#stage'),studio=$('#studio');
let saved=new Set();try{saved=new Set(JSON.parse(localStorage.getItem('atlasSaved')||'[]'))}catch{}
// Do not show playback controls when the drawing only depends on a parameter.
const fixed={
  0:[0,2,3,9,13,14,15,17,18,19,20,22,23,24,26,27,28,29,30,31,40,41],
  1:[0,1,2,3,4,5,6,7,9,12,13,14,15,16,20],2:[4,5,9],3:[3,7,8,14],
  6:[0,1,2,3,4,5,12,13,14],7:[3,8,10],
  8:[3,5,6,7,8,9,10,11,12,13,14,15],9:[0,1,2,3,4,5,6,8,9,10,13,17,18,20,21,22,24,26],
  10:[5],11:[4],15:[2,3,4,5,6,7,8,10,11,12,14,15,16]
};
function staticScene({c,i,spec}){return spec?!spec.auto:c===4|| (c===5?i!==25:!!fixed[c]?.includes(i))}
let peer=null,animated=true,previousEngine='';
let topic,study,mode='wipe',lib='home',engine='',t=0,u=.55,split=50,compare=false;
let a='blender',b='three',shot='gi',last=0,dirty=true,playing=true,stopSound,timeout;
const canv=all('.pane canvas').map(x=>x.getContext('2d',{alpha:false})),imgs=all('.pane img');
const focusViews=[{},{}],camera={yaw:0,tilt:0,guide:false};
function freeViews(){for(const view of focusViews)space?.release(view)}
for(const ctx of canv)space?.orbit(ctx.canvas,camera,redraw);
const setPlay=v=>{
  if(v)requestLesson();
  playing=v;$('#play').innerHTML=ico(v?'pause':'play');
  $('#play').setAttribute('aria-label',v?'Pause':'Play');
};
function navTo(id){
  if(location.hash!=='#'+id)location.hash=id;
  else route();
}
function move(dir){navTo(flat[(flat.indexOf(topic)+dir+flat.length)%flat.length].id)}
function syncNav(){
  const overlay=mobile()&&document.body.classList.contains('open');
  const visible=mobile()?overlay:!document.body.classList.contains('fold');
  const focused=document.activeElement;
  sidebar.inert=!visible;
  $('main').inert=overlay;
  $('#toggle').setAttribute('aria-expanded',String(visible));
  if(!visible&&sidebar.contains(focused))$('#toggle').focus({preventScroll:true});
  if(overlay&&!sidebar.contains(focused))$('#close').focus({preventScroll:true});
}
function openNav(on){
  if(mobile())document.body.classList.toggle('open',on);
  else document.body.classList.toggle('fold',!on);
  syncNav();
}
narrow.addEventListener('change',()=>{document.body.classList.remove('open');syncNav()});
syncNav();
function showGroup(cat){
  query.value='';lib=cat;openNav(true);renderList(true);
}
function renderList(reset=false){
  const old=list.scrollTop,q=query.value.trim().toLowerCase(),home=lib==='home'&&!q;
  let title='',items;
  if(q){
    const words=q.split(/\s+/);
    const found=[],examples=[];
    for(const item of flat){
      const title=(item.name+' '+groups[item.c].title).toLowerCase();
      if(words.every(w=>title.includes(w)))found.push(item);
      else if(words.every(w=>(title+' '+item.row[0].toLowerCase()).includes(w)))examples.push(item);
    }
    items=found.concat(examples);
    title=items.length+(items.length===1?' result':' results');
  }else if(home)title='Categories';
  else if(lib==='saved'){items=flat.filter(x=>saved.has(x.id));title='Saved topics'}
  else{items=groups[lib].lessons;title=groups[lib].title}
  $('#listhead').innerHTML=home||q?'<span>'+title+'</span><small>'+(home?groups.length:'')+'</small>':'<button>'+ico('arrow-left')+title+'</button>';
  if($('#listhead button'))$('#listhead button').onclick=()=>showGroup('home');
  $('#savedN').textContent=saved.size;
  $('#saved').classList.toggle('selected',lib==='saved'&&!q);
  list.classList.toggle('topics',!home);
  list.innerHTML=home?groups.map((g,k)=>'<button data-cat="'+k+'" class="'+(topic.c===k&&!compare?'current':'')+'">'+ico(categoryIcons[k])+'<span>'+g.title+'</span><small>'+g.lessons.length+'</small></button>').join(''):
    items.map(item=>'<button data-id="'+item.id+'" class="'+(topic===item&&!compare?'current':'')+'"><small>'+pad(item.i+1)+'</small><span>'+item.name+(q||lib==='saved'?'<em>'+groups[item.c].title+'</em>':'')+'</span></button>').join('')||
    '<p class="empty">'+(q?'No matches. Try a shorter term.':'Use the bookmark button to save a lesson here.')+'</p>';
  list.scrollTop=reset?0:old;
  if(!q&&!home&&$('#list .current'))$('#list .current').scrollIntoView({block:'nearest'});
}
list.onclick=e=>{
  const el=e.target.closest('button');if(!el)return;
  if(el.dataset.cat!=null){
    lib=+el.dataset.cat;renderList(true);navTo(groups[lib].lessons[0].id);
    if(mobile())openNav(true);
  }else{if(query.value){query.value='';lib=flat.find(o=>o.id===el.dataset.id).c}navTo(el.dataset.id);if(mobile())openNav(false)}
};
$('#library').onclick=()=>showGroup('home');
$('#saved').onclick=()=>showGroup('saved');
$('#close').onclick=$('#veil').onclick=()=>openNav(false);
$('#toggle').onclick=()=>openNav(mobile()?!document.body.classList.contains('open'):document.body.classList.contains('fold'));
$('#crumb').onclick=()=>showGroup(topic.c);
$('#logo').onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();lib='home';query.value='';if(mobile())openNav(false);
  gallery.reset();navTo('all');
};
$('#backAtlas').onclick=()=>gallery.back(topic);
query.oninput=()=>renderList(true);
query.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('#list button')?.click()}
  if(e.key==='Escape'){
    e.preventDefault();query.value='';renderList(true);
    if(mobile())openNav(false);else query.blur();
  }
};
$('#engines').onclick=()=>{navTo('engines');if(mobile())openNav(false)};
$('#prev').onclick=()=>move(-1);$('#next').onclick=()=>move(1);
$('#random').onclick=()=>move(1+Math.floor(Math.random()*(flat.length-1)));
function bookmark(item){
  if(saved.has(item.id))saved.delete(item.id);else saved.add(item.id);
  try{localStorage.setItem('atlasSaved',JSON.stringify([...saved]))}catch{}
  if(!gallery.active){updateMark();renderList()}
}
$('#mark').onclick=()=>bookmark(topic);
function updateMark(){
  $('#mark').classList.toggle('selected',saved.has(topic.id));
  $('#mark').title=saved.has(topic.id)?'Remove from saved':'Save topic';$('#mark').setAttribute('aria-label',$('#mark').title)
}
$('#help').onclick=()=>{stop();$('#how').showModal()};$('#dismiss').onclick=()=>$('#how').close();
// The main bundle registers the courtyard. Allow retrying a failed network load.
$('#closeLive').onclick=()=>$('#explore').close();
async function openLive(btn,label){
  stop();
  if(!window.openCourtyard){
    if(btn.getAttribute('aria-busy')==='true')return;
    btn.setAttribute('aria-busy','true');label.textContent='Loading 3D…';
    try{
      await new Promise((resolve,reject)=>{
        const script=document.createElement('script');
        const original=document.querySelector('script[src*="assets/live.js"]');
        if(original?.type)script.type=original.type;
        script.src=original?.src||Atlas.assetRoot+'live.js';
        script.onload=resolve;script.onerror=reject;
        document.head.append(script);
      });
      if(!window.openCourtyard)throw Error('Live module unavailable');
    }catch{
      label.textContent='Retry live 3D scene';
      return;
    }finally{btn.removeAttribute('aria-busy')}
    label.textContent='Live 3D scene';
  }
  window.openCourtyard();
}
$('#openLive').onclick=()=>openLive($('#openLive'),$('#liveText'));
const modeList={wipe:['split','Slider'],pair:['columns-2','Side by side'],a:['','A'],b:['','B']};
$('#modes').innerHTML=Object.entries(modeList).map(([id,[icon,label]])=>'<button data-mode="'+id+'" title="'+label+'" aria-label="'+label+'">'+(icon?ico(icon):'')+'<span>'+label+'</span></button>').join('');
$('#modes').onclick=e=>{let m=e.target.closest('button')?.dataset.mode;if(m)setMode(m)};
function setMode(m){
  mode=m;stage.className=m;redraw();
  all('[data-mode]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.mode===m));
  const orbit=topic?.spec&&!compare&&!engine&&m!=='wipe';
  stage.classList.toggle('orbitable',!!orbit);
  canv.forEach(({canvas},j)=>{canvas.tabIndex=orbit?0:-1;canvas.setAttribute('aria-label','Rotate '+(j?'B':'A')+' with arrow keys. Home resets the view.')});
  $('#tip').textContent=m==='wipe'?'Drag the divider to compare':orbit?'Drag to orbit · Double-click to reset':m==='pair'?'Same camera, two views':'Showing '+m.toUpperCase()+' only';
}
function setSplit(value){
  split=Math.min(100,Math.max(0,value));
  stage.style.setProperty('--split',split+'%');$('#grip').setAttribute('aria-valuenow',Math.round(split))
}
function resetSplit(){
  // Start over the white knot when that is the object the clue points to.
  setSplit(engine&&['gi','tone','film'].includes(study)?28:50);
}
function drag(e){const box=stage.getBoundingClientRect();setSplit(100*(e.clientX-box.left)/box.width)}
stage.onpointerdown=e=>{if(mode==='wipe'&&!e.target.closest('.scene-status')){stage.setPointerCapture(e.pointerId);drag(e)}};
stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId))drag(e)};
$('#grip').onkeydown=e=>{if(e.key.startsWith('Arrow')){e.stopPropagation();e.preventDefault();setSplit(split+(['ArrowRight','ArrowUp'].includes(e.key)?3:-3))}};
async function full(){
  if(document.fullscreenElement)return document.exitFullscreen();
  if(studio.classList.contains('expanded')){studio.classList.remove('expanded');return}
  try{await studio.requestFullscreen()}catch{studio.classList.add('expanded')}
}
$('#full').onclick=full;
document.onfullscreenchange=()=>{$('#full').innerHTML=ico(document.fullscreenElement?'minimize':'maximize')};
$('#play').onclick=()=>{if(playing)stop();setPlay(!playing)};
function pauseAt(seconds){
  stop();setPlay(false);t=seconds;redraw();
}
$('#time').oninput=e=>pauseAt(+e.target.value);
// Make brief events easy to catch without hunting for a frame on the timeline.
function showClue(text){
  const clue=$('#watch');
  clue.textContent=text;
  if(!animated||peer)return;
  const at=momentIn(text);
  if(!at)return;
  const button=document.createElement('button');
  button.type='button';
  button.className='moment';
  button.textContent=at[0];
  button.title='Pause both views at '+at[1]+' seconds';
  button.setAttribute('aria-label',button.title);
  button.onclick=()=>pauseAt(+at[1]);
  clue.replaceChildren(text.slice(0,at.index),button,text.slice(at.index+at[0].length));
}
$('#strength').oninput=e=>{u=+e.target.value/100;redraw()};
const startingTime=()=>compare?0:Number(momentIn(topic.row[1])?.[1]||topic.spec?.start||0);
function resetExample(){
  camera.yaw=camera.tilt=0;
  $('#strength').value=startingValue(topic);u=startingValue(topic)/100;
  if(peer)$('#peerStrength').value=startingValue(peer);
  t=startingTime();
  redraw();resetSplit();
}
$('#reset').onclick=()=>{stop();resetExample()};
function stop(){
  clearTimeout(timeout);stopSound?.();stopSound=null;
  all('#listen button').forEach(el=>{el.classList.remove('selected');el.firstElementChild.innerHTML=ico('play')})
}
function audio(){
  $('#listen').innerHTML=topic.c===14&&!compare?[2,3].map((k,j)=>'<button data-play="'+j+'"><span>'+ico('play')+'</span>'+String.fromCharCode(65+j)+' · '+(peer?(j?peer:topic).row[3]:topic.row[k])+'</button>').join('')+'<small>4 s each · Try headphones</small>':'';
  for(const btn of all('#listen button'))btn.onclick=()=>{
    const active=btn.classList.contains('selected');stop();if(active)return;
    t=0;redraw();setPlay(true);btn.classList.add('selected');btn.firstElementChild.innerHTML=ico('square');
    const second=!!+btn.dataset.play;
    try{
      stopSound=window.playExample(peer&&second?peer.i:topic.i,!!peer||second,peer&&second?$('#peerStrength').value/100:u);
      timeout=setTimeout(stop,4050);
    }catch{
      stop();
      $('#listen small').textContent='Audio is unavailable in this browser. You can still follow the diagram.';
    }
  }
}
function select(id,label,options,value){
  return '<label>'+label+'<select id="'+id+'">'+Object.entries(options).map(([k,name])=>'<option value="'+k+'" '+(k===value?'selected':'')+'>'+name+'</option>').join('')+'</select></label>'
}
function comparison(){
  $('#choices').innerHTML=select('scene','Scene',views,shot)+select('first','A',renderer,a)+select('second','B',renderer,b);
  $('#scene').onchange=e=>{shot=e.target.value;show()};
  $('#first').onchange=e=>{if(b===e.target.value)b=a;a=e.target.value;show()};
  $('#second').onchange=e=>{if(a===e.target.value)a=b;b=e.target.value;show()};
}
function changePeer(item){
  stop();if(!peer)previousEngine=engine;peer=item;
  camera.guide=false;
  engine=peer?'':previousEngine;
  t=startingTime();setMode(peer||!engine?'pair':'wipe');resetSplit();show();audio();
}
function topicChoice(){
  const choices=Object.fromEntries(groups[topic.c].lessons.filter(x=>x!==topic).map(o=>[o.id,o.name]));
  $('#choices').innerHTML=select('other','Compare with',choices,peer.id)+'<button id="backPair">'+ico('x')+'End comparison</button>';
  $('#other').onchange=e=>changePeer(flat.find(x=>x.id===e.target.value));
  $('#backPair').onclick=()=>changePeer(null);
}
function enginesFor(topic){
  const study=studies[topic.id];
  return study?(topic.id==='4-10'?['blender','cpp']:standard.includes(study)?['blender','three','cpp']:['blender']):[];
}
function photoStudy(topic,engine){
  const study=studies[topic.id],s=sets[study];
  let paths,labels,watch,note;
  paths=s.slice(0,2).map(v=>engine+'-'+v);labels=s.slice(2,4);watch=s[4];note=info[engine];
  if(engine==='three'&&(study==='gi'||study==='bounce')){
    labels=study==='gi'?['No warm light','Warm light added']:['Less warm light','More warm light'];
    watch='Look at the steps in B. This Three.js scene uses extra warm lights to imitate the color that bounces off the walls.';
  }
  if(engine==='three'&&study==='shadow'){
    labels=['Sharp edge','Soft edge'];
    watch='Look at the shadows crossing the floor. This Three.js scene softens their edges by mixing nearby shadow readings.';
  }
  if(engine==='three'&&study==='sun')labels=['Sky light','Sky and sun'];
  if(topic.id==='4-10')watch='Both pictures use path tracing. In B, longer paths pick up more warm color from the walls. Look under the knot.';
  if(['3-7','4-6'].includes(topic.id)){
    watch=engine==='three'?'Find the window in the metal ball. Three.js uses a saved view of the room for this reflection.':
      'In B the ball is metal. Look for the window in its surface. Rays bounce off the ball to find what it reflects.';
  }
  return {paths,labels,watch,note};
}
function show(){
  if(compare||engine)freeViews();
  if(!peer)space?.release(focusViews[1]);
  const still=compare||engine!=='', s=sets[study];
  Atlas.waitForScene(stage,!still&&topic.spec&&!topic.spec.make?space.prepare(topic.c):null,redraw);
  if(!compare)$('#def').textContent=peer?comparisonClue(topic,peer):topic.row[0];
  $('#adjust').classList.toggle('no-slider',!!peer&&fixedExample(topic));
  studio.classList.toggle('still',still);studio.classList.toggle('lab',compare);
  animated=!still&&(!staticScene(topic)||(peer&&!staticScene(peer)));
  studio.classList.toggle('fixed',!still&&!animated);
  if(peer)topicChoice();else if(compare)comparison();else $('#choices').innerHTML='';
  let labels=topic.row.slice(2,4),watch=topic.row[1],paths=[],note='';
  if(peer){
    labels=[topic,peer].map(item=>item.row[2+exampleSide(item)]);
    watch='';
    $('#tabs').innerHTML='<strong>'+ico('orbit')+(topic.spec?'Two 3D scenes':'Two illustrations')+'</strong>';
    $('#adjust span').textContent='A · '+(topic.row[4]||'Intensity');
    note=topic.spec?'Each scene shows its own lesson. Both use a shared clock and camera controls.':'Each picture shows the example from its own lesson. If both are moving, they use the same clock.';
  }else if(compare){
    paths=[a+'-'+shot,b+'-'+shot];labels=[renderer[a],renderer[b]];
    const tips={
      gi:'Compare the color under the knot and on the stairs. Blender and C++ bounce light. Three.js imitates that glow with extra lights.',
      rough:'Find the bright patch on the metal ball. How much of the window can you still make out in each version?',
      sky:'With the sun off, look at the corners and the steps. Which areas still pick up light from the sky?',
      soft:'Look at the soft shadow on the floor. Blender and C++ use a wider sun. Three.js blurs the shadow edge.',
      hard:'Look closely at the thin shadow lines on the floor. Compare how sharply each picture draws their edges.',
      direct:'Look at the cool shadows and the bright window reflected in the ball. The warm glow from the walls is missing.',
      once:'Look at the wall beside the stairs. Blender and C++ allow one bounce. Three.js uses a weaker warm light to imitate it.',
      matte:'Compare the bright patch on the pale ball. The C++ example leaves shiny reflections off nonmetal surfaces.'
    };
    watch=tips[shot];note=info[a]+' '+info[b];
    $('#tabs').innerHTML='<strong>Courtyard</strong>';
  }else{
    const available=enginesFor(topic);
    $('#tabs').innerHTML=available.length?(topic.spec?['',...available]:[...available,'']).map(k=>'<button data-engine="'+k+'" aria-pressed="'+(engine===k)+'">'+(k?'<i class="'+k+'"></i>':ico('orbit'))+(renderer[k]||(topic.spec?'Live 3D':'Illustration'))+'</button>').join(''):'<strong>'+ico('orbit')+(topic.spec?'Interactive 3D':'Interactive illustration')+'</strong>';
    if(still){
      ({paths,labels,watch,note}=photoStudy(topic,engine));
    }else{
      $('#adjust span').textContent=topic.row[4];
      if(topic.spec)note=topic.spec.note||'This live Three.js scene demonstrates the idea with a simplified model.';
      else if(topic.c===16)note='The timings and amounts of work are examples. They aren’t measurements of your computer.';
      if(!topic.spec&&topic.c===10)note=upscaling(topic)?
        'The upscaling lessons share one illustration. B draws the ship with more pixels to show the goal. These pictures cannot tell you which tool works best.':
        'The ship and the magnified wing use simplified examples of how a game draws individual pixels or whole pictures.';
      if(!topic.spec&&topic.c===1&&topic.i>=14&&topic.i<=16)note='All three examples use the same contact shade. The marks by the gold point show different ways of checking the scene. The slider changes the checks in the diagram.';
      if(!topic.spec&&topic.id==='4-1')note='The moving dots illustrate the idea. Their speeds are illustrative and don’t measure real hardware.';
    }
  }
  all('.pane label').forEach((e,j)=>{e.innerHTML='<b>'+('AB'[j])+'</b>'+labels[j]});
  if(still)imgs.forEach((e,j)=>{e.src=Atlas.src(paths[j]);e.alt=labels[j]+' courtyard render'});
  $('#credit').textContent=compare?'Same camera and objects':({blender:'Blender · Cycles',three:'Three.js · WebGL',cpp:'C++ · CPU path tracer'})[engine]||'';
  // Keep the clue next to the picture, even on a short laptop screen.
  if(still)$('#controls').prepend($('#guide'));
  else studio.after($('#guide'));
  showClue(watch);
  $('#guide h2').textContent=peer?'Compare the two concepts':!compare&&topic.c===14?'What to listen for':'What to look for';
  $('#bAdjust')?.remove();
  if(peer){
    $('#watch').innerHTML=[topic,peer].map((o,j)=>'<span><strong>'+('AB'[j])+' · '+o.name+'</strong> '+o.row[0]+'</span>').join('');
    $('#controls').insertAdjacentHTML('beforeend','<label id="bAdjust">B · '+(peer.row[4]||'Intensity')+'<input id="peerStrength" type="range" min="0" max="100" value="55"></label>');
    $('#peerStrength').value=startingValue(peer);
    $('#bAdjust').hidden=fixedExample(peer);
    $('#peerStrength').oninput=redraw;
  }
  $('#strength').setAttribute('aria-label',$('#adjust span').textContent);
  $('#detail').innerHTML=note?'<details><summary>How this view was made</summary><p>'+note+'</p></details>':'';
  if(!compare&&!engine&&topic.spec&&aoMethod(topic)&&(!peer||aoMethod(peer))){
    const guideName=peer?'Sample guides':['Sample dots','Horizon checks','Angle slices'][topic.i-14];
    $('#detail').innerHTML+='<button id="compareAO">Compare all three '+ico('arrow-right')+'</button>';
    $('#detail').innerHTML+='<button id="sampleGuide" aria-pressed="'+camera.guide+'">'+ico('eye')+guideName+'</button>';
  }
  if(!compare&&!peer){
    $('#detail').innerHTML+='<button id="topicsCompare">'+ico('columns-2')+'Compare topics</button>';
    $('#topicsCompare').onclick=()=>changePeer(suggestedTopic(topic));
  }
  if(study&&!compare&&!peer)$('#detail').innerHTML+='<button id="cross">'+ico('layers-3')+'Compare engines'+ico('arrow-right')+'</button>';
  if($('#compareAO'))$('#compareAO').onclick=()=>navTo('occlusion');
  if($('#sampleGuide'))$('#sampleGuide').onclick=()=>{camera.guide=!camera.guide;$('#sampleGuide').setAttribute('aria-pressed',String(camera.guide));redraw()};
  if($('#cross'))$('#cross').onclick=()=>{shot=standard.includes(study)?s[1]:'gi';a=engine||'blender';b=a==='three'?'cpp':'three';navTo('engines')};
  redraw();
}
$('#tabs').onclick=e=>{
  const el=e.target.closest('[data-engine]');if(!el)return;
  engine=el.dataset.engine;setMode(engine?'wipe':'pair');resetSplit();show()
};
const gallery=Atlas.library({groups,flat,saved,bookmark,openLive,ico,pad,studies,renderer,photoStudy,enginesFor,firstStudy,staticScene,startingValue,momentIn,navTo});
history.scrollRestoration='manual';
function route(){
  stop();freeViews();camera.guide=false;
  peer=null;const id=location.hash.slice(1);
  if(!id||id==='all'||id==='occlusion'||/^section-\d+$/.test(id)){
    compare=false;
    stage.querySelector('.scene-status')?.remove();
    $('#lessonViewer').hidden=true;
    document.body.classList.remove('open','comparing');
    gallery.show(id);return;
  }
  gallery.hide();$('#lessonViewer').hidden=false;syncNav();
  compare=id==='engines';
  if(!compare)topic=flat.find(item=>item.id===id)||flat[0];
  topic=topic||flat[0];study=compare?null:studies[topic.id];
  engine=firstStudy(topic)&&study?'blender':'';
  const g=groups[topic.c];
  if(typeof lib==='number')lib=topic.c;
  document.body.classList.toggle('comparing',compare);
  const title=compare?'Compare engines':topic.name;
  $('h1').textContent=title;document.title=title+' · Render Atlas';
  $('#def').textContent=compare?'Three programs drew the same courtyard from the same spot. Pick a scene, then compare any two pictures.':topic.row[0];
  $('#crumb').innerHTML=compare?ico('arrow-left')+'Back to lessons':'<strong>'+g.title+'</strong>'+ico('chevron-right')+'<span>'+pad(topic.i+1)+' of '+pad(g.lessons.length)+'</span>'+ico('chevron-down');
  $('#crumb').onclick=()=>compare?(gallery.fromEngines?gallery.back(topic):navTo(topic.id)):showGroup(topic.c);
  $('#foot').innerHTML=compare?'':'<button>'+ico('arrow-right')+'Next topic <strong>'+flat[(flat.indexOf(topic)+1)%flat.length].name+'</strong></button>';
  if($('#foot button'))$('#foot button').onclick=()=>move(1);
  setPlay(!matchMedia('(prefers-reduced-motion: reduce)').matches);
  resetExample();setMode(engine?'wipe':'pair');updateMark();renderList();show();audio();
  window.scrollTo(0,0);
}
// An open gallery, paused lesson or still image needs no background loop.
// User input and context restoration each request a single fresh frame.
const courtyard=$('#explore');
let pending=0;
function requestLesson(){
  if(!pending&&!gallery.active&&!document.hidden&&!courtyard.open)pending=requestAnimationFrame(frame);
}
function redraw(){
  dirty=true;requestLesson();
}
function frame(now){
  pending=0;
  if(gallery.active||document.hidden||courtyard.open)return;
  if(!engine&&!compare&&topic.spec&&!topic.spec.make)return;
  const running=animated&&playing&&!engine&&!compare;
  if(running)requestLesson();
  const dt=(now-last)/1000;
  if(!dirty&&(!running||dt<.032))return;
  if(!engine&&!compare){
    if(animated&&playing&&!dirty)t=(t+Math.min(.1,dt))%12;
    $('#time').value=t;$('#seconds').textContent=t.toFixed(playing?1:2).replace(/(\.\d)0$/,'$1')+'s';
    for(let j=0;j<2;j++){
      if((mode==='a'&&j)||(mode==='b'&&!j))continue;
      const c=canv[j];
      const o=(peer&&j)?peer:topic;
      if(o.spec){
        // A/B share one model, projection and camera. Different topics have
        // independent worlds so both sets of controls remain live.
        space.draw(focusViews[peer?j:0],o,c.canvas,peer?!!exampleSide(o):!!j,t,peer&&j?$('#peerStrength').value/100:u,camera);
        continue;
      }
      c.save();c.clearRect(0,0,960,540);
      try{Atlas.groups[o.c].draw(c,o.i,peer?!!exampleSide(o):!!j,t,peer&&j?$('#peerStrength').value/100:u)}finally{c.restore()}
    }
  }
  dirty=false;last=now;
}
document.addEventListener('keydown',e=>{
  if(gallery.active)return;
  if(e.target.matches('input,select,textarea,canvas')||e.metaKey||e.ctrlKey||e.altKey||$('#how').open||$('#explore').open)return;
  if(e.key==='/'){e.preventDefault();openNav(true);query.focus();query.select()}
  if(e.key==='Escape'){if(mobile())openNav(false);studio.classList.remove('expanded')}
  if($('main').inert)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft')move(e.key==='ArrowRight'?1:-1);
  if(e.key===' '&&animated&&!e.target.closest('button,summary,a')){e.preventDefault();$('#play').click()}
  if(e.key.toLowerCase()==='f')full();
});
Atlas.invalidate=()=>{redraw();gallery.invalidate()};
document.addEventListener('atlas3drestored',()=>{redraw();gallery.invalidate(true)});
document.addEventListener('visibilitychange',requestLesson);
courtyard.addEventListener('close',requestLesson);
window.addEventListener('hashchange',route);
route();
})();

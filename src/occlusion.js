// Matched C++ desk renders and local illustrations of moving and directional occlusion.
;(()=>{
const methods={off:'AO off',ssao:'SSAO',hbao:'HBAO',gtao:'GTAO',plus:'HBAO+ style',rtao:'Ray-traced AO'};
const backends={
  off:'AO off',blender:'Blender · Cycles AO','three-ssao':'Three.js · SSAO','three-gtao':'Three.js · GTAO',
  rtao:'C++ · Ray-traced AO',ssao:'C++ · SSAO',hbao:'C++ · HBAO',gtao:'C++ · GTAO'
};
const engineInfo='Blender Cycles used its Ambient Occlusion node. Three.js used SSAOPass with its blur and GTAOPass with its denoiser. The C++ renderer evaluated samples and rays directly. All used the same meshes, camera and nominal 36 cm radius. Each supplied its own AO mask to one shared lighting pass in C++. Filtering, attenuation and sampling differ, so this comparison depends on the settings.';
const engineCues={
 Desk:'Compare the shadow under the radio. Blender and the C++ ray tracer see the whole cabinet. Three.js uses the surfaces visible to the camera, which changes how the shadow fades.',
 Keys:'In these settings the two ray tests darken the seams more strongly. Switch to Side by side to compare the Three.js and C++ versions of the same technique.',
 Radio:'Look under the radio, especially at the front feet. The ray tests include the underside. Screen-space passes estimate that recess from the visible depth.',
 Books:'The fine gaps underneath the covers stay distinct in the two ray tests. The screen-space estimates have less information about the undersides.',
 Plant:'Compare the dark pockets between leaves. The two 3D methods can see hidden leaves and the image-based methods work from the front surfaces.',
 Mug:'Look at the soft patch below the handle. The assumptions about hidden surfaces and filtering change how wide that patch becomes.'
};
const names={13:'gtao',14:'ssao',15:'plus',16:'gtao',17:'rtao',22:'hbao'};
const crops={
  Desk:[.5,.5,1],Keys:[.58,.81,2.8],Mug:[.464,.572,2.5],Radio:[.803,.539,2.65],Books:[.222,.55,2.67],Plant:[.48,.245,2.8]
};
const notes={
  blender:'Cycles samples the 3D scene. The recess under the radio darkens even where the bottom panel is hidden.',
  'three-ssao':'Three.js estimates occlusion from depth samples, then blurs the result. Look for the soft band under the radio.',
  'three-gtao':'Three.js integrates visible arcs and denoises the estimate. Find the fine lines around the keys and radio grille.',
  off:'With AO off, the feet seem to float above the desk. The soft shadow from the main light is still there.',
  ssao:'SSAO adds a broad shadow under the radio and a soft patch behind the mug handle. Look for the slight mottling in that patch.',
  hbao:'HBAO separates the keys and darkens the radio grille. Look at the thin dark line where the keyboard meets the desk.',
  gtao:'GTAO gives the mug handle a tighter shadow than SSAO here. Compare the spaces under the handle and between the keys.',
  plus:'The HBAO+ approximation gives a light contact line under the keyboard. Compare its softer key gaps with HBAO.',
  rtao:'Ray-traced AO picks up surfaces hidden from the camera. Look for the richer shading inside the cup and among the leaves.'
};
const white='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="16" height="9"><rect width="16" height="9" fill="white"/></svg>');
Atlas.desk={names,methods,crops,notes,backends,engineInfo,engineCues,
  image(id,mask){return mask&&id==='off'?white:Atlas.src((mask?'ao-':'desk-')+id)},
  about:'These C++ studies use one desk, camera, light and 36 cm sampling radius. SSAO tests 16 points. HBAO and GTAO each check up to 96 depths in 12 directions. GTAO also weights the visible angles by surface orientation. These counts describe this implementation. Actual frame times depend on hardware and settings. HBAO+ style is an independent 8-direction approximation. Ray-traced AO uses 48 rays per pixel. Settings and filtering affect the differences you see.'
};
const rows=Array(23).fill(null);
for(const [i,name] of Object.entries(names)){
  rows[i]=[i==13?'Look under the radio and between the keys. Without ambient occlusion, objects can seem to float and narrow gaps lose depth.':notes[name],'AO off',methods[name],'Strength',true,Atlas.desk.about];
}
rows[18]=['The crate at the left edge moves out of frame. The shadow from a 3D scene still reaches the floor, while the screen-only estimate loses it.','Screen only','3D distance field','Camera travel',false,'Illustration of the visibility tradeoff. The moving crate stands in for geometry beyond the edge of the screen.'];
rows[19]=['Follow the orange ball. The baked dark patch stays behind when the ball rolls, which makes the ball appear to float.','Updated contact','Baked contact','Travel',false];
rows[20]=['Look at the metal ball near the shelf. A bright reflection in a sheltered area makes the ball look self-lit. Blocking that part of the reflection anchors it.','Full reflection','Occluded reflection','Occlusion',true];
rows[21]=['Look across the grooves in this ceramic panel. Grazing light leaves dark slivers behind the raised ridges, giving them a sharper profile.','Even grooves','Tiny shadows','Ridge height',true];
function grad(c,x,y,X,Y,...cols){
 const g=c.createLinearGradient(x,y,X,Y);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g;
}
function fill(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function shadow(c,x,y,w,h,a){
 c.save();c.translate(x,y);c.scale(w,h);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(9,14,29,'+a+')');g.addColorStop(1,'#18102100');fill(c,-1,-1,2,2,g);c.restore()
}
function sphere(c,x,y,r,metal,occlusion){
 c.save();c.translate(x,y);c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.clip();
 let g=c.createRadialGradient(-.37*r,-.5*r,1,0,0,r);
 ['#fff0c7','#ff9e49','#df5824','#873526','#532434'].forEach((col,i)=>g.addColorStop(i/4,col));
 if(metal)g=grad(c,0,-r,0,r,'#303041','#b2d3eb','#fffae8','#4b4d62','#1d2031','#dab491','#f8d8a4','#554a42');
 fill(c,-r,-r,2*r,2*r,g);
 if(metal){
   for(let j=0;j<4;j++){
     c.save();c.rotate(-.28);fill(c,-r*.73+j*.35*r,-.71*r,.3*r,.46*r,'#fffee6d9');c.restore()
   }
   shadow(c,-.36*r,-.52*r,r*1.7,r*1.35,occlusion);
 }
 shadow(c,0,r,1.04*r,.35*r,.6);c.restore()
}
function practical(c,i,on,t,u){
 if(names[i]){
    const a=Atlas.photo('desk-off'),b=Atlas.photo('desk-'+names[i]);
    if(a.naturalWidth)c.drawImage(a,0,0,960,540);
    if(b.naturalWidth&&on){c.globalAlpha=Math.min(1,u*1.7);c.drawImage(b,0,0,960,540)}
    return;
 }
 if(i===21){
   c.translate(480,270);c.rotate(-.32);
   for(let j=-21;j<=21;j++){
     const x=j*33;
     fill(c,x,-510,33,1060,grad(c,x,0,x+33,0,'#e8b696','#fbd3ab','#c47a5a','#975b46'));
     if(on)fill(c,x,-510,4+21*u,1060,grad(c,x,0,x+4+21*u,0,'#251b2ae3','#32172b80','#33233200'));
   }
   shadow(c,450,320,650,690,.54);return
 }
 fill(c,0,0,960,540,grad(c,0,0,0,335,'#34465e','#7193a3','#afbac0'));
 fill(c,0,329,960,211,grad(c,0,329,0,540,'#b19e8b','#edccab'));
 shadow(c,485,330,970,61,.26);
 const phase=Math.sin(t*Math.PI/3);
 if(i===18){
   const x=120+phase*(170+u*325);
   if(on||x>-126)shadow(c,x+45,415,335,52,.78);
   fill(c,x-124,152,248,260,grad(c,x-124,0,x+124,0,'#c5714d','#e79d6d'));
   for(let y of [162,373])fill(c,x-120,y,239,30,'#804835');
   for(let j=0;j<3;j++)fill(c,x-112+75*j,191,4,183,'#9c583f');
   shadow(c,755,395,181,45,.6);sphere(c,755,283,112);return
 }
 if(i===20){
   fill(c,0,0,332,452,'#293949');fill(c,286,0,562,103,grad(c,0,0,0,103,'#bd8963','#61412f'));
   shadow(c,473,443,251,50,.75);sphere(c,479,278,166,true,on?.5+.5*u:0);return
 }
 const x=480+phase*(123+216*u);
 shadow(c,on?480:x,425,171,37,.76);sphere(c,x,315,110);
}
Atlas.practice(1,rows,practical);
})();

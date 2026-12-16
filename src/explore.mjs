import * as THREE from 'three';
import {geometry} from '../engines/geometry.mjs';
import {setup} from '../engines/webgl.mjs';
const dialog=document.querySelector('#explore');
const find=id=>dialog.querySelector('#'+id);
const values={sunAngle:['Sun height',.15,1.4,.57],fill:['Warm fill',0,1.5,1],softness:['Shadow filter',.1,24,3],metal:['Metalness',0,1,1],roughness:['Roughness',.02,1,.075],fov:['Field of view',20,36,28]};
let world,pan=0,tilt=0,drag,queued=false,stale=true;
const frame=find('viewport');
const input=name=>+find(name).value;
for(const [id,[label,min,max,value]] of Object.entries(values)){
  find('tweaks').insertAdjacentHTML('beforeend','<label>'+label+'<input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step=".005" value="'+value+'"></label>');
  find(id).oninput=()=>render(id!=='fov')
}
function render(recapture=false){
  stale=stale||recapture;
  if(queued||!world)return;
  queued=true;
  requestAnimationFrame(()=>{
    queued=false;
    if(!dialog.open)return;
    const {r,scene,camera,materials,sun,ambient,bounce,capture}=world;
    camera.position.set(.08+7.3*Math.sin(pan),1.78+tilt,7.3*Math.cos(pan));
    camera.lookAt(0,1.28,0);camera.fov=input('fov');camera.updateProjectionMatrix();
    ambient.intensity=input('fill')*1.5;bounce.intensity=input('fill')*4;
    sun.position.set(-1,input('sunAngle'),.73).normalize().multiplyScalar(12);
    sun.shadow.radius=input('softness');
    materials[3].roughness=input('roughness');materials[3].metalness=input('metal');
    if(stale){capture();stale=false}
    r.render(scene,camera)
  })
}
find('restore').onclick=()=>{
  for(const [name,[,,v]] of Object.entries(values))find(name).value=v;
  tilt=pan=0;render(true)
};
frame.onpointerdown=e=>{frame.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,pan,tilt]};
frame.onpointermove=e=>{
  if(!drag||!frame.hasPointerCapture(e.pointerId))return;
  pan=THREE.MathUtils.clamp(drag[2]-(e.clientX-drag[0])/frame.clientWidth,-.39,.39);
  tilt=THREE.MathUtils.clamp(drag[3]+(e.clientY-drag[1])/frame.clientHeight*3,-1.1,1.9);
  render()
};
frame.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return;
  e.preventDefault();e.stopPropagation();
  pan=THREE.MathUtils.clamp(pan+({ArrowLeft:.04,ArrowRight:-.04}[e.key]||0),-.39,.39);
  tilt=THREE.MathUtils.clamp(tilt+({ArrowUp:.14,ArrowDown:-.14}[e.key]||0),-1.1,1.9);
  render()
};
document.querySelector('#openLive').onclick=()=>{
  dialog.showModal();
  if(!world){
    try{
      const {scene,buf}=geometry();
      world=setup(THREE,scene,buf,true);
      frame.replaceChildren(world.r.domElement)
    }catch(e){
      frame.textContent='Live rendering needs WebGL 2. You can still use the saved engine comparisons in the library.';
      console.warn(e);return
    }
  }
  render()
};
find('closeLive').onclick=()=>dialog.close();

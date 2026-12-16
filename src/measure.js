// Read only the ambient term. The direct lighting, specular highlight and display
// transform of a desk photograph would make a brightness comparison misleading.
;(()=>{
const positions={Desk:[1004,551],Radio:[1004,551],Mug:[744,514],Keys:[939,647],Books:[354,451],Plant:[765,165]};
const {width:w,height:h}=Atlas.radio;
const packed=document.createElement('canvas');
packed.width=w;packed.height=h*2;
const ctx=packed.getContext('2d',{willReadFrequently:true});
let ready,selection;
const clamp=(x,max)=>Math.min(max-1,Math.max(0,Math.floor(x)));
function decode(){
 if(!ready)ready=Atlas.photo('desk-loss').decode().then(()=>ctx.drawImage(Atlas.photo('desk-loss'),0,0));
 return ready
}
function read(px,py){
 const [ssao,hbao,gtao]=ctx.getImageData(px,py,1,1).data;
 const [plus,rtao]=ctx.getImageData(px,py+h,1,1).data;
 return {off:0,ssao,hbao,gtao,plus,rtao}
}
function attach(containers,ids,crop,enabled){
 const [cx,cy,z]=Atlas.desk.crops[crop];
 if(!selection||selection.crop!==crop)selection={crop,x:positions[crop][0],y:positions[crop][1]};
 const point=selection;
 for(const pane of containers){
   pane.classList.toggle('measuring',enabled);
   pane.querySelectorAll('.probe,.reading').forEach(node=>node.remove());
   pane.onpointermove=pane.onpointerdown=pane.onkeydown=null;
   if(pane.tagName!=='BUTTON')pane.removeAttribute('tabindex');
   if(!enabled)continue;
   pane.insertAdjacentHTML('beforeend','<span class="probe"></span><output class="reading">…</output>');
   if(pane.tagName!=='BUTTON')pane.tabIndex=0;
   const follow=e=>{
     const rect=pane.querySelector('img').getBoundingClientRect();
     point.x=clamp((e.clientX-rect.left)/rect.width*w,w);
     point.y=clamp((e.clientY-rect.top)/rect.height*h,h);
     display()
   };
   pane.onpointermove=pane.onpointerdown=follow;
   pane.onkeydown=e=>{
     if(!e.key.startsWith('Arrow'))return;
     e.preventDefault();e.stopPropagation();
     let step=e.shiftKey?10:1;
     point.x=clamp(point.x+(e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0),w);
     point.y=clamp(point.y+(e.key==='ArrowDown'?step:e.key==='ArrowUp'?-step:0),h);
     point.x=Math.max(Math.ceil(w*(cx-.5/z)),Math.min(point.x,Math.floor(w*(cx+.5/z))));
     point.y=Math.max(Math.ceil(h*(cy-.5/z)),Math.min(point.y,Math.floor(h*(cy+.5/z))));
     display()
   };
 }
 if(!enabled)return;
 const probes=containers.map(p=>p.querySelector('.probe')),outputs=containers.map(p=>p.querySelector('.reading'));
 function display(){
   const a=(.5+((point.x+.5)/w-cx)*z)*100,b=(.5+((point.y+.5)/h-cy)*z)*100;
   const loss=read(point.x,point.y);
   ids.forEach((id,k)=>{
     probes[k].style.left=a+'%';probes[k].style.top=b+'%';
     outputs[k].classList.toggle('opposite',a>50&&b>75);
     outputs[k].textContent=loss[id]+'% blocked';
   })
 }
 decode().then(display)
}
Atlas.meter={attach,read,decode,reset:()=>selection=null};
})();

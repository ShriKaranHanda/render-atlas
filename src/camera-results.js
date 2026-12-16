// Start with the view from the camera. A separate view shows samples and optics.
;(()=>{
const post=Atlas.groups[9],render=post.draw;
const W=960,H=540,P=Math.PI,ink='#101720',text='#f4f2ed',warm='#ffad70',mint='#9ff2ce';
const clamp=x=>Math.max(0,Math.min(1,x));
const ctx=(w=W,h=H)=>{let el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d',{willReadFrequently:true})};
function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function line(c,x,y,a,b,color,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function disk(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,2*P);c.fillStyle=color;c.fill()}
function label(c,s,x,y,col=text,size=23){c.fillStyle=col;c.font='550 '+size+'px Inter, sans-serif';c.fillText(s,x,y)}
const rand=n=>{let a=Math.sin(n*13.173+.293)*82915;return a-Math.floor(a)};
const intro=[
 'Lower the exposure and inspect the grooves on the white pedestal. Clipped highlights turn into flat grey patches. The high-range image recovers the ridges.',
 'In the hard-clipped version, the brightest parts of the sculpture merge. The softer curve keeps shading inside the brightest areas.',
 'Watch the white knot and the red wall. The curve changes both highlight detail and color contrast, even though the lamps stay put.',
 'The brightest parts of the knot ease into white. Compare that with the flat white patches on the clipped version.',
 'The bright wall and sculpture retain more shape. The brightest colors also become less saturated.',
 'Look at the staircase and the silver ball. Separating blue shadows from warm sunlight changes the mood of the entire room.',
 'The same room takes on a muted, warm palette. One color transform changes the wall, sculpture and reflections together.',
 'When the light changes, the fixed view can stay too dark to read. The adapting view gradually brings the details back.',
 'Raising the exposure value darkens the entire shot. Lower it to brighten the stairs, then look for lost detail on the knot.',
 'Look at the shaded steps. Their edges become easier to see while the sunlit sculpture stays bright.',
 'The window reflection and fluted pedestal acquire a luminous halo. Increase the radius too far and nearby detail gets washed out.',
 'Follow the light as it moves. The colored disks appear in a line across the frame and can obscure the subject.',
 'The same glint becomes a horizontal streak. The streak reaches across the image, even over objects that are far from the source.',
 'The center ball stays sharp while the stairs blur. A shallower focus range draws attention away from the background.',
 'Look at the distant circles of light. With a six-sided aperture, each soft highlight becomes a hexagon.',
 'The whole room blurs during the fast part of the pan. When the camera reverses, edges become sharp again.',
 'Only the moving gold ball leaves a trail. The stairs and sculpture stay sharp through its entire flight.',
 'Look at the edge of the arch and the left column. Color fringes grow stronger toward the corners.',
 'The center stays bright as the edges darken. This gently directs your attention toward the metal ball.',
 'Look at the upper wall. A fine moving texture breaks up the flat paint, even though the camera is still.',
 'The tall edges of the room bend outward. The effect grows stronger near the frame edges.',
 'Compare the thin pedestal grooves. More sharpening reveals edges but can leave pale outlines.',
 'Keep the shutter and aperture fixed. Increasing ISO makes the shot brighter, eventually losing the brightest detail.',
 'The focus moves from the small gold ball to the distant steps. The camera stays in place while your attention shifts.',
 'The chrome sphere fills more of the image with a longer lens. The camera position stays fixed, so objects keep the same relative sizes.',
 'The entire room moves together. A little movement suggests a handheld camera, while strong shake makes the stairs hard to read.',
 'Check the white knot. Cooling the color balance removes the orange cast but too much correction makes the plaster look blue.'
];
const cameraRows=intro.map((tip,i)=>{
  const r=post.rows[i];
  const note=i===2?'This is a fitted curve applied to real high-range scene values. A full ACES pipeline also handles color space conversions.':
    i===0?'Both sides start from the same Cycles render. Only A clips values before exposure is reduced.':
    i===23?'Seven Cycles renders at different focus distances are blended to show the pull.':'';
  return [tip,r[2],r[3],r[4],![7,11,12,14,15,16,19,23,25].includes(i),note]
});
cameraRows[3][2]='Filmic';cameraRows[3][3]='Mix';
cameraRows[23][1]='Fixed focus';cameraRows[23][2]='Focus pull';
let channels,rangeCache=new Map();
function range(c,i,on,u){
  const light=Atlas.photo('log-light');
  if(!light.naturalWidth)return;
  const key=i+'/'+on+'/'+u;
  if(!rangeCache.has(key)){
    const f=ctx();
    if(!channels){
      f.drawImage(light,0,0);channels=f.getImageData(0,0,W,H).data
    }
    const out=f.createImageData(W,H),map=new Uint8ClampedArray(256);
    // Decode a compact log representation of linear OpenEXR channels.
    for(let k=0;k<256;k++){
      let x=2**((k-170)/17);
      if(i===0)x=(on?x:Math.min(1,x))*2**(-u*3.2);
      else{
        x*=.55+u*2.8;
        if(on)x=i===1?x/(1+x):x*(2.51*x+.03)/(x*(2.43*x+.59)+.14)
      }
      map[k]=255*clamp(x)**(1/2.2);
    }
    for(let j=0;j<channels.length;j+=4){
      for(let n=0;n<3;n++)out.data[j+n]=map[channels[j+n]];
      out.data[j+3]=255
    }
    f.putImageData(out,0,0);if(rangeCache.size>8)rangeCache.clear();rangeCache.set(key,f.canvas)
  }
  c.drawImage(rangeCache.get(key),0,0)
}
function room(c,i,b,t,u){
  if(i<3)return range(c,i,b,u);
  if(i===3||i===23){
    const v=i===3?u:3-3*Math.cos(t*P/3*(1+Math.floor(u*3)));
    const a=Atlas.photo(i===3?'blender-standard':'focus-'+(b?Math.floor(v):0));
    const z=Atlas.photo(i===3?'blender-filmic':'focus-'+Math.ceil(v));
    if(i===23)for(let j=0;j<=6;j++)Atlas.photo('focus-'+j);
    if(a.naturalWidth)c.drawImage(a,0,0,W,H);
    if(b&&z.naturalWidth){c.globalAlpha=i===3?u:v-Math.floor(v);c.drawImage(z,0,0,W,H);c.globalAlpha=1}
    return
  }
  render(c,i,b,t,u,true)
}
Atlas.practice(9,cameraRows,room);
// Annotate the output rather than substituting a technical diagram for the example.
function optics(c,i,b,t,u){
  box(c,0,0,W,H,ink);
  const lens=350,axis=280,stop=b?22+80*u:24;
  const positions=[93,171,252],colors=[warm,mint,'#95c8ff'];
  let focus=i===23&&b?1-Math.cos(t*P/3*(1+Math.floor(u*3))):1;
  let target=i===24?(b?495+340*u:495):690;
  if(i===24){
    const aperture=60;
    for(let f of [-1,1]){
      line(c,target,axis+f*aperture,lens,axis,warm,3);
      line(c,lens,axis,20,axis-f*aperture*330/(target-lens),warm,3)
    }
    line(c,lens,axis+180,target,axis+180,mint,2);
    label(c,(28+Math.round(b?u*78:0))+' mm',lens+30,axis+167,mint);
    label(c,'Field of view',45,100);
    label(c,'Sensor',target-38,axis-90,mint);
    box(c,target,axis-aperture,8,2*aperture,mint)
  }else{
    label(c,'Subject distance',48,108);
    label(c,'Focus plane',617,108,mint);
    for(let j=0;j<3;j++){
      const x=positions[j],y=axis+55*(j-1),col=colors[j];
      disk(c,x,y,15,col);
      const depth=i===23?85*(j-(2-focus)):85*(j-1);
      const blur=stop*Math.abs(depth)/(target+depth-lens);
      const endY=axis-(y-axis)*.98;
      for(let d of [-1,1]){
        line(c,x,y,lens,axis+stop*d,col+'b0');
        line(c,lens,axis+stop*d,target,endY+blur*d,col+'b0')
      }
      disk(c,target+102,endY,Math.max(3,blur),col+'d9')
    }
    box(c,target-2,125,4,300,mint);
    label(c,'On sensor',763,139,text,20);
    label(c,'Near',60,445,colors[2]);label(c,'Far',57,169,colors[0])
  }
  c.beginPath();c.ellipse(lens,axis,26,139,0,0,2*P);c.fillStyle='#80d8f345';c.fill();c.lineWidth=3;c.strokeStyle='#aacde1';c.stroke();
  label(c,'Lens',319,477);
  if(i!==24){
    for(let s of [-1,1])line(c,lens+29,axis+s*stop,lens+29,axis+s*134,'#ddd9cc',9);
    label(c,'Aperture',405,454,text,19)
  }
}
function cameraExplanation(c,i,on,t,u){
  if([13,23,24].includes(i))return optics(c,i,on,t,u);
  c.save();render(c,i,on,t,u);c.restore();
  if(i<=3||[6,8,20,22].includes(i))return;

  // A readout, trace or sample strip identifies the actual property that changed.
  const col=on?mint:warm;
  const boxAt=(x,y,w,h)=>{box(c,x,y,w,h,'#0d1720e6');c.strokeStyle=col;c.lineWidth=2;c.strokeRect(x,y,w,h)};
  if([4,5,9,17,18,19,21,26].includes(i)){
    let x=i===9?619:i===17?78:i===18?758:i===19?461:244,y=i===9?274:i===17?223:i===18?77:i===19?99:332;
    const source=ctx(150,95);source.drawImage(c.canvas,x-75,y-47,150,95,0,0,150,95);
    const ox=x>480?54:573,oy=236;
    c.strokeStyle=col;c.lineWidth=3;c.strokeRect(x-75,y-47,150,95);
    line(c,x+(x>480?-75:75),y,ox+(x>480?328:0),oy+100,col,2);
    boxAt(ox-6,oy-6,342,264);c.drawImage(source.canvas,ox,oy,330,209);
    label(c,['','','','','Highlights','Color shift','','','','Shadow detail','','','','','','','','Channel edges','Corner light','Surface grain','','Edge contrast','','','','','Neutral surface'][i],ox+12,oy+242,col,22);
  }else if(i===7){
    boxAt(78,344,804,140);
    for(let k=0;k<300;k++){
      const tt=6*k/300,d=tt%3;
      const v=on?1+((tt<3?.21:2.9)-1)*Math.exp(-d*(.65+3*u)):tt<3?.23:1.5;
      box(c,108+2.46*k,459-v*30,3,4,col);
    }
    line(c,108+t%6*123,360,108+t%6*123,468,'white',2);
    label(c,'Brightness over time',103,382,text,20);
  }else if(i===10||i===11||i===12){
    const x=i===10?306:260+132*Math.sin(t*P/3),y=i===10?201:173+38*Math.cos(t*P/3);
    c.beginPath();c.arc(x,y,46,0,P*2);c.strokeStyle=col;c.lineWidth=3;c.stroke();
    line(c,x+41,y+20,600,413,col,2);boxAt(560,398,330,70);
    label(c,on?['Bright pixels spread','Ghosts along the axis','Horizontal streak'][i-10]:'Light source',583,441,col);
  }else if(i===14){
    boxAt(339,131,282,285);
    c.beginPath();
    if(on)for(let a=0;a<6;a++)c.lineTo(480+89*Math.cos(a*P/3),251+89*Math.sin(a*P/3));
    else c.arc(480,251,89,0,P*2);
    c.fillStyle=col;c.fill();label(c,'Aperture shape',393,387,text,22)
  }else if(i===15||i===16||i===25){
    boxAt(66,361,828,119);label(c,i===25?'Camera path':'Time with the shutter open',88,397,text,20);
    for(let j=0;j<24;j++){
      const a=t-j*(i===25?.012:on?u*.012:.0006);
      const x=i===25?480+(on?u*344:0)*Math.sin(14*a):480+339*Math.sin(a*P);
      const y=i===25?433+(on?u*31:0)*Math.sin(18*a):436;
      disk(c,x,y,5,col)
    }
  }
}
post.draw=cameraExplanation;
post.rows[13].splice(1,4,'The green subject stays sharp. The wider opening spreads the other two points into larger circles at the sensor.','Small opening','Wide opening','Aperture');
post.rows[23].splice(1,4,'The sharpest point moves between the near blue object and the far orange object. Watch the point sizes on the right.','Fixed focus','Changing focus','Focus speed');
post.rows[24].splice(1,4,'With the same sensor size, the angle between the two orange lines closes as the lens gets longer.','Short lens','Long lens','Focal length');
})();

// A slow camera pan across a cable-stayed bridge is deliberately demanding.
// The scene is painted once. Sampling, reprojection and filtering happen on the fly.
;(()=>{
const P=Math.PI,W=960,H=540;
const make=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return e.getContext('2d',{willReadFrequently:true})};
const rand=i=>{const a=Math.sin(i*78.17)*16713;return a-Math.floor(a)};
function fill(c,x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function path(c,pts,col,w=0){
  c.beginPath();for(let [x,y] of pts)c.lineTo(x,y);
  if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function gradient(c,top,end,cols){const g=c.createLinearGradient(0,top,0,end);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
function glow(c,x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  fill(c,x-r,y-r,2*r,2*r,g)
}
let city,cabin;
function build(){
  const c=make(2240,1080);city=c.canvas;c.scale(2,2);
  fill(c,0,0,1120,540,gradient(c,0,360,['#17203f','#664d82','#db7988','#ffd794']));
  glow(c,810,238,195,'#ffaf66d4');
  c.beginPath();c.arc(810,225,61,0,2*P);c.fillStyle='#fff5bc';c.fill();
  for(let k=0;k<110;k++)fill(c,rand(k*29)*1120,rand(k)*271,4+80*rand(9+k),1+rand(18+k)*3,'#de9bbe24');
  for(let j=0;j<2;j++){
    const f=['#624964','#373252'][j];
    for(let k=0;k<48;k++){
      const x=k*24+13*j,y=233+68*rand(k*5+j)+(j?42:0),w=30+15*rand(k+1);
      fill(c,x,y,w,377-y,f);fill(c,x+6,y-8,14,10,f);
      if(k%7===1)fill(c,x+8,y-39,2,42,f);
      for(let v=y+8;v<367;v+=9)for(let a=4;a<w-4;a+=8)if(rand(a+x*19+v*.17)>.48)fill(c,x+a,v,4,2,'#ffd997ac')
    }
  }
  fill(c,0,357,1120,183,gradient(c,357,540,['#a8697d','#232f52','#131f3a']));
  for(let j=0;j<690;j++){
    const x=rand(j)*1120,y=359+rand(2*j+3)*176;
    fill(c,x,y,5+rand(3*j)*43,rand(j*.6)*2,Math.abs(x-810)<32+(y-357)*.35?'#ffb78594':'#ffc6a938')
  }
  for(let arm of [-1,1]){
    const x=560+arm*247;
    for(let l=-1;l<=1;l+=2){
      for(let k=1;k<=14;k++){
        let p=x+l*16.87*k;
        path(c,[[x,78+k*4],[p,339]],'#181b35',2.25);
        if(l>0)path(c,[[x+2,78+k*4],[p+2,339]],'#fed29f',.9)
      }
    }
    path(c,[[x-23,398],[x-8,73],[x+8,73],[x+25,398]],'#252941');
    path(c,[[x+5,74],[x+8,73],[x+25,398],[x+15,398]],'#cc8980');
    fill(c,x-33,391,66,8,'#19233d');
    glow(c,x,73,24,'#ff7552de');fill(c,x-3,71,6,4,'#fff1bf')
  }
  fill(c,0,341,1120,20,'#151e35');fill(c,0,341,1120,3,'#ffa978');fill(c,0,332,1120,2,'#1b233d');
  for(let x=0;x<1120;x+=8)fill(c,x,332,2,10,'#21233c');
  for(let x=0;x<1120;x+=80){
    fill(c,x,296,3,46,'#1f2843');fill(c,x,296,14,3,'#101b32');fill(c,x+5,299,9,2,'#ffd18e');
    glow(c,x+8,301,19,'#ffb174b0');fill(c,x,352,6,3,'#ffd698')
  }
  const v=make(570,110);cabin=v.canvas;v.scale(2,2);
  for(let j=0;j<3;j++){
    const a=6+j*84;
    fill(v,a,15,83,31,'#f0ba7b');fill(v,a,18,83,21,'#9a3846');fill(v,a,41,83,5,'#481e38');
    for(let k=0;k<6;k++){fill(v,a+4+k*13,22,9,12,'#251b38');if(k%3!==0)fill(v,a+4+k*13,23,9,10,'#ffe7ac')}
    fill(v,a+14,46,61,4,'#10172c');fill(v,a+81,15,2,30,'#1e2544')
  }
  path(v,[[258,15],[278,43],[258,46]],'#ffe6be');fill(v,256,19,6,12,'#212445');
  glow(v,275,39,11,'#ffebaa')
}
const pixels=make(W,H),work=make(W,H);
function inject(c,x,y,width,height,offset,pos,train=true){
  c.drawImage(city,Math.round(offset*2),0,1920,1080,x,y,width,height);
  if(train)c.drawImage(cabin,x+pos*width/W,y+292*height/H,285*width/W,55*height/H);
}
function simulate(c,i,on,t,u){
  if(!city)build();
  const speed=2+Math.floor(u*8),pulse=Math.sin(P*t/3);
  let time=i===12?Math.floor(t*speed*(on?2:1))/(speed*(on?2:1)):t;
  if(i===11&&!on)time=Math.floor(t*7)/7;
  let offset=80+75*Math.sin(time*P/6),pos=337+301*Math.sin(time*P/3);
  if(i===8||i===10){
    // The old camera position has already been compensated when i=10.
    const earlier=t-.06-u*.27,oldX=337+301*Math.sin(earlier*P/3),oldPan=80+75*Math.sin(earlier*P/6);
    inject(c,0,0,W,H,offset,pos);
    if(!on){
      c.globalAlpha=.47;
      if(i===8)inject(c,0,0,W,H,oldPan,oldX);
      else c.drawImage(cabin,oldX,292,285,55);
      c.globalAlpha=1
    }
    return
  }
  if(i===12){inject(c,0,0,W,H,offset,pos);return}
  let width=288;
  if(i>=1&&i<=4)width=144+Math.floor(220*u/16)*16;
  if(i===11)width=on?Math.round(480/(1+(pulse+1)*u*1.8)):480;
  let height=Math.round(width*9/16);
  const reconstructed=on&&i>=1&&i<=4;
  const samples=on&&[0,5,9].includes(i)?2+Math.floor(u*6):1;
  if(reconstructed){width*=2;height*=2}
  const low=pixels;
  if(low.canvas.width!==width||low.canvas.height!==height){low.canvas.width=width;low.canvas.height=height}
  low.imageSmoothingEnabled=reconstructed||i===11;
  if(samples>1){
    // Known rigid motion lets us compensate the camera and train offsets
    // analytically and accumulate different sub-pixel sample positions.
    const xStep=W/width,yStep=H/height;
    for(let j=0;j<samples;j++){
      const id=i===9?(Math.floor(time*30)+j)%8:j;
      const jx=((id*5%8+.5)/8-.5)*xStep,jy=((id*3%8+.5)/8-.5)*yStep;
      low.globalAlpha=1/(j+1);
      low.drawImage(city,Math.round(2*(offset+jx)),1+Math.round(2*jy),W*2,H*2-4,0,0,width,height);
      low.drawImage(cabin,(pos+jx)*width/W,(292+jy)*height/H,285*width/W,55*height/H)
    }
    low.globalAlpha=1
  }else inject(low,0,0,width,height,offset,pos);
  if(on&&(i===6||i===7)){
    const p=low.getImageData(0,0,width,height),q=p.data,src=q.slice();
    for(let k=4*width+4;k<q.length-4*width-4;k+=4){
      let dx=Math.abs(src[k+4]-src[k-4]),dy=Math.abs(src[k+4*width]-src[k-4*width]);
      if(Math.max(dx,dy)<40)continue;
      const offset=dx>dy?4:width*4;
      if(i===7&&Math.min(dx,dy)<16)continue;
      for(let j=k;j<k+3;j++)q[j]+=u*(i===7?.53:.74)*(.5*(src[j-offset]+src[j+offset])-src[j])
    }
    low.putImageData(p,0,0)
  }
  c.imageSmoothingEnabled=reconstructed||i===11||i>0&&i<5;c.drawImage(low.canvas,0,0,W,H)
}
const aa=[
 ['Follow the diagonal cables as the camera moves. Combining offset samples steadies broken, shimmering lines.','Single sample','Accumulated','Sample count'],
 ['At low resolution the cables break apart. A reconstructed view aims to recover their continuity while keeping the input small.','Scaled input','Target detail','Input resolution'],
 ['Check the train windows. A low-resolution input loses fine edges. The right side shows the kind of detail a reconstruction system aims to recover.','Scaled input','Target detail','Input resolution'],
 ['Look for flickering gaps where the cables meet the deck. Aligning past samples can fill in missing detail.','Scaled input','Target detail','Input resolution'],
 ['Compare the train against the fine railing. The higher-detail reference shows why an upscaler needs to handle both moving and still objects.','Scaled input','Target detail','Input resolution'],
 ['On the bridge supports, stair steps give way to smoother slopes. Taking more coverage samples costs more work.','One sample','More samples','Sample count'],
 ['Jaggies on the sloping cables soften. A strong filter also softens window frames and the distant skyline.','Unfiltered','Edge smoothing','Blend'],
 ['Look at the bridge cables. Targeting staircase patterns softens some steps while leaving the long, straight deck sharp.','Unfiltered','Selective smoothing','Blend'],
 ['In the stale view, the bridge and train leave double outlines. Matching the old frame to current motion removes the trails.','Stale image','Aligned image','Frame gap'],
 ['Fine lines vanish when the same position is sampled every frame. Moving the sample points and combining them fills gaps.','Fixed grid','Offset samples','Sample count'],
 ['Look for the ghost train. The bridge is stable in both views, but the moving train needs its own motion information.','Camera motion only','Object motion too','Frame gap'],
 ['When the simulated workload rises, a fixed resolution can stutter. Reducing resolution keeps the pan moving but softens the cables.','Choppy pan','Softer detail','Load'],
 ['Watch the train cross the bridge. Extra poses make travel look smoother at the same underlying animation rate.','Rendered poses','Added in-betweens','Base frame rate']
];
const model='This example compares lower and higher sample densities. It illustrates the goal of reconstruction. No vendor upscaler is running.';
Atlas.practice(10,aa.map((row,i)=>[...row,false,i>=1&&i<=4?model:i===12?'The extra pictures use known train positions. A real interpolator has to estimate them.':i===11?'Illustrative frame pacing and resolution. Actual behavior depends on the frame budget.':'A simplified sampling experiment on the same moving bridge.']),simulate);
})();

// Camera studies. Image-space experiments use the same Cycles plate.
;(()=>{
const post=[
["HDR keeps brightness values above display white until the scene is ready to display.","Watch the bright bands. Lowering exposure can reveal bright detail only if the original values survived.","Clipped first","HDR retained","Exposure reduction"],
["A tone mapper fits a wide range of scene brightness into the range a display can show.","The brightest bands merge into white on the left. A curve separates them again.","Hard clip","Soft shoulder","Light level"],
["ACES is a color management system. Its display transforms shape contrast, hue and highlight roll-off.","Compare the bright bands and middle tones. This small curve fit illustrates the response, without a full ACES pipeline.","Hard clip","ACES-style fit","Light level"],
["A filmic curve eases into dark shadows and bright highlights to compress a wide range of light.","Look for separation between bright bars as light increases. The curved line shows where that compression happens.","Linear clip","Filmic curve","Light level"],
["AgX maps scene light for display and lets very bright colors fade toward white.","Compare the sunlit plaster and metal. The AgX image retains gradations near white.","Standard","AgX","Blend"],
["Color grading changes the palette and contrast of an image to guide its mood.","Cool shadows separate from the amber window light while the layout stays fixed.","Original","Split tones","Grade mix"],
["A look-up table stores output colors so a renderer can apply the same color transform repeatedly.","The patches at the bottom pass through the same three color tables as the room.","Original","Color table","Table mix"],
["Automatic exposure gradually compensates when you move between different light levels.","When the lights dim, the fixed camera stays dark. The adapting view slowly recovers.","Fixed","Adapting","Adaptation speed"],
["EV100 describes an exposure setting normalized to ISO 100. One stop changes exposure by a factor of two.","Raise EV100 to darken the scene. The change in stops is shown against the reference exposure.","Reference","Adjusted EV","EV100"],
["Local exposure adjusts brightness differently across an image to preserve contrast in both light and shade.","See how the shaded staircase lifts without blowing out the bright sculpture.","Global","Local lift","Shadow lift"],
["Bloom spreads light from very bright pixels into their neighbors.","Watch the halo around the brightest glints. The edges farther away stay sharp.","No bloom","Bloom","Glow radius"],
["Bright light reflecting inside a lens can produce colored ghosts across the frame.","Trace the line of disks through the image center as the light moves.","Clean lens","Flare","Flare strength"],
["Some anamorphic lenses stretch bright flares into long horizontal streaks.","Compare the round halo with the narrow blue streak at the same light position.","Round halo","Streak","Streak length"],
["Depth of field is the range of distances that look sharp around the focus plane.","The staircase goes soft while the central sphere stays in focus.","Deep focus","Shallow focus","Blur amount"],
["Bokeh describes the quality and shape of out-of-focus highlights.","These lights have equal blur radii. Changing the aperture shape gives the disks six sides.","Round opening","Six blades","Defocus"],
["A camera records light over a stretch of time, so movement can leave a streak.","The whole room smears during a fast pan and sharpens when the camera slows.","Short exposure","Long exposure","Shutter time"],
["A moving object can blur along its own path while the camera stays still.","The brass ball streaks along its path. The fixed background stays sharp.","Frozen","Object blur","Shutter time"],
["A lens can focus different wavelengths differently, separating colors near edges.","Check the far edges. The color channels increasingly disagree as you move away from center.","Aligned","Color fringe","Separation"],
["Vignetting darkens the image toward the corners.","The center holds its brightness while the edges recede.","Even","Vignette","Falloff"],
["Film grain adds fine, fluctuating texture to the image.","Look at the flat wall. Its texture changes with each frame.","Clean","Grain","Grain size"],
["Lens distortion bends straight lines away from their ideal projection.","Watch the straight grid lines bow near the corners. The center barely moves.","Rectilinear","Barrel","Distortion"],
["Sharpening increases local contrast along edges.","Inspect the fine grooves on the pedestal. Strong sharpening creates bright and dark outlines.","Soft","Sharpened","Strength"],
["Aperture controls the opening, shutter time controls duration, and ISO changes the response to captured light.","Here aperture and shutter stay fixed. Each doubling of ISO brightens the image by one stop in this exposure model.","ISO 100","Variable ISO","Sensitivity"],
["A cinematic camera combines framing, lens and focus controls into a deliberate shot.","The viewfinder marks a wide crop. The focus pull shifts attention from the background to the sculpture.","Wide master","Focus pull","Focus speed"],
["A longer focal length narrows the angle of view for a fixed sensor.","The camera stays put, so perspective remains the same. Watch the edges disappear as the focal length grows.","28 mm","Longer lens","Focal length"],
["Small changes to camera position or rotation make the entire frame move.","All objects shift together. Increasing the amplitude makes the camera feel less steady.","Tripod","Handheld","Amplitude"],
["White balance adjusts the color channels so a neutral object looks neutral under colored light.","Use the pale sculpture as a reference. Cool correction offsets the room’s amber cast.","Warm cast","Corrected","Correction"]
];
const W=960,H=540, pi=Math.PI, mint='#a6f4ca',orange='#ffb283',ink='#121923';
const fill=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
function text(c,s,x,y,color='#eff2f5',size=21){
  c.fillStyle=color;c.font='500 '+size+'px Inter, sans-serif';c.fillText(s,x,y);
}
function dot(c,x,y,r,col,n=0){
  c.fillStyle=col;c.beginPath();
  if(n){for(let k=0;k<n;k++){let a=2*pi*k/n;c.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))}}
  else c.arc(x,y,r,0,2*pi);
  c.fill();
}
function glow(c,x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');dot(c,x,y,r,g)}
function plot(c,pts,color,w=2){c.beginPath();for(let [x,y] of pts)c.lineTo(x,y);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function seed(k){let a=Math.sin(k*405.63)*3812;return a-Math.floor(a)}
function surface(w=W,h=H){let a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d',{willReadFrequently:true})}
const image=name=>Atlas.photo('blender-'+name);
let cache=new Map();
function plate(i,u,clean){
  const key=i+'/'+Math.round(u*100)+'/'+clean;
  if(cache.has(key))return cache.get(key);
  if(cache.size>14)cache.clear();
  const c=surface(); c.drawImage(image('gi'),0,0,W,H);
  if(i===21){c.filter='blur(1px)';c.drawImage(c.canvas,0,0);c.filter='none'}
  const a=c.getImageData(0,0,W,H),p=a.data,src=p.slice();
  const table=[[],[],[]];
  for(let k=0;k<256;k++){
    let x=k/255;
    table[0][k]=255*x**.8; table[1][k]=225*x**1.16+12;table[2][k]=170*x**1.52+50;
  }
  for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k+=4){
    let dx=x-W/2,dy=y-H/2,l=(p[k]+p[k+1]*2+p[k+2])/1020;
    const sample=(scale,j)=>src[4*(Math.min(H-1,Math.max(0,Math.round(270+dy*scale)))*W+Math.min(W-1,Math.max(0,Math.round(480+dx*scale))))+j];
    for(let j=0;j<3;j++){
      let v=p[k+j];
      if(i===5)v+=(j===0?l*78-54:j===1?14:52-80*l)*u*1.6;
      if(i===6)v+=(table[j][v]-v)*u;
      if(i===9)v+=u*110*Math.sin(l*pi)*(1-l);
      if(i===17)v=sample(1+(j-1)*.027*u,j);
      if(i===20)v=sample(.82+u*.0000019*(dx*dx+dy*dy),j);
      if(i===21&&x>2&&x<W-3&&y>2&&y<H-3)v+=u*5*(v-(src[k+j-8]+src[k+j+8]+src[k+j-8*W]+src[k+j+8*W])/4);
      if(i===26)v*=1+u*(j-1)*.34;
      p[k+j]=v;
    }
  }
  c.putImageData(a,0,0);
  if(!clean&&i===6)for(let j=0;j<12;j++){let v=j*22;fill(c,150+j*55,436,54,38,'rgb('+[v,255-v,150].map((s,k)=>s+(table[k][s]-s)*u).join(',')+')')}
  if(!clean&&i===20)for(let j=0;j<=16;j++){
    const warp=(x,y)=>[480+x/(.85+u*.0000016*(x*x+y*y)),270+y/(.85+u*.0000016*(x*x+y*y))];
    for(let d=0;d<2;d++)plot(c,Array.from({length:65},(_,k)=>d?warp(j*60-480,k*10-320):warp(k*16-512,j*60-480)),'#ffffff80',1.4)
  }
  cache.set(key,c.canvas);return c.canvas;
}
let grain=surface(480,270),noise=grain.createImageData(480,270);
function camera(c,i,on,t,u,clean=false){
  fill(c,0,0,W,H,ink);
  if(i<=3){
    const scale=i===0?2**(-u*4):.35+u*2;
    const curve=v=>{
      if(i===0)return Math.min(1,(on?v:Math.min(1,v))*scale);
      let x=v*scale;
      if(!on)return Math.min(1,x);
      if(i===1)return x/(1+x);
      if(i===2)return Math.min(1,x*(2.51*x+.03)/(x*(2.43*x+.59)+.14));
      let a=Math.max(0,x-.004);
      return (a*(6.2*a+.5)/(a*(6.2*a+1.7)+.06))**2.2;
    };
    for(let j=0;j<12;j++){
      let v=2**((j-6)*.72);
      const rgb=[1,.69,.39].map(k=>Math.round(255*curve(k*v)**.4545));
      fill(c,78+j*67,95,65,191,'rgb('+rgb+')');
      text(c,v.toFixed(v<1?2:1),85+j*67,315,'#d7dce2',17);
    }
    for(let y=0;y<4;y++)fill(c,78,355+y*39,802,1,'#39414b');
    plot(c,Array.from({length:403},(_,x)=>[78+2*x,472-117*curve(4*x/402)]),on?mint:orange,4);
    text(c,'Scene light  →',76,503,'#a8b8cc',16); text(c,'display white',760,346,'#a8b8cc',16);
    return;
  }
  let src=image('gi');if(!src.naturalWidth)return;
  if(i===4)src=image('standard');
  if(i===13)src=image('gi');
  if(!src.naturalWidth)return;
  const draw=(zoom=1,dx=0,dy=0)=>c.drawImage(src,480*(1-zoom)+dx,270*(1-zoom)+dy,W*zoom,H*zoom);
  if([5,6,9,17,20,21,26].includes(i)) {
    if(!on&&i===20){draw();if(clean)return;for(let j=0;j<16;j++){fill(c,j*60,0,1,H,'#ffffff90');fill(c,0,j*60+30,W,1,'#ffffff90')}}
    else if(!on&&i===21){c.filter='blur(1px)';draw();c.filter='none'}
    else c.drawImage(plate(i,on?u:0,clean),0,0);
    return;
  }
  if(i===7){
    const dt=t%6, dark=dt<3;
    let v=dark?.23:1.5;
    if(on)v=1+((dark?.21:2.9)-1)*Math.exp(-(dt%3)*(.65+3*u));
    c.filter='brightness('+v+')'
  }
  if(i===8||i===22){
    const k=i===8?Math.round(11+u*6):Math.round(u*4);
    c.filter='brightness('+(on?2**((i===8?15-k:k)*.455):1)+')';draw();c.filter='none';
    if(clean)return;fill(c,38,434,210,48,'#0b111bbb');text(c,i===8?'EV100  '+(on?k:15):'ISO  '+(on?100*2**k:100),56,466);return;
  }
  if(i===24){let f=on?28+Math.round(u*78):28;draw(f/28);if(clean)return;fill(c,45,435,234,48,'#080e17ca');text(c,f+' mm   /   36 mm',64,467);return}
  if(i===25){let a=on?u*22:0;draw(1.1,a*Math.sin(t*14),a*.5*(Math.cos(t*22)+Math.sin(t*4)));return}
  if(i===15){
    for(let j=0;j<(on?14:1);j++){c.globalAlpha=1/(j+1);draw(1.29,129*Math.sin((t-j*u*.016)*pi),0)}
    c.globalAlpha=1;return
  }
  if(i===14){c.filter='blur(16px) brightness(.27)';draw(1.15);c.filter='none';c.globalCompositeOperation='lighter';
    for(let j=0;j<37;j++){let x=seed(j)*960+12*Math.sin(j+t),y=seed(j+58)*520;
      dot(c,x,y,(9+u*57)*(.6+seed(j*47)),['#e8984c72','#60e6cf69','#ffe7b19c'][j%3],on?6:0)}
    return
  }
  draw();c.filter='none';
  if((on&&i===4)||(on&&i===13)){
    let alt=image(i===4?'gi':'dof');c.globalAlpha=u;if(alt.naturalWidth)c.drawImage(alt,0,0,W,H);c.globalAlpha=1;
  }
  if(i===10&&on){
    c.globalCompositeOperation='screen';c.filter='brightness(1.2) contrast(420%) blur('+(4+u*32)+'px)';c.globalAlpha=.65;draw();
  }
  if([11,12].includes(i)){
    const x=260+132*Math.sin(t*1.0472),y=173+38*Math.cos(t*1.0472);
    c.globalCompositeOperation='lighter';glow(c,x,y,75,'#ffad5ec0');glow(c,x,y,28,'#fffefa');
    if(on&&i===11)for(let j of [.39,.85,1.23,1.72,2.13]){
      c.globalAlpha=.1+.36*u;dot(c,x+(480-x)*j,y+(270-y)*j,21+55*seed(j),j>1.5?'#48bfdf':'#ffad54',8);
    }
    if(on&&i===12){c.translate(x,y);c.scale(8+20*u,.29);glow(c,0,0,26,'#4fafff');}
  }
  if(i===16)for(let j=0;j<(on?19:1);j++){
    let a=pi*(t-j*u*.011),x=480+355*Math.sin(a),y=267-82*Math.abs(Math.cos(a));
    c.globalAlpha=1/(j+1);const g=c.createRadialGradient(x-18,y-22,0,x,y,46);
    g.addColorStop(0,'#ffffdb');g.addColorStop(.3,'#ffcd74');g.addColorStop(.85,'#9e410e');g.addColorStop(1,'#ffb959');dot(c,x,y,46,g);
  }
  if(i===18&&on){const g=c.createRadialGradient(480,270,120,480,270,525);g.addColorStop(0,'#09071700');g.addColorStop(1,'rgba(8,5,16,'+Math.min(.99,u*1.3)+')');fill(c,0,0,W,H,g)}
  if(i===19&&on){
    for(let k=0;k<noise.data.length;k+=4){let v=seed(k+Math.floor(t*24))>.5?255:0;noise.data[k]=noise.data[k+1]=noise.data[k+2]=v;noise.data[k+3]=58}
    grain.putImageData(noise,0,0);c.globalAlpha=.56;c.globalCompositeOperation='overlay';c.drawImage(grain.canvas,0,0,480/(1+u),270/(1+u),0,0,W,H)
  }
  if(i===23&&on){
    const v=(1+Math.sin(t*(.8+u*2)))*.5;
    c.save();c.filter='blur('+(v*8)+'px)';c.beginPath();c.rect(0,0,480,540);c.clip();draw();c.restore();
    c.save();c.filter='blur('+((1-v)*8)+'px)';c.beginPath();c.rect(480,0,480,540);c.clip();draw();c.restore();
    fill(c,0,0,W,69,'#080808');fill(c,0,471,W,69,'#080808');
    for(let j of [320,640])fill(c,j,69,1,402,'#ffffff55');
    for(let j of [203,337])fill(c,0,j,W,1,'#ffffff55');
  }
}
Atlas.add(9,post,camera);
const aa=[
["Temporal anti-aliasing combines slightly different samples from successive frames to smooth edges.","The thin diagonal flickers when sampled once. Aligned history supplies more coverage samples.","One sample","History blend","History length"],
["Temporal super resolution combines multiple lower-resolution frames into a higher-resolution result.","Compare the antenna and porthole. Shifting the sample positions can recover thin features.","Low resolution","Reconstructed","Input resolution"],
["NVIDIA DLSS Super Resolution uses a trained model and frame history to reconstruct detail.","The fine grid shows the goal of reconstruction. This illustration uses extra samples to stand in for a trained network.","Input pixels","Target detail","Input resolution"],
["AMD FSR is a family of image reconstruction tools. FSR 2 uses motion and previous frames to upscale.","Watch the nose of the craft. Correcting for movement helps reuse detail. This is a model of temporal upscaling.","Scaled input","Aligned history","Input resolution"],
["Intel XeSS Super Resolution uses a learned model to upscale frames using information across time.","The fine grid illustrates a target result. The arrows indicate motion the upscaler can use to align samples.","Coarse input","Target detail","Input resolution"],
["Multisample anti-aliasing checks several coverage points per pixel along geometry edges.","Multiple coverage tests produce intermediate colors on the outline. Interior shading can still be evaluated once.","1 sample","Multisample","Sample count"],
["FXAA finds contrasts in a finished image and smooths probable edges.","The outline softens, but small interior details can lose contrast too.","Unfiltered","Edge filter","Filter mix"],
["SMAA recognizes patterns in jagged edges to choose where and how to blend pixels.","This directional blend illustrates the goal. Compare the long steps with the small square lights.","Unfiltered","Directional blend","Blend mix"],
["Reprojection maps samples from an earlier frame to their new screen positions.","On the left, history trails behind the craft. On the right the arrow shows how to align it.","Stale history","Reprojected","Frame interval"],
["Jitter offsets the sampling grid slightly on successive frames.","The small dots visit different places inside each pixel, sampling both sides of the sloping edge.","Fixed sample","Jittered","Offset range"],
["A motion vector records how a visible point moves across an image between frames.","The arrows follow the craft, while the fixed background has zero motion.","Color buffer","Motion field","Travel"],
["Dynamic resolution varies the number of pixels rendered to keep up with a time budget.","The right view gets coarser when the simulated load rises and sharper as it falls.","Fixed scale","Adaptive scale","Load"],
["Frame generation estimates intermediate pictures to make motion look smoother.","The inserted poses fill gaps between rendered poses. They do not sample new player input.","Rendered poses","With in-betweens","Playback speed"]
];
function field(c,x,y){
  let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#10172a');g.addColorStop(1,'#283b55');fill(c,0,0,W,H,g);
  for(let j=0;j<65;j++){dot(c,960*seed(j*3),540*seed(j+70),1+2*seed(j),'#edf8ff99')}
  glow(c,130,230,240,'#2d7d9044');
  c.save();c.translate(x,y);
  const poly=(pts,col)=>{c.beginPath();for(let [a,b] of pts)c.lineTo(a,b);c.fillStyle=col;c.fill()};
  for(let r=0;r<3;r++)poly([[-152,-32+r*32],[-260+r*17,-24+r*32],[-152,-17+r*32]],['#fea679','#ffe3a1','#ff7a4a'][r]);
  for(let s of [1,-1])poly([[135,0],[-154,145*s],[-103,40*s],[-154,18*s]],'#dc7856');
  poly([[225,0],[-165,70],[-132,0],[-165,-70]],'#f6efd6');
  poly([[225,0],[-165,70],[-132,0]],'#93c1c4');
  poly([[-56,0],[-109,-11],[-109,11]],'#192639');dot(c,26,0,34,'#193748');dot(c,27,-1,24,'#6ccfdd');dot(c,20,-8,8,'#ffe8c9');
  for(let i=0;i<3;i++)fill(c,-117+15*i,23,8,8,ink);plot(c,[[-67,-58],[2,-111]],'#e8c797',4);dot(c,2,-111,7,'#fc9268');
  c.restore()
}
const low=surface(),hi=surface();
function sample(c,i,on,t,u){
  const phase=t*pi/3;
  let b= i===12?Math.floor(t*(2+4*u)*(on?2:1))/(on?2:1)/(2+4*u):t;
  let x=500+(i===10?u*240:134)*Math.sin(b*pi/3),y=270+40*Math.cos(b*pi/3);
  if(i===9){
    fill(c,0,0,W,H,ink);
    for(let j=0;j<8;j++)for(let k=0;k<17;k++){
      const a=72+48*k,b=76+48*j;
      const sx=a+24+(on?u*44*(seed(Math.floor(t*6))-0.5):0);
      const sy=b+24+(on?u*44*(seed(Math.floor(t*6)+42)-0.5):0);
      fill(c,a,b,46,46,sy>456-sx*.4?'#39746e':'#202f41');dot(c,sx,sy,4,'#f7f8f6');
    }
    plot(c,[[72,427],[887,101]],orange,3);return;
  }
  const base=48+Math.round(u*17)*8;
  let n=i===11?(on?Math.round(240/(1+u*(2+Math.sin(phase)*2))):240):i===12?480:base;
  const reconstruct=on&&[1,2,3,4].includes(i);
  if(reconstruct)n*=2;
  const factor=on&&[0,1,2,3,4,5].includes(i)?(i===0||i===5?2+Math.floor(3*u):2):1;
  let h=Math.round(n*9/16);
  if(hi.canvas.width!==n*factor||hi.canvas.height!==h*factor){hi.canvas.width=n*factor;hi.canvas.height=h*factor}
  hi.setTransform(n*factor/W,0,0,h*factor/H,0,0);field(hi,x,y);
  low.canvas.width=n;low.canvas.height=h;
  low.imageSmoothingQuality='high';low.drawImage(hi.canvas,0,0,n,h);
  if(factor===1&&i!==12){
    const d=low.getImageData(0,0,n,h),p=d.data;
    // Quantize partial coverage to make the single sample staircase visible.
    for(let k=0;k<p.length;k+=4)if(p[k]>95&&p[k]<210&&p[k+2]<130){p[k]=215;p[k+1]=115;p[k+2]=80}
    low.putImageData(d,0,0);
  }
  if(on&&(i===6||i===7)){
    let d=low.getImageData(0,0,n,h),p=d.data,a=p.slice();
    for(let k=n*4+4;k<p.length-n*4-4;k+=4){
      let dx=Math.abs(a[k+4]-a[k-4]),dy=Math.abs(a[k+4*n]-a[k-4*n]);
      if(Math.max(dx,dy)<54)continue;
      let off=dx>dy?4:4*n;
      if(i===7&&Math.min(dx,dy)<15)continue;
      for(let j=k;j<k+3;j++)p[j]+=u*((a[j-off]+a[j+off])/2-a[j]);
    }
    low.putImageData(d,0,0)
  }
  c.imageSmoothingEnabled=false;c.drawImage(low.canvas,0,0,W,H);
  if(i===8&&!on){c.globalAlpha=.4;c.drawImage(low.canvas,-95*u*Math.cos(phase),30*u*Math.sin(phase),W,H);c.globalAlpha=1}
  if(on&&[3,4,8,10].includes(i)){
    const vx=(i===8?95*u:60)*Math.cos(phase),vy=-25*Math.sin(phase);
    for(let j=-2;j<=2;j++)for(let k=-1;k<=1;k++){
      let px=x+j*61,py=y+k*33;c.save();c.translate(px,py);c.rotate(Math.atan2(vy,vx));
      c.shadowBlur=4;c.shadowColor=ink;let r=Math.hypot(vx,vy);plot(c,[[0,0],[r,0],[r-8,-5],[r,0],[r-8,5]],'#87fff1',3);c.restore()
    }
  }
  let caption=i===12?(on?'2× display cadence':'1× display cadence'):n+' × '+h+(factor>1?'    ·    '+factor**2+' samples':'');
  fill(c,48,439,315,51,'#0c1221d9');text(c,caption,65,472,on?mint:orange,19)
}
Atlas.add(10,aa,sample);
})();

// Camera studies. Image-space experiments use the same Cycles plate.
;(()=>{
const post=[
["HDR keeps track of very bright light. Turn down a photo of a sunny sky and you may find detail in clouds that looked white.","Dim both views. The brightest bars in A all turn the same gray. In B you can still tell which ones were brighter.","Brightness lost","Brightness saved","Dim the image"],
["Tone mapping fits bright sunlight and deep shade onto one screen. Think of seeing both a room and the view out its window.","Raise the light level. Bright bars in A turn solid white together. B squeezes their brightness into smaller steps.","Cut off at white","Fit to screen","Light level"],
["ACES helps film crews keep colors consistent across cameras and screens. One step decides how a bright light fades to white.","Look at the orange bars. This simplified curve makes the brightest ones fade toward white gradually in B.","Cut off at white","ACES example","Light level"],
["A filmic curve softens the jump to white or black, like a photo where you can still see folds in a sunlit white shirt.","Raise the light level. The line under B bends near the top. Bright bars stay distinct for longer before reaching white.","Sharp cutoff","Gentle curve","Light level"],
["AgX is a way to turn a scene’s brightness into screen colors. Very bright colors turn pale as they approach white.","Move the slider right. Look at the bright loops of the white sculpture in B. More of their rounded shape comes through.","Standard","AgX","Amount of AgX"],
["Color grading sets a mood by changing colors. The same room can feel cooler if the shadows turn blue.","Watch the wall by the stairs and the dark pedestal in B. Increase the effect to cool the shadows while keeping the sun warm.","Original colors","Cool shadows","Color change"],
["A LUT is a lookup table for colors. It can give every shot the same look by replacing each color with a chosen one.","Move the slider. The colored strip and the room in B follow the same replacement rules. Look for the shift toward pink.","Original colors","Color replacements","Effect strength"],
["A camera can adjust to a change in brightness, like your eyes getting used to a dark cinema.","Watch the stairs after the light changes. A stays too dark or bright. B gradually brings the steps back into view.","Fixed exposure","Adjust automatically","Adjustment speed"],
["EV100 is a camera exposure number based on ISO 100. One step higher means half as much exposure, so the picture gets darker.","Compare 15 in A with 16 in B. Lower B to 15 to match the brightness. The shadows stay in the same places.","EV100 of 15","Change EV100","EV100"],
["Local exposure adjusts parts of a photo separately. It can brighten a dark doorway while keeping a sunny wall bright.","Brighten the shadows. Look at the stairs in B and then at the white sculpture. The stairs change more.","One setting","Lift dark areas","Shadow brightness"],
["Bloom is the soft glow that spreads beyond a bright spot, like the halo around a streetlight at night.","Widen the glow. In B light spills past the white sculpture and softens the edges around the bright arch.","No glow","Soft glow","Glow width"],
["A bright light can bounce around inside a lens and leave extra colored spots across the picture.","Follow the moving light. In B a row of faint shapes crosses the room. Turn up the effect to see them more clearly.","Light alone","Extra reflections","Flare strength"],
["Some wide movie lenses turn a bright light into a long horizontal streak. You might see one across a car’s headlights.","Follow the bright spot. Drag the slider right to stretch the thin blue line across B.","Round glow","Wide streak","Streak length"],
["Depth of field is how much of a scene looks sharp from near to far. In a portrait the face can be sharp and the park behind it soft.","Turn up the blur. Compare the steps behind the shiny ball with the ball itself. The steps lose their edges first.","More in focus","Less in focus","Background blur"],
["Bokeh is the look of the blur. Out-of-focus fairy lights may become circles or little shapes with straight sides.","Make the lights bigger. A has round spots. In B the lens opening has six sides and so do the lights.","Circles","Six-sided lights","Blur size"],
["A camera gathers light for a short time. If it moves during that time, even a still room can look streaky.","Pause at 1 s during a fast pan. Lengthen the shutter time and watch the whole room smear sideways in B.","Quick snapshot","Longer exposure","Shutter time"],
["One moving object can leave a streak while everything else stays sharp, like a passing bike in front of a building.","At 1 s, increase the shutter time. Only the gold ball leaves a trail in B. Look at the sharp stairs behind it.","Sharp ball","Moving blur","Shutter time"],
["A lens can bend colors by slightly different amounts. A dark edge against a bright sky may pick up a thin colored rim.","Increase the separation. Check the outlines near the left and right edges of B for blue and orange fringes.","Colors line up","Colored rims","Color separation"],
["A vignette darkens the corners of a picture. Your eye tends to settle on the brighter subject in the middle.","Darken the edges of B. Compare the top corners with the shiny ball in the middle.","Even brightness","Dark corners","Corner darkness"],
["Film grain is a pattern of tiny light and dark specks, like the texture of an old photograph.","Watch the plain wall above the stairs. Make the grain larger to see the specks changing from frame to frame in B.","Clean picture","Film grain","Grain size"],
["A lens can make straight lines appear curved. A wide-angle shot might make a doorway look bowed.","Look near the corners. Increase the bend and follow the grid lines in B as they curve with the room.","Straight lines","Curved lines","Bend"],
["Sharpening makes an edge stand out by making its light side lighter and its dark side darker.","Look at the grooves below the white sculpture. Raise the strength. Too much adds bright outlines around the edges in B.","Soft edges","Sharper edges","Strength"],
["Aperture is how wide the lens opens. Shutter time is how long light gets in. ISO changes how bright that light looks in the photo.","Imagine shooting indoors. Keep the opening and time fixed, then raise ISO in B. The whole room brightens.","ISO 100","Raise ISO","ISO"],
["A movie camera lets you decide what gets attention. Shifting focus from one subject to another can guide your eye without a cut.","Look inside the wide frame in B. Watch focus shift between the white sculpture on the left and the stairs on the right.","Full picture","Changing focus","Focus speed"],
["A longer lens shows a narrower view. A smaller camera sensor also captures less of the scene, like cropping a photo.","Keep the sensor at 36 mm. Increase the lens length and watch the ball fill B as the sides of the room disappear.","28 mm lens","Longer lens","Focal length"],
["Small camera movements can make a shot feel handheld, like a phone video taken while walking.","Turn up the shake. The arch, stairs and balls all shift together in B. A stays steady.","Tripod","Handheld","Shake strength"],
["White balance helps a white object look white under colored light. Think of a white shirt in a yellow room.","Use the white sculpture as your guide. Cool the picture in B until the warm tint fades. Too far and it turns blue.","Warm tint","Cooler balance","Cooling"]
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
function plate(i,u){
  const key=i+'/'+Math.round(u*100);
  if(cache.has(key))return cache.get(key);
  if(cache.size>14)cache.clear();
  const c=surface(); c.drawImage(image('gi'),0,0,W,H);
  if(i===21){c.filter='blur(1px)';c.drawImage(c.canvas,0,0);c.filter='none'}
  let neighborhood;
  if(i===9){
    const soft=surface();
    soft.filter='blur(24px)';soft.drawImage(c.canvas,0,0);
    neighborhood=soft.getImageData(0,0,W,H).data;
  }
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
      if(i===9){
        const nearby=(neighborhood[k]+2*neighborhood[k+1]+neighborhood[k+2])/1020;
        v+=u*130*Math.sin(l*pi)*(1-nearby)**1.5;
      }
      if(i===17)v=sample(1+(j-1)*.027*u,j);
      if(i===20)v=sample(1+u*(.0000013*(dx*dx+dy*dy)-.37),j);
      if(i===21&&x>2&&x<W-3&&y>2&&y<H-3)v+=u*5*(v-(src[k+j-8]+src[k+j+8]+src[k+j-8*W]+src[k+j+8*W])/4);
      if(i===26)v*=1+u*(j-1)*.34;
      p[k+j]=v;
    }
  }
  c.putImageData(a,0,0);
  if(i===6)for(let j=0;j<12;j++){let v=j*22;fill(c,150+j*55,436,54,38,'rgb('+[v,255-v,150].map((s,k)=>s+(table[k][s]-s)*u).join(',')+')')}
  if(i===20)for(let j=0;j<=16;j++){
    const warp=(x,y)=>{
      let scale=1;
      const a=1-.37*u,b=u*.0000013*(x*x+y*y);
      for(let n=0;n<5;n++)scale-=(scale*(a+b*scale*scale)-1)/(a+3*b*scale*scale);
      return [480+x*scale,270+y*scale];
    };
    for(let d=0;d<2;d++)plot(c,Array.from({length:65},(_,k)=>d?warp(j*60-480,k*10-320):warp(k*18-576,j*60-450)),'#ffffffa0',2.1)
  }
  cache.set(key,c.canvas);return c.canvas;
}
let grain=surface(480,270),noise=grain.createImageData(480,270);
function camera(c,i,on,t,u){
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
    if(!on&&i===21){c.filter='blur(1px)';draw();c.filter='none'}
    else c.drawImage(plate(i,on?u:0),0,0);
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
    fill(c,38,434,210,48,'#0b111bbb');text(c,i===8?'EV100  '+(on?k:15):'ISO  '+(on?100*2**k:100),56,466);return;
  }
  if(i===24){let f=on?28+Math.round(u*78):28;draw(f/28);fill(c,45,435,234,48,'#080e17ca');text(c,f+' mm   /   36 mm',64,467);return}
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
["TAA smooths a jagged edge by remembering earlier pictures. Each frame checks a slightly different spot on the same wing.","Each new frame adds a dot in B. At 2.6 s, look along the dotted line. The squares mix orange and blue where the wing meets the sky.","One frame","Remember past frames","Frames to keep"],
["A game can draw a small picture, then use detail from earlier pictures to build a larger one. This is temporal upscaling.","Lower the starting resolution. Watch the antenna in A. B shows the goal of filling in extra pixels to keep that thin line visible.","Fewer pixels","More pixels","Starting resolution"],
["NVIDIA’s DLSS Super Resolution uses trained AI and earlier frames to turn a small picture into a sharper, larger one.","Look at the round window. This shared upscaling example shows the goal of DLSS, FSR and XeSS. It doesn’t run those tools.","Small picture","Upscaling goal","Starting resolution"],
["AMD’s FSR can enlarge a game image. FSR 2 tracks movement to reuse detail from older frames, like the tip of this moving ship.","Watch the pointed nose as you lower the starting resolution. B shows the shared upscaling goal. This is an illustration of FSR 2.","Small picture","Upscaling goal","Starting resolution"],
["Intel’s XeSS Super Resolution uses trained AI to combine current and earlier pictures. Think of keeping a moving antenna visible.","Look at the antenna and its tiny light. This is the same upscaling example used for DLSS and FSR. It shows the goal of XeSS.","Small picture","Upscaling goal","Starting resolution"],
["MSAA checks several spots inside a pixel in one frame. If a wing covers half of them, the pixel can be half wing color and half sky.","Count the dots in a square along the edge. More checks in B give it more shades to smooth out the steps. All checks happen at once.","One spot","Several spots","Checks per pixel"],
["FXAA looks for sharp color changes in the finished picture. It softens the steps along a slanted edge like the side of a wing.","Raise the smoothing. In B the wing looks less jagged. Check whether the three small dark squares also get softer.","Original edges","Soften edges","Smoothing"],
["SMAA looks for patterns in jagged edges, like a staircase along a wing. The pattern helps it choose which pixels to blend.","Raise the smoothing. Compare the sloping wing with the little square marks on the ship. B targets the steps along the slope.","Original edges","Follow the steps","Smoothing"],
["To reuse an old picture, first move its details to where they are now. Otherwise a moving ship can leave a ghost behind.","At 0.2 s, look for two windows in A. B lines up the old and new positions so you see one window. Increase the gap to see why.","Old picture left behind","Positions lined up","Time between pictures"],
["Jitter moves a tiny checking point inside each pixel. Over several frames it sees parts of a thin line that one fixed point can miss.","Follow a white dot near the orange line. In A it stays put. In B the square changes color when its dot crosses the line.","Fixed dots","Moving dots","Dot travel"],
["A motion vector is an arrow showing how far and which way a point moved between pictures. A moving ship needs arrows. Still stars don’t.","Watch the arrows on B flip as the ship turns back. Increase its travel to make the arrows longer when it speeds past the center.","Picture alone","Movement arrows","Travel distance"],
["When a game gets busy it can draw fewer pixels to keep up. It can bring the detail back when the work eases.","Raise the workload. Watch the numbers below B fall as the ship gets blockier, then climb as the picture clears.","Fixed resolution","Changing resolution","Workload"],
["Frame generation estimates a picture between two others. It can make movement look smoother without checking the controls more often.","Slow the playback down. B shows one extra position between each pair of steps in A. Watch the tip of the ship.","Original frames","Extra frames","Playback speed"]
];
function field(c,x,y,scale=1){
  let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#10172a');g.addColorStop(1,'#283b55');fill(c,0,0,W,H,g);
  for(let j=0;j<65;j++){dot(c,960*seed(j*3),540*seed(j+70),1+2*seed(j),'#edf8ff99')}
  glow(c,130,230,240,'#2d7d9044');
  c.save();c.translate(x,y);c.scale(scale,scale);
  const poly=(pts,col)=>{c.beginPath();for(let [a,b] of pts)c.lineTo(a,b);c.fillStyle=col;c.fill()};
  for(let r=0;r<3;r++)poly([[-152,-32+r*32],[-260+r*17,-24+r*32],[-152,-17+r*32]],['#fea679','#ffe3a1','#ff7a4a'][r]);
  for(let s of [1,-1])poly([[135,0],[-154,145*s],[-103,40*s],[-154,18*s]],'#dc7856');
  poly([[225,0],[-165,70],[-132,0],[-165,-70]],'#f6efd6');
  poly([[225,0],[-165,70],[-132,0]],'#93c1c4');
  poly([[-56,0],[-109,-11],[-109,11]],'#192639');dot(c,26,0,34,'#193748');dot(c,27,-1,24,'#6ccfdd');dot(c,20,-8,8,'#ffe8c9');
  for(let i=0;i<3;i++)fill(c,-117+15*i,23,8,8,ink);plot(c,[[-67,-58],[2,-111]],'#e8c797',4);dot(c,2,-111,7,'#fc9268');
  c.restore()
}
// Magnify the same straight segment on the orange wing in both lessons.
// TAA accumulates positions over time. MSAA tests them all in one picture.
function wing(c,temporal,on,t,u){
  const scale=.78,cx=253,cy=297,wingX=-88,slope=145/289;
  const sx=cx+wingX*scale,sy=cy+(wingX-135)*slope*scale;
  field(c,cx,cy,scale);
  const n=on?[2,4,8][Math.round(2*u)]:1;
  const count=temporal&&on?Math.min(n,1+Math.floor((t%4)*n/2.6)):n;
  const tests= n===1?[[.5,.5]] : n===2?[[.25,.75],[.75,.25]] :
    [[.375,.125],[.625,.875],[.125,.625],[.875,.375],[.5625,.3125],[.3125,.8125],[.8125,.5625],[.1875,.4375]];
  const x0=487,y0=101,w=68,cols=6,rows=5;
  c.strokeStyle=mint;c.lineWidth=3;c.strokeRect(sx-30,sy-25,60,50);
  for(const d of [-1,1])plot(c,[[sx+30,sy+d*25],[x0,y0+(d+1)*rows*w/2]],'#adf9d099',2);
  const edge=x=>rows/2+slope*(x-cols/2);
  for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
    const x=x0+k*w,y=y0+j*w;
    let inside=0;
    for(let a=0;a<count;a++)if(j+tests[a][1]>=edge(k+tests[a][0]))inside++;
    const f=inside/count;
    fill(c,x,y,w-2,w-2,'rgb('+(27+193*f)+','+(43+77*f)+','+(67+19*f)+')');
    for(let a=0;a<count;a++){
      const px=x+tests[a][0]*w,py=y+tests[a][1]*w;
      dot(c,px,py,5,'#142135');dot(c,px,py,3.5,'#fff');
    }
  }
  c.save();c.setLineDash([9,6]);
  plot(c,[[x0,y0+w*edge(0)],[x0+cols*w,y0+w*edge(cols)]],mint,3);c.restore();
  text(c,'Wing edge',108,477,'#e7efff',24);
  const frames=temporal?count:1;
  text(c,frames+(frames===1?' frame':' frames')+'   ·   '+count+(count===1?' check':' checks')+' per pixel',x0,484,on?mint:orange,23);
}
const low=surface(),hi=surface();
function sample(c,i,on,t,u){
  if(i===0||i===5)return wing(c,i===0,on,t,u);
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
  const base=i===8||i===10?160:48+Math.round(u*17)*8;
  let n=i===11?(on?Math.round(240/(1+u*(2+Math.sin(phase)*2))):240):i===12?480:base;
  const reconstruct=on&&[1,2,3,4].includes(i);
  if(reconstruct)n*=2;
  const factor=reconstruct?2:1;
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
  if(on&&[8,10].includes(i)){
    const vx=(i===8?95*u:122*u)*Math.cos(phase),vy=-(i===8?30*u:20)*Math.sin(phase);
    for(let j=-2;j<=2;j++)for(let k=-1;k<=1;k++){
      let px=x+j*61,py=y+k*33;c.save();c.translate(px,py);c.rotate(Math.atan2(vy,vx));
      c.shadowBlur=4;c.shadowColor=ink;let r=Math.hypot(vx,vy);
      if(r>5){
        const pts=[[0,0],[r,0],[r-10,-7],[r,0],[r-10,7]];
        plot(c,pts,ink,7);plot(c,pts,'#87fff1',3);
      }
      c.restore()
    }
  }
  const caption=i===12?(on?'2 pictures per step':'1 picture per step'):n+' × '+h+' pixels';
  fill(c,48,439,282,51,'#0c1221d9');text(c,caption,65,473,on?mint:orange,24)
}
Atlas.add(10,aa,sample);
})();

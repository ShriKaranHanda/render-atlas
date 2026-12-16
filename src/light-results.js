// Outcome-first studies. The explanations in light.js isolate mechanisms and sample locations.
// Animated budgets are hypothetical limits, not throughput measurements.
;(()=>{
const {PI,sin,cos,abs,min,max,floor,round,sqrt,hypot,exp}=Math,T=2*PI
const W=960,H=540, navy='#101626',gold='#ffd98f',cream='#fff1cf',aqua='#5ffff1',blue='#83c7ff',coral='#fe7850'
const cap=a=>min(1,max(0,a))
const budget='This illustrates a possible tradeoff under a fixed time or memory budget. It is not a benchmark. With sufficient resources both methods can produce the same picture.'
const lighting=[
 ['Look underneath the knot and inside the stairwell. Light bouncing off the terracotta wall warms pale objects in the shade.','Direct light','Bounced light','Bounce mix',true],
 ['Watch the amber glow on the back wall. With live lighting it follows the pendant as the light swings.','Static glow','Live glow','Lamp travel',false],
 ['Move the pendant away from the left wall. Baking saves work in a static room, but the warm patch stays behind after the lamp moves.','Live bounce','Baked bounce','Lamp position',true],
 ['Look at the diagonal light across the back wall. A coarse lightmap leaves a staircase along the edge. Raise its resolution to smooth it.','Coarse bake','Finer bake','Resolution',true],
 ['The moving ball looks pasted in when it keeps one color. Local lighting lends it the color of each alcove it passes.','One tint','Local tints','Probe spacing',false],
 ['Watch the ball rise toward the pendant. A single layer keeps the bottom lighting all the way up. A volume makes it brighter near the ceiling.','One height','3D lighting','Ball travel',false],
 ['The lamp moves and the white ball picks up a warm glow. Updating indirect light takes time. Slow the updates to see the color fall behind.','Fixed probes','Updating probes','Update lag',false],
 ['Reusing recent light can smooth a grainy image, but the old glow can linger after the pendant swings away.','Fresh samples','Reused light','Reuse time',false],
 ['Look at the reflected peach tint across the floor. Too few surface samples leave patches. Increase the count to fill the gaps.','Sparse coverage','More samples','Sample density',true],
 ['The light behind this thin divider should stay on the left. Large cells can lose the wall and spill orange light onto the far vase.','Coarse cells','Finer cells','Resolution',true],
 ['Pan until the red panel leaves the screen. Its red spill can disappear from the white vase even though the panel is still lit.','Full scene','Screen only','Camera pan',true],
 ['Pan past the red panel. The fallback keeps the vase warm after the panel slips out of view.','Screen only','With fallback','Camera pan',true],
 ['Look at the staircase. More bounces carry light deeper into the shaded room and soften the dark bands between steps.','One bounce','More bounces','Bounce mix',true],
 ['Watch the white knot pick up the wall color, especially under the loops. A bright wall can tint a neutral object without touching it.','Neutral fill','Colored fill','Tint strength',true],
 ['The shaded vase is hard to read in sunlight alone. The blue sky opens up the dark side, preserving its rounded shape.','Sun alone','Sun and sky','Sky strength',true],
 ['Extend the canopy. The vase grows darker as the roof hides more of the sky. Uniform fill keeps it too bright.','Even sky light','Sheltered','Roof depth',true],
 ['Look at the two sides of the vase. Under an overhang, light favors the side facing the open sky.','Even fill','Open-side fill','Roof depth',true],
 ['Move the light. The soft, directional shading survives in the simplified lighting, while small, bright details fade.','Detailed light','Low-order SH','Light direction',true],
 ['Turn the panorama. The reflective vase picks up the light and color of the sunset around it.','Studio fill','Sunset lighting','Sky rotation',true],
 ['A clipped sky leaves the vase dull. Recovering the bright sun adds a sharp glint and a much stronger shadow.','Clipped sky','HDR sky','Sun strength',true],
 ['Lower the sun. The sky and sunlit columns warm together at low angles and the shadows stretch across the terrace.','Fixed colors','Sun and sky','Sun height',true],
 ['Look along the row of columns. Their shadows run parallel in sunlight and fan away from a nearby lamp.','Nearby light','Distant sun','Light angle',true],
 ['Read the three bays from left to right. A point fills the wall, a spot isolates the vase and a wide panel softens its shadow.','Three points','Point · spot · panel','Beam width',true],
 ['Increase the panel width. A reflection that accounts for its area spreads into a broad strip on the glazed vase.','Point estimate','Panel estimate','Panel width',true],
 ['Look at the wall above the vase. A shaped wall light can create distinct wings of light that a generic beam misses.','Uniform beam','Fixture pattern','Beam spread',true],
 ['Follow the slashes of light sweeping over the wall. A single lamp can suggest a window with moving blinds.','Open beam','Window pattern','Slat spacing',false],
 ['The teal strip is visible in both rooms. Only the second lights up the floor and the edge of the vase.','Glow only','Glowing panel','Panel power',true],
 ['The hanging fixture explains where the warm spot comes from and gives the shelf a human scale.','Hidden source','Visible lamp','Lamp height',true],
 ['Check which side of the vase catches the key light. Matching the pendant makes a staged shot more believable.','Conflicting key','Aligned key','Key strength',true],
 ['A soft fill reveals the dark half of the glaze. A thin backlight separates the silhouette from the wall.','Key only','Three lights','Fill strength',true],
 ['Find the cool line on the far shoulder. It makes the dark vase stand out against the dark wall.','No rim','Rim light','Rim strength',true],
 ['A white card off camera lifts the right side of the vase. Notice that the shadow still points in one direction.','Key only','Reflected fill','Card size',true],
 ['With a small opening, a lot of samples miss the sky. Guiding them through the window reduces speckles at the same sample count.','Unguided','Portal guided','Opening size',false,'A portal guides sampling. It should not make the final room brighter.'],
 ['Watch the procession of lights. Ignoring irrelevant lights at other depths can keep movement smooth through a busy street. Pause to compare the lighting.','Over budget','Clustered','Street density',false,budget],
 ['Watch the lights glide past. Testing fewer lights per patch can leave enough time to draw more frames without changing their color.','Over budget','Tiled','Street density',false,budget],
 ['Compare the smooth pavement with the sparkling estimate. Testing fewer lights saves work but introduces grain. Increase the sample budget to settle it.','All lights','Sampled lights','Sample budget',false],
 ['Watch the colored pools on the wet street. Sharing useful light samples reduces the flashing grain on the road.','Independent','Reused picks','Lamp count',false],
 ['Look at the street between the lights. Filtering turns flickering spots into smoother pools but can soften small reflections.','Sparse samples','Filtered','Sample budget',false],
 ['The orange lamp should illuminate only the left niche. A visibility check prevents the vase on the right from glowing through stone.','Leaking','Blocked','Lamp power',true],
 ['Move the same lamp farther away. Doubling the distance to a surface facing the lamp gives a quarter of the illuminance.','Near lamp','Movable lamp','Lamp distance',true],
 ['Sweep from an amber evening lamp toward blue daylight. Notice how the same white ceramic changes under fixed camera white balance.','Daylight','Variable light','Temperature',true],
 ['Scrub from dawn to dusk. Compare the direction and length of the shadows with the midday view.','Noon','Time of day','Time of day',true]
]
const shadows=[
 ['Look along the sloping shadow edge. Higher resolution cuts the steps into finer pieces.','Coarse map','Detailed map','Resolution',true],
 ['The nearest column needs the most shadow detail. Put more of the available resolution there and compare the distant column.','Single map','Cascades','Near detail',true],
 ['A change in resolution can cut a visible notch across a shadow. Widen the transition to soften that seam.','Hard switch','Blended','Transition width',true],
 ['Inspect the long stepped shadows. Fine pages can sharpen the visible area while other regions use less memory.','Coarse coverage','Fine pages','Detail budget',true],
 ['The jagged outline softens into a smoother edge. Too much filtering blurs even the part touching the base.','Single test','Filtered','Filter width',true],
 ['Follow a shadow away from the column. It starts sharp at contact and grows softer with distance.','Fixed blur','Variable blur','Source width',true],
 ['Look underneath the raised stone. Filling in the missing shadows under its feet makes the object feel planted.','Missing contact','Contact shadows','Contact strength',true],
 ['Pan the post out of frame. A screen-only technique can lose the long shadow that should still cross the ground.','Full scene','Screen only','Camera pan',true],
 ['Compare the distant columns. Beyond the near shadow range they can seem to float. Distance fields can restore their soft shadows.','Near shadows','Extended shadows','Shadow softness',true],
 ['The figure feels more grounded with a soft shadow following its body. The fingers and toes are too fine for this proxy.','No proxy','Body shadow','Softness',false],
 ['Widen the source. The far end of the shadow softens while the contact point remains anchored to the column.','Point light','Area light','Source width',true],
 ['The passing cloud dims both the stone and its shadow. Increase density to make direct sunlight fade across the terrace.','Clear','Clouds','Cloud density',false],
 ['The stripes are a self-shadow error. Increase the offset until they disappear. Too much opens a gap at the base.','No offset','Adjusted','Offset',true],
 ...Array(10).fill(null)
]
const reflections=[
 ['Pan past the amber sign. Its reflection can abruptly disappear when the sign leaves the camera view.','Full reflection','Screen only','Camera pan',true],
 ['With too few search steps, the far end of the reflection breaks up. Bigger jumps through empty space can reach farther on the same budget.','Fixed steps','Adaptive steps','Step budget',true,budget],
 ['Slide the polished ball across the gallery. Reflected lights on its surface make the metal feel part of the room.','Plain metal','Local capture','Ball position',true],
 ['Watch the green bar. A saved reflection is cheap but the bar in the floor stays put while the real one moves.','Live','Snapshot','Bar travel',false],
 ['Slide the ball. The reflected doorway should move across its surface as the ball approaches a wall. A distant capture can look stuck to it.','Fixed capture','Box corrected','Ball position',true],
 ['A polished floor can show a complete upside-down arch with a crisp join at its base. Raise the reflectivity to see it clearly.','Matte','Mirror floor','Reflectivity',true],
 ['Move the camera past the amber sign. Tracing the scene keeps its reflection visible beyond the edge of the image.','Screen only','Traced','Camera pan',true],
 ['The torchlight in the floor holds together when the sign goes out of frame. The fallback supplies the missing part.','Screen only','Hybrid','Camera pan',true],
 ['Watch the lower half of the frame. Accumulating more scattered samples gives a softer reflection with less dancing grain.','Few samples','Accumulated','Roughness',false],
 ['Raise roughness. Reflected pillars spread into broad bands while the real pillars stay crisp.','Polished','Rough','Roughness',true],
 ['Watch the edge of the blue glaze. Oblique surfaces reflect more of the pale sky, leaving a brighter outline.','Uniform gloss','Angle-dependent','Sky brightness',true],
 ['Follow the bright glint as the lamp moves. Increasing roughness spreads it over the glaze and reduces the peak.','Diffuse','Highlight','Roughness',false],
 ['Small bright flecks sparkle as the light travels. Filtering turns the busiest glitter into a more stable highlight.','Unfiltered','Filtered','Fine detail',false]
]
const rays=[
 ['With a tight frame budget, faster ray tests can keep motion smooth. Compare the same still geometry when paused.','Slower updates','Accelerated','Scene density',false,budget],
 ['Move the lamp. A visibility test keeps the vase dark until the beam clears the divider.','No check','Checked','Lamp position',true],
 ['Add more columns and watch the pan. Skipping large groups of misses can leave time for more frames.','Brute force','Grouped tests','Column count',false,budget],
 ['With a fixed memory budget, sharing one mesh leaves room for more copies. The shape of each copy stays the same.','Separate copies','Shared mesh','Population',true,budget],
 ['Follow the warm tint from the wall onto the white sculpture. Light can reach a shaded surface after bouncing.','Direct','Indirect too','Bounce mix',true],
 ['Pan until the amber sign leaves the top of the frame. Its light still belongs in the polished floor.','Screen trace','Scene trace','Camera pan',true],
 ['A large light wraps around the columns. The farther the shadow stretches, the less distinct its outline becomes.','Point source','Wide source','Light size',true],
 ['The background bends through glass. Increasing its tint darkens the thicker middle more than the edges.','Opaque','Transmitted','Tint strength',true],
 ['The clear sphere bends light into a bright crescent on the floor. Its shadow can contain a concentrated patch of light.','No caustic','Focused light','Focus strength',true],
 ['Look at the shaded wall and metal ball. More paths reduce grain while the light and composition stay the same.','Few paths','More paths','Sample budget',false,'The comparison models sampling noise over a Cycles render.'],
 ['Compare the shadowed arch and the fine fluting. Filtering a low-sample render removes distracting grain but can erase fine detail.','Two samples','Denoised','Filter mix',true],
 ['Watch the moving vase. Blending old frames leaves a ghost trail unless the old image is aligned with the motion.','Stale history','Motion aligned','Speed',false],
 ['A strong blur can wipe out the small glint along with the grain. Treating the highlight separately keeps the finish glossy.','Single blur','Separate signals','Filter radius',true],
 ['At equal sample counts a small bright source can cause flickering specks. Favoring useful directions reduces that noise.','Uniform picks','Guided picks','Light width',false],
 ['Look at the pale wall and the floor. Fine, evenly distributed noise is less conspicuous than clumps at the same sample count.','White noise','Blue noise','Grain size',true]
]
let c,i,b,t,u,phase,state
const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
const oval=(x,y,w,h,f)=>{c.beginPath();c.ellipse(x,y,w,h,0,0,T);c.fillStyle=f;c.fill()}
function path(pts){c.beginPath();for(let j=0;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1])}
function poly(pts,f){path(pts);c.closePath();c.fillStyle=f;c.fill()}
function line(pts,f,w=2){path(pts);c.strokeStyle=f;c.lineWidth=w;c.stroke()}
function ramp(g,stops){stops.forEach((f,j)=>g.addColorStop(j/(stops.length-1),f));return g}
function V(y,h,...stops){return ramp(c.createLinearGradient(0,y,0,y+h),stops)}
function X(x,w,...stops){return ramp(c.createLinearGradient(x,0,x+w,0),stops)}
function glaze(x,y,w,h,col,a=1){
 c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=cap(a)
 oval(0,0,1,1,ramp(c.createRadialGradient(0,0,0,0,0,1),[col,col+'8a',col+'36',col+'00']));c.restore()
}
function ball(x,y,r,key=-.48,light=cream,mid='#bc8d7a',shadow='#602c3c'){
 oval(x,y,r,r,ramp(c.createRadialGradient(x+r*key,y-r*.44,1,x,y,r),[light,mid,shadow]))
 c.save();c.clip();glaze(x-r*key,y+r*.83,r*.9,r*.45,mid,.54);c.restore()
}
const scratch=new Map()
function layer(key,w,h){
 if(!scratch.has(key)){const el=document.createElement('canvas');el.width=w;el.height=h;scratch.set(key,el.getContext('2d'))}
 return scratch.get(key)
}
function grain(amount,scale=2,blueNoise=false,still=false){
 const g=layer(blueNoise?'blue':'random',512,288)
 if(!g.initialized){
   const im=g.createImageData(512,288),a=im.data;let n=421
   for(let y=0;y<288;y++)for(let x=0;x<512;x++){
     n=Math.imul(1664525,n)+1013904223>>>0
     let j=(y*512+x)*4,v=n>>>24
     // A small high-pass dither for the illustration, not a ranked sample table.
     if(blueNoise&&x>0&&y>0)v=255*cap((v-128)*.0037+.5+(.5-(a[j-4]+a[j-2048])/510)*.94)
     a[j]=a[j+1]=a[j+2]=v;a[j+3]=255
   }
   g.putImageData(im,0,0);g.initialized=true
 }
 const x=still?2:floor(t*23)%31,y=still?4:floor(t*15)%16
 c.save();c.globalCompositeOperation='overlay';c.globalAlpha*=cap(amount);c.imageSmoothingEnabled=false
 c.drawImage(g.canvas,x,y,960/scale,540/scale,0,0,960,540);c.restore()
}
function courtyard(from,to,mix){
 const a=Atlas.photo('blender-'+from),z=Atlas.photo('blender-'+to)
 if(!a.naturalWidth||!z.naturalWidth)return
 c.drawImage(a,0,0,W,H)
 if(mix){c.save();c.globalAlpha=cap(mix);c.drawImage(z,0,0,W,H);c.restore()}
}
// Surface of revolution. Cache only geometry so the light can move continuously.
const side=320
const profile=f=>.15+.188*exp(-((f-.633)**2)/.062)+.046*exp(-((f-.931)**2)/.00093)+.022*exp(-((f-.012)**2)/.0001)
let norm
function vase(x,foot,h,opt={}){
 const {key=-.72,power=1,light=[255,204,149],tint=[1,.92,.87],fill=.1,rim=0,gloss=.18,
        rough=.27,fresnel=0,strip=0,red=0,green=0,ambient=.18,reflection=false}=opt
 const g=layer('vase',side,side),im=g.createImageData(side,side),p=im.data
 if(!norm){
   norm=[]
   for(let j=0;j<side;j++){
     const f=j/side,r=profile(f),dr=(profile(f+.002)-profile(f-.002))/.004,m=1/hypot(1,dr)
     let row=[]
     for(let k=round(side*(.5-r));k<=side*(.5+r);k++){
       const nx=(k/side-.5)/r,nz=sqrt(max(0,1-nx*nx)),ny=dr*m
       const clay=sin(f*158)*.012+sin(k*23+j*2)*.008+sin(j*9+k)*.012
       const band=f<.027||f>.912&&f<.932||f>.395&&f<.408||f>.426&&f<.433
       row.push([4*(j*side+k),nx*m,ny,nz*m,clay,band, (1-nz)**3])
     }
     norm.push(row)
   }
 }
 let kx=key, ky=.57,kz=.7,n=1/hypot(kx,ky,kz)
 kx*=n;ky*=n;kz*=n
 const hx=kx,hy=ky,hz=1+kz,hn=1/hypot(hx,hy,hz)
 const specScale=2+rough*149
 for(let j=0;j<side;j++){
   const ao=1-.56*(j/side)**8
   const band=reflection?j<135?[32,88,158]:j<165?[251,178,82]:j<190?[57,45,77]:[80,52,37]:null
   for(let k=0,row=norm[j];k<row.length;k++){
     const [idx,nx,ny,nz,clay,metal,edge]=row[k]
     const diffuse=max(0,kx*nx+ky*ny+kz*nz)*power
     const keyLight=diffuse*(metal?.74:.84)
     const bare=max(0,.51*(nx+nz*.32))
     const fillLight=bare*fill+ambient+clay
     const rimLight=rim*max(0,nx*.9+ny*.4-nz*.42)**2+edge*fresnel
     const highlight=strip?gloss*cap((strip-abs(nx-hx*hn))*45)*cap((.096-abs(ny-hy*hn))*64)*cap(nz*5):
       gloss*exp((min(1,(nx*hx+ny*hy+nz*hz)*hn)-1)*970/specScale)/(1+2*rough)
     const left=red*(max(0,-nx)*.96+.3*nz),right=green*(max(0,nx)*.96+.18*nz)
     const a=(keyLight*light[0]+fillLight*180+left*221+right*50)*ao
     const z=(keyLight*light[1]+fillLight*198+left*75+right*190)*ao
     const q=(keyLight*light[2]+fillLight*234+left*34+right*163)*ao
     let s=295*highlight
     if(opt.flakes){
       // One unresolved flake direction versus a wider, variance-aware highlight.
       const sigma=.048+opt.flakes*.16
       const rx=nx-hx*hn,ry=ny-hy*hn
       const jx=sin(idx*.711+ny*4.9)*sigma,jy=sin(idx*2.714+nx*9.1)*sigma
       const dist=b?rx*rx+ry*ry:(rx+jx)**2+(ry+jy)**2
       s+=b?148*exp(-dist/(sigma*sigma*1.55)):1950*exp(-dist/.0019)
     }
     p[idx]=a*(metal?1.2:tint[0])+s+rimLight*143+(band?band[0]*.71:0)
     p[idx+1]=z*(metal?.69:tint[1])+s+rimLight*213+(band?band[1]*.71:0)
     p[idx+2]=q*(metal?.26:tint[2])+s+rimLight*255+(band?band[2]*.71:0)
     p[idx+3]=255
   }
 }
 g.putImageData(im,0,0)
 oval(x,foot,h*profile(.993),h*.014,'#393144')
 c.drawImage(g.canvas,x-.5*h,foot-h,h,h)
 oval(x,foot-h,h*profile(.004),h*.021,X(x-.17*h,.34*h,'#f7dca3','#c38c4a','#996335'))
 oval(x,foot-h,h*profile(.004)*.87,h*.013,'#201e24')
}
function hanging(x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s)
 line([0,-540,0,-40],'#151621',5)
 rect(-11,-61,22,28,X(-11,22,'#111728','#617080','#111827'))
 oval(0,2,18,21,cream)
 glaze(0,3,102,81,'#ffc675',.83)
 poly([-61,0,-27,-44,27,-44,61,0],X(-60,120,'#4f3c34','#826951','#2e2430','#11151c'))
 oval(0,0,61,5,'#efbe74');oval(0,0,48,3,cream);c.restore()
}
function shelf(){
 rect(0,0,W,H,V(0,409,'#121829','#313951','#1f2334'))
 for(let k=0;k<12;k++){rect(40+k*81,0,2,H,'#080d1a51');rect(42+k*81,0,1,H,'#ffffff16')}
 rect(0,375,W,165,V(375,165,'#8f604c','#634544','#3f2e33'))
 for(let j=0;j<66;j++)rect(0,376+random()*165,W,.7,'#1309132b')
}
function alcove(){
 shelf()
 const moving=[1,2,6,7].includes(i),pan=i===10||i===11
 const A=pan?245-570*u:103
 const swing=arg=>480+(i===1?100+229*u:315)*sin(arg+.31)
 const lamp=i===2?172+616*u:moving?swing(phase):480
 const bounce=i===1&&!b||i===2&&b||i===6&&!b?194:i===6||i===7&&b?swing(phase-u*1.38):lamp
 const available=!(pan&&((i===10&&b)||(i===11&&!b)))
 const red=available?1:cap((A+65)/115)
 const movingBall=i===4||i===5
 const x=i===4?480+260*sin(phase+.75):i===5?480:pan?610-251*u:480
 const y=i===5?290+(50+75*u)*sin(phase-.88):349
 const radius=88
 if(i===3){
   const step=b?max(2,47-46*u):72
   for(let j=0;j<375;j+=step){
     const yy=min(375-j,step)
     rect(510-j*1.02,j,680,yy,X(240,550,'#fcd2a9','#e8ae79','#ce8962'))
   }
   rect(0,375,960,80,V(375,80,'#ffbd7197','#ffbf7100'))
 }else if(pan){
   rect(A-66,0,130,369,X(A-65,130,'#cb4026','#ff6d42','#cc462f'))
   rect(A+54,0,9,371,'#ffe2a5')
   glaze(A+56,212,101,298,coral)
   glaze(183,294,420,281,coral,red*.46)
   glaze(94,415,538,92,coral,red*.91)
 }else if(i===8){
   rect(0,0,196,376,X(0,196,'#a84128','#f5804c'))
   const n=b?12+round(u*103):7
   for(let j=0;j<n;j++){
     const r=42+(b?18+58*u:0)
     glaze(421*random(),396+121*random(),r*1.7,r*.61,coral,.34)
   }
 }else if(movingBall){
   rect(0,0,158,375,X(0,158,'#8a2328','#de663b'))
   rect(802,0,158,375,X(802,158,'#38bcb8','#236679'))
   glaze(110,304,387,215,coral,.51);glaze(835,315,414,192,aqua,.42)
   glaze(102,399,428,89,coral,.62);glaze(829,419,394,95,aqua,.55)
   hanging(480,90,.82)
 }else{
   if(i===32){
     const span=21+u*165
     rect(145-span*.55,92,span,224,V(92,224,'#9dcaef','#ffdfae'))
     rect(148-span*.55+span*.51,91,7,231,navy)
     rect(141-span*.55,249,span+4,6,navy)
     glaze(168,226,90+span*2,257,cream,.6)
     glaze(172,412,280,55,cream,.48)
   }else{
     glaze(lamp,96,260,244,'#fec498',.46)
     hanging(lamp,91,.84)
     glaze(bounce,330,254,188,'#faaa64',.79)
     glaze(lamp,417,202,72,'#ffde97',.87)
   }
 }
 if(movingBall){
   const v=i===4?(b?round((x-180)/(30+165*u))*(30+165*u)+180:x):x
   const shadowY=446
   glaze(x,shadowY,150,24,navy,cap(y/428))
   const l=i===5?b?1.36-y/407:.31:.62
   ball(x,y,radius,-.27,cream,'#ad98a3','#261e34')
   c.save();oval(x,y,radius,radius,cream+'00');c.clip()
   if(i===4&&b){
     glaze(x-61,y+18,133,120,coral,1.75*cap((697-v)/490))
     glaze(x+60,y+14,154,140,aqua,1.45*cap((v-201)/490))
   }
   if(i===5){
     rect(0,0,960,540,'#12172d62')
     glaze(x,y-48,132,169,cream,l)
   }
   c.restore()
 }else{
   glaze(x,449,187,27,navy)
   const hot=cap(1-abs(bounce-480)/355)
   vase(x,446,264,{key:moving?(lamp-480)/230:-.6,power:pan?.49:.86,
     red:pan?red:i===8?.7:moving?max(0,(480-bounce)/341):0,fill:moving?.04+.56*hot:.08,ambient:moving?.07+.38*hot:.18})
 }
 if(i===7)grain(b?.08:.43,2.5)
 if(i===32)grain((b?.17:.76)/(1+1.7*u),2.5)
}
function partition(query=false){
 shelf()
 const lamp=query?92+675*u:207, a=query?(b?cap((lamp-517)/52):.87+.13*u):b?i===9?.06*(1-u):0:i===9?.96:.47+u*.5
 glaze(lamp,171,374,309,coral,.78)
 hanging(lamp,136)
 glaze(lamp,420,390,84,gold,.33+u*.65)
 rect(472,0,488,540,'#10192bce')
 glaze(611,281,230,290,coral,a)
 glaze(611,415,248,56,gold,a*.57)
 glaze(704,445,179,28,navy)
 vase(704,446,261,{power:.1+a*.7,red:a,ambient:.21})
 rect(413,0,83,494,X(413,83,'#cb8a60','#a16856'))
 poly([496,0,545,0,545,452,496,494],'#343047')
 if(query&&lamp>545)hanging(lamp,136)
 if(query&&lamp>=368&&lamp<=545){glaze(lamp,111,107,110,gold,.7);hanging(lamp,111,.76)}
}
function skyline(sx,sy,evening){
 rect(0,0,W,364,evening?V(0,340,'#172e58','#a96579','#ffaf6b','#ffdf95'):V(0,317,'#21568d','#7db0c5','#f9dab6'))
 glaze(sx,sy,232,166,cream,.83);oval(sx,sy,31,31,cream)
 for(let j=0;j<4;j++){
   const pts=[-4,342]
   let y=0
   for(let x=-4;x<970;x+=8){
     y=y*.77+16*random()-8
     pts.push(x,227+26*j+sin(x*.009+j*2)*45+y+sin(x*.03+j*3)*11)
   }
   poly([...pts,965,348],['#886c8587','#564f73a1','#364265d0','#24344f'][j])
 }
}
function ground(y=278,warm=false){
 rect(0,y,W,H-y,V(y,H-y,warm?'#efad68':'#edd3b6',warm?'#9e5544':'#9c7980'))
 for(let j=-12;j<=12;j++)line([465+j*41,y,465+j*189,540],'#49363830',1.6)
 for(let j=0;j<9;j++)line([0,y+4*j*j,W,y+4*j*j],'#52303930')
}
function column(x,y,width,height,warm=false){
 const r=width/2
 const stone=X(x-r,width,warm?'#e08749':'#c56e43',warm?'#ffc883':'#ffd99a','#a36050','#643f47','#513746')
 const trim=X(x-r,width,'#c48458','#ffe2a5','#a06154','#5e444e')
 rect(x-r,y-height,width,height,stone)
 for(let j=0;j<10;j++)rect(x-r+j*width/10,y-height,.037*width,height,'#36273535')
 for(let delta of [-height,-height+width*.13,-width*.22,-width*.1]){
   let k=delta===-height||delta===-width*.1?1.29:1.14
   rect(x-k*r,y+delta,k*width,width*.125,trim)
   rect(x-k*r,y+delta,k*width,2,'#ffe7ad66')
 }
 oval(x,y-height,r*1.28,r*.18,'#f9d093')
}
function outside(){
 const day=i===41?(b?u*u:.5):.22, height=i===20?u*u:i===41?sin(PI*day):.87
 const sx=i===21?109+510*u:113+day*730,sy=247-166*height,evening=(i===20&&b||i===41)&&height<.57
 skyline(sx,sy,evening);ground(305,evening)
 if(i<17){
   const end=i===14?615:462+275*u
   poly([0,306,end-163,306,end+100,501,0,501],'#23283ad6')
   rect(0,0,175,364,V(0,364,'#20253b','#101623'))
   rect(0,0,end,120,V(0,120,'#f3d3a7','#a66e56'))
   poly([0,120,end,120,end-98,160,0,160],'#412b37')
   let f=i===14?b?u:.026:i===15?b?.8*(1-u):.88:.42
   const v=i===16&&b
   glaze(331,304,489,259,blue,f*.46)
   glaze(351,448,161,28,navy)
   vase(351,446,254,{key:v?1.5:.22,light:[166,200,230],power:v?1.05:1.17*f,
     ambient:v?.08+.21*(1-u):f*.5+.081,rim:v?.21:.04,fill:v?.46:0})
   return
 }
 for(let j=0;j<4;j++){
   const x=130+220*j,y=348+j*33,size=58+j*6
   const dx=((i===21&&!b?x:480)-sx)*(.52+1.02*(1-height))
   poly([x-size/2,y,x+size/2,y,x+size/2+dx,y+66,x-size/2+dx,y+66],'#1d2b48bf')
   column(x,y,size,132+j*29,evening)
 }
}
function studio(){
 const kelvin=i===40&&b?1800+8500*u*u:5600
 const light=i!==40?[255,204,154]:kelvin<2900?[255,122,56]:kelvin<4700?[255,179,115]:kelvin<6300?[255,249,234]:[170,212,255]
 const tint=i===40?'rgb('+light+')':gold
 const lampHeight=i===27?261-171*u:143
 const dir=i===28&&!b?.95:-.78
 const distance=i===39&&b?1+2.6*u:1
 const x=i===39?380-145*distance:195
 const power=i===39?1.5/distance:i===28?.45+.85*u:1
 const rim=b&&(i===30||i===29)?i===30?u*1.71:1:0
 const fill=b&&(i===29||i===31)?u*1.44:0
 rect(0,0,W,H,V(0,540,'#141627','#443847','#1d2030'))
 const g=c.createRadialGradient(x,lampHeight,5,x,lampHeight,434)
 g.addColorStop(0,tint);g.addColorStop(1,'#2a213100')
 c.save();c.globalAlpha=.43*min(power,1);rect(0,0,W,H,g);c.restore()
 if(i===27&&b||i===28||i===39)hanging(x,lampHeight)
 if(rim)glaze(620,237,210,222,blue,rim*.34)
 const base=V(393,140,'#73616b','#563e49','#493848')
 rect(0,414,W,126,base)
 glaze(480,504,258,32,navy,.81)
 rect(314,439,332,64,X(314,332,'#774238','#d18b5c','#854739','#311c2a'))
 oval(480,501,166,19,X(314,332,'#774238','#d18b5c','#854739','#311c2a'))
 oval(480,439,166,23,X(314,332,'#efb97a','#b56755','#774650'))
 glaze(480,443,143,22,navy)
 vase(480,439,318,{key:dir,power,ambient:.044,light,gloss:.13,fill,rim})
}
function panels(){
 shelf()
 const count=i===22?3:1,width=W/count
 for(let j=0;j<count;j++){
   c.save();c.beginPath();c.rect(j*width,0,width,H);c.clip()
   const x=width*(j+.5),half=i===23?55+175*u:i===26?149:i===22&&j===2&&b?54:16
   const v=i===22?174:i===23?303:246,radius=73+174*u,clr=i===26?aqua:gold
   if(i===22){
     if(b&&j===1){
       const d=62+u*107
       poly([x-16,116,x+16,116,x+d,392,x-d,392],V(110,295,'#ffd881b2','#ffffa635'))
       glaze(x,394,d,72,gold)
     }else{
       glaze(x,185,b&&j===2?188:234+u*120,267,gold,.64)
       glaze(x,400,173,65,gold,b&&j===2?.96:.45)
     }
     rect(j*width,0,4,540,navy)
   }else if(i===24&&b){
     for(let s of [-1,1]){
       c.save();c.translate(x,122);c.rotate(s*(.28+.59*u))
       glaze(0,150,73,282,gold);c.restore()
       glaze(480+s*(89+207*u),409,161,47,gold,.8)
     }
   }else if(i===25){
     c.save();path([150,100,701,91,847,410,287,442]);c.clip()
     rect(0,80,W,381,V(80,370,'#fff0bf','#db855790'))
     if(b){c.translate(480,272);c.rotate(.4*sin(phase));for(let n=-18;n<19;n++)rect(-620,n*(23+42*u),1240,14+22*u,'#14192cbf')}
     c.restore()
   }else if(i!==26||b){
     glaze(x,200,i===24?radius:317,301,clr,.71)
     glaze(x,408,383,73,clr,.38+u*.59)
   }
   if(i!==25){
     rect(x-half,101,half*2,13,cream)
     glaze(x,108,half*1.64+45,50,clr,.93)
   }
   glaze(x,435,115,b&&j===2?24:12,navy,b&&j===2?.51:.87)
   vase(x,433,v,{key:i===26?-.68:.1,power:i===26?.33:i===22&&b&&j===1?1.14:.93,green:i===26&&b?u*1.5:0,
      gloss:i===23?.96:.23,strip:i===23?b?.137+u*.56:.034:0,ambient:.096})
   c.restore()
 }
}
function reflectSky(){
 const s=u*2-1,dir=i===19?.61:s,x=480,y=296
 skyline(480+379*dir,133,true);ground(327,true)
 if(i===19&&b){
   poly([431,422,543,422,358,498,183,498],'#44243dc6')
 }
 glaze(x,435,234,46,navy)
 vase(x,433,307,{ambient:.13,light:[255,214,154],key:dir,power:i===19?b?.82+u*.41:.32:i===17?.93:.39,
     reflection:i===18&&b||i===19,gloss:i===19?b?.42+u*1.34:.04:i===17?b?.016:.81:.47,rough:i===17&&b?.99:.07})
}
function nightStreet(density=.5,slow=false){
 const f=slow?floor(t*(6-4*density))/(6-4*density):t
 const count=6+floor(density*14)
 const sx=.12*sin(T*f/6+.32)
 rect(0,0,W,H,V(0,H,'#0b1021','#284168','#a95e58','#2e3656','#0d1425'))
 for(let j=0;j<31;j++){
   let x=j*35-66+sx*342,y=152+random()*160
   rect(x,y,38,348-y,'#1b253a')
   for(let k=y+8;k<326;k+=12)if(random()<.5)rect(x+9,k,19,4,'#ffbb5580')
 }
 rect(0,331,W,209,V(331,209,'#1e1937','#332840','#152033'))
 for(let side of [-1,1]){
   const mark=side*56+480+132*sx
   poly([mark,331,mark+side*247,540,mark+side*237,540],'#eac8ae76')
   for(let k=0;k<count;k++){
     const z=((k/count+f/12)%1)**2
     const x=480+side*(29+z*462)+175*sx*(1-z),y=332+105*z,r=.12+z
     const col=[coral,gold,aqua,blue][(k+(side+1))%4]
     rect(x-6*r,y-270*r,11*r,271*r,'#10111e')
     rect(x-31*r,y-267*r,62*r,90*r,col)
     rect(x-28*r,y-264*r,55*r,81*r,'#fff7e6cb')
     glaze(x,y-228*r,r*149,r*167,col,.87)
     glaze(x,y+46*r,r*92,r*119,col,.59)
     for(let j=0;j<28;j++){
       const w=(8+random()*50)*r
       rect(x-w*.5,y+random()*166*r,w,2.5*r,col+'65')
     }
   }
 }
}
function light(){
 if(i===0||i===12||i===13){
   if(i===13){
     courtyard('gi','gi',0);c.save();c.globalCompositeOperation='saturation'
     c.globalAlpha=b?1-u*.91:1
     const im=Atlas.photo('blender-gi')
     if(im.naturalWidth){c.fillStyle='#777';c.beginPath();c.ellipse(289,170,135,127,0,0,T);c.fill()}
     c.restore()
   }else courtyard(i===12?'once':'direct','gi',b?.33+.67*u:0)
 }else if(i===9||i===38)partition()
 else if(i<14||i===32)alcove()
 else if(i<17||i===20||i===21||i===41)outside()
 else if(i<20)reflectSky()
 else if(i<=26)panels()
 else if(i<=31||i>=39)studio()
 else{
   nightStreet(i===35||i===37?.7:u,i<=34&&!b)
   if(i>=35){
     c.save();c.beginPath();c.rect(0,330,W,210);c.clip()
     if(i===35&&b||i!==35)grain(i===35?.99/(1+2*u):i===36?b?.11:.66:(b?.19:1)/(1+u),4.4)
     c.restore()
   }
 }
}
function shade(){
 if(i===9){body();return}
 const off=i===7?159-496*u:0
 skyline(181,89,false);ground(240)
 for(let k=0;k<3;k++){
   if(i===7&&k<2)continue
   const x=i===7?off:504-k*156,y=296+72*k,r=33+23*k,h=92+k*66,l=i===7?741:194+106*k
   const dy=.208*l
   const origin=x-r*.65
   if(i===8&&!b&&k<2||i===7&&b&&x< -r){}else{
     c.save()
     if(i<=3){
       const dx=i===0?b?19-17*u:43:i===1?b?max(2,26-k*17*u):26:i===3&&b?max(2,12-u*12):31
       for(let z=0;z<l;z+=3){
         const step=i===2?2+46*cap(.5+(l*.51-z)/(b?12+201*u:.1)):dx
         const a=origin+floor(z/step)*step
         rect(a,y+z*.208,r*1.3+step,.98,'#273852')
       }
     }else{
       const bias=i===12&&b?max(0,(u-.67)*296):i===6?32:0
       const source=i===5||i===10
       const blur=i===8?3+u*13:i===4&&b?1+15*u:i===5&&!b?14:0
       if(blur)c.filter='blur('+blur+'px)'
       const n=source&&b?22:1
       for(let m=0;m<n;m++){
         const spread=n===1?0:(u*79+9)*(m/(n-1)-.5)
         c.globalAlpha=n===1?.85:.078
         poly([origin+bias,y+bias*.208,origin+bias+1.3*r,y+bias*.208,origin+1.3*r+l+spread,y+dy+spread,origin+l+spread,y+dy+spread],'#1c2a47')
       }
     }
     c.restore()
   }
   if(i===6){
     for(let a of [-1,1]){
       let xx=x+a*r*.44
       if(b){glaze(xx+15,y+7,46,16,navy,.25+.75*u);poly([xx,y,xx+12,y,xx+65,y+12,xx+52,y+12],'#26334c')}
       rect(xx-7,y-34,14,34,'#5f4343')
     }
     column(x,y-28,r,h-28)
   }else column(x,y,r,h)
 }
 if(i===12&&(!b||u<.42)){
   c.save();c.globalAlpha=b?1-u/.42:1
   for(let j=0;j<27;j++)line([288,311+9*j,960,336+9*j],'#503e47aa',2)
   c.restore()
 }
 if(i===11&&b){
   for(let j=0;j<16;j++)glaze(480+338*sin(phase)+sin(j*3)*168,205+20*j,302,148,navy,.09+u*.34)
 }
}
function body(){
 skyline(236,104,false);ground(341)
 const z=phase*3,x=480+147*sin(phase),y=247+4*cos(z*2)
 if(b){
   glaze(x+85,437,110+100*u,32+26*u,navy,.7)
   for(let a of [-1,1])glaze(x+a*67*sin(z),457,75,18+13*u,navy,.88)
 }
 const clay=X(x-50,100,'#fcbd7d','#b5654f','#573442')
 for(let a of [-1,1]){
   const f=sin(z)*a,xx=x+76*f
   line([x,y+45,x+42*f+21,y+118,xx,447-max(0,cos(z)*a)*38],clay,37)
   line([x,y-70,x-39*f,y-24,x-82*f+13,y+32],clay,22)
 }
 line([x,y-58,x,y+47],clay,79)
 ball(x,y-129,41)
}
function gallery(study){
 const screen=[0,6,7].includes(study)
 const bar=study===3?430+304*u*sin(phase+.64):271
 const shift=screen?u*248:0
 const mask=screen&&(study===0?b:!b)
 const blockLost=mask&&shift>92
 const arch=(mirror,offset=0)=>{
   const pos=mirror&&study===3&&b?253:bar
   c.save();c.translate(0,-shift+offset)
   for(let j=0;j<6;j++){
     const x=65+j*163
     rect(x,0,56,340,X(x,56,'#151424','#51415b','#312949','#202039'))
     rect(x+3,0,3,335,'#7793ac')
     if(!(j%2))glaze(x,279,121,151,blue,.36)
   }
   c.beginPath();c.arc(480,270,155,PI,T);c.lineTo(635,335);c.moveTo(325,270);c.lineTo(325,335)
   c.lineWidth=22;c.strokeStyle=V(106,230,'#f0ad79','#e57259');c.stroke()
   glaze(480,238,216,222,coral,.49)
   rect(pos-12,180,24,150,aqua);glaze(pos,259,132,168,aqua,.57)
   if(!mirror||!blockLost){
     glowSign(767,68)
   }
   c.restore()
 }
 const foot=338-shift*.83
 rect(0,0,W,H,V(0,foot,'#0b1122','#654654','#322e4b'))
 if(screen){
   // A tilted camera lowers the horizon. The high sign is outside the crop
   // while the sign's virtual image in the floor remains inside.
   const sign=(ref)=>{
     if(!ref&&shift>105)return
     if(ref&&blockLost)return
     glowSign(760,ref?foot+235:66-shift)
   }
   rect(0,0,960,foot,V(0,foot,'#0e1624','#29435d'))
   for(let n=0;n<10;n++){
     const x=29+n*105
     rect(x,0,37,540,X(x,37,'#111725','#394c64','#121828'))
     rect(x,0,3,foot,'#72b2df')
   }
   glaze(361,foot-52,283,141,aqua,.39)
   for(let n=0;n<3;n++)rect(210+n*60,foot-151,19,151,aqua)
   sign(false)
   rect(0,foot,960,540-foot,V(foot,540-foot,'#324051','#152438'))
   for(let n=0;n<10;n++){
     const x=29+n*105
     rect(x,foot,37,540,X(x,37,'#111725','#394c64','#121828'))
     rect(x,foot,3,400,'#72b2df')
   }
   glaze(361,foot+52,283,141,aqua,.4)
   for(let n=0;n<3;n++)rect(210+n*60,foot,19,151,aqua)
   sign(true);rect(0,foot,W,540-foot,V(foot,540-foot,'#15142c22','#16203599'))
   line([0,foot,960,foot],'#a9e0ff75')
   return
 }
 arch(false)
 rect(0,338,W,202,V(338,202,'#513f54','#13182c'))
 if(study!==5||b){
   c.save();c.beginPath();c.rect(0,338,W,study===1?b?140+90*u:33+139*u:202);c.clip()
   c.translate(0,676);c.scale(1,-1)
   c.globalAlpha=study===5?.25+.64*u:.75
   if(study===8||study===9&&b){
     const dest=c,q=layer('gallery',960,340)
     c=q;c.clearRect(0,0,960,340);arch(true)
     c=dest;c.filter='blur('+(1+u*17)+'px)';c.drawImage(q.canvas,0,0)
   }else arch(true)
   c.restore()
   rect(0,338,W,202,V(338,202,'#11132911','#1915359c'))
 }
 if(study===2||study===4){
   const x=181+598*u
   glaze(x,461,170,28,navy)
   ball(x,302,161,.62,cream,'#69758d','#202533')
   if(study===4||b){
     // A cropped capture on a convex mirror. The corrected sample shifts with the ball.
     c.save();c.beginPath();c.arc(x,302,161,0,T);c.clip()
     rect(x-162,140,324,326,V(140,326,'#22324c','#606c8b','#a49493','#332638','#3a4e69','#121f3a'))
     const off=study===4&&b?(u-.25)*-214:0
     c.translate(x+off,302);c.scale(.53,.52);c.translate(-480,-221)
     arch(false)
     c.translate(0,676);c.scale(1,-1);c.globalAlpha=.51;arch(true)
     c.restore()
     c.save();c.beginPath();c.arc(x,302,161,0,T);c.clip()
     rect(x-161,141,322,322,ramp(c.createRadialGradient(x,301,94,x,302,163),['#16223400','#10142c25','#09152eb5','#9dc8ee']))
     c.restore()
   }
   glaze(x-49,194,82,32,cream,.42)
 }
 if(study===8){
   c.save();c.beginPath();c.rect(0,338,W,202);c.clip();grain((b?.17:.91)*(.38+u),5);c.restore()
 }
}
function glowSign(x,y){
 glaze(x,y,157,133,gold,.64)
 rect(x-86,y-27,172,54,'#d96f45')
 rect(x-81,y-22,162,44,'#2a2831')
 for(let j=-3;j<=3;j++)rect(x+j*20-6,y-15,12,30,gold)
}
function porcelain(id){
 const key=id===11||id===12?.92*sin(phase+.18):.42
 rect(0,0,W,H,V(0,H,'#182133','#465165','#292747'))
 glaze(420,178,448,294,blue,.42)
 rect(0,407,960,150,V(407,133,'#a8734d','#49272d'))
 const x=id===20?480+269*u*sin(phase*2):480
 const model={key:id===20?-.52:key,power:.75,tint:[.38,.71,.84],gloss:id===11&&b?2.1:id===21?1:.07,rough:id===11?u:.09,fresnel:id===10?b?.14+1.3*u:.036:.035}
 if(id===12){
   model.flakes=.2+.8*u;model.tint=[.28,.71,.87];model.power=.51
   model.gloss=.04
   for(const k of [-1,1]){
     rect(480+k*353,65,17,288,cream);glaze(488+k*353,207,122,264,blue,.72)
   }
   glaze(480,478,293,42,navy);vase(480,478,395,model)
   return
 }
 if(id===20&&!b){
   c.save();c.globalAlpha=.18
   for(let j=1;j<=4;j++)vase(480+269*u*sin(phase*2-j*.19),442,312,model)
   c.restore()
 }
 if(id===21&&!b)c.filter='blur('+(1+u*11)+'px)'
 glaze(x,443,205,26,navy);vase(x,442,312,model)
 c.filter='none'
 if(id===21)grain(.4/(1+u*7),3,false,true)
}
function glass(){
 const dest=c,background=layer('glassRoom',960,540),both=b
 c=background;b=false;gallery(5);b=both;c=dest
 c.drawImage(background.canvas,0,0)
 const cx=489,cy=270,r=163
 glaze(cx+55,436,227,41,navy,.77)
 if(i===7&&!b){ball(cx,cy,r,-.45,cream,'#568a9a','#161c35');return}
 // Refract a view ray at the entrance and exit of an ideal sphere. The gallery
 // is treated as a single image plane behind it. The crescent is illustrative.
 const data=background.getImageData(0,0,W,H).data
 const g=layer('crystal',r*2,r*2),im=g.createImageData(2*r,2*r),out=im.data
 const tint=i===7?.03+1.2*u:.06
 for(let y=-r,n=0;y<r;y++)for(let x=-r;x<r;x++,n+=4){
    const d=hypot(x,y)/r
    if(d>=1)continue
    const a=Math.asin(d),q=Math.asin(d/1.51),exit=2*q-a
    const f=(sin(exit)+(3.18-cos(exit))*Math.tan(2*(q-a)))/max(.0001,d)
    const sx=round(max(0,min(W-1,cx+f*x))),sy=round(max(0,min(H-1,cy+f*y))),k=4*(sy*W+sx)
    const edge=.045+.8*(1-sqrt(1-d*d))**3
    const glint=exp(-((x+51)**2+(y+121)**2)/931)+.64*exp(-((x-103)**2+(y-81)**2)/487)
    const len=2*cos(q)*tint
    for(let j=0;j<3;j++){
      const transmission=exp(-len*[1.42,.45,.12][j])
      out[n+j]=data[k+j]*transmission*(1-edge)+edge*[160,212,255][j]+glint*103+6
    }
    out[n+3]=255
 }
 g.putImageData(im,0,0);c.drawImage(g.canvas,cx-r,cy-r)
 c.beginPath();c.arc(cx,cy,r,0,T);c.strokeStyle='#c7f5ffa4';c.lineWidth=2.2;c.stroke()
 if(i===8&&b){
    glaze(572,449,188,46,gold,.4+u*.6)
    for(let j=0;j<56;j++){
      const x=432+j*4.3,y=439+sin(PI*j/55)*29
      glaze(x,y,15,16-9*u,cream,.18+.38*u)
    }
 }
}
function rayScene(){
 if(i===1){partition(true);return}
 if(i===0){nightStreet(u,!b);return}
 if(i===2||i===3){
   const v=b||i===3?t:floor(t*(6-4*u))/(6-4*u)
   const pan=i===2?100*sin(v*T/6):0
   skyline(255+pan,99,false);ground()
   for(let k=0;k<3;k++){
     let n=3+floor(u*7)
     if(i===3&&!b)n=min(n,3)
     const r=17+10*k,y=309+74*k
     for(let j=0;j<n;j++){
       const x=480+(j-(n-1)/2)*(68+27*k)+pan*(1+k*.54)
       poly([x-r*.62,y,x+r*.62,y,x+93+r*.6,y+23,x+93-r*.6,y+23],'#29283997')
       column(x,y,r,91+33*k)
     }
   }
   return
 }
 if(i===4){courtyard('direct','gi',b?u:0);return}
 if(i===5){gallery(6);return}
 if(i===6){i=10;shade();return}
 if(i===7||i===8){glass();return}
 if(i===9){courtyard('gi','gi',0);grain(b?.88/(1+16*u):.95,2.5);return}
 if(i===10){courtyard('noisy','denoised',b?.25+.75*u:0);return}
 if(i===11||i===12){porcelain(i+9);return}
 if(i===13){alcove();grain((b?.16:.98)/(1+2*u),3.7);return}
 courtyard('gi','gi',0);grain(.78,2.17+4*u,b,true)
}
function setup(fn){return(ctx,id,on,time,value)=>{
 c=ctx;i=id;b=on;t=time;u=value;phase=t*T/6;state=541
 c.save();c.lineCap='round';c.lineJoin='round';fn();c.restore()
}}
Atlas.practice(0,lighting,setup(light))
Atlas.practice(1,shadows,setup(shade))
Atlas.practice(2,reflections,setup(()=>i<10?gallery(i):porcelain(i)))
Atlas.practice(3,rays,setup(rayScene))
})();

// Teaching illustrations. The arrows show selected paths, not every ray in a renderer.
;(() => {
const lighting = [
  ["Light that hits a surface can bounce onward and illuminate other surfaces.", "Look under the orb. Colored walls lend their hue to the floor and the shaded side of the stone.", "Direct only","With GI","Bounce strength"],
  ["The renderer updates bounced light as the scene changes.", "Follow the lamp. Only the live solution moves its pool of reflected color with it.", "Frozen bounce","Live bounce","Lamp travel"],
  ["Calculate indirect light ahead of time and store it for playback.", "Move the lamp. The baked glow stays where the lamp was during the bake.", "Updating GI","Baked GI","Lamp position"],
  ["A lightmap is a texture of precomputed lighting fitted onto a surface.", "The floor stores one value per square. Increase resolution to resolve the soft pool of light.", "Direct only","Lightmap cells","Map resolution"],
  ["A probe samples lighting at a point in space so nearby objects can borrow it.", "Watch the moving ball take on the color of nearby probes. The dots show sample locations.", "One light value","Local probes","Probe spacing"],
  ["An irradiance volume stores incoming diffuse light throughout a 3D region.", "Look for layers of samples at different depths. The ball blends nearby values as it moves.", "One layer","3D volume","Grid density"],
  ["Dynamic Diffuse Global Illumination traces rays from probes to update diffuse light and estimate visibility.", "Rays from the highlighted probe refresh the grid as the lamp moves. Visibility helps avoid leaks through walls.", "Static probes","Updating probes","Lamp travel"],
  ["Save incoming light by location and direction so many shading points can reuse it.", "Instead of tracing every path back to its source, the short paths end at one shared sample.", "Separate paths","Shared cache","Path count"],
  ["A surfel is a tiny patch of surface. Surfel GI exchanges light between these patches.", "The colored disks hug the walls and floor. Unlike volume probes, they do not fill empty space.", "Plain surfaces","Surface samples","Patch density"],
  ["Voxel GI places scene geometry and lighting in 3D grid cells and gathers light across them.", "Watch the broad cone gather from blocks of colored wall. Coarse cells lose fine detail.", "Original scene","Voxel grid","Cell size"],
  ["Screen-space GI estimates bounced light from the color and depth already visible to the camera.", "The dashed crop marks the available image. When the red wall falls outside, its bounce disappears.", "Scene data","Screen data","Crop width"],
  ["A hybrid GI system can try the screen first, then trace a 3D scene representation for missing information.", "The mint path can reach beyond the crop to recover the wall color a screen-only trace misses.", "Screen only","3D fallback","Crop width"],
  ["Indirect light can reflect several times before reaching your eye. Each reflection usually loses energy.", "Follow the moving dots from the lamp to the floor, then deeper into the shaded corner.", "One bounce","More bounces","Bounce strength"],
  ["Colored surfaces reflect some wavelengths more strongly, tinting nearby objects.", "Watch the pale stone and floor, especially on the side facing the coral wall.", "Neutral bounce","Color bleeding","Wall saturation"],
  ["Light from the whole sky fills shadows that direct sun cannot reach.", "Look at the blue fill on the underside of the shelter and the shaded ball.", "Sun only","Sun and sky","Sky brightness"],
  ["Objects that cover part of the sky reduce the diffuse light reaching a surface.", "Extend the roof. The more sky it blocks, the darker the sheltered area becomes.", "Uniform sky fill","Sky visibility","Roof depth"],
  ["A bent normal points toward the average open direction above a surface.", "The white arrow follows the surface normal. The mint arrow leans toward the visible sky.", "Surface normal","Bent normal","Roof depth"],
  ["Spherical harmonics use a few smooth directional patterns to approximate lighting from all around.", "Compare the sharp directions above the ball with the broad lobes. Soft shading survives better than crisp highlights.", "Fine directions","Low-order SH","Light direction"],
  ["Image-based lighting uses a surrounding picture as a source of incoming light.", "Match the bright sky and dark ridge in the panorama to their reflection on the sphere.", "Plain studio","Environment","Sky rotation"],
  ["A high dynamic range image can store the sun as much brighter than an ordinary white pixel.", "The panoramas look similar. The brighter stored sun creates a stronger highlight and a distinct shadow.", "Clipped sky","HDR sky","Sun strength"],
  ["A physical sky model links sunlight and sky color to the path light takes through the atmosphere.", "Lower the sun. Longer paths through air warm the horizon and change the light on the towers.", "Fixed sky","Coupled sky","Sun altitude"],
  ["A directional light models a very distant source. Its rays are parallel across the scene.", "Compare the shadow directions. A nearby lamp fans outward while the sun casts parallel shadows.", "Nearby point","Directional","Light angle"],
  ["A point shines in all directions. A spot limits the cone. A rectangle emits across a finite area.", "Compare the wide point pool, narrow spotlight and soft shadow under the luminous panel.", "Point sources","Point · spot · area","Source spread"],
  ["Linearly Transformed Cosines approximate the reflection from an entire area light without sampling many points.", "The broad rectangular highlight preserves the panel shape that a single point approximation loses.", "Center point","LTC approximation","Panel width"],
  ["An IES file records how strongly a real lamp shines in different directions.", "Look for the brighter side lobes in the modeled beam. Actual patterns vary by fixture.", "Even beam","Shaped profile","Beam spread"],
  ["A cookie projects a pattern through a light, like a stencil or a cutout called a gobo.", "The rotating bars modulate one lamp and leave stripes on the floor.", "Clear beam","Pattern mask","Stripe spacing"],
  ["An emissive surface shines by itself. With light transport it also illuminates nearby objects.", "The panel looks bright on both sides. Check whether its color reaches the stone and floor.", "Visible glow","Emitted light","Panel power"],
  ["A practical is a working light fixture visible in the shot, such as a pendant lamp.", "The same lighting makes more visual sense when you can see the fixture that produces it.", "Hidden source","Visible practical","Lamp height"],
  ["Motivated lighting places extra light where a viewer would expect it from a visible source.", "The added key light switches sides to agree with the amber pendant.", "Opposite key","Motivated key","Key brightness"],
  ["A key shapes the subject, a fill softens the shadows and a backlight separates the outline.", "Watch the dark side lift and a thin rim appear against the background.", "Key only","Key · fill · rim","Fill strength"],
  ["A light behind the subject catches the edge of its silhouette.", "Follow the cool crescent around the shadowed edge of the sculpture.", "No rim","Rim light","Rim power"],
  ["A bounce card reflects the key back into shadow, acting as a soft fill source.", "The pale panel softens contrast on the dark side without adding another sharp key shadow.", "Key only","Bounce card","Card size"],
  ["A sampling portal tells a renderer where environment light can enter a room.", "More sample paths find the opening. The portal guides sampling without adding light.", "Unguided","Portal guided","Opening width"],
  ["Clustered lighting groups lights by screen region and depth. Forward shaders use them while drawing objects, deferred shaders after storing surface data.", "The depth slice drops distant lights that overlap the same screen tile.", "2D tile","Depth cluster","Selected depth"],
  ["A tiled renderer builds a short list of lights for each block of pixels.", "Only lights whose influence overlaps the highlighted tile need to be checked there.", "All lights","Local list","Tile position"],
  ["A renderer can estimate the sum of many lights by evaluating a smaller weighted sample.", "The lines count light tests for one pixel. Fewer tests mean more uncertainty.", "All sources","Sampled subset","Sample budget"],
  ["ReSTIR keeps a weighted candidate in a small reservoir and reuses candidates from neighbors or previous frames.", "Three nearby pixels share promising light choices instead of starting every search from scratch.", "Independent picks","Reused picks","Light count"],
  ["A MegaLights-style approach traces a limited set of likely light contributions per pixel, then filters the noisy estimates.", "The speckles settle into colored pools after reconstruction. Very small light budgets leave more noise.", "Sparse samples","Reconstructed","Sample budget"],
  ["Light leaks when an approximation transfers illumination through an opaque barrier.", "Visibility testing stops the warm glow crossing the central wall.", "Leaking light","Visibility test","Light power"],
  ["Lumens measure total visible output. Candela measures output per solid angle. Lux measures light arriving per square meter.", "Here a uniform point source lights a perpendicular surface. Double the distance and illuminance falls to one quarter.", "At 1 meter","At a distance","Distance"],
  ["Color temperature describes the tint of near-white light in kelvin.", "Low values resemble amber tungsten. High values look bluer at a fixed camera white balance.", "Daylight reference","Variable kelvin","Temperature"],
  ["Changing sun direction, color and sky brightness together gives a sense of passing time.", "Scrub through the day. Shadows lengthen near sunrise and sunset and reverse across noon.", "Noon","Time of day","Time of day"]
]
const shadows = [
  ["A shadow map stores the nearest surface depth seen from a light. Farther surfaces at the same coordinates are hidden.", "The blocky shadow edge follows the map grid. A denser map reduces the steps.", "Coarse map","Finer map","Resolution"],
  ["Cascaded shadow maps divide the camera view into depth ranges with separate maps.", "More of the resolution goes to nearby shadows. Colored bands mark the depth ranges.", "Single map","Cascades","Near resolution"],
  ["Blending overlaps adjacent shadow cascades so changes in resolution are less abrupt.", "Look where the long shadow crosses the dashed boundary. A wider transition hides the sudden change.", "Hard switch","Blended ranges","Blend width"],
  ["Virtual shadow maps divide a very large map into small pages and allocate detail where it is needed.", "The outlined pages follow the area of interest instead of covering the whole floor equally.", "Uniform map","Active pages","Focus position"],
  ["Percentage-closer filtering averages nearby shadow comparisons to soften a shadow map edge.", "Widening the filter blurs the whole edge, including the point where the object touches the ground.", "One test","PCF filter","Filter width"],
  ["PCSS estimates the distance to blockers to vary the filter width, approximating area-light shadows.", "The shadow stays sharp at the foot of the post and spreads farther away from it.", "Fixed PCF","Contact hardening","Source width"],
  ["Contact shadows add small, tight shadows where larger shadow maps miss fine details.", "Watch the tiny feet under the arch. A dark line closes the apparent gap.", "Coarse shadows","Contact detail","Contact strength"],
  ["A screen-space shadow tests the depth image along a path toward the light.", "When the caster leaves the dashed camera crop, its visible shadow can disappear too.", "Scene shadow","Screen test","Camera width"],
  ["A distance field stores how far a point is from the nearest surface. A shadow ray can advance by safe steps.", "Each circle touches the nearest obstacle. The steps shrink as the ray approaches the pillar.", "Fixed steps","Distance steps","Ray height"],
  ["A few rounded segments can stand in for limbs when estimating soft character shadows.", "The floor gains a soft shadow under the simplified limbs. The outlines show their capsule proxies.", "No proxy","Capsules","Shadow spread"],
  ["A shadow ray checks whether a surface can see a light. Sampling a wide source produces a soft transition.", "Trace the fan toward the panel. Some paths hit the post, others reach the light.", "Point test","Area samples","Light size"],
  ["Cloud density changes the sunlight reaching the ground.", "A broad moving shadow passes over both the open floor and the structures.", "Clear sun","Cloud cover","Cloud density"],
  ["Shadow bias offsets a depth comparison to avoid false self-shadowing. Slope bias increases it on tilted surfaces.", "Too little offset leaves stripes. Too much detaches the shadow. Look for a clean contact in between.", "No bias","Adjusted bias","Bias amount"],
  ["Ambient occlusion darkens surfaces where nearby geometry blocks incoming ambient light.", "Look along the wall seam and under the balls. Tight corners receive less fill.", "Flat ambient","With AO","Occlusion strength"],
  ["Screen-space ambient occlusion estimates nearby blockers from the visible depth image.", "Depth samples around the contact point darken the seam. Hidden surfaces are missing from this estimate.", "Depth samples","SSAO estimate","Sample radius"],
  ["HBAO+ is an optimized screen-space occlusion technique derived from horizon-based AO.", "The illustration separates samples in several directions. Small gaps gain definition without a direct light.", "No occlusion","HBAO+ concept","Sample radius"],
  ["Ground-truth ambient occlusion approximates a physically weighted visibility integral over slices of the depth image.", "Each highlighted arc shows how much of one slice is open. The surface normal changes its weight.", "One slice","Multiple slices","Slice count"],
  ["Ray-traced AO casts short rays above a surface to measure how many directions hit nearby geometry.", "Red paths hit something. Mint paths escape. A longer reach includes more distant blockers.", "Short reach","Adjustable rays","Ray reach"],
  ["Distance field AO uses a 3D distance representation to estimate how much of the environment is blocked.", "Broad cones test space around the sample, including surfaces hidden from the camera.", "Open ambient","Cone tests","Cone width"],
  ["Baked AO stores a fixed occlusion pattern in a texture or in vertex data.", "The ball moves but its baked contact patch stays behind. Live AO follows it.", "Live AO","Baked AO","Ball travel"],
  ["Specular occlusion reduces reflected environment light in directions blocked by nearby objects.", "Inspect the bright sky reflection near the wall. The sheltered part loses the bright strip.", "Unblocked gloss","Occluded gloss","Occlusion strength"],
  ["Micro-shadowing approximates tiny direct-light shadows from small surface details.", "Grazing light catches the ridges while the grooves fall into shadow.", "Flat response","Micro-shadows","Relief depth"],
  ["Horizon-based occlusion finds the highest blocker in each direction around a point.", "The blocked wedge grows with the nearby wall. Less of the hemisphere can contribute light.", "Open horizon","Raised horizon","Wall height"]
]
const reflections = [
  ["Screen-space reflections search the visible image for reflected color using its depth buffer.", "Shrink the dashed camera crop. The floor reflection vanishes when the pillar leaves the source image.", "Full scene","Screen only","Camera width"],
  ["Hierarchical Z accelerates screen-space tracing using depth images at progressively coarser scales.", "Large steps skip empty regions. Steps tighten near a possible intersection with the column.", "Fixed steps","Hi-Z steps","Step size"],
  ["A reflection probe records a surrounding view from one location for nearby shiny objects.", "The sphere reflects the bright arch sampled from the marked position. Moving far from it can cause a mismatch.", "Flat environment","Local probe","Object position"],
  ["A reflection capture stores a snapshot of a scene, often in the six faces of a cube.", "A moving light is out of sync with the stored reflection until the capture updates.", "Live scene","Stored capture","Light travel"],
  ["Box projection intersects the reflected direction with a room-sized box before looking up the cubemap.", "Move the sphere. With correction the reflected panel shifts relative to the viewer instead of sticking to the sphere.", "Distant cubemap","Box projection","Object position"],
  ["A planar reflection renders the scene from a camera mirrored across a flat surface.", "Each pillar gets an upside-down image aligned with its base, even as the scene moves.", "Matte floor","Mirrored camera","Reflectivity"],
  ["A reflected ray can find geometry anywhere in the 3D scene, including outside the camera view.", "The pillar outside the dashed image still appears in the polished floor.", "Screen only","Traced reflection","Camera width"],
  ["Hybrid reflections use a screen hit when available and trace the scene when that fails.", "The mint fallback keeps the floor reflection intact as its source crosses the crop.", "SSR alone","SSR + fallback","Camera width"],
  ["Stochastic SSR varies the screen-space reflection direction to approximate rough surfaces.", "Individual samples look grainy. Combining more of them reveals a broad, soft reflection.", "Sparse rays","Accumulated rays","Roughness"],
  ["A glossy surface spreads reflected light across a range of directions.", "Increase roughness to widen the reflected pillars and soften the bright edges.", "Mirror","Glossy floor","Roughness"],
  ["Fresnel describes how reflectance changes with viewing angle.", "A dielectric such as glass reflects more at a grazing angle. Look for a brighter outer rim.", "Constant reflection","Fresnel","Reflection contrast"],
  ["A specular highlight is the reflection of a bright light source in a surface.", "The bright mark follows the light. Increasing roughness broadens it and lowers its peak.", "Diffuse only","Specular lobe","Roughness"],
  ["Specular anti-aliasing filters sharp changes in surface orientation that cause flickering glints.", "Compare the glitter on the moving light band with the smoother, wider highlights.", "Unfiltered","Filtered","Surface detail"]
]
const rays = [
  ["Specialized GPU hardware can accelerate the search for intersections between rays and scene geometry.", "Both searches find the same hit. The pulses illustrate work progressing at different speeds, not benchmark results.", "Software search","Accelerated search","Ray count"],
  ["An inline ray query lets a shader ask what a ray hits during its own work.", "A point on the ground checks the lamp. The line ends at the first blocker instead of lighting through it.", "Assume visible","Visibility query","Lamp position"],
  ["A bounding volume hierarchy groups objects inside nested bounds so a ray can skip entire groups.", "Only the boxes crossed by the ray need a closer look. Gray groups are skipped.", "Test all","Nested bounds","Ray height"],
  ["A top-level acceleration structure holds object instances. Bottom-level structures hold each mesh’s geometry.", "The outer boxes locate copies. The repeated inner triangles can all reference one shared mesh.", "Separate meshes","Shared geometry","Instance spacing"],
  ["Ray-traced GI samples the scene to estimate light arriving after a bounce.", "Watch paths pick up warm and cool light from opposite walls before reaching the floor.", "Direct rays","Bounce rays","Bounce strength"],
  ["Ray-traced reflections follow outgoing mirror directions into the scene.", "The bright pillar remains visible in the floor even when a screen search loses its source.", "Screen trace","Scene trace","Camera width"],
  ["A traced shadow tests the line between a shading point and a sample on a light.", "The post blocks only part of the wide lamp, creating a partial shadow.", "Single ray","Multiple rays","Light size"],
  ["Tracing through a translucent or transparent surface can model bending, absorption and the view behind it.", "The stripes bend through this transparent ball. Thicker paths through the center absorb more color.", "Opaque","Light through glass","Tint strength"],
  ["Curved mirrors or glass can concentrate light into bright patterns called caustics.", "Follow the refracted paths. Where they converge the floor becomes much brighter.", "Transmission only","Focused light","Focus strength"],
  ["Path tracing samples chains of scattering events, often starting at the camera, to estimate light reaching each pixel.", "Watch the path change at each hit. More paths per pixel reduce random grain.", "One sample","More paths","Sample count"],
  ["Denoising estimates a clean signal from noisy samples while attempting to preserve edges.", "The shadow becomes smoother. Look for the fine ridges that excessive filtering can erase.", "Noisy estimate","Filtered","Filter strength"],
  ["Spatiotemporal variance-guided filtering combines reprojected history with spatial smoothing guided by estimated noise.", "The moving shape leaves a trail if old pixels are averaged in place. Aligned history tracks its edge.", "Naive history","Motion aligned","Object speed"],
  ["An NRD-style denoiser can treat diffuse and specular signals separately, using surface and ray-hit information.", "The broad diffuse noise fades while the narrow highlight stays sharper than with a single blur.", "Uniform blur","Separate signals","Filter radius"],
  ["Importance sampling aims more trials at paths likely to contribute, correcting their weights to preserve the estimate.", "The guided fan finds the small light much more often with the same number of rays.", "Uniform picks","Weighted picks","Light width"],
  ["Blue noise spreads sample locations apart and suppresses broad random clumps.", "Compare holes and clusters at the same point count. The right pattern favors a minimum spacing.", "White noise","Blue noise","Point density"]
]

const tau=Math.PI*2, mint='#a6f4ca', gold='#ffd087', coral='#ff8865', ice='#87ceff', white='#fff9eb', ink='#09111e'
const {sin,cos,abs,round,floor,min,max,sqrt,atan2,hypot}=Math
let c,t,u,on,w,seed
const rnd=()=> ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function setup(draw){
  return (ctx,id,active,time,amount)=>{
    c=ctx; t=time; u=amount; on=active; w=t*tau/12; seed=73
    c.save()
    c.lineJoin='round'; c.lineCap='round'
    rect(0,0,960,540,ink)
    draw(id)
    c.restore()
  }
}
function stops(g,s){s.forEach((color,i)=>g.addColorStop(i/(s.length-1),color));return g}
function grad(x,y,a,b,...s){return stops(c.createLinearGradient(x,y,a,b),s)}
function vertical(y,b,...s){return grad(0,y,0,b,...s)}
function horizontal(x,a,...s){return grad(x,0,a,0,...s)}
function rect(x,y,a,b,f){c.fillStyle=f;c.fillRect(x,y,a,b)}
function ring(x,y,r,f,b=r){c.beginPath();c.ellipse(x,y,r,b,0,0,tau);c.fillStyle=f;c.fill()}
function glow(x,y,a,b,f,p=1){
  c.save();c.translate(x,y);c.scale(a,b);c.globalAlpha*=p
  ring(0,0,1,stops(c.createRadialGradient(0,0,0,0,0,1),[f,f+'99',f+'35',f+'00']))
  c.restore()
}
function path(pts){
  c.beginPath()
  for(let j=0;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1])
}
function poly(pts,f){path(pts);c.closePath();c.fillStyle=f;c.fill()}
function line(pts,f,b=2){path(pts);c.strokeStyle=f;c.lineWidth=b;c.stroke()}
function box(x,y,a,b,f,width=2){c.strokeStyle=f;c.lineWidth=width;c.strokeRect(x,y,a,b)}
function dash(fn){c.save();c.setLineDash([7,7]);fn();c.restore()}
function label(x,y,text,f=white,size=18){
  c.save(); c.font='600 '+size+'px -apple-system, system-ui, sans-serif'
  c.textAlign='center';c.textBaseline='middle'
  c.fillStyle=f;c.shadowColor='#000d';c.shadowBlur=6;c.shadowOffsetY=1
  c.fillText(text,x,y);c.restore()
}
function ray(x,y,a,b,f=mint,k=0){
  let q=(t/1.5+k)%1
  line([x,y,a,b],f+'99',2)
  ring(x+q*(a-x),y+q*(b-y),3.5,white)
  ring(a,b,4,f)
}
function arrow(x,y,a,b,f){
  c.save();line([x,y,a,b],f,4);c.translate(a,b);c.rotate(atan2(b-y,a-x))
  poly([5,0,-13,-8,-13,8],f);c.restore()
}
function ball(x,y,r,lit=white,mid='#8f99a4',dark='#1e2737',key=-1){
  ring(x,y,r,stops(c.createRadialGradient(x+key*r*.42,y-r*.58,r*.06,x,y,r),
    [lit,mid,dark,dark]))
  c.save();c.clip();glow(x-key*r*.67,y+r*.93,r*1.3,r*.66,mid,.6)
  c.beginPath();c.arc(x,y,r,0,tau)
  c.strokeStyle='#ffffff28';c.lineWidth=3;c.stroke();c.restore()
}
function block(x,y,a,b,side,front,shade,top){
  const z=abs(side)*.46
  rect(x,y-b,a,b,front)
  const X=side>0?x+a:x
  poly([X,y,X+side,y-z,X+side,y-b-z,X,y-b],shade)
  poly([x,y-b,x+side,y-b-z,x+a+side,y-b-z,x+a,y-b],top)
  line([x,y-b,x+a,y-b],'#fff6',1)
}
const layers={}
function layer(name,width,height){
  if(!layers[name]){
    const canvas=document.createElement('canvas')
    canvas.width=width;canvas.height=height
    layers[name]=canvas.getContext('2d')
  }
  return layers[name]
}
function noise(power,d,cell=4){
  const g=layer('noise',512,288)
  if(!g.ready){
    for(let j=0;j<84000;j++){
      g.fillStyle=rnd()>.5?white:ink
      g.fillRect(floor(rnd()*512),floor(rnd()*288),1,1)
    }
    g.ready=true
  }
  seed=floor(16*t)*77+5
  c.save();c.globalAlpha*=power*min(1,d/16000)
  c.imageSmoothingEnabled=false
  c.drawImage(g.canvas,floor(rnd()*164),floor(rnd()*93),960/cell,540/cell,0,0,960,540)
  c.restore()
}
function room(i){
  const live=480+320*sin(w*2)*u
  const lx=i===1||i===6?live:i===2?170+620*u:480
  const bounce= (i===1||i===6?!on:i===2&&on)?245:lx
  const width=190+740*(i===10||i===11?u:.6)
  const cropped=480-width/2>150
  const missing=(i===10&&on||i===11&&!on)&&cropped
  const moving=i===4||i===5
  const x=moving?480+248*sin(2*w):395
  const energy=.22+.93*u
  let gi=i===0||i===3||i===8||i===9||i===44?on?energy:0:i===12?on?energy:0.26:.86
  const tint=i===13?on?u:0:1
  rect(0,0,960,540,vertical(0,360,'#222631','#515359','#181c24'))
  const L=[0,0,183,70,183,352,0,515],R=[960,0,777,70,777,352,960,515]
  poly(L,grad(0,400,190,120,'#462027','#b94831','#f28a53'))
  poly(R,grad(960,400,775,120,'#122739','#246178','#46a59d'))
  if(i===13){c.save();c.globalAlpha=1-u;poly(L,'#998e86');poly(R,'#938d8d');c.restore()}
  poly([0,0,960,0,777,70,183,70],vertical(0,70,'#0f1321','#2a2b37'))
  poly([0,515,183,352,777,352,960,515,960,540,0,540],vertical(352,540,'#515964','#878994','#515661'))
  glow(lx,87,350,265,'#ffe1b4',.59)
  glow(lx,407,370,100,'#fff3d7',.76)
  glow(bounce,342,401,283,'#fff1d6',gi*.5)
  if(i===1||i===2||i===6){
    glow(bounce,336,222,179,'#ffe1a2',.58)
    glow(bounce,415,184,72,'#ffb87f',.85)
  }
  if(!missing){
    glow(158,326,380,298,coral,gi*tint*min(1,(960-bounce)/485))
    glow(202,429,447,119,'#ff8055',gi*tint*.84)
  }
  glow(789,324,358,268,'#54f2d6',gi*tint*min(1,bounce/480))
  glow(723,412,370,111,'#56f6d7',gi*tint*.85)
  poly([lx-118,29,lx+118,29,lx+90,52,lx-90,52],white)
  glow(lx,43,232,62,'#ffebbf',.87)
  if(i===3&&on){
    const d=70-64*u
    for(let y=353;y<540;y+=d*.58){
      for(let a=0;a<960;a+=d){
        if(a<180-(y-353)*1.13||a>780+(y-353)*1.13)continue
        rect(a,y,d-1,d*.58-1,'#fff3cd'+(floor(15+75*rnd())).toString(16).padStart(2,'0'))
        box(a,y,d,d*.58,'#16243355',1)
      }
    }
  }
  if(i===8&&on||i===9&&on){
    const vox=i===9,d=vox?13+48*u:68-u*52
    for(let j=0;j<2;j++)for(let a=20;a<180;a+=d)for(let y=105;y<487-a*.87;y+=d){
      const X=j?960-a:a, f=j?'#81efde':'#ffb68e'
      if(vox)block(X,y,d*.85,d*.85,j?-d*.32:d*.32,f+'99','#0f2438aa',f)
      else ring(X,y,d*.16,f+'aa',d*.37)
    }
    for(let a=170;a<810;a+=d)for(let y=374;y<541;y+=d*.6){
      const f=a<480?'#ffe4c4':'#9dfae2'
      if(vox)rect(a,y,d*.9,d*.49,f+'55')
      else ring(a,y,d*.35,f+'89',d*.15)
    }
    if(vox)poly([467,422,94,100,94,329],horizontal(94,467,'#ffa5858e','#fff0ce10'))
    else for(let j=0;j<5;j++)ray(135,130+45*j,431+j*10,467,gold,j/5)
  }
  if(!moving){
    glow(630,391,175,30,'#080c1b',.95)
    block(584,393,110,185,-55,vertical(208,393,'#686771',gi?'#554446':'#242229'),gi?'#947f70':'#42434c','#f2e2c8')
    glow(649,310,92,93,'#72e3ce',gi*tint*.39)
    if(i===38){
      rect(0,0,960,540,vertical(0,540,'#091321','#212d40'))
      glow(236,300,340,212,coral,.53+u*.46)
      glow(255,338,310,105,gold,u)
      ring(229,235,29,white)
      glow(229,235,138,138,'#fff2a1')
      if(!on)glow(500,307,346,182,coral,.53+u*.4)
      block(450,422,37,313,68,vertical(90,410,'#7990a4','#465061'),'#111a2c','#a4bdd1')
      glow(682,396,125,30,ink)
      ball(685,317,80,on?'#6a7989':'#ffbe88',on?'#3f4a58':'#ad745a')
      ray(230,235,on?449:612,on?267:288,on?coral:gold)
      return
    }
  }
  glow(x,442,159,30,'#0b0c19',.88)
  glow(x,438,80,11,'#0d0917')
  const dark=gi>.5?'#706668':'#191b28'
  ball(x,335,106,white,gi?'#c2b8af':'#9d9c9f',dark,(lx-x)/161)
  c.save();ring(x,335,106,'#0000');c.clip()
  if(!missing)glow(x-88,384,155,160,coral,gi*tint*(moving?(800-x)/500:.8))
  glow(x+94,390,145,130,'#6affea',gi*tint*(moving?(x-175)/550:.68))
  c.restore()
  if(i===4||i===5||i===6){
    const d=i===5?204-124*u:i===4?78+147*u:122
    const nx=floor(713/d),layers=i===5&&on?3:1
    for(let k=0;k<layers;k++)for(let a=0;a<=nx;a++)for(let b=0;b<3;b++){
      const X=480+(a-nx/2)*d*(1+k*.08),Y=101+110*b+53*k
      if((i===4||i===5)&&!on&&i===4&&(a!==floor(nx/2)||b!==1))continue
      const f=X<460?coral:X>560?mint:white
      if(i===5&&on&&k)line([X,Y,X-(a-nx/2)*d*.08,Y-53],'#fff6',1.5)
      if(i===5&&a<nx)line([X,Y,X+d*(1+k*.08),Y],'#fff6',1.5)
      glow(X,Y,32,32,f,i===6?(1-abs(X-bounce)/900):.7)
      ball(X,Y,8,white,f,'#243441')
    }
    if(i===6&&on){
      for(let a=0;a<9;a++)ray(541,211,541+95*cos(a*tau/9+w),211+95*sin(a*tau/9+w),mint)
      ray(lx,52,541,211,gold)
    }
  }
  if(i===7){
    for(let a=0;a<4+u*16;a++)ray(480+a*9,453,on?538:187,on?209:112+a*11,gold,a*.113)
    if(on){ray(538,209,187,208,coral);ring(538,209,11,mint);label(539,176,'Cached light')}
  }
  if(i===10||i===11){
    dash(()=>box(480-width/2,79,width,397,white))
    ray(475,430,missing?480-width/2:149,224,missing?coral:mint)
    label(480,112,missing?'Wall unavailable':i===11&&cropped?'3D hit':'Wall visible')
  }
  if(i===12||i===44||i===49){
    ray(lx,51,122,220,gold)
    if(on||i!==44)ray(122,220,482,457,coral)
    if(i===49||on){ray(482,457,830,304,mint);ray(830,304,694,246,ice)}
    if(i===49)noise(on?.21/(1+u*8):.25,25000,4)
  }
  if(i===32){
    const dx=54+190*u
    rect(0,0,960,540,'#0a1025ad')
    rect(480-dx,95,dx*2,175,vertical(95,270,'#61baff','#fadca5'))
    if(on)box(480-dx,95,dx*2,175,mint,4)
    for(let j=0;j<19;j++){
      const X=480+(rnd()-.5)*(on?dx*2:958),Y=on?110+rnd()*150:102+148*rnd()
      ray(478,436,X,Y,abs(X-480)<dx?mint:coral,rnd())
    }
    noise(on?.04:.15,4300,3)
  }
}
function sky(sx,sy,sunset=0){
  rect(0,0,960,340,sunset>.5?vertical(0,327,'#262349','#895675','#ff915e','#ffe28f'):vertical(0,327,'#12447a','#5f98c1','#bfd7db','#ffeaca'))
  glow(sx,sy,285,240,sunset>.5?'#ffbf6a':'#fff4d7',.85)
  ring(sx,sy,24,white)
  for(let j=0;j<3;j++){
    let p=[0,340]
    let h=0
    for(let a=0;a<=960;a+=12){
      h=h*.8+(rnd()-.5)*18
      p.push(a,246+32*j+h+sin(a/47+j*5)*12+sin(a/130+j*3)*34)
    }
    p.push(960,340)
    poly(p,['#47547566','#29395688','#243453'][j])
  }
}
function outdoor(i){
  const time=i===41&&on?u:.5
  const alt=i===20?u*u:sin(time*Math.PI)
  const sx=i===41?80+time*800:i===21?180+590*u:173+130*(1-alt)
  const sy=i===20||i===41?266-191*alt:97
  sky(sx,sy,(i===20&&!on)?0:1-alt)
  const warm=(i===41||i===20&&on)&&alt<.5
  rect(0,330,960,210,vertical(330,540,warm?'#f8ac6e':'#dad9cd',warm?'#a96653':'#7792a7'))
  if(i===14||i===15||i===16){
    const a= i===14?595:382+307*u
    poly([0,353,a-101,353,a+115,471,0,471],'#273346')
    block(0,359,232,207,90,vertical(140,360,'#131826','#1f2633'),'#273749','#485469')
    block(0,173,a,66,61,'#d9c8b1','#837976','#ffefcf')
    const fill=i===14?on?u:0:i===15&&on?1-u:.85
    glow(344,331,498,221,ice,fill*.78)
    glow(321,430,187,40,ink)
    ball(321,331,99,fill>.29?'#b2d4ef':'#556276','#506579',ink,1)
    if(i===16){
      let x=508,y=437
      for(let j=0;j<10;j++){
        let b=.08+j*.145
        const X=x+cos(b)*338,Y=y-sin(b)*338
        const blocked=Y<174&&x+(y-174)/Math.tan(b)<a
        ray(x,y,blocked?x+(y-174)/Math.tan(b):X,blocked?174:Y,blocked?coral:mint,j*.1)
      }
      arrow(x,y,x,y-201,white)
      if(on){
        const X=x+80+u*106,Y=y-164+u*57
        glow(X,Y,110,78,mint,.42)
        arrow(x,y,X,Y,mint)
        label(X+80,Y,'Open sky',mint)
      }
    }
    return
  }
  for(let j=0;j<4;j++){
    const x=150+j*201,y=365+j*22,h=121+sin(j*5)*57,dir=(i===21&&!on?x:480)-sx
    const d=dir*(.26+1.14*(1-alt))
    poly([x,y,x+42,y,x+d+42,y+59,x+d,y+59],'#243454b0')
    block(x,y,42,h,25,vertical(y-h,y,'#59617a','#343a55'),dir<0?'#ffe6c0':'#333750','#ffecb5')
    if(i===21)ray(on?x-dir*.6:sx,on?y-h-125:sy,x,y-h,gold,j*.25)
  }
  if(i===41)label(480,478,(6+round(time*12))+' h')
}
function silver(x,y,r,sx,strength=1){
  ring(x,y,r,vertical(y-r,y+r,'#251e39','#4970a0','#b2e4f3','#ffcca0','#242839','#83838f','#42354a'))
  c.save();c.clip()
  const p=[x-r,y+r*.4,x-r,y]
  for(let j=-1;j<1.02;j+=.04)p.push(x+j*r,y-r*(.17+.05*sin(j*9)+.045*cos(j*17)+.045*sin(j*7)))
  p.push(x+r,y+r*.35);poly(p,vertical(y-r*.18,y+r*.35,'#303654','#907175'))
  const X=x+r*sx,Y=y-.39*r
  glow(X,Y,r*.62,r*.6,'#ffcc81',strength);glow(X,Y,.29*r,.28*r,white,strength)
  ring(X,Y,r*.074,white)
  c.strokeStyle='#fff9';c.lineWidth=3;c.beginPath();c.arc(x,y,r,0,tau);c.stroke()
  c.restore()
}
function environment(i){
  let s=u*2-1
  if(i===17){
    const cx=480,cy=372,dist=246
    const a=1.07*s
    for(let j=-30;j<=30;j++){
      const b=j*.046,sz=28+104*Math.pow(max(0,cos(a-b)),on?5:115)
      const dx=sin(b),dy=-cos(b)
      line([cx+dx*dist,cy+dy*dist,cx+dx*(dist-sz),cy+dy*(dist-sz)],abs(a-b)<.42?gold:ice,6)
    }
    glow(cx,475,216,26,ice,.33)
    ball(cx,cy,103,white,'#9a8893','#222439',s)
    if(!on)glow(cx+s*60,cy-53,27,27,white)
    return
  }
  const hdr=i===19
  if(i!==18||on)sky(480+s*389,126,.9)
  else rect(0,0,960,350,vertical(0,350,'#131627','#5a6a7e'))
  rect(0,339,960,202,vertical(340,540,'#89848e','#282337'))
  if(hdr&&on)glow(364,441,320,28,ink,.76*u+.17)
  glow(480,447,178,35,ink)
  if(i===18&&!on)ball(480,291,155,white,'#576475',ink,s)
  else silver(480,291,155,hdr?.57:s*.71,hdr?!on?.08:.33+u:1)
}
function lamp(i){
  if(i===39){
    const d=on?1+3*u:1,x=111+170*d
    const strength=1/(d*d)
    glow(111,256,157,157,gold)
    poly([111,256,x,145,x,367],horizontal(111,x,'#ffd08788','#ffd0870f'))
    for(let j=0;j<7;j++)ray(111,256,x,145+j*37,gold,j/7)
    ring(111,256,21,white)
    rect(x,122,47,268,'#213146');glow(x,256,86,179,gold,sqrt(strength))
    rect(x,122,6,268,white)
    label(123,432,'1,257 lm',gold);label((111+x)/2,197,'100 cd')
    label(x,432,(100*strength).toFixed(1)+' lx',mint)
    label((111+x)/2,346,d.toFixed(1)+' m')
    return
  }
  if(i===22){
    for(let j=0;j<3;j++){
      c.save();c.beginPath();c.rect(j*320,0,320,540);c.clip()
      const x=j*320+160,d=on&&j===1?50+u*50:140+u*50,a=on&&j===2?50+30*u:6
      const f=[gold,ice,mint][j]
      if(!on||!j)glow(x,127,291,295,f,.39)
      else poly([x-a,129,x+a,129,x+d,386,x-d,386],vertical(129,386,f+'80',f+'09'))
      rect(x-a,120,2*a,13,white)
      glow(x,126,117,53,f,.85);glow(x,390,d,39,f,.94)
      glow(x,389,70+30*(a/60),a>6?30:13,ink,a>6?.48:.95)
      ball(x,326,55,white,f,'#252938',0)
      label(x,465,on?['Point','Spot','Area'][j]:'Point',f)
      c.restore()
    }
    return
  }
  const a=i===23?64+184*u:i===26?111:26,d=150+245*u
  rect(0,0,960,540,vertical(0,540,'#131826','#2b3445','#151829'))
  const f=i===26?mint:gold
  const p=i===26?(on?.24+u*.76:0):.9
  if(i===24&&on){
    for(let side of [-1,1]){
      c.save();c.translate(480,118);c.rotate(side*(.23+u*.52))
      glow(0,157,74,242,gold,.94)
      c.restore()
      glow(480+side*(75+183*u),409,132,47,gold)
    }
  }else if(i===25){
    c.save();path([480-a,121,480+a,121,791,418,169,418]);c.clip()
    rect(0,121,960,300,vertical(121,419,'#ffecc9c7','#ffdb9644'))
    if(on){
      c.translate(480,342);c.rotate(.35*sin(w))
      for(let j=-12;j<=12;j++)rect(j*(18+u*53),-350,9+u*25,600,'#101625cf')
    }
    c.restore()
    glow(480,419,354,66,gold,.51)
  }else{
    glow(480,245,i===24?d:350,310,f,p*.66)
    glow(480,409,368,78,f,p)
  }
  rect(480-a,99,2*a,15,white)
  glow(480,108,136+a*1.7,67,f)
  if(i===23||i===26){
    glow(480,438,184,29,ink)
    ball(480,316,122,p?'#e3ddc5':'#747981','#605055','#241f31',0)
    if(i===23){const r=on?a*.46:6;glow(480,235,r*1.94,58,gold,.85);rect(480-r,220,2*r,23,white)}
    else glow(480,214,127,80,mint,p)
  }
}
function studio(i){
  const kelvin=on?1800+u*u*8200:5600
  const f=i===40?(kelvin<3000?'#ff903f':kelvin<4200?'#ffba79':kelvin<5200?'#ffdda8':kelvin<6500?'#fff1dd':kelvin<7900?'#cddfff':'#94caff'):'#ffbd82'
  const lampY=i===27?250-139*u:152
  const key=i===28&&!on?1:-1
  glow(480+key*182,198,393,370,f,i===28?.12+.4*u:.3)
  if(i===27&&on||i===28){
    line([195,0,195,lampY],ink,8);ring(195,lampY,24,white)
    glow(195,lampY,133,137,gold,.83)
    poly([151,lampY-6,171,lampY-41,219,lampY-41,239,lampY-6],'#29202a')
    line([152,lampY-5,239,lampY-5],gold,4)
  }
  const rim=on&&(i===29||i===30),fill=on&&(i===29||i===31)
  if(rim)glow(607,239,212,221,ice,i===30?u*.68:.36)
  if(i===31&&on){
    const a=60+88*u
    poly([758,270-a,845,242-a,845,242+a,758,270+a],horizontal(758,845,white,'#bacada'))
    glow(718,278,153,161,white,.39)
  }
  if(i===40)label(480,90,round(kelvin)+' K',f,22)
  const x=480
  glow(x,479,282,31,'#000000')
  rect(338,409,284,61,horizontal(338,622,key<0?f:ink,'#645764',key>0?f:ink))
  ring(x,470,142,horizontal(338,622,key<0?f:ink,'#645764',key>0?f:ink),17)
  ring(x,409,142,'#635869',19)
  glow(x,406,129,22,ink)
  ball(x,275,137,i===40?f:white,f,'#1c1824',key)
  c.save();ring(x,275,137,'#0000');c.clip()
  const strength=i===28?u:1
  if(i===28)rect(336,137,290,275,'rgba(14,17,24,'+(.75-strength*.70)+')')
  if(fill)glow(599,299,183,188,'#e9eafe',.17+.62*u)
  if(rim){
    c.globalAlpha=i===30?.2+.8*u:1
    glow(618,193,65,172,ice,.8)
    c.beginPath();c.arc(x,275,136,-1.05,.5)
    c.strokeStyle=ice;c.lineWidth=9;c.stroke()
  }
  c.restore()
}
function many(i){
  const tile=i===34?floor(min(u,.99)*10)*96+48:528
  const lamps=[]
  let count=i===36?10+floor(40*u):46
  rect(0,0,960,540,vertical(0,540,'#0d1323','#202b46','#080d18'))
  for(let j=0;j<count;j++){
    const x=48+rnd()*864,y=86+rnd()*323,z=rnd(),f=[mint,coral,ice,gold][j%4]
    const distance=hypot(x-tile,y-336)
    lamps.push({x,y,distance,z,f})
    glow(x,y,46+133*z,45+109*z,f,.36)
    glow(x,y,26,24,f,.76)
    ring(x,y,3+z*6,white)
  }
  if(i===37){
    noise((on?.055:.41)/(1+u*2),14570,5)
    return
  }
  let chosen=lamps
  if(i<=34){
    for(let a=0;a<960;a+=96)for(let y=0;y<540;y+=96)box(a,y,96,96,'#c6dfff28',1)
    box(tile-48,288,96,96,mint,3)
    if(i===33||on)chosen=lamps.filter(l=>l.distance<220&&(i===34||!on||abs(l.z-u)<.29))
    if(i===33&&on){
      const offset=u*69
      for(let j=0;j<4;j++)box(tile-48-j*21,288+j*14,96,96,'#ffffff6b',1)
      box(tile-48-offset,288+offset*.67,96,96,gold,3)
    }
  }
  if(i===35&&on)chosen=lamps.sort((a,b)=>a.distance-b.distance).slice(0,1+floor(u*24))
  if(i===36){
    chosen=lamps.sort((a,b)=>a.distance-b.distance)
    for(let j=0;j<3;j++){
      const x=tile-109+j*109,l=chosen[on?1:floor(count*(.15+.24*j))]
      glow(l.x,l.y,95,92,l.f,.87)
      box(l.x-18,l.y-18,36,36,l.f)
      ray(x,356,l.x,l.y,l.f)
      box(x-13,343,26,26,white)
      if(on&&j)ray(x-100,356,x-9,356,mint)
    }
    label(tile,448,on?'Shared candidate':'Independent candidates',mint)
    return
  }
  for(let l of chosen)ray(tile,336,l.x,l.y,l.f,l.z)
  ring(tile,336,7,white)
  label(tile,469,chosen.length+' lights',mint)
}
Atlas.add(0,lighting,setup(i=>{
  if(i<14||i===32||i===38)room(i)
  else if(i<17||i===20||i===21||i===41)outdoor(i)
  else if(i<20)environment(i)
  else if(i<=26||i===39)lamp(i)
  else if(i<32||i===40)studio(i)
  else many(i)
}))
function shadowsOnFloor(i){
  sky(153,90)
  rect(0,216,960,324,vertical(216,540,'#e9c297','#cba98e','#957877'))
  for(let a=-15;a<=15;a++)line([480+a*34,216,480+a*146,540],'#524b532d',1)
  for(let j=1;j<8;j++)line([0,216+j*j*6.7,960,216+j*j*6.7],'#524b532d',1)
  const cropped=i===7&&on&&u<.68
  if(i===7)dash(()=>box(426-u*335,78,462+335*u,404,white))
  function shadow(x,y,r,len,blur=0){
    c.save()
    if(blur)c.filter='blur('+blur+'px)'
    poly([x,y,x+r,y,x+r+len,y+len*.4,x+len,y+len*.4],'#20314ae3')
    c.restore()
  }
  const x=231,y=351
  if(i===0||i===1||i===2||i===3){
    function stepped(a,b,r,len,d,alpha=1){
      c.save();c.globalAlpha=alpha
      for(let j=0;j<len;j+=d)rect(a+j,b+j*.4,r+d,d*.4+.66,'#2c3b54')
      c.restore()
    }
    if(i===1||i===3){
      for(let j=0;j<3;j++){
        const X=302-j*94,Y=268+j*75,s=34+j*20
        stepped(X,Y,s,96+j*72,i===3&&on?4:i===1&&on?max(2,28-j*11*u*2):23)
        block(X,Y,s,89+j*37,-s*.5,'#6e625e','#f8cd95','#ffe9bb')
      }
      if(i===1&&on){
        for(let j=0;j<3;j++){
          const yy=221+74*j
          rect(0,yy,960,74+j*7,[ice+'25',mint+'25',gold+'25'][j])
          dash(()=>line([0,yy,960,yy],white))
          label(769,yy+39,['Far','Middle','Near'][j])
        }
      }
      if(i===3&&on){
        const a=round(2+u*15)
        for(let j=0;j<20;j++)for(let k=5;k<12;k++){
          const active=hypot(j-a,k-8)<2.7
          box(j*48,k*48,48,48,active?mint:'#121f3330',active?2:1)
          if(active)rect(j*48,k*48,48,48,mint+'41')
        }
      }
      return
    }
    if(i===2){
      const r=on?round(10+u*190):0
      stepped(x,y,104,209-r,63)
      for(let j=209-r;j<209+r;j+=3){
        const goal=(j-209+r)/(2*r)
        rect(x+j-(j%63)*(1-goal),y+j*.4,104+63*(1-goal),1.8,'#2c3b54')
      }
      stepped(x+209+r,y+(209+r)*.4,104,219-r,4)
      dash(()=>line([0,435,960,435],mint))
    }else stepped(x,y,104,394,on?21-19*u:42)
  }else if(i===5&&on){
    for(let j=-7;j<=7;j++){
      const d=j*(.75+u*5)
      c.save();c.globalAlpha=.125
      poly([x,y,x+104,y,x+487+d,y+151+d,x+383+d,y+151+d],'#1f3049');c.restore()
    }
  }else if(!cropped){
    const start=i===12&&on?max(0,(u-.6)*234):i===6?16:0
    shadow(x+start,y+start*.4,104,385-start,i===4&&on?1+u*16:i===5?8:2)
  }
  if(i===6){
    for(let j=0;j<2;j++){
      let a=x+j*77
      if(on){
        glow(a+20,y+5,68,24,'#101426',.29+u*.67)
        shadow(a,y,27,56,1)
      }
      rect(a,y-61,27,62,'#413945')
    }
    block(x,y-57,104,147,-55,'#61585a','#f2b670','#ffe9bb')
  }else block(x,y,104,203,-55,'#61585a','#f2b670','#ffe9bb')
  if(i===11&&on){
    const xx=480+578*sin(w)
    for(let j=0;j<13;j++)glow(xx+sin(j*3)*165,215+j*23,336,116,'#1b2946',.15+u*.39)
  }
  if(i===12&&(!on||u<.33)){
    c.save();c.globalAlpha=on?1-u*3:1
    for(let j=0;j<42;j++){
      let Y=217+j*8
      line([431,Y,960,Y+7],'#423e50a0',2)
    }
    c.restore()
  }
}
function obstruction(i){
  const height=115+u*180
  rect(0,0,960,540,vertical(0,540,'#101627','#2f435c'))
  rect(0,409,960,131,vertical(409,540,'#797782','#1d263c'))
  if(i===8){
    const y=397-height,X=631,Y=296
    ball(X,Y,113,white,'#ab9580','#433e51')
    const end=y<183?869:X-sqrt(113*113-(y-Y)**2)
    let x=134
    for(let j=0;j<38&&x<end-.7;j++){
      const d=on?min(142,hypot(X-x,Y-y)-113,y-29,409-y):21
      if(on){ring(x,y,d,ice+'14');c.strokeStyle=ice+'88';c.stroke()}
      ring(x,y,3,mint)
      x+=d
    }
    ray(134,y,end,y,mint)
    return
  }
  if(i===9){
    for(let j=-1;j<=1;j+=2){
      const points=[[468,255,453+j*53,319,33],[453+j*53,319,477+j*86,410,25],[473,154,470+j*77,199,21],[470+j*77,199,470+j*99,256,17]]
      for(let [x,y,a,b,r] of points){
        if(on){
          glow((x+a)/2+53,423+(b-230)*.1,81+95*u,32+29*u,ink,.76)
          line([x,y,a,b],mint,r+7)
        }
        line([x,y,a,b],horizontal(min(x,a)-13,max(x,a)+13,'#f4bc7a','#98635d','#523f50'),r)
      }
    }
    line([472,165,467,248],on?mint:'#d6835b',78)
    line([472,165,467,248],horizontal(427,505,'#ffda99','#b36c51','#503447'),72)
    ball(475,98,34,white,gold,'#803e47')
    return
  }
  const a=i===1?88+640*u*u:291,dx=on&&i!==1?45+154*u:8
  rect(a-dx,91,dx*2,10,white);glow(a,93,dx*1.9+90,77,gold)
  const X=471,Y=245
  for(let j=0;j<(dx===8?1:19);j++){
    const ax=a+(dx===8?0:dx*(j/9-1)),xx=X+(X-ax)*(409-Y)/(Y-100)
    if(!(i===1&&!on))rect(X,409,max(0,xx+37-X),37,dx===8?'#1d2433':'#10182d25')
    const px=i===1?691:711
    const hit=(i!==1||on)&&ax+(px-ax)*(Y-100)/309<493
    const hy=hit?409-309*(px-493)/(px-ax):100
    ray(px,409,hit?493:ax,hy,hit?coral:mint,j/19)
    if(i===1){
      glow(px,409,153,41,hit?ink:gold)
      label(px,465,hit?'Blocked':on?'Visible':'No query',hit?coral:mint)
    }
  }
  block(X,410,22,165,-28,'#373e50','#d6a079','#ffecd6')
  ring(i===1?691:711,410,9,mint)
}
function ambient(i){
  const x=i===19?527+u*234*sin(2*w):606,y=356
  const a=on?i===13?.24+.76*u:.93:i===16||i===17||i===19?.76:0
  rect(0,0,960,540,vertical(0,344,'#49637f','#c2ced7'))
  rect(0,344,960,196,vertical(344,540,'#b8c9d3','#8293b3'))
  if(i===21){
    for(let j=0;j<19;j++){
      const X=18+j*54,h=7+u*49,r=sin(j)*24
      poly([X,414+r,X+25,414+r-h,X+53,414+r],horizontal(X,X+54,'#ffe6b3','#bb9678','#796c79'))
      if(on)poly([X+25,414+r-h,X+54,414+r,X+75,414+r],'#212538bf')
    }
    ray(127,123,378,364,gold)
    return
  }
  if(a){
    rect(0,254,960,91,vertical(254,345,'#29364d00','#29364d14','#27344878'))
    rect(0,344,960,35,vertical(344,379,'#26344655','#29364d00'))
    glow(223,407,212,53,'#202d46',a)
    glow(i===19&&on?527:x,421,123,27,'#18243a',a)
    glow(i===19&&on?527:x,418,72,10,'#17203a',a)
  }
  const h=i===22?35+u*229:229
  block(98,409,219,i===22&&!on?31:h,65,vertical(115,420,'#fff3d7','#aaaab6'),'#738192','#fff5db')
  if(i===20){
    silver(x,310,111,.28)
    if(on)glow(x-77,305,137,153,'#17253e',.42+.53*u)
  }else ball(x,310,111,'#fffbed','#d5d6d7','#74859c')
  ball(x+161,389,53,'#fffbed','#d5d6d7','#74859c')
  if(a)glow(x+124,413,71,35,ink,a*.68)
  const px=441,py=427
  if(i===14||i===15){
    if(i===15&&!on)return
    for(let j=0;j<8;j++){
      const angle=j*tau/8+w*.5
      for(let k=1;k<5;k++){
        const d=(13+u*26)*k
        const X=px+cos(angle)*d,Y=py+sin(angle)*d*.54
        ring(X,Y,4,X<329||X>512?coral:'#173f51')
        if(i===15)line([px,py,X,Y],'#00253755',1)
      }
    }
  }
  if(i===16||i===17||i===18&&on||i===22){
    if(i===16){
      for(let a=0;a<(on?2+floor(u*5):1);a++){
        c.save();c.translate(px,py);c.scale(1,1-a*.065)
        c.beginPath();c.arc(0,0,167-a*4,Math.PI+1.16-.12*a,Math.PI+2.31+.12*a)
        c.lineTo(0,0);c.fillStyle='#147b7040';c.fill();c.strokeStyle='#bdffdf';c.lineWidth=2;c.stroke()
        c.restore()
      }
    }
    if(i===17||i===18){
      const r=i===18?193:on?40+221*u:64
      for(let j=0;j<=(i===18?4:18);j++){
        const angle=.13+(Math.PI-.26)*j/(i===18?4:18)
        const dx=cos(angle),dy=-sin(angle)
        let d=0
        while(d<r&&px+d*dx>350&&hypot(px+d*dx-x,py+d*dy-310)>111)d+=3
        const f=d<r?coral:'#207263'
        if(i===18){
          let b=(.07+u*.21)*d
          poly([px,py,px+d*dx-dy*b,py+d*dy+dx*b,px+d*dx+dy*b,py+d*dy-dx*b],f+'7f')
        }
        ray(px,py,px+d*dx,py+d*dy,f,j*.19)
      }
    }
    if(i===22){
      const yy=409-(on?h:31)-30
      poly([px,py,133,py,382,yy],coral+'9c')
      ray(px,py,382,yy,'#ce5933')
      arrow(px,py,px,136,'#145e5c')
    }
    ring(px,py,7,mint)
  }
}
Atlas.add(1,shadows,setup(i=>{
  if(i>=13)ambient(i)
  else if(i>=8&&i<=10)obstruction(i)
  else shadowsOnFloor(i)
}))
function gallery(i){
  const xx=i===3?480+280*u*cos(w*2):317
  const crop=189+550*u,screen=i===0||i===6||i===7
  const mask=i===0?on:!on
  rect(0,0,960,540,vertical(0,340,'#080e1d','#22243b','#664656'))
  rect(0,340,960,200,vertical(340,540,'#413a4f','#151632'))
  function architecture(reflected){
    const X=reflected&&i===3&&on?328:xx
    for(let j=0;j<4;j++){
      let a=170+j*216
      if(screen&&j===3)continue
      glow(a,294,139,96,j%2?gold:ice,.33)
      block(a,340,67,257,-21,horizontal(a,a+67,'#4d445b','#222138'),'#17182a','#544e68')
      rect(a+62,85,5,255,j%2?'#ffcc98':'#87d9ff')
    }
    c.lineWidth=21;c.strokeStyle=vertical(91,340,'#ffbe84','#e77a57')
    c.beginPath();c.arc(480,265,135,Math.PI,tau);c.lineTo(615,340);c.moveTo(345,265);c.lineTo(345,340);c.stroke()
    glow(480,266,229,222,coral,.29)
    glow(X,268,129,117,mint,.4)
    rect(X-10,197,20,143,mint)
    if(!reflected||!mask||!screen||crop>779){
      glow(762,275,116,133,gold,.52)
      block(729,340,68,176,-17,horizontal(729,797,'#ffbb58','#ffefe2'),'#de7648',white)
    }
  }
  if(i!==5||on){
    c.save()
    c.translate(0,680);c.scale(1,-1)
    c.globalAlpha=i===5?.26+.74*u:.8
    if(i===9&&on||i===8){
      const target=c,reflection=layer('reflect',960,340)
      c=reflection;c.clearRect(0,0,960,340)
      architecture(true)
      c=target;c.filter='blur('+(1+u*17)+'px)'
      c.drawImage(reflection.canvas,0,0)
    }else architecture(true)
    c.restore()
    rect(0,338,960,202,vertical(338,540,'#12153014','#111426b0'))
  }
  architecture(false)
  line([0,340,960,340],'#ffffff5c',1)
  if(screen){
    dash(()=>box(54,71,crop,447,white))
    ray(695,437,mask&&crop<679?min(697,crop+54):763,mask&&crop<679?340:234,mask&&crop<679?coral:mint)
    if(i===7&&on&&crop<679)label(781,119,'3D fallback',mint)
  }
  if(i===1){
    const dx=10+u*26
    let a=196
    while(a<747){
      const step=on?max(3,min(dx*6,(747-a)*.55)):dx
      const X=min(747,a+step)
      rect(a,422-(a-196)*.31-step*.5,X-a,step,ice+'31')
      box(a,422-(a-196)*.31-step*.5,X-a,step,ice+'be',2)
      ring(a,422-.31*(a-196),4,mint)
      a=X
    }
    ray(196,422,747,251,mint)
  }
  if(i===2||i===4){
    const x=212+536*u
    glow(x,426,151,37,ink)
    if(i===2&&!on)ball(x,296,129,white,'#9895a0','#191d2a')
    else{
      const offset=i===4&&on?(.5-u)*127:0
      ball(x,296,129,'#805360','#51435a','#161225')
      c.save();ring(x,296,129,'#0000');c.clip()
      c.translate(x+offset,286);c.scale(.39,.43);c.translate(-480,-250)
      architecture(false);c.restore()
      glow(x-34,192,103,38,white,.28)
    }
    if(i===2&&on){
      ring(480,106,10,mint);ray(480,106,x,170,mint);label(480,83,'Probe',mint)
    }
    if(i===4&&on)dash(()=>box(91,65,778,410,mint))
  }
  if(i===8){
    c.save();c.beginPath();c.rect(0,341,960,198);c.clip()
    noise((on?.044:.23)*(.48+u),22300,5)
    c.restore()
  }
}
function glint(i){
  const x=480,r=172,y=273
  const s=.58*sin(2*w),a=x+r*s
  glow(x,243,466,283,'#336c98',.5)
  glow(x,457,247,29,'#000000')
  ball(x,y,r,'#acbbc5','#405977','#10182a',s)
  c.save();ring(x,y,r,'#0000');c.clip()
  if(i===10){
    c.globalAlpha=.25+.75*u
    const fresnel=stops(c.createRadialGradient(x,y,0,x,y,r),['#a3d9ff00','#a3d9ff00','#a3d9ff00','#a3d9ff00','#a3d9ff06','#a3d9ff14','#a3d9ff30','#defbff'])
    rect(300,85,360,360,on?fresnel:'#a3d9ff33')
  }
  if(i===11&&on){
    glow(a,y-75,13+137*u,13+137*u,white,1-.67*u)
    glow(a,y-75,17+51*u,17+51*u,white,1-.91*u)
  }
  if(i===12){
    for(let j=0;j<440+u*1740;j++){
      let X=310+rnd()*340,Y=100+rnd()*340
      const d=abs(X-a)+abs(Y-207)*.48
      if(on&&d<137)glow(X,Y,11,11,ice,(1-d/137)*.26)
      if(!on&&d<79&&rnd()>.55)ring(X,Y,2.75,white)
    }
  }
  c.restore()
}
Atlas.add(2,reflections,setup(i=>i<=9?gallery(i):glint(i)))

function hierarchy(i){
  rect(0,0,960,540,vertical(0,540,'#0a1120','#21324b'))
  for(let j=0;j<24;j++)line([0,j*24,960,j*24],'#aaccee0d',1)
  const y=111+294*u*u
  const dx=i===3?130+158*u:247
  for(let j=0;j<6;j++){
    const X=480+dx*(j%3-1),Y=j<3?187:371
    const hit=abs(Y-y)<76,tested=i!==2||!on||hit
    const f=tested?(i===3&&on?mint:[gold,mint,ice][j%3]):'#77859a'
    if(on&&i>=2)box(X-100,Y-75,200,150,f,2)
    if(i===3){
      let p=[X-76,Y+51,X-26,Y-54,X+40,Y-35,X+74,Y+42,X-76,Y+51]
      poly(p,f+'23')
      line(p,f,2);line([X-76,Y+51,X+40,Y-35,X+30,Y+45,X-26,Y-54],f,2)
      if(on)label(X,Y+62,'Mesh A',mint,15)
    }else{
      for(let k=-1;k<=1;k++){
        if(on&&i===2&&hit)box(X+k*58-28,Y-43,55,84,f,1)
        ball(X+k*58,Y+sin(j+k*2)*11,24,white,f,'#31344b')
      }
    }
  }
  if(i===2){
    if(on)for(let j=0;j<2;j++)box(111,93+184*j,738,182,abs(y-187-184*j)<86?mint:'#718598')
    ray(40,y,899,y,white)
  }
  if(i===0){
    for(let j=0;j<4+u*26;j++){
      const Y=111+rnd()*283
      const k=(t*(on?1.5:.5)+j*.1)%1
      const end=40+860*k
      line([40,Y,end,Y],mint+'72')
      ring(end,Y,4,mint)
    }
  }
}
function glass(i){
  const a=480,y=242,r=124
  rect(0,0,960,540,vertical(0,540,'#070d1d','#244456','#10253d'))
  for(let j=0;j<13;j++)rect(104+j*61,131,13,229,j%2?coral:mint)
  rect(0,361,960,179,vertical(361,540,'#524f64','#877a71','#344062'))
  glow(a,415,231,50,ink,.75)
  if(i===7&&!on){ball(a,y,r,white,'#729297','#133148');return}
  ring(a,y,r,vertical(123,369,'#336075','#247581','#154061','#426978'))
  c.save();c.clip()
  for(let j=-3;j<4;j++){
    let p=[]
    for(let k=-12;k<=12;k++)p.push(a+j*(29+abs(k)*2.7),y+k*11)
    line(p,j%2?coral:mint,9)
  }
  glow(a,y,r*1.16,r*1.16,'#082240',i===7?.22+.7*u:.65)
  glow(a-69,y-85,53,28,white,.89)
  c.restore()
  c.beginPath();c.arc(a,y,r,0,tau);c.strokeStyle='#ceffffaa';c.lineWidth=4;c.stroke()
  if(i===8&&on){
    const focus=480
    for(let j=-5;j<=5;j++){
      const X=a+j*17,Y=y-sqrt(r*r-(j*17)**2)
      const X1=a+j*9,Y1=y+sqrt(r*r-(j*9)**2)
      line([X,62,X,Y,X1,Y1,focus,429],gold+'ae',1.5)
    }
    glow(focus,429,203,40,gold,.32+.68*u)
    glow(focus,429,90,18,white,.56+u*.44)
  }
}
function denoise(i){
  const x=i===11?480+214*sin(w*2)*u:480,y=268
  rect(0,0,960,540,vertical(0,540,'#152235','#4f595f','#dba387'))
  const f=i===10&&on?u*3:i===12&&!on?u*13:0
  c.save()
  if(f)c.filter='blur('+f+'px)'
  glow(x,436,234,29,'#232032')
  if(i===11&&!on){
    c.save();c.globalAlpha=.25
    for(let j=1;j<7;j++)ball(480+214*sin(w*2-j*.16)*u,y,159,white,'#ce8368','#513343')
    c.restore()
  }
  ball(x,y,159,'#ffe9b5','#d08266','#443043')
  for(let j=0;j<6;j++)line([x-111+j*7,259,x-111+j*7,310],'#642635',3)
  glow(x-57,y-83,46,29,white)
  rect(x-72,y-88,37,8,white)
  c.restore()
  noise(i===11?(on?.06:.18):i===12?.21/(1+u*9):on?.29/(1+9*u):.29,16900,5)
}
const patterns=new Map()
function sampling(i){
  if(i===13){
    const d=25+141*u
    rect(480-d,106,2*d,13,white)
    glow(480,108,2*d+41,60,gold)
    for(let j=0;j<28;j++){
      const X=480+(rnd()-.5)*(on&&j%5?2*d:861)
      ray(480,417,X,116,abs(X-480)<d?mint:coral,rnd())
    }
    ring(480,418,14,white)
    return
  }
  const n=90+floor(410*u)
  const key=n*(on?1:-1)
  if(!patterns.has(key)){
    const p=[]
    for(let j=0;j<n;j++){
      let best=-1,b
      for(let k=0;k<(on?14:1);k++){
        const x=95+rnd()*770,y=79+rnd()*385
        let d=1e9
        for(let z=0;z<p.length;z++){
          const a=p[z]
          d=min(d,(a[0]-x)**2+(a[1]-y)**2)
          if(d<=best)break
        }
        if(d>best){best=d;b=[x,y]}
      }
      p.push(b)
    }
    if(patterns.size>12)patterns.clear()
    patterns.set(key,p)
  }
  for(const [x,y] of patterns.get(key)){
    glow(x,y,14,14,mint,.34)
    ring(x,y,4.2,mint)
  }
}
Atlas.add(3,rays,setup(i=>{
  if(i===1)obstruction(1)
  else if(i<=3)hierarchy(i)
  else if(i===4)room(44)
  else if(i===5)gallery(6)
  else if(i===6)obstruction(10)
  else if(i<=8)glass(i)
  else if(i===9)room(49)
  else if(i<=12)denoise(i)
  else sampling(i)
}))
})()

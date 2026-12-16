// Visual models of materials and outdoor rendering. Shader and engine internals are illustrated.
// Further reading: https://google.github.io/filament/main/filament.html
// https://dev.epicgames.com/documentation/unreal-engine/runtime-virtual-texturing-in-unreal-engine
// https://dev.epicgames.com/documentation/unreal-engine/pivot-painter-tool-2.0-in-unreal-engine
;(() => {
Atlas.add(4, [
 ['PBR uses physical rules to divide incoming light between reflection and scattering.','Compare the fixed highlight with the studio reflections. Roughness spreads the reflected light over a wider area.','Simple shading','PBR model','Roughness'],
 ['Two controls tell the shader whether a surface is metal and how smooth it is.','Copper colors its own reflections. The plastic keeps white highlights. Raise roughness to blur both.','Plastic','Copper','Roughness'],
 ['Base color describes a surface before lighting. For matte paint it records how much of each color bounces back.','The disk shows the color an artist supplies. Light and shadow make the same paint look three-dimensional.','Base color','Lit','Hue'],
 ['A normal map stores surface directions that change the lighting across an otherwise smooth shape.','Watch the little ridges catch the light. The circular outline stays smooth.','Smooth','Normal mapped','Bump strength'],
 ['A second set of tiny direction changes adds close-up texture to a larger pattern.','Inspect the bright side for fine grain between the large grooves.','Main normals','With detail','Grain'],
 ['A grayscale texture can vary the sharpness of reflections across one object.','The same light appears crisp on polished patches and cloudy on rough ones.','Uniform','Roughness map','Contrast'],
 ['A height map stores elevation at each point. Here, lighter pixels represent higher places.','Compare the bright islands in the map with the raised pattern in the shaded relief.','Height data','Shaded relief','Relief'],
 ['Parallax occlusion mapping samples a height map along the viewing direction to fake depth.','Change the angle. Raised edges hide parts of the grooves while the outside edge stays flat.','Flat texture','Parallax','View angle'],
 ['Displacement moves the actual surface using heights, changing the outline and shadows.','Look along the top edge. The ridges interrupt the outline only on the displaced side.','Shading only','Displaced','Height'],
 ['Tessellation splits broad faces into smaller triangles. Extra vertices let the surface follow fine curves.','The finer mesh can bend at many more points along the same wave.','Coarse','Tessellated','Subdivisions'],
 ['Micro-displacement moves very small patches of geometry to create fine relief.','Fine teeth break the outline even where the broad hill looks smooth.','Broad shape','Fine relief','Height'],
 ['Triplanar mapping blends projections from three axes to keep textures readable on steep faces.','Follow the squares to the edge. A single projector stretches them across the curve.','One axis','Three axes','Tile density'],
 ['A layered material combines ordered coats, such as paint over metal, each with its own shading.','Move the coverage control to expose the reflective metal beneath the blue paint.','Bare metal','Paint layer','Coverage'],
 ['Blending uses a weight to mix the properties of two materials.','The narrow join between brass and blue widens into a smooth transition.','Hard join','Blended','Blend width'],
 ['Artists can paint weights onto mesh vertices. The surface interpolates between those points.','The dots mark sample points. Change the center weight and watch the blend spread to its neighbors.','Vertex weights','Material mix','Center weight'],
 ['Height-based blending uses relief to decide which material appears first.','Instead of a uniform fade, the second material settles into the low grooves.','Linear blend','Height blend','Fill'],
 ['A clear coat is a smooth transparent finish over a rougher base.','Find the small sharp reflection sitting over a broad soft highlight.','Satin paint','Clear coat','Coat strength'],
 ['Anisotropic materials scatter light differently along two axes, like brushed metal.','The bright reflection stretches in one direction as the brushing gets stronger.','Isotropic','Brushed','Directionality'],
 ['Sheen models the soft grazing reflection from tiny fibers on cloth.','Look for a velvety halo just inside the silhouette.','Matte cloth','Sheen','Fiber response'],
 ['Reflections from both sides of a thin film interfere, boosting different colors at different angles.','Change film thickness and follow the colored bands from the center to the rim.','Bare','Thin film','Thickness'],
 ['Some light travels inside a material and exits nearby, as in wax or skin.','The boundary between light and shadow softens and the shadow gains a warm glow.','Opaque','Wax-like','Scatter radius'],
 ['A screen-space approximation spreads light between neighboring pixels of the visible material.','Inspect the dark stripe. Light bleeds across its edges but stops at the silhouette in this masked blur.','Sharp shading','Screen blur','Blur radius'],
 ['Translucent materials pass light through while scattering it, obscuring what lies behind.','Light from behind fills the thin shell with color. No sharp background image survives.','Opaque','Translucent','Backlight'],
 ['A leaf can shade both faces of a thin sheet, often passing light through the back.','The left leaf faces us. Its reversed neighbor disappears with backface culling and glows with two-sided shading.','One-sided','Two-sided','Backlight'],
 ['Transmission lets light cross a surface. Clear glass can bend the background into a recognizable image.','Follow the stripes behind the sphere. Through the glass they bend around its curved surface.','Opaque','Glass','Bending'],
 ['Rough microfacets can bounce light onto one another before it escapes. Compensation restores this lost brightness.','Compare the rough metal at high roughness, where a single reflection loses the most light.','Single bounce','Compensated','Roughness'],
 ['A BRDF describes how incoming light scatters toward the viewer. GGX models a spread of tiny mirror angles.','The GGX highlight has a bright center and a long soft tail. Adjust roughness to widen it.','Diffuse','GGX lobe','Roughness'],
 ['A fine texture repeats over a large map so details remain visible up close.','Inspect the flecks inside the broad color patches. They add detail without changing the outline.','Base texture','Fine texture','Frequency'],
 ['A texture atlas packs several images into one sheet. Each object reads a different rectangle.','Match each colored swatch with the object using its region of the sheet.','Separate maps','One atlas','Spacing'],
 ['A trim sheet stores reusable strips of detail that artists wrap along beams, frames or borders.','Trace the striped band from the sheet onto the long edges of the panel.','Plain panel','Trim applied','Band width'],
 ['A tileable pattern matches at opposite edges so copies join seamlessly.','Follow the wavy lines across tile boundaries. Misaligned ends reveal a grid.','Visible seams','Seamless','Repeats'],
 ['Texture bombing scatters many small, varied stamps to break up obvious repetition.','Compare the regular rows of pebbles with the rotated and offset stamps.','Repeated','Scattered','Variation'],
 ['Stochastic texturing blends randomized samples from a texture to disguise repeated features.','The straight rows of dark knots dissolve into a less predictable grain.','Grid','Random blend','Variation'],
 ['A decal adds a local graphic without replacing the surface beneath it.','Look for the small white marking over the painted panel.','Bare surface','Marking','Size'],
 ['A deferred decal edits surface data in screen buffers before the lighting pass.','The projected stripe crosses two panels. Each panel keeps its own lighting.','No projection','Projected','Width'],
 ['A mesh decal puts markings on thin geometry that follows the model.','The stripe follows the bend. The mint guide traces the added strip.','Bare corner','Fitted strip','Width'],
 ['Exposed edges often lose paint first, revealing the material below.','Change the wear amount and inspect the bright metal along the rim.','New','Worn edges','Wear'],
 ['Weathering recreates changes from prolonged exposure, such as oxidation.','Blue-green patina spreads unevenly over the copper.','Polished','Oxidized','Age'],
 ['A mask controls where dirt darkens a material or changes its roughness.','Dust gathers in the recessed lines while most raised faces stay clean.','Clean','Dirt mask','Dirt amount'],
 ['A curvature map measures where a shape bends inward or outward. Artists use it to locate ridges and creases.','Bright bands mark convex crests and dark bands show concave grooves.','Shaded','Curvature','Frequency'],
 ['Wet materials often darken under a smooth reflective film. Water collects in depressions.','Bright sky reflections form first in the low patches.','Dry','Puddles','Water level'],
 ['A snow mask favors upward-facing surfaces and can include wind and local surface variation.','A jagged white cap grows over the top before reaching the steep sides.','Bare rock','Snow','Depth'],
 ['Moss layers tint and roughen patches selected by moisture, slope or noise.','Green growth follows the mottled surface instead of covering it uniformly.','Stone','Moss','Growth'],
 ['Procedural materials compute patterns from coordinates and math.','Change the scale. The marble veins are generated from waves distorted by noise.','Plain stone','Marble','Scale']
], materials)

Atlas.add(5, [
 ['Level of detail swaps in simpler models as an object gets smaller on screen.','Increase distance and watch the triangle count fall at each switch.','Full mesh','Distance LOD','Distance'],
 ['Hierarchical LOD can replace a whole group of distant objects with one cheaper proxy.','The separate buildings become a single skyline when seen from far enough away.','Buildings','Group proxy','Distance'],
 ['Virtual geometry streams and selects small mesh regions to match the detail the camera can see.','Move the camera marker. Fine triangles concentrate near the camera while distant patches use larger faces.','Uniform detail','Adaptive','Camera position'],
 ['A meshlet is a small group of triangles. The renderer can skip a whole group outside the view.','The outline marks the view. Only clusters touching it remain active.','All clusters','Visible clusters','View position'],
 ['GPU-driven rendering moves work like deciding what to draw onto the graphics processor.','Follow the highlighted selection stage as it moves from CPU to GPU. The resulting objects stay the same.','CPU selection','GPU selection','Objects'],
 ['An indirect draw lets the GPU read drawing instructions such as an instance count from a buffer.','Change the count. The GPU can use the number in memory without waiting for a new CPU instruction.','Direct draw','Buffer count','Instances'],
 ['Instancing draws many copies using one shared model plus a placement for each copy.','The trees look identical. The diagram counts separate draw calls versus one instanced batch.','Separate draws','One batch','Copies'],
 ['Hierarchical instancing groups repeated meshes into regions that can be tested together.','Move the view and watch entire groups get rejected before testing their trees individually.','Individual tests','Group tests','View position'],
 ['An impostor replaces complex geometry with a picture of the object on a simple surface.','The frame reveals a flat card that preserves the silhouette from one angle.','Model','Image card','View angle'],
 ['An octahedral impostor stores views sampled around an object in a folded directional layout.','Rotate the view. The marker selects an image with a matching angle instead of keeping a single pose.','One picture','View atlas','View angle'],
 ['A billboard is a plane that turns toward the camera to keep an image visible.','Turn the camera. The fixed card becomes edge-on while the billboard stays wide.','Fixed card','Facing camera','View angle'],
 ['Mesh simplification removes vertices and faces while trying to preserve the overall shape.','The silhouette becomes more angular as the triangle count drops.','Original','Simplified','Reduction'],
 ['A bevel replaces a sharp corner with a narrow sloping or rounded face.','The strip along the corner catches light that the razor edge misses.','Sharp corner','Beveled','Width'],
 ['Weighted normals let large faces influence shading more than small bevels.','The same outline remains. The broad face looks flatter when its normals dominate.','Equal weights','Face weighted','Weight'],
 ['Smoothing groups control which neighboring faces share shading directions.','Vertical seams disappear where faces share normals. The polygon outline stays unchanged.','Hard normals','Shared normals','Sides'],
 ['Silhouette detail is geometry visible along the outside contour.','The extra ridges extend beyond the outline. A painted detail would stop at its edge.','Simple','Detailed','Ridge size'],
 ['Kitbashing combines pieces from existing models to make a new design.','Find the vents, antenna and tank on the assembled building.','Parts','Assembled','Assembly'],
 ['Modular assets are interchangeable pieces built to fit a common grid.','Watch one bay repeat to make a longer façade.','One module','Repeated bays','Bays'],
 ['Frustum culling skips objects outside the camera’s field of view.','The cone marks the camera view from above. Trees outside it fade in this diagnostic.','All objects','In view','Direction'],
 ['Occlusion culling skips objects that a nearer opaque surface completely hides.','The wall blocks a wedge behind it. Hidden trees dim even inside the field of view.','Frustum only','Visible only','Wall position'],
 ['Hi-Z uses a pyramid of coarser depth images to test large screen regions for hidden objects.','Blue marks nearby walls in a depth image. Dark blocks are fully covered. Orange blocks straddle an edge and need finer tests.','Depth samples','Coarse tests','Block size'],
 ['Distance culling stops drawing a model beyond a chosen range.','The ring marks the cutoff. Trees past it fade from the active set.','Unlimited','Within range','Range'],
 ['Streaming brings data into memory as needed and can release unused regions.','Move the camera marker. Nearby tiles gain detail as older ones leave the loaded set.','Whole map','Loaded cells','Position'],
 ['Virtual texturing splits a large texture into pages and keeps the required pieces available.','Only pages touching the outlined sample area need their fine pattern.','Full texture','Paged texture','Position'],
 ['Runtime virtual texturing creates and caches surface tiles while the scene runs.','The floating road layer combines with the ground inside active pages for later reuse.','Separate layers','Cached tiles','Position'],
 ['Mipmaps are progressively smaller, prefiltered copies of a texture.','Watch the distant checks as they move. Averaged colors reduce the flickering bands.','Point samples','Filtered levels','Frequency'],
 ['Texture streaming changes which image resolutions are in memory as the camera moves.','Come closer to load sharper detail on the same surface.','Low resolution','Streaming','Distance']
], geometry)

Atlas.add(6, [
 ['A physical sky models sunlight traveling through an atmosphere, so sky colors respond to the sun.','Lower the sun and watch the horizon warm while the sky overhead stays cooler.','Flat sky','Atmosphere','Sun height'],
 ['Air molecules scatter shorter wavelengths more strongly, making the daytime sky appear blue.','Compare the empty dark sky with the blue light scattered toward the camera.','No air','Rayleigh','Air density'],
 ['Larger particles such as aerosols scatter light strongly in the forward direction.','Look near the sun for a pale halo that grows with haze.','Clear','Aerosols','Haze'],
 ['Distant objects lose contrast and take on the color of the air between them and you.','The far ridges fade toward sky blue before the closest ridge changes.','Clear view','Aerial depth','Distance haze'],
 ['Height fog varies with altitude and often fills valleys below clear peaks.','Raise the fog line. The bases of the hills disappear first.','Clear','Valley fog','Fog height'],
 ['Exponential height fog changes density by a fixed ratio for each step in elevation.','The mist grows much denser toward the valley floor than at the peaks.','Uniform fog','Exponential','Falloff'],
 ['Volumetric fog scatters light at points in 3D space and responds to shadows.','Light picks out drifting pockets of mist among the hills.','Even mist','Lit volume','Density'],
 ['Froxels divide the camera view into 3D cells. Each cell stores an estimate of local fog and light.','The grid illustrates how coarse cells can make light shafts look blocky.','Fine field','Froxel slice','Cell size'],
 ['Light shafts appear when objects block some of the sunlight passing through mist.','Find the bright columns below gaps in the clouds.','Mist','Light shafts','Scattering'],
 ['Crepuscular rays are bands of sun and shadow in hazy air, often seen near twilight.','The sunbeams appear to fan out from a low sun because of perspective.','Twilight','Rays','Spread'],
 ['Volumetric clouds have depth. Sunlit edges and shadowed interiors reveal their shape.','The same outline gains a bright top and a darker base.','Flat clouds','Lit clouds','Density'],
 ['Clouds block sunlight and cast broad moving shadows on the landscape.','Follow the dark patches crossing the slopes beneath the clouds.','Even ground','Cloud shade','Opacity'],
 ['A sky dome wraps a distant background around the viewer.','The curved guide lines show how the sky wraps overhead. Change the heading to shift the sky.','Sky image','Dome guide','Heading'],
 ['A star field places distant lights on the sky, often with varied color and brightness.','Raise the density to reveal fainter stars between the bright points.','Empty sky','Star field','Density'],
 ['Moonlight is sunlight reflected by the Moon. It acts like a faint distant light.','Blue-toned highlights reveal the contours of the dark hills.','Unlit night','Moonlit','Brightness'],
 ['A weather system coordinates conditions such as cloud cover, precipitation and haze.','Increase storm strength and watch several layers change together.','Fair weather','Storm','Storm strength'],
 ['Precipitation can be drawn as many moving particles with different speeds and shapes.','Compare the fast streaks of rain with flakes drifting slowly sideways.','Rain','Snow','Density'],
 ['A shared wind field moves objects across a scene in a consistent direction.','Clouds, drifting seeds and grass respond to the same gust.','Still','Wind','Speed'],
 ['Suspended particles scatter light, lowering contrast and often giving the air a warm tint.','The far peaks lose detail through the amber dust.','Clean air','Dust','Density'],
 ['Hot air changes how light bends. The varying refraction makes distant edges appear to waver.','Look along the distant ridgeline for moving ripples in the image.','Steady','Shimmer','Heat']
], atmosphere)

Atlas.add(7, [
 ['An FFT ocean converts a spectrum of waves into a moving height field with a fast Fourier transform.','Compare one regular swell with an ocean built from many overlapping wavelengths and directions.','Single wave','Wave spectrum','Chop'],
 ['Gerstner waves move surface points sideways as well as vertically, sharpening the crests.','Track the small dots. They loop as the crest passes instead of traveling straight up and down.','Sine wave','Gerstner','Steepness'],
 ['Caustics are patterns of concentrated light formed when a moving surface bends rays together.','Bright, shifting lines sweep across the pool floor.','Even light','Caustics','Focus'],
 ['Water absorbs and scatters light along the viewing path, tinting and hiding distant objects.','The far pillars disappear into blue-green haze before the nearest ones do.','Clear','Underwater fog','Density'],
 ['Refraction bends light as it passes between materials.','Follow the posts across the waterline. Their submerged parts shift with the waves.','Straight','Refracted','Distortion'],
 ['Tiny bubbles scatter light, creating bright foam where waves break.','Find the moving white streaks along steep crests.','No bubbles','Foam','Coverage'],
 ['Shallow water changes wave speed and shape. Breaking waves run up the beach and retreat.','Watch the white edge advance and recede along the curved beach.','Still edge','Breaking waves','Run-up'],
 ['A flow map stores the local direction and speed used to move a water texture.','Follow the tracers as the arrows turn a straight current into a swirl.','Uniform','Flow field','Swirl'],
 ['A water shader can use the distance to the bottom to estimate how much color is absorbed.','The shallow edge stays bright over sand while deep water turns dark blue.','Single tint','Depth tint','Depth'],
 ['A water surface reflects its surroundings. Moving surface normals break up the reflected image.','Follow the inverted pillars below the waterline as waves distort them.','No reflection','Reflected','Chop'],
 ['A thin water film makes many porous surfaces look darker and adds sharper reflections.','Look for glossy streaks on the otherwise rough stone slabs.','Dry','Wet','Wetness'],
 ['A local disturbance creates waves that spread outward and lose strength.','Track each bright ring as it expands across the pool.','Still','Ripples','Amplitude']
], water)

Atlas.add(8, [
 ['Wind animation adds coordinated swaying and smaller local flutter to plants.','The trunk bends slowly while leaves flicker faster at the tips.','Still','Sway','Strength'],
 ['Vertex wind moves mesh points in a shader, usually with stronger motion farther from the root.','Watch the marked points. The base stays anchored while higher points move farther.','Rest pose','Vertex offsets','Strength'],
 ['Pivot Painter stores pivot locations and orientations so plant parts can rotate around their attachments.','Each marked joint turns with its parent while adding a smaller rotation of its own.','Rigid','Local pivots','Strength'],
 ['Instancing repeats a grass mesh with many placements in a small number of draws.','The bent blade on the left is the template for the entire patch.','Template','Instances','Density'],
 ['Interactive grass bends away from nearby moving objects and can spring back afterward.','Watch the opening form around the passing stone and close behind it.','No response','Bending','Radius'],
 ['A distant tree can be replaced by a textured card to save geometry.','The outlined cards reveal where modeled branches give way to flat images.','Modeled trees','Cards','Distance'],
 ['Thin foliage scatters some incoming light through to its opposite side.','The shaded side of the leaf lights up green as more light passes through it.','Opaque','Translucent','Transmission'],
 ['Backlighting puts the light behind the leaf, revealing differences in thickness.','Compare the dark veins with the glowing tissue between them.','Front light','Backlight','Brightness'],
 ['Alpha-to-coverage converts opacity into a pattern of covered samples at an edge.','At this magnification the staircase softens as partially covered pixels retain some background.','Cutout','Coverage','Pixel size'],
 ['A dithered transition swaps pixels between two detail levels over a short distance.','Sweep distance across the midpoint. The dotted transition avoids an abrupt silhouette change.','Instant swap','Dither','Distance'],
 ['Procedural scattering places objects using repeatable rules for position, scale and density.','Change the seed to generate another layout from the same plants.','Grid','Scattered','Seed'],
 ['Biome rules use factors like elevation or moisture to decide what grows where.','Raise the tree line. Pines replace low shrubs at higher elevations.','Unrestricted','Elevation rule','Tree line'],
 ['Ground cover fills the gaps between larger plants with small grasses and flowers.','Inspect the open ground around the trunks as the understory fills in.','Bare','Understory','Density'],
 ['Scattering varies rock size, position and orientation to break up flat ground.','Look for clusters of small stones around the larger rocks.','Clean','Debris','Density'],
 ['Terrain blending softens the join between surface types with a mask and variation.','The straight border dissolves as grass and soil intermingle.','Hard boundary','Blended','Width'],
 ['Landscape layers store independently weighted surfaces such as soil, grass and stone.','Increase the rock weight to expose stone beneath the grass on the slope.','Base soil','Painted layers','Rock weight']
], foliage)

const {sin,cos,abs,max,min,sqrt,pow,floor,exp,hypot,PI}=Math, tau=PI*2
const mint='#a6f4ca', white='#eef6ff', sky='#91ccfa', amber='#ffc388'
const sat=v=>min(1,max(0,v)), mix=(a,b,f)=>a+(b-a)*f, smooth=f=>f*f*(3-2*f)
function hash(n){
  let k=Math.imul(n^(n>>>16),0x45d9f3b)
  k=Math.imul(k^(k>>>16),0x45d9f3b)
  return ((k^(k>>>16))>>>0)/4294967296
}
function noise(x,y){
  let a=floor(x),b=floor(y),p=a+b*4011,u=smooth(x-a),v=smooth(y-b)
  return mix(mix(hash(p),hash(p+1),u),mix(hash(p+4011),hash(p+4012),u),v)
}
function rock(x,y){return .57*noise(x,y)+.27*noise(3*x,3*y)+.11*noise(9*x,9*y)+.05*noise(26*x,26*y)}
function stops(g,colors){colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g}
function grad(c,y,h,...colors){return stops(c.createLinearGradient(0,y,0,y+h),colors)}
function glow(c,x,y,r,...colors){return stops(c.createRadialGradient(x,y,0,x,y,r),colors)}
function rect(c,x,y,w,h,s){c.fillStyle=s;c.fillRect(x,y,w,h)}
function oval(c,x,y,w,h,s,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=s;c.fill()}
function path(c,s,p,width){
  c.beginPath()
  for(let j=0;j<p.length;j+=2)c.lineTo(p[j],p[j+1])
  if(width){c.strokeStyle=s;c.lineWidth=width;c.stroke()}
  else {c.closePath();c.fillStyle=s;c.fill()}
}
function txt(c,x,y,s,color=white,size=19){c.font='500 '+size+'px system-ui,sans-serif';c.textAlign='center';c.fillStyle=color;c.fillText(s,x,y)}
function studio(c){
  rect(c,0,0,960,540,glow(c,370,145,620,'#425466','#293745','#101926','#0b1118'))
  rect(c,0,350,960,190,grad(c,350,190,'#36506000','#4160714d','#0e1624'))
}
function shadow(c,x,y,w,h){
  c.save();c.translate(x,y);c.scale(1,h/w)
  rect(c,-w,-w,2*w,2*w,glow(c,0,0,w,'#06090fde','#05080e77','#080e1400'));c.restore()
}
function canvas(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d')}
const cache=[]
function cached(c,k,b,fn){
  let item=cache[+b]
  if(!item||item.k!==k){
    const ctx=canvas(960,540);fn(ctx);item=cache[+b]={k,src:ctx.canvas}
  }
  c.drawImage(item.src,0,0)
}

function materials(c,i,b,t,u){
  cached(c,'material'+i+'/'+u,b,ctx=>{
    studio(ctx)
    if(i>=7&&i<=10) relief(ctx,i,b,u)
    else if(i===23) leaves(ctx,b,u,i)
    else if(i>=28&&i<=35) panels(ctx,i,b,u)
    else sphere(ctx,i,b,u)
  })
}

// Analytic orthographic sphere with two soft boxes and a warm floor in its reflected environment.
function sphere(c,i,b,u,applied=false){
  const R=191, X=480, Y=263, d=2*R, img=c.createImageData(d,d), data=img.data
  const bg=x=>sin(x*18)>.18?[234,157,92]:[28,56,77]
  if(i===24)for(let j=-330;j<=330;j++){
    rect(c,X+j,100,1,305,'rgb('+bg(j/R)+')')
  }
  shadow(c,514,455,310,36);shadow(c,480,452,104,13)
  for(let a=0,k=0;a<d;a++)for(let h=0;h<d;h++,k+=4){
    let x=(h+.5)/R-1,y=(a+.5)/R-1,r2=x*x+y*y
    if(r2>1)continue
    let z=sqrt(1-r2),nx=x,ny=y,nz=z
    let p=Math.asin(x),q=Math.asin(y),v=rock(p*3+4,q*3),grain=hash(k+13)-.5
    let l=10+u*10, A=p*l+sin(q*5),B=q*l+sin(p*4),height=.5+.5*sin(A)*sin(B)
    let bump=0,detail=0,rough=.49,metal=0,show=1,base=[211,91,52],raw=false,coat=0,sheen=0,warm=0
    if(i===0){rough=u;show=+b}
    if(i===1||i===17||i===25||i===26){
      rough=i===17?.34:i===25?.4+.6*u:u
      metal=i===1?+b:i===26?0:1
      if(i===26)show=+b
    }
    if(i===2){
      base=[140+91*sin(u*tau),139+92*sin(u*tau+2.1),140+90*sin(u*tau+4.2)]
      if(applied&&!b)base=[164,158,144]
      raw=!b&&!applied
    }
    if([3,4,5,6,11,16,24,38,39].includes(i))base=[67,155,168]
    if(i===3||i===4||i===6||i===38||i===39)bump=(i===3&&!b)?0:i===4||i>=38?.48:u
    if(i===4&&b)detail=.6*u
    if(i===5)rough=b?sat(.54+(v-.5)*4*u):.54
    if(!applied&&(i===6&&!b||i===39&&b)){base=Array(3).fill(24+212*height);raw=true}
    if(applied&&i===6){
      base=base.map(n=>n*(.74+height*.44))
      if(!b)bump=0
    }
    if(applied&&i===39&&b){
      let exposed=sat((height-.76)*9)
      base=base.map((n,j)=>mix(n,[219,147,73][j],exposed))
      rough=.52-.32*exposed;metal=exposed
    }
    if(i===11){
      // Blend three axis-aligned checkers according to the surface normal.
      const checker=(x,y)=>sin(x*l*1.6)*sin(y*l*1.6)>0?1:0
      const X=x**4,Y=y**4,Z=z**4
      let f=b?(X*checker(y,z)+Y*checker(x,z)+Z*checker(x,y))/(X+Y+Z):checker(x,y)
      base=[55+169*f,125+89*f,149+39*f]
    }
    if(i>=12&&i<=15){
      let f=b?sat(.5+2*(u-v)*5):0
      if(i===13)f=sat((x+.25*y)/(b?.01+u*1.6:.01)+.5)
      if(i===14){
        f=sat(abs(x)*.6+y*.47+u*(1-abs(x))*(1-abs(y)))
        if(!b&&applied)f=0
        else if(!b){base=[255*f,60,240*(1-f)];raw=true}
      }
      if(i===15){f=b?sat((u-height)*4+.5):u;bump=.46}
      if(!raw)base=[218-179*f,154-41*f,65+98*f]
      metal=1-f;rough=.26+.36*f
    }
    if(i===16){rough=.72;coat=b?u:0}
    if(i===18){base=[127,28,54];detail=.19;rough=1;sheen=b?u:0}
    if(i===19){
      metal=.8;rough=.21;base=[133,138,147]
      if(b)base=base.map((_,ch)=>150+91*cos((4+16*u)*(z*.73+1)+ch*2.05+v))
    }
    if(i>=20&&i<=22){
      base=[227,113,73];rough=.65
      if(i===20&&b)warm=u
      if(i===21){
        const edge=abs(x+.3*y+.12)
        const f=b?sat(.5+(edge-.123)/(.008+u*.31)):+(edge>.123)
        base=base.map(n=>n*(.12+.88*smooth(f)))
      }
    }
    if(i===27||i>=36&&i!==38&&i!==39){
      const grit=grain*.13, pat=v+grit
      rough=.8; detail=.14
      base=[151,140,129].map(n=>n*(.53+v))
      if(i===27){detail=b?.27:0;if(b)base=base.map(n=>n*(.8+.38*noise(x*200*u,y*200*u)))}
      if(i===36){
        let f=b?sat((.6*u+pat*.56-z-.13)*10):0
        base=[42+152*f,101+102*f,149+61*f];metal=f;rough=.59-.39*f
      }
      if(i===37){
        let f=b?sat((u-pat)*6+.5):0
        base=[223-188*f,116+42*f,62+79*f];metal=1-f;rough=.32+.55*f;detail=.45*f
      }
      if(i===40&&b&&v<u*.83){base=[40,59,66];rough=.08;detail=0;coat=.96}
      if(i===41&&b&&-y+pat*.72>1.4-u*1.35){base=[227,239,253];detail=.1}
      if(i===42&&b&&pat<u){base=[77+grain*63,117+grain*74,39+grain*39];detail=.56}
      if(i===43){
        base=[198,181,161]
        if(b){const f=abs(sin((q+.38*p+v*2.5)*(2+10*u)))
          base=base.map(n=>n*(.66+.44*sqrt(f))*(f<.07?.68:1))}
        detail=.025;rough=.32
      }
    }
    if(i===38&&b){let f=sat((u-height)*5)*.79;base=base.map((n,j)=>mix(n,67-22*j,f));rough+=.45*f}
    if(bump||detail){
      let dx=-cos(A)*sin(B)*bump+grain*detail,dy=-sin(A)*cos(B)*bump+(hash(k+7)-.5)*detail
      nx+=dx*z; ny+=dy*z; nz-=dx*x+dy*y
      const len=hypot(nx,ny,nz);nx/=len;ny/=len;nz/=len
    }
    const front=-nx*.54-ny*.71+nz*.45, lit=max(0,front),rim=pow(1-z,3)
    const rx=nx*2*nz,ry=ny*2*nz,rz=nz*nz*2-1
    const dx=rx+.55,dy=ry+.72,s=.08+rough*.59
    let key=exp(-(dx*dx+dy*dy+(rz-.43)**2)/(s*s))
    if(i===17&&b)key=exp(-((nx+.317)**2/(1+3*u)**2+(ny+.417)**2*(1+2*u)**2)*4/(s*s))
    const strip=exp(-((rx-.88)**2+(rz+.39)**2)/(.012+rough*.165))*sat(1.25-abs(ry)*1.35)
    const panel=sat(.5+min(.22-abs(dx),.36-abs(dy),rz+.1)/(.03+rough*.85))
    let reflection=key*(1.24-rough)+panel*(1-rough)**2*(i===17&&b?1-u:1)
    if(i===26){
      const nh=sat((front+nz)/1.703), a2=(.16+.75*u)**4
      reflection=.41*a2/(.002+(nh*nh*(a2-1)+1)**2)
    }
    const lobe=exp(-(dx*dx+dy*dy+(rz-.43)**2)*34)
    for(let j=0;j<3;j++){
      const n=base[j]
      const env=31+38*j
      const diffuse=.19+.92*sqrt(lit)+.12*max(0,y)+.035*j+.22*rim
      const studioLight=mix(.16,.6,sat(.5-ry/(.022+rough**2*2)))+.4*rough+(.47+.36*j)*strip+.45*sat(-ry)
      let a=n*diffuse*(1-metal)+n*metal*studioLight*.64
      if(i===20&&b)a+=n*.92*(sqrt(.5*(front+sqrt(front*front+.28*u*u)))-sqrt(lit))
      a+=show*((275*(1-metal)+n*metal*1.55)*reflection+env*strip+rim*env*.58)
      if(i===0&&!b)a+=165*lobe
      if(i===25&&!b)a*=1-.52*rough*rough
      if(i===22)a=n*(.13+(b?(u*1.52)*(.26+r2*.74):0))+.45*rim*env
      if(i===24&&b)a=bg(x*(1+z*u*2))[j]*(.99-.28*rim)+158*panel+rim*env
      a+=coat*(220*lobe+env*.66*rim)+sheen*pow(1-z,1.5)*236
      a+=warm*max(0,1-abs(front))*[120,45,17][j]
      data[k+j]=raw?n:a+(grain*2)
    }
    data[k+3]=255*sat((1-r2)*R*.5)
  }
  const temp=canvas(d,d);temp.putImageData(img,0,0);c.drawImage(temp.canvas,X-R,Y-R)
  if(i===14&&!applied)for(let j=-1;j<2;j++)for(let h=-1;h<2;h++){
    oval(c,X+j*123,Y+h*123,8,8,'#222c35');oval(c,X+j*123,Y+h*123,5,5,h>0?amber:h<0?sky:mint)
  }
}

function relief(c,i,b,u,applied=false){
  const grid=i===9,N=grid?(b?14+floor(41*u):6):130
  for(let j=0;j<(grid?N:96);j++){
    let y=j/(grid?N:96)
    for(let k=0;k<N;k++){
      let x=k/N
      const point=(v,w)=>{
        let a=v*14+w*3, wave=sin(a)*cos(w*10)
        let z=wave*(grid?60:u*70)
        if(i===10&&b)z+=u*21*sin(v*220+w*42)*cos(w*126)
        if(i===7||i===8&&!b)z=0
        return [480+(v-.5)*(510+265*w)+(i===7?(w-.5)*(u-.5)*200:0),173+w*258-z]
      }
      const p=point(x,y),q=point(x+1/N,y),r=point(x+1/N,y+1/(grid?N:96)),s=point(x,y+1/(grid?N:96))
      let L=sin(14*x+3*y)*cos(y*10)
      if(i===7){
        let d=1
        if(b)for(d=0;d<1;d+=.035)if(d>.5-.5*sin(26*x)*cos(18*y+d*4*u))break
        L=sin(26*x)*cos(18*y+(b?d*4*u:0))
      }
      else if(i===10)L+=(q[1]-p[1])*.024
      const color='hsl('+(186-16*L)+' 43% '+(43+23*L)+'%)'
      path(c,color,[...p,...q,...r,...s]);path(c,grid&&!applied?'#092739':color,[...p,...q,...r,...s,...p,...r],grid&&!applied?1.45:1)
    }
  }
}

function panels(c,i,b,u,applied=false){
  let N=3+floor(u*5),w=648/N
  shadow(c,480,445,411,55)
  if(i===28){
    const palette=['#56bead','#db9b55','#709ae6','#db7565']
    for(let j=0;j<4;j++){
      const x=480+(j%2-.5)*(146+(b?2:14+145*u)),y=253+(floor(j/2)-.5)*(146+(b?2:14+38*u))
      rect(c,x-73,y-73,146,146,palette[j])
      for(let h=-2;h<=2;h++)for(let k=-2;k<=2;k++){
        const s=(j+1)*2.4
        oval(c,x+h*26,y+k*26,s,s,'#ffffff55')
      }
      oval(c,193+j*191,463,39,35,glow(c,183+j*191,451,50,white,palette[j],'#0d202c'))
    }
    return
  }
  if(i>=30&&i<=32){
    c.save();rect(c,156,98,648,344,'#6e4833');c.clip(new Path2D('M156 98h648v344h-648Z'))
    if(i===32){
      const img=canvas(510,270),d=img.createImageData(510,270)
      for(let j=0,k=0;j<270;j++)for(let h=0;h<510;h++,k+=4){
        let x=h/85,y=j/85
        let r=b?u*2:0
        const f=rock(x%1*3+r*noise(x,y),y%1*3+r*noise(y,x+1))
        const v=b?mix(f,rock(x*4,y*4),sat(1.55*u)):f
        d.data.set([83+135*v,52+126*v,43+100*v,255],k)
      }
      img.putImageData(d,0,0);c.drawImage(img.canvas,156,98,648,344)
    } else for(let j=-1;j<=N;j++)for(let k=-1;k<=N;k++){
      let x=156+w*k,y=98+w*j,a=hash(j*703+k+16)
      if(i===30){
        for(let h=0;h<10;h++){
          let p=[]
          for(let z=0;z<=50;z++)p.push(x+w*z/50,y+w*(h+.5)/10+w*.04*sin(z/50*tau+(b?0:a*6)))
          path(c,h===3?amber:'#d69c63',p,w*(h===3?.055:.018))
        }
      }else{
        let r=b?u*.85:0
        x+=w*(.5+r*(a-.5));y+=w*(.5+r*(hash(k*981+j)-.5))
        const angle=.3+r*9*a
        oval(c,x+2,y+7,w*.31,w*.175,'#2017138a',angle)
        oval(c,x,y,w*.31,w*.175,grad(c,y-w*.22,w*.45,'#eacc99','#956c4b','#613921'),angle)
      }
    }
    c.restore();return
  }
  const trims=(x,y,w,h)=>{rect(c,x,y,w,h,grad(c,y,h,'#725239','#ffd595','#97603a','#ae794b','#f7c58d','#65442d'));for(let j=x+12;j<x+w;j+=34)oval(c,j,y+h*.47,2,2,'#311c15')}
  if(i===29){
    for(let j=0;j<5;j++)trims(91,123+j*56,205,52-j*6)
    rect(c,373,113,461,293,grad(c,113,293,'#436576','#243541'))
    if(b)for(let y of [113,221,406-(17+52*u)])trims(373,y,461,17+52*u)
    return
  }
  let bend=i===35?56:0
  for(let j=0;j<2;j++){
    c.save()
    c.translate(480,96);c.transform(1,(j?1:-1)*bend/300,0,1,0,0)
    if(!j)c.translate(-300,0)
    rect(c,0,0,300,296,grad(c,0,296,'#50788b','#345469','#22323d'))
    for(let x=20;x<=280;x+=260)for(let y=20;y<=276;y+=256){
      oval(c,x,y,7,7,'#17232b');oval(c,x-1,y-1,5,5,'#9ab4c0')
    }
    if(b&&i>=34){
      let h=38+104*u
      rect(c,0,148-h/2,300,h,'#fac16e')
      for(let x=0;x<290;x+=60)path(c,'#463528',[x+5,155,x+24,136,x+47,136,x+28,155])
      if(i===35&&!applied)for(let y of [148-h/2-6,148+h/2+6])rect(c,0,y,300,3,mint)
    }
    if(j&&i!==33)rect(c,0,0,300,296,'#081b2e70')
    c.restore()
  }
  if(b&&i===33){
    c.save();c.translate(480,258);c.scale(.42+.98*u,.42+.98*u)
    for(let y=-36;y<=36;y+=36)path(c,white,[-67,y,-67,y-20,0,y-44,67,y-20,67,y,0,y-24])
    c.restore()
  }
}

function pine(c,x,y,h,dark=false){
  const w=h*.31
  rect(c,x-.036*h,y-h*.35,h*.072,h*.35,'#624e3d')
  for(let j=2;j>=0;j--){
    let Y=y-h+j*h*.205, s=w*(.69+.15*j)
    path(c,dark?'#173139':j===0?'#69b899':'#41937e',[x,Y,x-s,Y+.43*h,x,Y+.37*h])
    path(c,dark?'#122d33':j===0?'#317e72':'#185854',[x,Y,x+s,Y+.43*h,x,Y+.37*h])
  }
}
function house(c,x,y,w,h,b){
  rect(c,x,y-h,w,h,grad(c,y-h,h,'#82aeba','#527282'))
  path(c,'#283f54',[x+w,y-h,x+w+16,y-h-13,x+w+16,y-13,x+w,y])
  path(c,'#c2dee1',[x,y-h,x+w,y-h,x+w+16,y-h-13,x+16,y-h-13])
  if(!b)return
  for(let X=x+7;X<x+w-8;X+=14)for(let Y=y-h+12;Y<y-13;Y+=22)rect(c,X,Y,8,13,hash(X+Y)>.75?amber:'#22394c')
}
function geometry(c,i,b,t,u){
  if(i===25)drawGeometry(c,i,b,t,u)
  else cached(c,'geometry'+i+'/'+u,b,ctx=>drawGeometry(ctx,i,b,t,u))
}
function drawGeometry(c,i,b,t,u,applied=false){
  if(!applied)studio(c)
  if([0,11,14,15].includes(i)){
    const N=i===0?b?u<.3?36:u<.7?16:8:36:i===11?b?36-2*floor(u*15):36:i===14?6+floor(u*10):44
    const sc=i===0?1-.57*u:1, levels=i===0||i===11?floor(N*.5)+3:28
    shadow(c,490,438,240*sc,29*sc)
    const point=(j,k)=>{
      let y=k/levels,a=PI*(j/N*2-.5)
      let r=123+40*sin(y*5-1)+14*cos(13*y)
      if(i===15&&b)r+=u*19*(k%2?1:-1)
      return [480+sin(a)*r*sc,438-sc*(326*y-cos(a)*r*.15)]
    }
    for(let k=0;k<levels;k++)for(let j=0;j<N/2;j++){
      let P=point(j,k),Q=point(j+1,k),R=point(j+1,k+1),S=point(j,k+1)
      let a=2*(j+.5)/N
      let s='hsl('+(176+a*23)+' 40% '+(34+29*cos(a*4.9-1.21)+k*.39)+'%)'
      if(i===14&&b)s=stops(c.createLinearGradient(320,0,640,0),['#459192','#9bdecd','#518a92','#20475c','#346879'])
      path(c,s,[...P,...Q,...R,...S])
      const wire=!applied&&(i===0||i===11)
      path(c,wire?'#0b243998':s,[...P,...Q,...R,...S,...P,...R],wire?.88:1.4)
    }
    let top=point(0,levels)
    oval(c,480,top[1],480-top[0],(480-top[0])*.15,'#accfcd')
    if(!applied&&(i===0||i===11))txt(c,480,488,levels*N*2+' side triangles',mint)
    return
  }
  if(i===12||i===13){
    let w=i===12?b?6+50*u:0:32
    shadow(c,503,412,308,43)
    path(c,'#d3ddd9',[273,153,403,87,689,87,559,153])
    path(c,'#354e5c',[559,153,689,87,689,344,559,410])
    const f=i===13&&b?u*.95:0
    rect(c,273,153,286-w,257,i===13?stops(c.createLinearGradient(273,0,560,0),['#6e99a6','#80a7b1','rgba(200,230,229,'+(1-f)+')']):'#6f98a7')
    if(i===13)rect(c,273,153,286-w,257,'rgba(111,152,167,'+f+')')
    if(w){
      rect(c,559-w,153,w,257,stops(c.createLinearGradient(559-w,0,559,0),['#a4c5cc','#e0e9e8','#789da9']))
      path(c,'#b5cfd7',[559-w,153,689-w,87,689,87,559,153])
    }
    return
  }
  if([1,16,17].includes(i)){
    let n=i===17?b?floor(4+u*6):1:8,sc=i===1?1-.45*u:.95
    c.save();c.translate(480,417);c.scale(sc,sc);shadow(c,12,0,480,49)
    const proxy=i===1&&b&&u>.25
    for(let j=0;j<n;j++){
      let h=i===17?198:118+floor(hash(j+9)*165)
      let x=72*(j-n/2)
      if(proxy)rect(c,x,-h,72,h,'#648593')
      else house(c,x,0,72,h,true)
    }
    if(i===16)for(let j=0;j<n;j++){
      let h=118+floor(hash(j+9)*165)
      let x=72*(j-n/2)+22,Y=-h-(b?0:55+u*30)
      if(j%3===0){rect(c,x,Y-51,3,48,white);oval(c,x+1,Y-51,5,5,amber)}
      else house(c,x,Y-3,26,j%2?25:13,false)
    }
    c.restore()
    if(i===1)txt(c,480,482,proxy?'1 proxy':'8 models',mint)
    return
  }
  if(i===2||i===3){
    let center=150+660*u
    for(let row=0;row<5;row++)for(let col=0;col<8;col++){
      let x=122+90*col,Y=84+row*75,keep=!b||i!==3||abs(x+45-center)<178
      const distance=hypot(col*90+167-center,454-Y)
      const N=i===2&&b?distance<155?9:distance<282?5:2:6
      const p=(a,d)=>[x+a*88/N,Y+d*73/N]
      for(let j=0;j<N;j++)for(let k=0;k<N;k++){
        let L=32+18*sin((col+j/N)*1.7+cos(row+k/N)*3)+11*cos(k)
        let color=keep?'hsl('+(167+23*hash(row*54+col))+' 40% '+L+'%)':'#132431'
        const P=p(j,k),Q=p(j+1,k),R=p(j+1,k+1),S=p(j,k+1)
        path(c,color,[...P,...Q,...R,...S]);path(c,'#102435',[...P,...Q,...R,...S,...P,...R],1)
      }
    }
    if(i===3)path(c,amber,[center-133,78,center+133,78,center+133,466,center-133,466,center-133,78],3)
    else txt(c,center,484,'▲   Camera',amber)
    return
  }
  if(i>=8&&i<=10){
    let w=140*(i===10&&!b?max(.04,cos(u*PI/2)):1),a=i===8?b?0:u:i===9?b?Math.round(u*6)/6:0:0
    shadow(c,480,422,240,25)
    if(b||i===10){rect(c,480-w,95,2*w,327,'#90acc323');c.strokeStyle=mint;c.lineWidth=2;c.strokeRect(480-w,95,2*w,327)}
    c.save();c.translate(480,418);c.scale(w/140,1)
    pine(c,0,0,300);pine(c,76*cos(a*PI),0,164)
    c.restore()
    if(i===9&&b)for(let j=0;j<7;j++){
      let x=301+j*59
      rect(c,x-26,443,52,54,j===Math.round(a*6)?mint:'#395269')
      pine(c,x,493,45);pine(c,x+11*cos(j*PI/6),493,29)
    }
    return
  }
  if(i===4||i===5||i===6){
    let N=floor(4+u*28)
    for(let j=0;j<N;j++){
      let x=141+(j%8)*96,y=226+76*floor(j/8)
      shadow(c,x,y,61,12);pine(c,x,y,87+hash(j+17)*35)
    }
    let msg=i===4?b?'CPU    →    GPU selects '+N+'    →    Draw':'CPU selects '+N+'    →    GPU    →    Draw':i===5?b?'GPU buffer   [ '+N+' ]    →    Draw':'CPU    →    Draw ( '+N+' )':b?'1 draw    ×    '+N+' placements':N+' draws    ×    1 tree'
    txt(c,480,96,msg,mint,24);return
  }
  if(i===25){
    const surface=canvas(960,371), pixels=surface.createImageData(960,371)
    for(let y=105;y<=475;y++){
      let z=(y-76)/400,w=650*z+277,n=(u*45+15)/w
      const row=(1/z)*7+t*3
      for(let x=-floor(w/2);x<w/2;x++){
        let f=(floor(x*n)+floor(row))&1
        if(b)f=mix(.5,f,sat((z-.24)*3.1))
        const val=floor(40+140*f), k=4*((y-105)*960+480+x)
        pixels.data[k]=val
        pixels.data[k+1]=val+25
        pixels.data[k+2]=val+27
        pixels.data[k+3]=255
      }
    }
    surface.putImageData(pixels,0,0)
    c.drawImage(surface.canvas,0,105)
    return
  }
  if(i===26){
    let w=b?[5,10,20,40][floor(u*3.99)]:40
    for(let y=0;y<360;y+=w)for(let x=0;x<640;x+=w){
      let f=rock(x/100,y/100)
      rect(c,160+x,90+y,w,w,'hsl('+(134+66*f)+' 45% '+(20+56*f)+'%)')
    }
    return
  }
  if(i===20){
    // Orthographic depth image. Reject a block only if every point is occluded.
    const near=(x,y)=>((x>20&&x<75&&y>28)||(x>44&&x<102&&y>9)||(x>106&&y>40))
    const n=b?2**(1+floor(3.95*u)):1
    for(let x=0;x<128;x+=n)for(let y=0;y<64;y+=n){
      let hits=0
      for(let h=0;h<n;h++)for(let k=0;k<n;k++)if(near(x+h,y+k))hits++
      let color=!hits?'#495963':!b?sky:hits===n*n?'#112630':amber
      rect(c,96+x*6,78+y*6,6*n-1,6*n-1,color)
    }
    txt(c,480,493,n+' × '+n+'  pixels per test',mint)
    return
  }
  // Top-down visibility diagnostics.
  let cx=204+552*u,cam=480
  for(let r=0;r<8;r++)for(let col=0;col<16;col++){
    let x=144+col*45,y=108+r*44,z=466-y
    let cone=abs(x-cam-(i===18?(u-.5)*z*1.8:0))<z*.95
    let blocked=z>150&&abs((x-cam)*150/z+cam-(i===19?cx:cam))<80
    let live=i===7?abs(floor(col/4)*180+211-cx)<198:i===18?cone:i===19?cone&&(!b||!blocked):i===21?hypot(x-cam,z)<94+360*u:abs(x-cx)<129&&abs(y-276)<122
    if(!b&&i!==19)live=true
    rect(c,x-21,y-21,43,42,live?'#385966':'#1a3041')
    if(i===23||i===24){
      if(live)for(let j=0;j<8;j++)for(let k=0;k<8;k++){
        let X=x+j*5-20,Y=y+k*5-20
        let f=rock(X/100,Y/100)
        let road=i===24&&b&&abs(Y-265-67*sin(X*.012))<12
        rect(c,X,Y,5,5,road?'#eed19d':'hsl('+(135+f*39)+' 40% '+(19+53*f)+'%)')
      }
    } else pine(c,x,y+14,38, !live)
  }
  if(i===24&&!b){
    const line=[]
    for(let x=120;x<844;x+=3)line.push(x,186+67*sin(x*.012))
    path(c,'#102634a6',line.map((z,k)=>k%2?z+27:z),27)
    path(c,'#eed19d',line,24)
  }
  if(i>=18&&i<=21){
    if(i===21){c.beginPath();c.arc(cam,466,94+u*360,PI,tau);c.strokeStyle=amber;c.lineWidth=2;c.stroke()}
    if(i===19)rect(c,cx-80,310,160,13,amber)
    if(i===18||i===19){
      let offset=i===18?700*(u-.5):0
      path(c,white,[cam-367+offset,80,cam,466,cam+367+offset,80],2)
    }
    txt(c,cam,486,'▲',mint)
  } else {
    if(i===7&&b)for(let j=0;j<4;j++){c.strokeStyle=sky;c.strokeRect(122+180*j,86,180,352)}
    c.strokeStyle=amber;c.lineWidth=3;c.strokeRect(cx-108,175,216,201)
    oval(c,cx,276,6,6,amber)
  }
}

function atmosphere(c,i,b,t,u,applied=false){
  const night=i===13||i===14,dusk=i===9,storm=i===15&&b,wind=i===17&&b,dust=i===18&&b
  const sx=i===12?applied&&!b?645:220+520*u:645,sy=i===0?290-230*u:night?132:dusk?231:152
  const hi=night?'#071327':dusk?'#483555':dust?'#705952':storm?'#435063':'#15447c'
  const mid=night?'#152d4d':dusk?'#c86057':dust?'#d39465':storm?'#859097':'#659fcc'
  const low=night?'#587499':dusk?'#ffa75d':dust?'#ffdfa0':storm?'#c1bcae':'#f2dfca'
  const sun=night?white:'#fff9d4'
  rect(c,0,0,960,540,i===0&&!b?mid:i===1?'#081323':grad(c,0,325,hi,mid,low))
  if(i===0&&b||i===1&&b){
    c.save();c.globalAlpha=i===1?.16+u*.84:1-u
    rect(c,0,0,960,540,i===1?grad(c,0,325,'#115aa4','#669ed5','#d7e6ee'):grad(c,0,310,'#493562','#df7660','#ffb456'));c.restore()
  }
  if(night&&(b||i===14))for(let j=1;j<=(i===13?u*490:112);j++){
    let x=960*hash(j),y=250*hash(-j),r=.42+hash(j+412)**4*1.46
    oval(c,x,y,r,r,j%3===0?'#ffdfb8ba':'#ddf1ffb2')
    if(r>1.65)oval(c,x,y,7,7,glow(c,x,y,7,'#ccf0ff88','#c1ecff00'))
  }
  if((!night||i===14&&b)&&i!==15){
    let radius=i===2?(b?38+453*u:25):night?112:dusk?220:143
    oval(c,sx,sy,radius,radius,glow(c,sx,sy,radius,sun+'df',sun+'49',sun+'00'))
    oval(c,sx,sy,23,23,sun)
    if(night)oval(c,sx-15,sy-7,20,20,'#233f61')
  }
  if(i>=4&&i<=9||i===15){
    rect(c,0,0,960,300,grad(c,0,300,'#3349645e','#c1def26e','#ffd9b500'))
  }
  const clouds=(i>=6&&i<=11)||i===15||i===17
  if(clouds)for(let j=0;j<10;j++){
    const x=(j*211+(wind?155*u*t:i===11?34*t:i===17?0:4*t))%1490-282
    const y=(dusk?145:77)+(j*347)%74,scale=.36+hash(j+9)*.84
    c.save();c.translate(x,y);c.scale(scale,scale)
    if(storm)c.globalAlpha=.28+u*.72
    for(let h=0;h<26;h++){
      const px=(h-12)*14,py=hash(13*j+h)*22-9,r=29+hash(8*j+h)*52*exp(-(px*px)/16000)
      let col=storm?grad(c,-r,r*2,'#8491a4','#59677a','#334253'):
          dusk?grad(c,-r,r*2,'#5e4660','#91545c','#ffae66'):
          i===10&&!b?'#edf0ea':grad(c,py-r,r*2,'#fffbe9','#edf1ef',i===10?'hsl(211 22% '+(83-33*u)+'%)':'#a0afc3')
      oval(c,px,py,r*1.3,r*.72,col)
    }
    c.restore()
  }
  for(let k=0;k<6;k++){
    const ridge=x=>298+k*38+sin(x*.005+1.2*k)*32+sin(.013*x+k*2)*15-121*rock(x*.006,k+.37)+24
    let points=[-3,545]
    for(let x=-3;x<=965;x+=3){
      let y=ridge(x)
      if(i===19&&b)y+=u*(5*sin(x*.19+t*3+k*7)+4*sin(x*.32-t*4))
      points.push(x,y)
    }
    let L=51-k*8
    if(i===3)L=13+(b?u*10*(6-k):0)
    if(night)L=24-k*3
    let color='hsl('+(209-k*2)+' 32% '+L+'%)'
    path(c,grad(c,182+k*38,182,color,'#0b1d29'),[...points,964,545])
    if(i===6&&b&&k<5){
      c.save();c.globalCompositeOperation='screen'
      for(let j=0;j<8;j++){
        let x=(j*176+44*k+16*t)%1320-180,y=248+k*37+21*cos(j)
        c.globalAlpha=u*(.27+.27*noise(j,k))
        c.save();c.translate(x,y);c.scale(1,.48)
        oval(c,0,0,205,205,glow(c,0,0,205,'#fff5df','#ffcb8f00'))
        c.restore()
      }
      c.restore()
    }
    if(night&&i===14&&b){
      c.save();c.clip();c.globalAlpha=.65*u
      rect(c,0,0,960,540,glow(c,sx,sy,376,'#b4d9fe','#4083cc00'))
      path(c,'#b2d8ff',points.slice(2),7);c.restore()
    }
    if(k>=3){
      for(let j=0;j<250;j++){
        const x=hash(j+11+k*376)*964,y=ridge(x)+8,h=4+(k-2)*hash(j+654)*11
        path(c,'#0e2734aa',[x-h*.28,y,x+h*.28,y,x,y-h])
      }
    }
    c.save()
    if(i===3&&b||dust||storm){
      c.globalAlpha=sat(u*.32)
      rect(c,0,170,960,370,grad(c,170,370,dust?'#eeb36a00':'#9bbacf00',dust?'#ffc17e':'#aecfe6',dust?'#f3ae76':'#cee2f1'))
    }
    if((i===4||i===5)&&b||i===5||i>=6&&i<=8){
      let high=i===4?448-278*u:i===5&&b?164+183*u:i===5?-120:158
      c.globalAlpha=i===4?.58:i===5?.33:.19
      rect(c,0,0,960,540,grad(c,high,200,'#d5e7ff00','#d5e7ff24','#d5e7ff88','#d5e7ff'))
    }
    if(i===11&&b){
      c.globalAlpha=u*.78;c.beginPath();for(let p=0;p<points.length;p+=2)c.lineTo(points[p],points[p+1])
      c.lineTo(966,545);c.closePath();c.clip()
      for(let j=0;j<4;j++){
        const x=(339*j+34*t)%1360-200
        rect(c,x-160,0,320,540,stops(c.createLinearGradient(x-160,0,x+160,0),['#07132a00','#07132a','#07132a00']))
      }
    }
    c.restore()
  }
  if((i>=7&&i<=9)&&(b||i===7)){
    let n=i===7&&b?10+floor(u*50):5
    c.save();c.globalCompositeOperation='screen'
    for(let y=137;y<540;y+=n)for(let x=0;x<960;x+=n){
      let s=(x-sx)/(y+140), f=pow(sat(.53+sin(s*(dusk?33-21*u:22))*.44+.23*sin(52*s)),2)
      c.globalAlpha=f*(i===7?.47:.08+u*.63)*sat((y-137)/111)*sat((540-y)/135)
      rect(c,x,y,n-(i===7&&b&&!applied?2:0),n-(i===7&&b&&!applied?2:0),dusk?'#ffc06b':'#ffe6ad')
    }
    c.restore()
  }
  if(!applied&&i===12&&b){
    for(let j=-3;j<=3;j++){
      let p=[]
      for(let h=0;h<=60;h++)p.push(480+j*165*sin(PI*h/110),74+h*4)
      path(c,'#d8efee96',p,1.6)
    }
    for(let j=1;j<5;j++){
      const p=[]
      for(let x=0;x<=960;x+=6)p.push(x,73+j*46+(x-480)**2*.00016)
      path(c,'#f5dab1bd',p,1.5)
    }
  }
  if(i===16||storm){
    const snow=i===16&&b
    for(let j=0;j<1020*u;j++){
      let r=hash(j+13),x=(hash(j)*1050+1050+(snow?sin(t*2+j)*36:-t*130))%1050,y=(hash(j+467)*590+(snow?69:460)*t*(.68+r))%590
      if(snow)oval(c,x,y,1+r*2,1+r*2,'#eef7ffbd')
      else path(c,'#dcefff62',[x,y,x-6,y+18+r*17],1.2)
    }
  }
  if(i===17||dust){
    for(let j=0;j<90;j++){
      let x=(hash(j)*960+(b?u*t*155:0))%960,y=104+411*hash(-j)+(b?sin(3*t+j)*13:0)
      oval(c,x,y,2,1.6,'#f4e6bda1')
    }
    if(!dust)for(let j=0;j<350;j++){
      let x=hash(j)*961,h=26+77*hash(j+330),f=wind?u*h*(.51+.29*sin(t*3+x*.02)):0
      path(c,j%2?'#738a77':'#456251',[x,540,x+3+f,540-h,x+6,540])
    }
  }
}

// Periodic 2D ocean. Keep the real projection of a complex inverse transform.
const N=128, spectrum=[], indices=[], twiddle=[]
for(let j=0;j<N;j++){
  let n=0
  for(let k=1;k<N;k*=2)n=2*n+((j&k)?1:0)
  indices.push(n)
  twiddle.push([cos(tau*j/N),sin(tau*j/N)])
}
for(let x=-44;x<45;x++)for(let y=1;y<54;y++){
  const d=hypot(x,y),k=(x+N)%N+y*N
  if(d<3)continue
  const amp=(.38+1.6*hash(k))*y*y/(d**4)
  spectrum.push([k,amp,hash(k+91)*tau,Math.round(sqrt(d)*2)*tau/12,d])
}
function transform(re,im,offset,stride){
  for(let k=0;k<N;k++){
    const h=indices[k]
    if(h<=k)continue
    const a=offset+k*stride,b=offset+h*stride,r=re[a],i=im[a]
    re[a]=re[b];im[a]=im[b];re[b]=r;im[b]=i
  }
  for(let h=1;h<N;h*=2)for(let k=0;k<N;k+=2*h)for(let j=0;j<h;j++){
    const a=offset+(k+j)*stride,b=a+h*stride,w=twiddle[j*N/(2*h)]
    const r=re[b]*w[0]-im[b]*w[1],i=im[b]*w[0]+re[b]*w[1]
    re[b]=re[a]-r;im[b]=im[a]-i
    re[a]+=r;im[a]+=i
  }
}
const oceanCache={}
function ocean(c,i,b,t,u){
  let single=i===0&&!b
  if(oceanCache.t!==t||oceanCache.u!==u){
    const re=new Float32Array(N*N),im=new Float32Array(N*N)
    for(const [k,amp,phase,speed,d] of spectrum){
      let a=amp*(d>11?.1+1.6*u:1),p=phase-speed*t
      re[k]=a*cos(p);im[k]=a*sin(p)
    }
    for(let j=0;j<N;j++)transform(re,im,j*N,1)
    for(let j=0;j<N;j++)transform(re,im,j,N)
    Object.assign(oceanCache,{t,u,re})
  }
  const re=oceanCache.re,buf=canvas(480,172),img=buf.createImageData(480,172),data=img.data
  for(let j=0,k=0;j<172;j++){
    const z=87/(j+27), depth=1/(1+z*1.7)
    for(let h=0;h<480;h++,k+=4){
      const x=floor((h-240)*z*.65+740)&127,y=floor(154*z)&127,a=y*N+x
      const v=single?.32*sin((x+4*y)*tau/N-PI*t):re[a]
      const slope=single?.104*cos((x+4*y)*tau/N-PI*t):(v-re[((y+1)&127)*N+x])
      const normal=single?slope*.24:v-re[y*N+((x+1)&127)]
      const f=sat(.28+v*.51+slope*2.5)
      const glint=sat(1-abs((h-324)/120+normal*5))**6*sat(.43+slope*7)**2
      const foam=i===5&&b?sat((v-.78+u*.88)*4+hash(k)*.95-.35):0
      const reflected=(1-depth)*.87
      data[k]=mix(5+144*reflected+f*38+glint*305,234,foam)
      data[k+1]=mix(37+165*reflected+f*82+glint*246,252,foam)
      data[k+2]=mix(61+146*reflected+f*78+glint*152,250,foam)
      data[k+3]=255
    }
  }
  buf.putImageData(img,0,0);c.drawImage(buf.canvas,0,196,960,344)
}
function water(c,i,b,t,u,applied=false){
  const deep='#072837',teal='#238d9e',ice='#baeee7',foam='#faffea'
  if(i===0||i===1||i===5){
    rect(c,0,0,960,540,grad(c,0,246,'#376083','#84bacc','#ffcfa3'))
    oval(c,650,138,113,113,glow(c,650,138,113,foam,'#ffd28666','#fff2cc00'))
    oval(c,650,138,25,25,foam)
    if(i!==1){ocean(c,i,b,t,u);return}
    for(let j=0;j<38;j++){
      let z=j/37,y=204+246*z*z,amp=6+35*z,pts=[],crests=[]
      for(let a=-60;a<1022;a+=5){
        let f=a*(.041-z*.026)+j*.56-PI*t,q=sin(f)
        const x=a+(b?u*amp*.92*cos(f):0),Y=y-amp*q
        pts.push(x,Y)
        if(!applied&&j===37&&a%40===0)crests.push(x,Y)
      }
      path(c,grad(c,y-amp,y*.1+amp*1.5,ice,teal,'#125574',deep),[...pts,1040,560,-70,560])
      path(c,'#ebfeff6a',pts,1.3)
      for(let k=0;k<crests.length;k+=2){
        let x=crests[k],Y=crests[k+1]
        oval(c,x,Y,6.5,6.5,deep)
        oval(c,x,Y,4,4,amber)
      }
    }
    return
  }
  if(i===3||i===4||i===9){
    const sub=i===3
    rect(c,0,0,960,540,grad(c,0,540,sub?teal:'#467da0',sub?deep:'#ffe0b5',deep))
    for(let j=0;j<7;j++){
      let x=121+j*115,y=sub?314+j*29:256,r=12+j*4
      const g=stops(c.createLinearGradient(x-r,0,x+r,0),['#493f3d','#b36a4c','#f8b380'])
      rect(c,x-r,62+j*13,r*2,y-62-j*13,g)
      oval(c,x,62+j*13,r,6,'#ffe1bb')
      if(sub&&b){
        c.save();c.globalAlpha=u*.79
        rect(c,0,0,960,540,grad(c,0,540,'#53b9c6','#22809b','#093c4d'));c.restore()
      }
    }
    if(!sub){
      rect(c,0,256,960,284,grad(c,256,284,'#66b5b8','#106583',deep))
      for(let y=256;y<540;y+=2){
        const dist=sin(y*.19+t*3)+.61*sin(y*.33-t*5)+.22*sin(y*1.1+t*4)
        for(let j=0;j<7;j++){
          let shift=b?u*(dist*17+(i===4?34:0)):0
          let x=121+j*115+shift,r=12+j*4
          if(i===4)rect(c,x-r,y,r*2,2,'#173a41bb')
          else if(b&&y<450-j*13)rect(c,x-r,y,r*2,2,'#9c6e58b0')
          rect(c,x+dist*17,y,11+39*hash(y+j),1,'#c3f1ed55')
        }
      }
    }
    return
  }
  if(i===6||i===8){
    rect(c,0,0,960,540,grad(c,0,540,'#d2a06e','#ffe1ad'))
    const coast=(x,y)=>274+70*sin(x/264)+48*cos(x/134)+.12*x+((i===6&&b)?u*57*sin(t*2.094+x*.002+y*.03)+6*sin(.078*x+t):0)
    for(let j=0;j<=16;j++){
      let pts=[]
      for(let x=-2;x<=964;x+=6)pts.push(x,coast(x,j*18)-j*29)
      path(c,i===8&&!b?'#24889c':'hsl('+(175+j*2)+' 57% '+max(14,65-j*(i===8?1+u*5:4))+'%)',[...pts,965,-20,-3,-20])
      if(i===6&&b&&j<3)path(c,j?'#ddfafa99':foam,pts,8-j*3)
    }
    return
  }
  rect(c,0,0,960,540,grad(c,0,540,'#2d8795','#0d435d',deep))
  if(i===2||i===10){
    for(let j=0;j<6;j++)for(let h=-1;h<8;h++){
      let x=h*147-(j%2)*74,y=j*98-19
      if(i===10){
        rect(c,x,y,144,95,grad(c,y,98,'#96776b','#6b5144','#493934'))
        if(b){
          c.save();c.globalAlpha=u
          rect(c,x,y,144,95,'#191f29b3')
          for(let k=0;k<36;k++){
            const X=hash(j*365+k+h)*128,Y=hash(k*71+j)*90
            if(abs(X+x-632+Y*.4)<180)rect(c,x+X,y+Y,hash(k+78)*17,2,'#ffddbb9b')
          }
          c.restore()
        }
      }else{
        c.strokeStyle='#327485';c.lineWidth=3;c.strokeRect(x,y,147,98)
      }
    }
    if(i===2&&b){
      // Warped cell boundaries stand in for the bright lines of a caustic network.
      c.save();c.globalCompositeOperation='screen'
      for(let j=-1;j<10;j++)for(let h=-1;h<14;h++){
        let P=[]
        for(let k=0;k<=60;k++){
          let a=PI/6+floor(k/10)*PI/3,r=k%10/10
          let x=h*78+(j%2)*39+45*mix(cos(a),cos(a+PI/3),r),y=j*67.5+45*mix(sin(a),sin(a+PI/3),r)
          P.push(x+16*sin(y*.053+t*2)+14*cos(x*.029-t),y+15*cos(x*.043+t)+12*sin(y*.037+t*2))
        }
        c.globalAlpha=.15+u*.37;path(c,ice,P,1+2*u)
        c.globalAlpha=u*.09;path(c,ice,P,12)
      }
      c.restore()
    }
    return
  }
  if(i===7){
    // Differentiating the rotated straight stream gives the tangent at each point.
    const tangent=(x,y,a)=>Math.atan2(-2*x*x*a/51000,1+2*x*y*a/51000)+a
    for(let j=0;j<780;j++){
      let X=((hash(j)*960+t*80)%1040)-520,Y=hash(j+432)*600-300
      let a=b?u*5*exp(-(X*X+Y*Y)/51000):0
      let x=480+X*cos(a)-Y*sin(a),y=270+X*sin(a)+Y*cos(a)
      let theta=tangent(X,Y,a)
      oval(c,x,y,8,1.4,'#96e4d894',theta)
    }
    if(!applied)for(let j=0;j<5;j++)for(let k=0;k<8;k++){
      let x=k*120+52,y=j*102+60,a=b?u*5*exp(-((x-480)**2+(y-270)**2)/51000):0
      const X=(x-480)*cos(a)+(y-270)*sin(a),Y=(y-270)*cos(a)-(x-480)*sin(a)
      c.save();c.translate(x,y);c.rotate(tangent(X,Y,a));path(c,white,[-19,0,17,0,8,-7,17,0,8,7],2);c.restore()
    }
  }else{
    for(let j=0;j<480;j++){
      let x=hash(j)*960,y=hash(j+560)*540
      oval(c,x,y,3+hash(j+1)*5,1.4,'#8dbacf26')
    }
    if(b)for(let h=0;h<3;h++)for(let k=0;k<9;k++){
      const phase=(t*.5+h*.32+1-k*.04)%1,r=400*phase
      c.save();c.globalAlpha=u*(1-phase)
      c.beginPath();c.ellipse(227+h*266,245+sin(h*5)*121,r,r*.56,0,0,tau)
      c.strokeStyle=k%2?ice:deep;c.lineWidth=4-k*.27;c.stroke();c.restore()
    }
  }
}

function leaf(c,x,y,w,h,a,back,lum){
  c.save();c.translate(x,y);c.rotate(a);c.scale(w/100,h/200)
  c.globalAlpha=.83+.17*lum
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-95,-48,-97,-126,0,-200);c.bezierCurveTo(94,-120,98,-51,0,0)
  c.fillStyle=back?grad(c,-200,196,'#def590','#98c93e','#40712d'):grad(c,-200,200,'#59af70','#318160','#104934')
  c.fill();c.clip()
  if(back){c.globalAlpha=lum*.81;rect(c,-100,-205,200,205,glow(c,-27,-128,95,'#fff9a1','#fff54d00'))}
  c.globalAlpha=.65
  for(let j=0;j<12;j++)for(let side of [-1,1]){
    let Y=-j*14
    path(c,back?'#477731':'#a6c77c',[0,Y,side*44,Y-37,side*58,Y-60],2.5-j*.108)
  }
  path(c,back?'#395c2d':'#b4d97f',[0,0,0,-200],4)
  c.restore()
}
function leaves(c,b,u,i,applied=false){
  if(!applied)studio(c)
  if(b)oval(c,575,194,355,355,glow(c,575,194,355,'#ffe392af','#eecd7100'))
  if(i===23){
    leaf(c,384,427,179,349,-.36,false,u)
    if(b)leaf(c,560,427,179,349,.36,true,u)
  }else if(i===6){
    for(let j=-1;j<=1;j++)leaf(c,460+j*188,410-abs(j)*59,146,343-abs(j)*76,.19+j*.7,b,u)
    if(b)rect(c,0,0,960,540,'rgba(14,25,28,'+((1-u)*.4)+')')
  }else{
    leaf(c,376,450,294,419,.51,b,u)
    if(b)rect(c,0,0,960,540,'rgba(14,25,28,'+((1-u)*.4)+')')
  }
}
function foliage(c,i,b,t,u){
  if(i>=5||i===3)cached(c,'foliage'+i+'/'+u,b,ctx=>drawFoliage(ctx,i,b,t,u))
  else drawFoliage(c,i,b,t,u)
}
function drawFoliage(c,i,b,t,u,applied=false){
  if(i===6||i===7){leaves(c,b,u,i);return}
  if(i<3){
    if(!applied)studio(c)
    let x=480,y=453,ang=0
    shadow(c,x,y,228,29)
    const wind=(b||applied&&i===2)?u*(.42*sin(3.142*t)+.21*cos(5.236*t)):0
    for(let j=0;j<7;j++){
      ang=wind*(.5+.26*j)+.16*cos(j)
      let X=x+48*sin(ang),Y=y-48*cos(ang)
      path(c,'#91a960',[x,y,X,Y],10-j)
      let branch=(j%2?1:-1)*1.12+ang+(i===2&&b?u*.44*sin(4*t+j):0)
      leaf(c,X,Y,65,100+j*4,branch,false,1)
      if(i!==0&&!applied){
        oval(c,x,y,9,9,'#0c2333');oval(c,x,y,6,6,i===2?amber:mint)
        if(i===2)path(c,amber,[X,Y,X+59*sin(branch),Y-59*cos(branch)],2)
      }
      x=X;y=Y
    }
    return
  }
  if(i===8){
    studio(c)
    let n=5+floor(u*15)
    for(let y=71;y<462;y+=n)for(let x=249;x<711;x+=n){
      let count=0
      const inside=(X,Y)=>abs(X-480-(273-Y)*.61)<max(0,120*(1-((Y-263)/187)**2))
      for(let j=0;j<4;j++)for(let k=0;k<4;k++)if(inside(x+j*n/4,y+k*n/4))count++
      if(!b)count=inside(x+n/2,y+n/2)?16:0
      rect(c,x,y,n-1,n-1,count?'rgba(148,217,98,'+count/16+')':'#0f1e2c')
    }
    return
  }
  rect(c,0,0,960,540,grad(c,0,255,'#3d778e','#f7deb5'))
  for(let j=0;j<5;j++){
    let p=[0,540]
    for(let x=0;x<=972;x+=12)p.push(x,178+j*26+sin(x*.009+j)*43-rock(x/240,j)*89)
    path(c,['#92a6a5','#6d9493','#4e8280','#386c67','#295344'][j],[...p,972,540])
  }
  const ground=i===15&&!b
  rect(c,0,220,960,320,ground?'#a17a58':grad(c,220,320,'#91aa6d','#587948','#284636'))
  if(i===14||i===15&&b){
    for(let j=0;j<80;j++)for(let h=0;h<240;h++){
      let x=h*4,y=220+4*j,v=rock(x/93,y/51)
      let n=i===14?x-480+(b?(v-.5)*u*860:0):(v-u)*910
      const w=b?sat(-n/131+.5):+(n<0)
      rect(c,x,y,4,4,'hsl('+(90-65*w)+' 34% '+(26+36*v)+'%)')
    }
    return
  }
  if(!applied&&i===3&&!b){
    shadow(c,480,460,175,32)
    path(c,'#9ed368',[446,457,451,274,551,93,484,282,488,457])
    return
  }
  if(i===4||i===3||i===12&&b){
    let pos=(t*160)%1120-80
    for(let row=0;row<47;row++){
      let y=235+row*7.5
      if(i===4&&row===27){
        shadow(c,pos,y,112,26);oval(c,pos,y-43,54,54,glow(c,pos-19,y-74,90,'#fdbb8a','#bc6d47','#553731'))
      }
      for(let j=0;j<(i===3?applied&&!b?8:14+132*u:i===12?95*u:82);j++){
        let x=hash(row*352+j)*960,h=13+hash(49*j+row)*(.89*row+23),d=x-pos
        let f=i===4&&b?sat(1-hypot(d,y-438)/(55+154*u)):0
        let X=x+8+f*(d>0?1:-1)*68,Y=y-h*(1-f)
        path(c,'hsl('+(75+34*hash(j))+' 38% '+(29+hash(j*241+row)*34-row*.24)+'%)',[x-4,y,x+(X-x)*.35,y-h*(1-f)*.5,X,Y,x+4,y])
        if(i===12&&hash(j+row*7)>.95)oval(c,X,Y,3,3,amber)
      }
    }
  }
  if(i===9){
    const temp=canvas(300,340)
    for(let k=0;k<=+b;k++){
      temp.clearRect(0,0,300,340)
      let fine=b?k===0:u<.5
      pine(temp,150,330,318)
      if(fine)for(let j=0;j<35;j++){
        let y=62+hash(j+450)*238
        pine(temp,150+(j%2?1:-1)*y*.245,y,41)
      }
      if(b){
        const d=temp.getImageData(0,0,300,340)
        for(let y=0;y<340;y++)for(let x=0;x<300;x++){
          if((hash((x>>2)+(y>>2)*113)<u)===fine)d.data[4*(x+300*y)+3]=0
        }
        temp.putImageData(d,0,0)
      }
      c.drawImage(temp.canvas,330,108)
    }
    return
  }
  if(i===3||i===4)return
  if(i===13&&b)for(let j=0;j<44*u;j++){
    let x=hash(j+173)*960,y=262+hash(j+58)*253
    for(let k=0;k<7;k++){
      let w=k?2+hash(k*j+82)*7:13+hash(j+30)*21,X=x+hash(k*184+j)*98-49,Y=y+hash(k*831+j)*24
      oval(c,X,Y,w*1.4,w*.45,'#122e26a3')
      oval(c,X,Y-w*.39,w,w*.7,grad(c,Y-w,w,'#b7b496','#777269','#474842'),hash(j*13+k)-.5)
    }
  }
  for(let j=0;j<4;j++)for(let k=0;k<(i===12||i===13?2:8);k++){
    let seed=i===10?floor(u*150):8
    let rand=!b&&i===10?0:1
    let x=i===12||i===13?144+k*578+(hash(k+seed*3+j*35)-.5)*226:69+k*116+(hash(k+seed*3+j*35)-.5)*135*rand
    let y=245+j*68+(hash(k+seed+j*58)-.5)*53*rand
    let h=(83+j*32)*(1+(hash(k+seed+j*15)-.5)*rand)*(i===5?1.45-u*.88:1)
    if(i===11&&b&&y<459-224*u){oval(c,x,y,35,22,'#839c4d');continue}
    if(!applied&&i===5&&b&&u>.17){c.strokeStyle=mint;c.lineWidth=1;c.strokeRect(x-h*.32,y-h,h*.64,h)}
    shadow(c,x,y,72,14)
    if(applied&&i===5&&b&&u>.17){
      const card=canvas(23,34)
      pine(card,11,34,34)
      c.drawImage(card.canvas,x-11*h/34,y-h,23*h/34,h)
    }else pine(c,x,y,h)
  }
}
// The practical scenes use the same shading and motion but omit technical overlays.
Atlas.surfaceTools={sphere,relief,panels,drawGeometry,atmosphere,water,leaves,drawFoliage,pine,house,leaf,canvas,glow,grad,rect,oval,path,shadow,stops,hash,sat,rock,noise,mix}
})();

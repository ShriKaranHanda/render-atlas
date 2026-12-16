// Teaching illustrations. The arrows show selected paths, not every ray in a renderer.
;(() => {
const lighting = [
  ["Light bounces off one surface and lights another. A sunlit red wall can turn a white shirt beside it pink.","Look under the ball. Increase the bounce in B. The red and green walls spread color across the floor and into the shadows.","Direct light only","Light bounces","Bounce strength"],
  ["A game can update bounced light as things move. Slide a lamp across a table and the glow underneath moves too.","Follow the warm patch on the floor. It stays on the left in A and follows the moving lamp in B.","Old glow stays put","Glow follows lamp","Lamp travel"],
  ["Baked lighting is worked out and saved before you play. A room can look softly lit without calculating every bounce again.","Move the lamp to the right. A updates the warm patch on the floor. B keeps the patch where the lamp used to be.","Recalculate light","Use saved light","Lamp position"],
["A lightmap is a picture of light and shade fitted onto a surface. A game can lay it over a floor like a printed rug.","Look at the squares on the floor in B. Increase the map detail to store the same pool of light in smaller squares.","No saved light","Lightmap on floor","Map detail"],
  ["A light probe records the light at one spot. A moving ball can borrow light from nearby probes as it crosses a room.","Watch the ball move from the red wall to the green wall. In A it keeps one tint. In B it picks up colors from nearby dots.","One reading","Nearby readings","Probe spacing"],
  ["Imagine filling a room with light probes on several shelves. A character can use nearby readings even when jumping above the floor.","Look past the ball. A has one sheet of dots. B stacks sheets through the room. Add more dots to fill the gaps.","One layer","3D grid","Grid density"],
  ["DDGI uses rays to refresh light readings around a room. Turn on a lamp and nearby objects can pick up its bounced light.","Watch the rays around a dot in B. The warm patch follows the lamp as the readings update. A keeps the old readings.","Saved readings","Updated readings","Lamp travel"],
  ["A radiance cache saves a lighting answer so nearby spots can reuse it. Think of measuring the light by a window once for a whole desk.","Add more paths. In A each one goes to the wall. In B they gather at the green dot and share its stored answer.","Ask separately","Reuse one answer","Number of paths"],
  ["A surfel is a tiny patch on a surface. Many patches can collect and pass on light, like little colored cards covering the walls.","Look for the flat ovals on the walls and floor in B. Add more to see how smaller patches cover the same room.","Direct light","Surface patches","Patch count"],
  ["A voxel is a little block of 3D space. A game can turn a room into a block model and use it to estimate how light bounces.","Change the block size. In B the colored walls break into cubes. Smaller cubes can follow the room more closely.","Direct light","Block model","Block size"],
  ["Screen-space GI estimates bounced light from the camera picture. A red wall can stop tinting the floor when it leaves that picture.","Narrow the dashed frame until the red wall is outside it. Look at the floor on the left. B loses the warm glow.","Whole room","Camera picture only","View width"],
  ["A hybrid system such as Lumen looks in the camera picture first. It can search the 3D scene for a wall the camera misses.","Narrow the dashed frame. A loses the red bounce when the wall leaves the picture. B finds the wall in 3D and keeps the glow.","Camera picture only","Also check the room","View width"],
  ["Light can bounce several times. Sunlight might hit a wall, then the floor, then the underside of a chair.","Follow the lines in B from the lamp to the red wall, floor and opposite side. Raise the bounce strength to brighten shaded areas.","One bounce","More bounces","Bounce strength"],
  ["Bounced light can carry color with it. Hold a white sheet beside a bright red curtain and it may pick up a pink tint.","Turn up the wall color. In B the floor and ball pick up warm red on the left and cool green on the right.","No color transfer","Color spreads","Wall color"],
  ["The whole sky gives off light. On a clear day it can light up a face under a roof even when the sun can’t reach it.","Brighten the sky. Look under the roof in B. The shadow stays in place, yet you can see more of the ball.","Sun alone","Sun and sky","Sky brightness"],
  ["A deep porch blocks more of the bright sky than a small awning. That makes the space underneath darker.","Extend the roof. A gives the ball the same sky light everywhere. In B the ball gets darker as the roof hides more sky.","Same sky light","Account for roof","Roof depth"],
  ["A surface usually points straight out. A bent normal points toward the average open direction, like the bright end of a porch.","The white arrow points straight up. Extend the roof and watch the green arrow in B lean toward the open sky.","Straight up","Toward open sky","Roof depth"],
  ["Spherical harmonics store a simple picture of where light comes from. A cloudy window can become a broad bright direction.","Move the light. A has a narrow peak in the bars. B keeps the general direction and spreads that peak over a wider area.","Fine directions","Broad directions","Light direction"],
  ["A photo of everything around an object can help light it. A shiny ball in a sunset photo can pick up the sky and mountains.","Turn the sky around the ball. Look for the sun and mountain outlines reflected on the ball in B.","Plain studio","Sunset surroundings","Sky rotation"],
  ["An HDR image can store how much brighter the sun is than the sky. That extra brightness can light a 3D object.","Turn up the sun. Look for the bright glint and the shadow under the ball in B. A has lost the extra brightness.","Limited brightness","Full brightness","Sun strength"],
  ["A sky model links the sun’s position to the color of the sky. When the sun is low, its light travels through more air and looks warmer.","Lower the sun. The shadows get longer in both views. In B the sky and ground turn orange together.","Sky stays blue","Sky follows sun","Sun height"],
  ["Sunlight reaches a street from almost the same direction everywhere. A nearby lamp sends light outward in many directions.","Move the light. In A the four shadows fan apart. In B they point the same way, like shadows on a sunny street.","Nearby lamp","Parallel sunlight","Light angle"],
  ["A point light shines all around like a bulb. A spotlight aims a cone. An area light shines from a surface, such as a rectangular panel.","Look across B from left to right. Find the bulb, the narrow cone and the wide panel. Widen the lights and compare their pools.","Three point lights","Point, spot, panel","Light spread"],
  ["LTC is a shortcut for estimating how a whole light panel appears on a shiny surface. A wide panel can leave a wide reflection.","Widen the ceiling panel. A treats it like one bright point. In B the white reflection stretches across the ball.","One point","Whole panel","Panel width"],
  ["An IES file records how a real lamp sends light in different directions. A designer can copy the beam of a particular wall lamp.","Watch the floor. B has two bright pools from a shaped beam. Increase the spread to move the pools apart.","Even beam","Shaped beam","Beam spread"],
  ["A pattern placed in a beam can project stripes or shapes. Think of sunlight coming through window blinds.","Watch the striped beam in B move. Change the spacing to make the shadows look like narrow or wide blinds.","Clear beam","Striped pattern","Stripe spacing"],
  ["An object can give off light of its own. A glowing shop sign can cast colored light onto the pavement.","Both panels glow. Increase the power and look at the ball and floor in B. The green light reaches them too.","Glowing panel only","Panel lights the room","Panel power"],
  ["A practical light is a working light you can see in the shot, like a bedside lamp or a string of bulbs.","Look at the top left of B. Raise and lower the hanging lamp. A lights the ball with the source hidden from view.","Hidden source","Visible lamp","Lamp height"],
  ["Motivated lighting makes the light on a subject seem to come from a believable source, like a lamp in the shot.","The lamp is on the left in both views. Brighten the ball. In B the bright side faces the lamp. In A it faces away.","Light from the right","Light matches lamp","Light strength"],
  ["Three lights can shape a portrait. One lights the face, a second softens shadows and a third draws a bright outline from behind.","Look at the blue rim on the right of B. Turn up the fill and see the dark side brighten without losing that outline.","Main light","Main, fill and rim","Fill strength"],
  ["A light from behind can trace a bright rim around a subject. Think of sunlight catching someone’s hair against dark trees.","Increase the rim light. A thin blue edge separates the right side of the ball from the dark background in B.","No rim","Lit edge","Rim strength"],
  ["A white card can bounce light into a shadow. A photographer might hold one beside a face to soften the darker cheek.","Enlarge the white card in B. Look at the side of the ball facing it. That side picks up some of the main light.","Main light only","White bounce card","Card size"],
  ["A light portal tells a renderer where to look for incoming light. In a dark room, a small window is a good place to start.","Narrow the window. Many lines in A miss it. In B the checks aim through the opening, so fewer are wasted.","Search everywhere","Aim at window","Window width"],
  ["Two lamps can line up in a picture but be far apart. Clusters group lights by position and depth. Forward rendering lights surfaces as it draws them. Deferred rendering saves their details and adds light later.","Move through the stacked boxes in B. The number below shows how many lights are close enough to matter at the chosen depth.","Flat grid","Grid with depth","Depth"],
  ["Tiled lighting divides the picture into squares. Each square gets a list of lights that could reach it, like nearby streetlamps.","Move the selected square. A checks all 46 lights. B connects only to nearby ones. Compare the counts below.","All lights","Lights near the tile","Tile position"],
  ["In a street full of signs, checking every bulb can be slow. A game can estimate the lighting by checking a smaller selection.","Look at the lines from the white point. A checks every light. Change the number in B to see how much work a small selection saves.","Every light","A few lights","Lights to check"],
  ["ReSTIR reuses promising light choices. If one spot on a desk finds a nearby lamp, its neighbors can try that lamp too.","Follow the lines from the three white squares. In A they pick separately. In B the squares share a lamp worth checking.","Separate choices","Share a choice","Lamp count"],
  ["With hundreds of lights, a game can try a few at random for each spot and clean up the grain. That’s the idea behind MegaLights.","Look at the space between the colored lamps. More checks reduce the speckles. B shows the extra cleanup step.","Random checks","After cleanup","Checks per spot"],
  ["Light can appear to leak through a solid wall when a shortcut misses the wall. Checking the path can keep the far side dark.","Turn up the lamp. In A the ball beyond the wall lights up. In B the line stops at the wall and the ball stays in shadow.","Light leaks through","Wall blocks light","Lamp power"],
  ["Lumens measure all the light from a lamp. Candela measures it in one direction. Lux measures how much lands on each square metre.","Move the wall in B from 1 to 2 metres. The same lamp gives 100 lux at 1 metre and just 25 lux at 2 metres.","Wall at 1 metre","Move the wall","Wall distance"],
  ["Kelvin describes the tint of a light. A low number looks warm like a candle. A high number looks cool like a blue sky.","Move the slider from low to high. Watch the white ball in B turn from orange to blue. A stays at 5,600 K.","Daylight","Change the tint","Temperature"],
  ["Moving the sun and changing the sky together can take a scene from dawn to dusk. Watch how your shadow changes on a long walk.","Drag from morning to evening. In B the shadows shorten toward noon, then grow in the opposite direction. A stays at noon.","Noon","Through the day","Time of day"]
]
const shadows = [
  ["Imagine a camera inside a lamp. It saves the distance to the first thing it sees in each direction. Anything behind that is in shadow.","Follow the block’s shadow. A uses a coarse map, so its edge looks like stairs. Add detail to B to make the steps smaller.","Coarse map","Finer map","Map detail"],
  ["The sun may cast shadows across a whole town. Separate maps for near and far things let nearby shadows get more detail.","Look at the closest pillar in B. Raise the near detail. Its shadow gets smoother while the far shadow stays blocky.","One map","Near and far maps","Near detail"],
  ["A long shadow can cross from one shadow map into another. Blending the maps hides the seam where the detail changes.","Find the dashed line across the shadow. In A the edge suddenly changes. Widen the blend in B to ease the transition.","Sudden change","Gradual change","Blend width"],
  ["A huge shadow map can work like an online street map. Load small detailed tiles only where they’re needed.","Move the green patch over a shadow in B. Its tiles get a finer edge while the rest of the map stays coarse.","Same detail everywhere","Detail in selected tiles","Tile position"],
  ["PCF softens a shadow by asking several nearby spots if they’re in shade. A mix of yes and no gives a partly shaded edge.","Widen the blur. In B the edge softens along the whole shadow, even where it touches the block.","Sharp edge","Even softness","Blur width"],
  ["A shadow can be sharp next to your shoe and fuzzy farther away. PCSS estimates how wide that fuzzy edge should be.","Make the light wider. Follow B from the base of the block to the far tip. The tip spreads out much more.","Same softness","Softer with distance","Light width"],
  ["A little shadow right under a chair leg helps it look planted on the ground.","Look under the two feet of the block. Turn up the strength in B. Small dark patches connect the feet to the floor.","Large shadow only","Shade under feet","Contact strength"],
  ["A screen-space shadow uses only what the camera sees. A tree just outside the picture can still block the sun in real life.","The dashed box is the camera view. Narrow it until the block falls outside. B loses the shadow. A keeps it.","Whole scene","Camera view only","View width"],
  ["A distance field tells you how far the nearest surface is. A shadow check can safely take big steps through empty space.","Follow the line toward the ball. In B each circle shows a safe step. Raise the line until it clears the ball and light can pass.","Equal steps","Steps fit the gap","Line height"],
  ["A game can stand in for arms and legs with simple rounded shapes, like short sausages, to draw a soft shadow quickly.","Find the green outlines on the figure in B. Widen the shadow and see how these simple shapes darken the ground below it.","No body shadow","Rounded stand-ins","Shadow width"],
  ["Trace a line from the ground toward a light. If something blocks it, that part of the light can’t reach the ground.","Look at the green dot on the floor. Red lines hit the block. Green lines reach the lamp. Widen the lamp to see both.","One light point","Wide lamp","Lamp width"],
  ["A cloud passing in front of the sun casts a moving patch of shade, even on an empty field.","Follow the soft patch across B. The block and its long shadow stay put. Thicken the cloud to make the patch darker.","Clear sun","Passing cloud","Cloud thickness"],
  ["A tiny offset can stop a surface from casting false shadows on itself. Sloping ground may need a larger offset.","Raise the offset until the stripes disappear in B. Keep going and a gap opens between the block and its shadow.","False stripes","Offset applied","Shadow offset"],
  ["Look under a cup. The narrow gap gets less light from the room, so it looks darker. Ambient occlusion estimates that missing light.","Turn up the shade. In B the balls look more firmly planted and the line where the floor meets the wall gets darker.","Even light","Darker corners","Shade strength"],
  ["The floor looks darker next to a ball because the ball blocks some light. SSAO estimates that shade by checking nearby depths in the camera’s view.","Look under the big ball in B. The dots show where it checks. Widen the search to reach more of the box and ball.","No contact shade","Check nearby dots","Search radius"],
  ["Imagine looking toward the horizon from a spot on the floor. A box blocks part of your view. HBAO+ checks several directions for nearby objects to estimate the shade.","Follow the spokes in B. Red dots meet the box or ball. Extend the search to see which directions run into something.","No contact shade","Check along spokes","Search radius"],
  ["GTAO estimates shade by looking at slices of the space above a surface. Imagine checking how much sky you can see between buildings.","The green fans in B show open angles between the box and ball. Add slices to see the check repeated in more directions.","No contact shade","Check open angles","Number of slices"],
  ["Send rays out from a spot on the floor into the 3D scene. If many hit nearby objects, less light from the room can reach that spot.","Extend the rays in B. Green rays travel freely. Red ones reach the box or ball before they run out of length.","Short rays","Longer rays","Ray length"],
  ["A distance field tells you how close objects are. A game can use it to check whole cones of space for things that block light.","Widen the cones in B. The red ones run into nearby objects. The green one in the middle has a clear path.","Even light","Check cones","Cone width"],
  ["A game can save contact shade ahead of time, like painting a dark patch under a vase. Move the vase and the patch can stay behind.","Follow the big ball. In A the dark patch moves with it. In B the patch stays at the old position. Increase the travel to separate them.","Updated shade","Saved shade","Ball travel"],
  ["A shiny surface can reflect only the light that reaches it. A wall beside a chrome ball can block part of the bright sky.","Look at the side of the shiny ball nearest the block. Turn up the blocking and that part of the reflection dims in B.","Full reflection","Partly blocked","Light blocked"],
  ["Tiny bumps cast tiny shadows. Under a low sun, even grains of sand can shade one another.","Raise the bumps. In B each peak leaves a dark wedge on the side facing away from the incoming light.","Bare bumps","Tiny shadows","Bump height"],
  ["A tall wall hides more sky than a low fence. Its upper edge sets the horizon for a point on the ground.","Raise the wall in B. The red wedge grows as the wall blocks more of the sky above the green point.","Low wall","Taller wall","Wall height"]
]
const reflections = [
  ["A screen-space reflection borrows colors from the camera’s picture. A lamp outside that picture can go missing in a shiny floor.","The dashed frame is the camera view. Make it taller until it includes the gold lamp. Its reflection returns to the floor in B.","Whole scene","Camera view only","View height"],
  ["Searching for a reflection can be slow. Hi-Z uses a rough map of distances to skip empty space, then checks small details up close.","Follow the line from the floor to the gold pillar. A takes equal steps. In B the boxes get smaller near the pillar.","Equal steps","Big steps, then small","Step size"],
  ["A reflection probe takes a picture in every direction from one spot. Nearby objects can borrow that view, like a shiny ball reflecting a room.","Move the ball. In B the green dot marks where the room was captured. Find the orange arch repeated inside the ball.","Plain ball","Borrow room view","Ball position"],
  ["A reflection capture is a saved picture of the surroundings. A moving light can leave that picture out of date.","Follow the green light. Its reflection moves with it in A. In B the floor still shows the light at its old position.","Updated reflection","Saved reflection","Light travel"],
  ["A picture of a room can look stuck to a moving ball. Using the walls of a box helps shift the reflection as the ball moves.","Move the ball from side to side. In A the arch stays centered on the ball. In B it slides across the ball as it nears a wall.","Fixed reflection","Fit to the room","Ball position"],
  ["A flat mirror can use a second camera on the other side of the reflecting surface. A polished floor can show an upside-down room this way.","Raise the shine. Follow each bright pillar down to the floor in B and find its upside-down copy.","Dull floor","Mirror floor","Reflection strength"],
  ["A ray can bounce off a shiny floor and find objects anywhere in the 3D scene. A lamp above the camera’s view can still show up below.","Shrink the dashed frame until the lamp is above it. In B the floor still reflects the gold light. In A it disappears.","Camera view only","Trace into the room","View height"],
  ["A game can look in the camera picture first. If the reflected lamp is missing, it can trace a ray into the room to find it.","Shrink the dashed frame. B switches to a 3D check when the lamp leaves the picture. Expand it and both use the camera view.","Camera view only","Try both methods","View height"],
  ["A rough floor reflects light in many directions. Randomly checking a few of them per picture gives a speckled reflection at first.","Look at the floor under the arch. B shows how combining more checks can smooth the speckles while keeping the reflection blurry.","Few checks","More checks combined","Floor roughness"],
  ["A polished table can show a sharp window. Tiny bumps on a rougher table scatter that reflection into a soft patch.","Increase the roughness. Look below the green light in B. Its reflection spreads out while the light above it stays sharp.","Mirror finish","Rougher finish","Roughness"],
  ["Look straight down into a pond and you can see the bottom. Look across it at a shallow angle and you see more reflected sky.","The sides of the ball turn away from you. Increase the effect and look for a bright rim in B around a much darker center.","Same at every angle","Brighter at the rim","Reflection strength"],
  ["The bright dot on a polished apple is a reflection of a light. This little patch is called a specular highlight.","Watch the bright spot travel across B. Make the surface rougher and the spot spreads out and gets dimmer.","Soft shading","Moving highlight","Roughness"],
  ["A tiny reflection can flash on and off as a surface moves. Smoothing those highlights reduces the sparkle on rough metal.","Watch the white specks in A. Increase the detail. In B nearby glints blend into a steadier patch of light.","Flashing specks","Smoother glints","Surface detail"]
]
const rays = [
  ["A ray is a line used to check what it hits. Special hardware on a graphics chip can speed up that search, like finding which ball blocks a light.","Watch the dots travel along the lines. B illustrates faster checks. The speeds here are examples. Add rays to see more checks at once.","General calculation","Special hardware","Ray count"],
  ["While drawing one spot, a program can ask a quick question about the scene. Can this patch of floor see the lamp?","Move the lamp. B checks the path from the floor. When the block gets in the way, the line turns red and the spot goes dark.","Assume light reaches it","Check the path","Lamp position"],
  ["A BVH puts objects in boxes inside bigger boxes. If a ray misses the big box, it can skip everything inside, like skipping a whole shelf.","Move the line up and down. In B the groups it misses turn gray. Watch how many balls can be skipped at once.","Check every ball","Skip whole groups","Line height"],
  ["A BLAS describes the triangles in one model. A TLAS lists where copies of that model sit, like one chair design and six seats around a table.","Change the spacing. Each box in B points to the same shape. You can move all six copies without rebuilding the shape six times.","Six separate models","One model reused","Copy spacing"],
  ["Trace a light path after it bounces. A white ball beside a painted wall can pick up that wall’s color even on its shady side.","Follow the dotted lines in B. Increase the bounce and watch the red and green walls tint the ball and floor.","Direct light","Trace a bounce","Bounce strength"],
  ["Picture a mirror on the floor. A reflected ray tells you what the floor would show, even if that object sits above the camera’s view.","Make the dashed frame shorter. Follow the line in B from the reflected gold light back to the lamp above the frame.","Stop at the picture","Trace into the room","View height"],
  ["Test whether a spot can see a light. If it can see only part of a wide lamp, the spot sits in partial shadow.","Widen the light in B. Red lines stop at the block. Green lines reach the lamp. Look for the soft edge on the floor.","One ray","Several rays","Lamp width"],
  ["A ray can travel through tinted glass. Its path can bend and it can lose some light, like a straw seen through a glass of juice.","Look for the stripes behind the ball. B shows them bending through glass. Increase the tint and the stripes grow dimmer.","Solid ball","Tinted glass","Tint strength"],
  ["Glass can focus light into bright spots called caustics. A glass of water can put a bright curve of sunlight on a table.","Follow the gold lines through the ball in B. They meet in one bright spot on the floor. Increase the brightness to find it.","Glass alone","Light focuses below","Spot brightness"],
  ["Path tracing follows many possible journeys of light. A path might run from your eye to a ball, a wall and then a lamp.","Look at the grain on the walls. More paths in B give a steadier estimate of each color, so the speckles fade.","One path per pixel","More paths","Number of paths"],
  ["Denoising removes random speckles from an image. Think of cleaning up a grainy night photo without losing the lines on a face.","Increase the cleanup in B. Watch the grain fade, then check whether you can still see the fine stripes on the ball.","Grainy picture","Cleaned picture","Cleanup strength"],
  ["SVGF cleans up noisy patches using nearby pixels and earlier pictures. A moving ball has to line up with its old position first.","Increase the travel. In A the old pictures trail behind the ball. B moves them into place before blending them.","Leave old positions","Line up the ball","Ball travel"],
  ["A denoiser can clean soft colors and sharp reflections separately. A glossy ball needs to keep its tiny bright spot while losing the grain.","Raise the cleanup. A softens everything. In B the little white reflection and the stripes stay clearer.","Blur everything","Treat details separately","Cleanup strength"],
  ["Spend more checks where they count. In a dark room with one tiny lamp, aim more rays at the lamp and adjust the weight of each result.","Make the lamp narrow. Both views use 28 rays. Count how many green ones find the light in B compared with A.","Scatter rays","Favor the lamp","Lamp width"],
  ["Blue noise spreads random dots out so they form fewer clumps. Think of sprinkling seeds without leaving big bare patches.","Both pictures have the same number of dots. Thin them out and look for large gaps in A. B keeps the dots more evenly spaced.","Random dots","More even spacing","Dot count"]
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
function label(x,y,text,f=white,size=23){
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
  if(i===1||i===2||i===6){
    // Keep the saved pool on the floor easy to distinguish from direct light.
    glow(bounce,476,190,56,'#ff963e',.95)
    glow(bounce,476,103,24,'#ffdf77',.87)
  }
  if(i===3&&on){
    const d=70-64*u
    for(let y=353;y<540;y+=d*.58){
      for(let a=0;a<960;a+=d){
        if(a<180-(y-353)*1.13||a>780+(y-353)*1.13)continue
        const distance=hypot((a+d*.5-467)/277,(y+d*.29-437)/93)
        rect(a,y,d-1,d*.58-1,'#fff3cd'+floor(12+132*max(0,1-distance)).toString(16).padStart(2,'0'))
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
  ball(x,335,106,white,gi?'#c2b8af':'#9d9c9f',dark,moving?0:(lx-x)/161)
  c.save();ring(x,335,106,'#0000');c.clip()
  if(i===4){
    if(on){
      const side=(x-480)/248
      glow(x+side*60,353,179,171,side<0?coral:'#6affea',abs(side)*.97)
    }
  }else{
    if(!missing)glow(x-88,384,155,160,coral,gi*tint*(moving?(800-x)/500:.8))
    glow(x+94,390,145,130,'#6affea',gi*tint*(moving?(x-175)/550:.68))
  }
  c.restore()
  if(i===4||i===5||i===6){
    const d=i===5?204-124*u:i===4?78+147*u:122
    const nx=floor(713/d),layers=i===5&&on?3:1
    for(let k=0;k<layers;k++)for(let a=0;a<=nx;a++)for(let b=0;b<3;b++){
      const X=480+(a-nx/2)*d*(1+k*.08),Y=101+110*b+53*k
      if(i===4&&!on&&(a!==floor(nx/2)||b!==1))continue
      const f=i===4&&!on?white:X<460?coral:X>560?mint:white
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
    if(on){ray(538,209,187,208,coral);ring(538,209,11,mint);label(539,166,'Saved light')}
  }
  if(i===10||i===11){
    dash(()=>box(480-width/2,79,width,397,white))
    ray(475,430,missing?480-width/2:149,224,missing?coral:mint)
    label(480,112,missing?'Wall missed':cropped?'Found wall in 3D':'Wall in view')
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
  if(i!==18||on)sky(hdr?685:480+s*389,126,.9)
  else rect(0,0,960,350,vertical(0,350,'#131627','#5a6a7e'))
  rect(0,339,960,202,vertical(340,540,'#89848e','#282337'))
  if(hdr&&on)glow(364,441,320,28,ink,.76*u+.17)
  glow(480,447,178,35,ink)
  if(i===18&&!on)ball(480,291,155,white,'#576475',ink,s)
  else silver(480,291,155,hdr?.57:s*.71,hdr?!on?.08:.18+.82*u:1)
}
function lamp(i){
  if(i===39){
    const d=on?1+round(30*u)/10:1,x=111+170*d
    const strength=1/(d*d)
    glow(111,256,157,157,gold)
    poly([111,256,x,145,x,367],horizontal(111,x,'#ffd08788','#ffd0870f'))
    for(let j=0;j<7;j++)ray(111,256,x,145+j*37,gold,j/7)
    ring(111,256,21,white)
    rect(x,122,47,268,'#213146');glow(x,256,86,179,gold,sqrt(strength))
    rect(x,122,6,268,white)
    label(123,432,'1,257 lm',gold,25);label((111+x)/2,197,'100 cd',white,25)
    label(x,432,Number((100*strength).toFixed(1))+' lux',mint,26)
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
    label(tile,448,on?'Shared choice':'Separate choices',mint)
    return
  }
  for(let l of chosen)ray(tile,336,l.x,l.y,l.f,l.z)
  ring(tile,336,7,white)
  label(max(75,min(885,tile)),469,chosen.length+(chosen.length===1?' light':' lights'),mint)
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
  const viewLeft=685-615*u
  const cropped=i===7&&on&&viewLeft>335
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
      const focus=round(2+u*15)
      for(let j=0;j<3;j++){
        const X=302-j*94,Y=268+j*75,s=34+j*20
        if(i===3&&on){
          // Only tiles inside the selected patch have extra shadow detail.
          for(const fine of [false,true]){
            c.save();c.beginPath()
            for(let col=0;col<20;col++)for(let row=5;row<12;row++){
              if((hypot(col-focus,row-8)<2.7)===fine)c.rect(col*48,row*48,48,48)
            }
            c.clip();stepped(X,Y,s,96+j*72,fine?4:23);c.restore()
          }
        }else stepped(X,Y,s,96+j*72,i===1&&on?max(2,28-j*11*u*2):23)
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
        for(let j=0;j<20;j++)for(let k=5;k<12;k++){
          const active=hypot(j-focus,k-8)<2.7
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
  if(i===7){
    rect(0,0,viewLeft,540,'#14203385')
    dash(()=>box(viewLeft,67,927-viewLeft,449,white,3))
    label((viewLeft+927)/2,104,'Camera view',white,23)
  }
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
  const a=on?i===13?u:.93:i===17||i===19?.76:0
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
    c.save();c.globalAlpha=a
    rect(0,254,960,91,vertical(254,345,'#29364d00','#29364d14','#27344878'))
    rect(0,344,960,35,vertical(344,379,'#26344655','#29364d00'))
    c.restore()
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
  // Schematic checks at one floor point. The soft contact shading above is
  // held constant across the three methods so it cannot suggest a ranking.
  if(i>=14&&i<=16){
    if(!on)return
    if(i!==16){
      const radius=70+154*u
      const check=(angle,d)=>{
        const X=px+cos(angle)*d,Y=py+sin(angle)*d*.5
        const hit=hypot(X-x,Y-310)<111||(X<=317&&Y<=409)||(X<382&&Y<409-(X-317)*.46)
        ring(X,Y,7,ink);ring(X,Y,5,hit?'#ff6846':mint)
      }
      if(i===14){
        for(let j=0;j<36;j++)check(j*2.39996,radius*sqrt((j+1)/36))
      }else{
        for(let j=0;j<8;j++){
          const angle=j*tau/8-.32
          line([px,py,px+radius*cos(angle),py+.5*radius*sin(angle)],'#152c45be',3)
          for(let k=1;k<=5;k++)check(angle,radius*k/5)
        }
      }
    }else{
      const n=1+round(u*5)
      for(let j=n-1;j>=0;j--){
        c.save();c.translate(px,py)
        c.beginPath();c.arc(0,0,185-j*18,Math.PI+1.12-.12*j,Math.PI+2.35+.11*j)
        c.lineTo(0,0);c.closePath();c.fillStyle='#11675e55';c.fill();c.strokeStyle=mint;c.lineWidth=3;c.stroke()
        c.restore()
      }
    }
    ring(px,py,12,ink);ring(px,py,8,gold)
  }
  if(i===17||i===18&&on||i===22){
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
  const screen=i===0||i===6||i===7
  // The lamp can leave the top of the view while its reflection stays on screen.
  const frameTop=407-350*u,canSeeLamp=frameTop<=180
  const cameraOnly=i===0?on:!on
  const missing=screen&&cameraOnly&&!canSeeLamp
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
    if(screen){
      if(!reflected||!missing){
        glow(762,180,128,92,gold,.8)
        rect(699,147,126,66,'#bf7043')
        rect(704,152,116,56,vertical(152,208,'#fff9d1','#ffbc43'))
        rect(714,159,96,6,white)
      }
    }else{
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
    rect(0,0,960,frameTop,'#080c225c')
    dash(()=>box(31,frameTop,898,530-frameTop,white,3))
    label(145,frameTop+29,'Camera view',white,23)
    ray(676,483,missing?676+86*(483-frameTop)/303:762,missing?frameTop:180,missing?coral:mint)
    if(i===7&&on)label(763,105,canSeeLamp?'Use camera view':'Use 3D scene',mint,23)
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
      if(on)label(X,Y+62,'Same model',mint,20)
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

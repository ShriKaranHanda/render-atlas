// Visual models of materials and outdoor rendering. Shader and engine internals are illustrated.
// Further reading: https://google.github.io/filament/main/filament.html
// https://dev.epicgames.com/documentation/unreal-engine/runtime-virtual-texturing-in-unreal-engine
// https://dev.epicgames.com/documentation/unreal-engine/pivot-painter-tool-2.0-in-unreal-engine
;(() => {
Atlas.add(4, [
 ["PBR uses rules about how light behaves to make surfaces look believable. A glossy toy should reflect the room as well as its lamp.","Change the roughness. A keeps the same small white spot. In B the bright patch changes shape and you can see light along the side.","Simple shading","Light and reflections","Roughness"],
 ["Two choices go a long way. Is the surface metal, like copper, or something else, like plastic? Is it polished or rough?","Look at the bright spot. It’s white on the plastic in A and tinted by the copper in B. Increase roughness to spread it out.","Plastic","Copper","Roughness"],
 ["Base color is the paint color before light and shadows change how it looks. Imagine choosing paint from a flat color card.","Pick a color. A shows the color by itself. In B that same color looks lighter on top and darker underneath.","Color alone","Color under lights","Paint color"],
 ["A normal map makes a smooth surface catch light as if it had bumps. Think of a flat game wall that looks like brick.","Turn up the bumps. The light breaks into little spots on B, but the outside edge of the ball stays perfectly round.","Smooth ball","Bumps made by light","Bump strength"],
 ["A second normal map adds tiny bumps over larger ones. Picture the fine grain on a leather bag that already has big folds.","Look inside the bright patches on B. Increase the grain to add little flecks while the larger pattern stays in place.","Large bumps","Fine grain on top","Grain strength"],
 ["A roughness map says which patches shine and which look dull. Fingerprints can leave both on one piece of glass.","Increase the difference between patches. The bright spot on A stays smooth. In B parts of it sharpen while others spread out.","One roughness","Mixed roughness","Patch contrast"],
 ["A height map uses shades of gray to store height. Imagine a map where white means hilltop and black means valley.","Match a white patch in A to a raised spot in B. Increase the height to see what those light and dark patches mean.","Height in gray","Light on the bumps","Bump height"],
 ["Parallax occlusion mapping fakes depth by shifting the pattern as you look across it. A raised tile can appear to hide part of a groove.","Slide the viewing angle. In B one side of each dip disappears behind its rim. The outside edges of the sheet stay straight.","Flat pattern","Apparent depth","View angle"],
 ["Displacement actually moves points on a surface. A flat sheet can become a rolling hillside.","Raise the height and look along the front edge. A stays straight. The outline in B rises and falls with the hills.","Painted hills","Raised hills","Hill height"],
 ["Tessellation divides large triangles into smaller ones. More triangles let a surface follow a rounded hill more closely.","Increase the divisions. The six broad steps across A stay angular. The little triangles in B form a smoother ridge.","Large triangles","Smaller triangles","Divisions"],
 ["Micro-displacement adds real, tiny changes in height. A rough stone can have little chips along its edge as well as big bumps.","Turn up the height. Compare the edges of the hills. Look for the fine, uneven ridges on top of B’s broad curves.","Big hills","Tiny ridges added","Height"],
 ["Triplanar mapping puts a pattern on from three directions. Think of covering the front, top and sides of a rock with one checker pattern.","Look around the rim of B. The checks change direction to wrap the sides. A projects them straight from the front.","From the front","From three directions","Check count"],
 ["Build a surface in layers, like blue paint over bare metal. A gap in the top coat reveals what’s underneath.","Increase the paint coverage. Blue patches spread across B and leave small islands of shiny metal showing through.","Bare metal","Paint over metal","Paint coverage"],
 ["Material blending mixes two surfaces across a border. Think of a sandy path gradually turning into soil.","Widen the border in B. The hard line between gold and blue becomes a gradual change in color and shine.","Sharp border","Soft border","Blend width"],
 ["An artist can paint colors on the points of a model to tell two materials where to mix, like painting mud onto a boot.","The dots mark points on the model. Change the middle of the color map in A and see how much blue material covers B.","Painted guide","Materials mixed","Blue at center"],
 ["A height-based mix fills the low spots first. Think of rain collecting in the gaps between cobblestones.","Add the blue layer slowly. A mixes it everywhere at once. In B blue fills the dips while gold still shows on top.","Even mix","Fill dips first","Fill level"],
 ["A clear coat is a glossy, transparent layer over another finish, like the top layer on car paint.","Increase the coating. In B a small, sharp reflection appears over the wider, soft glow of the paint.","Paint alone","Glossy coat","Coat strength"],
 ["Fine scratches running one way stretch a reflection. Think of the long streaks of light on a brushed metal pan.","Increase the brushing. The bright spot in A stays round. On B it stretches sideways into a streak.","Round highlight","Brushed metal","Brushing"],
 ["Fine fabric fibers catch light along the edges. That soft glow is why velvet can look pale around a fold.","Raise the sheen. The red fabric in B gains a soft pink rim, especially along the bottom edge.","Matte cloth","Soft sheen","Sheen strength"],
 ["A very thin coating can make rainbows. Light bouncing from the two sides of a soap film brings out different colors.","Change the coating thickness. Watch the bands of color move across B while the shape of the ball stays fixed.","Bare surface","Thin coating","Film thickness"],
 ["Light can enter a material and come back out nearby. Hold a finger in front of a lamp and its edges glow warm red.","Look where the bright side meets the shadow. Increase the spread. In B that boundary becomes soft and warm, like wax.","Hard boundary","Light spreads inside","Spread"],
 ["A game can imitate the soft look of skin by spreading some light between nearby pixels in the picture.","Widen the blur. In B the edge of the dark stripe softens while the ball’s outline stays round and sharp.","Sharp stripe","Light spreads across it","Blur width"],
 ["A translucent object lets light through but scatters it. A paper lampshade glows even when you can’t see the bulb clearly.","Turn up the light behind the ball. The thinner edges glow in B while the center stays darker.","Blocks light","Lets light through","Backlight"],
 ["A thin leaf has two visible sides. Drawing and lighting the back keeps it visible when it turns away from you.","Compare the leaf count. B also shows the back of a leaf. Raise the backlight to see its veins against the bright green.","Front only","Front and back","Backlight"],
 ["Transmission is light passing through a material. Clear glass lets you see objects behind it and can bend their image.","Look for the orange stripes. The solid ball hides them. Increase the bending in B and the stripes curve through the glass.","Solid ball","Glass ball","Light bending"],
 ["Light can bounce between tiny ridges on rough metal before it escapes. Counting those extra bounces keeps the metal from looking too dark.","Increase the roughness. A loses brightness as more light gets left out. Look at how much light B keeps on the shaded side.","One bounce","Extra bounces","Roughness"],
 ["GGX predicts how millions of tiny mirror-like faces reflect a light. Smooth metal gives a tight spot and rough metal spreads it out.","Move the roughness slider slowly. Compare the size and brightness of the white reflection in B with the plain color in A.","No shiny reflection","GGX reflection","Roughness"],
 ["A detail texture adds a second, finer pattern for close views, like tiny grains over the broad patches of a stone wall.","Find a large gray patch in A, then look at the same place in B. Change the grain size to see a finer pattern over it.","Base pattern","Fine pattern added","Grain size"],
 ["A texture atlas packs several pictures into one sheet, like stickers on a page. Each object uses just its own part.","Pull the four pictures apart in A. In B they share one sheet. The four colored balls below still use the same colors.","Separate pictures","One sheet","Gap between pictures"],
 ["A trim sheet is a page of reusable strips, like a roll of decorative edging you can cut to fit many doors.","Find the gold strips on the left. B reuses them along a blue panel. Widen the bands and follow the repeating studs.","Plain panel","Strips applied","Band width"],
 ["A tileable picture repeats without a visible join, like wallpaper whose pattern lines up at the edges.","Follow a thick gold wave across the panel. It jumps at the joins in A. In B it flows straight into the next tile.","Broken joins","Matching edges","Repeats"],
 ["Repeated stamps can make a ground pattern look too neat. Shift and turn each stone so the rows are harder to spot.","Increase the variation. A keeps its tidy rows. In B the stones change position and angle like pebbles on a path.","Regular stamps","Shifted and turned","Variation"],
 ["Stochastic texturing mixes small patches taken from different places in a texture. It helps one dirt image cover a whole field.","Look for a repeating dark spot in A. Increase the mix. In B the borders and regular rows fade into uneven soil.","Same patch repeated","Patches mixed","Mix strength"],
 ["A decal is a marking placed on top of a surface, like a sticker on a suitcase or a painted arrow on the road.","Resize the white arrows in B. The arrows cover the panels, but the panels and bolts underneath stay in place.","Bare panels","White marking","Mark size"],
 ["A deferred decal adds a mark after the game has drawn the surfaces. One stripe can land across two separate doors.","Widen the yellow stripe. It crosses the middle seam in B and looks darker on the shaded door.","Bare doors","Stripe across doors","Stripe width"],
 ["A mesh decal is a thin patch shaped to fit the object, like tape folded around the corner of a box.","Follow the yellow strip in B. It bends at the corner. Change its width and the green borders follow both faces.","Bare corner","Strip fits corner","Strip width"],
 ["Exposed edges often lose paint first. Think of the silver corners of an old blue toolbox.","Increase the wear. Look around the outline of B for patches of metal showing through the blue paint.","Fresh paint","Worn edges","Wear"],
 ["Weathering changes a material over time. Copper roofs can turn from shiny orange to dull green after years outdoors.","Make the copper older. In B blue-green patches spread across the surface and break up the bright reflection.","New copper","Old copper","Age"],
 ["A dirt mask tells the game where grime should collect. The grooves of a floor tile can stay dirty after the top is wiped clean.","Add dirt to B. Look for the dark patches spreading through the low parts of the pattern first.","Clean surface","Dirty grooves","Dirt amount"],
 ["A curvature map marks where a surface bends. It can help an artist put scratches on ridges and dirt in creases.","Match the bumps in A to the map in B. Bright lines mark ridges, dark lines mark grooves and gray areas are flatter.","Shaded surface","Map of bends","Ridge count"],
 ["Water can darken a surface and make it more reflective. Think of a wet road after a shower.","Raise the water level. Dark, smooth patches appear in the low areas of B while higher stone stays dry.","Dry stone","Wet patches","Water level"],
 ["Snow piles up more easily on top of a rock than on its steep sides.","Increase the snowfall. A white cap grows down from the top of B. Look for bare stone showing through along its lower edge.","Bare rock","Snow-covered rock","Snow depth"],
 ["Moss can make a stone look old. A game can use an uneven pattern to decide which spots stay bare and which turn green.","Increase the growth. Green patches spread across B at different rates. Notice the rougher texture where the moss appears.","Bare stone","Moss growing","Growth"],
 ["A procedural material draws a pattern from rules. For example, wavy lines with irregular bends can make marble veins.","Change the spacing. Watch the dark veins in B move and split while the color of the stone underneath stays the same.","Plain stone","Generated marble","Vein spacing"]
], materials)

Atlas.add(5, [
 ["A distant vase needs fewer triangles than one in your hand. A game can switch to a simpler model as it gets smaller on screen.","Move the vase farther away. Watch the count below B drop in steps. A keeps every triangle, even when you can barely see them.","Full detail","Simpler at a distance","Distance"],
 ["An entire city block can turn into one simple skyline when you’re far away. HLOD simplifies a group together.","Move away from the buildings. A still draws eight buildings. B swaps them for one shape that keeps their roof heights.","Eight buildings","One distant skyline","Distance"],
 ["A game can choose detail for small parts of a large model. A cliff near your feet gets tiny triangles while distant rock uses big ones.","Move the camera marker. In B the finest triangles follow it across the bottom of the surface. A has the same detail everywhere.","Even detail","More detail nearby","Camera position"],
 ["A meshlet is a small group of triangles. If a whole group sits outside the view, the game can skip it in one go.","Move the gold frame. In B the blocks that touch it stay bright, even when only part of a block peeks inside.","All blocks","Blocks in view","View position"],
 ["The CPU runs the game. The GPU draws the picture. In GPU-driven rendering, the GPU can also choose which trees to draw.","Look at the labels above the trees. A asks the CPU to choose. In B the GPU makes the choice. Both draw the same forest.","CPU chooses","GPU chooses","Tree count"],
 ["A draw instruction can say “read the count from memory.” That lets the graphics chip change how many trees to draw without a new instruction.","Add trees and read the boxes above them. A changes the instruction itself. In B the instruction stays the same and the saved count changes.","Count in instruction","Count in memory","Tree count"],
 ["Instancing reuses one model in many places. A forest can be one tree design and a list of places to plant it.","Add trees. In A each tree needs its own drawing instruction. In B one instruction draws all the copies.","Separate instructions","One set of copies","Tree count"],
 ["Group copies of a tree into sections of forest. If a whole section is out of sight, the game can skip all its trees together.","Move the gold frame. In B a whole blue group goes dark when it falls outside. Groups touching the frame stay active.","Check every tree","Check groups first","View position"],
 ["An impostor is a flat picture that stands in for a 3D model, like a tree painted on scenery at the back of a stage.","Change the angle. In A the small tree moves behind the big one. B keeps the same flat picture inside the green border.","3D view","One flat picture","View angle"],
 ["Keep pictures of a tree from many directions. As you walk around, choose the closest view. An octahedron helps organize those directions.","Change the angle. Follow the selected thumbnail in B. The smaller tree switches sides as B picks a new picture. A stays fixed.","One picture","Pick a view","View angle"],
 ["A billboard is a flat picture that always turns toward the camera. A tree can look full even as you walk around it.","Turn the view sideways. A shrinks to a sliver. B keeps its full width because it turns to face you.","Fixed card","Faces you","View angle"],
 ["Mesh simplification removes triangles while trying to keep the original shape. Imagine drawing the same curve with fewer straight lines.","Reduce the triangle count in B. The vase stays the same size. Watch for the point where its curved sides become angular.","Original model","Fewer triangles","Amount removed"],
 ["A bevel rounds a corner. A chamfer cuts a flat strip across it. Both give light a place to catch along a box edge.","Widen the corner strip in B. A bright band appears where the front of the box meets the side.","Sharp corner","Cut corner","Edge width"],
 ["Small beveled edges can make a large flat panel look bowed. Weighted normals give the big face more say in how the light falls.","Increase the weight in B. The front face looks flatter while the bright strip along the corner stays narrow.","Equal influence","Favor the large face","Face weight"],
 ["A model can have flat sides but look round. A smoothing group lets neighboring faces share the way they catch light.","Use fewer sides on the vase. A shows bands where faces meet. In B the light flows smoothly across them.","Separate faces","Smooth shading","Number of sides"],
 ["An object’s silhouette is its outer edge. A ribbed vase can be recognized by its outline even in shadow.","Look where the vase meets the dark background. Increase the ridges in B. The outline itself becomes jagged.","Smooth outline","Ribbed outline","Ridge size"],
 ["Kitbashing means combining ready-made parts into something new. A few roof units and antennas can give plain buildings different looks.","Look above the rooftops. A shows the separate pieces floating in place. B shows where they fit on the buildings.","Parts laid out","Parts assembled","Gap above roofs"],
 ["Modular assets are pieces designed to fit together. Repeat one section of windows to make a building as long as you need.","Add sections to B. Count the identical strips of windows and compare each one with the single piece in A.","One section","Joined sections","Section count"],
 ["A camera can only see inside a limited area called its frustum. The game can skip trees outside that view.","Turn the camera at the bottom of the map. In B the bright trees stay between the two white lines. Dark trees are skipped.","Draw everything","Only inside the view","View direction"],
 ["Something can be in front of you but hidden behind a wall. Occlusion culling lets the game skip drawing it.","Move the orange wall. In B trees behind it go dark, even inside the white camera lines. A keeps drawing them.","Inside the view","Also skip hidden trees","Wall position"],
 ["A map of distances can tell the game that an entire block of pixels is hidden. Hi-Z checks big blocks before looking at smaller ones.","Increase the block size. In B dark blocks are fully covered. Orange ones cross an edge and need a closer check.","One pixel at a time","Check blocks","Block size"],
 ["A game can stop drawing small objects after a chosen distance. You might see flowers near the path but none on a faraway hill.","Shrink the yellow arc in B. The trees beyond it go dark. The nearby trees stay bright.","All distances","Within range","Maximum distance"],
 ["Streaming brings in parts of a world as you need them. Think of opening a map that fills in as you scroll.","Move the gold frame. A keeps the entire forest loaded. In B bright squares load ahead and dim ones drop away behind you.","Whole forest","Nearby pieces","Position"],
 ["Virtual texturing splits one huge picture into tiles. If you’re looking at one part of a field, only that part needs full detail.","Move the gold frame over the field. B loads small patches of green under it. A keeps the full picture ready.","Entire picture","Needed tiles","View position"],
 ["A game can combine a road and the ground beneath it into one picture as you play. It saves the result in reusable tiles.","A lifts the road above the grass so you can see both layers. Move the frame and find the road painted into the green tiles in B.","Two layers","Combined tiles","View position"],
 ["Mipmaps are ready-made smaller versions of a picture. A distant checkerboard needs a softer copy so its tiny squares don’t flicker.","Watch the far end of the moving floor. Add more checks. The lines shimmer in A and settle into a smoother shade in B.","Full-size pattern","Smaller copies","Check count"],
 ["Texture streaming loads a sharper version of an object’s surface as you approach, like a photo becoming clear after a blurry preview.","Move closer by reducing the distance. B gains finer patches of color in steps. A keeps the same large blocks.","Blurry copy","Detail as needed","Distance"]
], geometry)

Atlas.add(6, [
 ["The sky is a layer of air lit by the sun. At noon it can look blue overhead. Near sunset it glows orange at the horizon.","Lower the sun. A keeps one flat background color. Watch the sky in B change from the mountains all the way up.","Flat backdrop","Sky lit by the sun","Sun height"],
 ["Tiny molecules in the air scatter blue light more than red light. That’s why you see blue sky even when you look away from the sun.","Look to the left of the sun. Increase the scattering and the dark sky fills with blue in B.","No scattering","Light scattered by air","Scattering strength"],
 ["Larger particles like mist droplets scatter a lot of light forward. This can make a pale halo around the sun.","Add haze. The sun itself stays the same size. In B the bright patch around it spreads outward.","Clear sky","Hazy sky","Haze"],
 ["Distant mountains often look paler and bluer than nearby trees because you see them through more air.","Add haze. In B start with the dark trees in front and count how many lighter ridges you can see behind them.","No distance haze","Fainter in the distance","Distance haze"],
 ["Height fog gathers low down, like mist filling a valley while the peaks stay clear.","Raise the fog in B. Watch the trees at the bottom disappear before the higher ridges.","Clear valley","Low mist","Fog height"],
 ["Exponential fog thins by the same fraction for each equal climb. Imagine fog half as thick after one flight of stairs and a quarter after two.","Increase how quickly the fog thins. In B the low ground stays misty while the high slopes clear. A uses the same density at every height.","Even density","Thinner higher up","Thinning rate"],
 ["Fog can fill a space and catch light inside it. Think of a patch of mist glowing between two dark hills.","Thicken the fog. Watch the glowing pockets move between the ridges in B. The closest trees stay in front of them.","Even mist","Pockets of lit fog","Fog density"],
 ["A froxel is a little box of air in front of the camera. A game can calculate the light in each box to build a foggy scene.","Make the boxes larger. B shows one slice of the grid. Look for square steps where bright beams meet darker fog.","Fine fog detail","Grid of fog cells","Cell size"],
 ["Dust or mist can make a shaft of light visible in midair, like sunlight through a gap in the curtains.","Increase the brightness. Look for pale beams below the clouds in B and the darker gaps between them.","Mist alone","Visible beams","Beam brightness"],
 ["Crepuscular rays are sunbeams and shadows that seem to fan out through gaps in clouds, often near sunrise or sunset.","Follow the warm streaks in B back toward the sunset. Change the spread and see the dark gaps shift between them.","Sunset","Sunbeams at dusk","Beam spread"],
 ["A cloud has depth. Sunlight reaches its top more easily than its thick underside, like light falling on a pile of cotton.","Make the clouds thicker. B keeps its bright tops and gains darker, rounded undersides. A stays flat white.","Flat shapes","Clouds with depth","Cloud thickness"],
 ["A moving cloud can shade a whole hillside. It makes patches of sunlight travel across a landscape.","Follow the hills below the clouds in B. Increase the shade to see dark bands slide across several ridges.","Even sunlight","Moving shade","Shadow strength"],
 ["Imagine standing inside a giant bowl with a sky painted on it. A sky dome puts that picture around the camera.","The curved lines in B show the dome. Move the sun across it and watch how the sky surrounds the mountains.","Sky picture","Show dome shape","Sun position"],
 ["A star field scatters bright points across the night sky. A few large, bright stars stand out among many faint ones.","Add stars to B. Look above the ridge for the brightest points and then for the smaller ones between them.","Empty night","Starry night","Star count"],
 ["Moonlight is sunlight reflected off the Moon. It can reveal the edges of hills long after sunset.","Brighten the moonlight. In B look for pale lines along the mountain tops. The valleys below stay dark.","No moonlight","Moonlit ridges","Moonlight strength"],
 ["A weather system changes several things together. As a storm rolls in, clouds darken, rain starts and distant hills get harder to see.","Turn up the storm. Watch the falling rain and then look behind it at the fading ridges in B.","Fair weather","Rainstorm","Storm strength"],
 ["A game can draw falling rain and snow as many small moving pieces. A fast drop makes a streak. A slow flake drifts sideways.","Reduce the amount until you can follow one piece. Compare the speed of a streak in A with a floating dot in B.","Rain","Snow","Amount falling"],
 ["One wind direction can move the grass, particles and clouds together, making a hillside feel like one place.","Increase the wind. Watch which way the grass bends in B, then follow the specks and clouds moving the same way.","Still air","Wind blowing","Wind speed"],
 ["Dust floating in the air can scatter light and soften distant shapes. A dry afternoon may take on a golden haze.","Increase the dust. Look for gold specks in B and compare how clearly the far hills stand out.","Clear air","Dust in the air","Dust amount"],
 ["Hot and cool air bend light differently. That makes a distant object seem to wobble above a hot road.","Turn up the heat and watch the outline of the mountains in B. The ridge ripples even though the mountains stay still.","Steady air","Shimmering air","Heat"]
], atmosphere)

Atlas.add(7, [
 ["Real seas mix waves of many sizes. An FFT is a fast way to combine them into one moving surface.","Follow the sun’s reflection. A repeats one wave. Increase the small waves in B and the reflection breaks into many moving glints.","One repeating wave","Many waves mixed","Small waves"],
 ["In a Gerstner wave the surface moves sideways as well as up and down. Water bunches up near a crest and spreads out below.","Turn up the steepness. Follow the gold dots along the nearest wave. In B they draw together at the peaks.","Up and down","Also sideways","Steepness"],
 ["Ripples bend sunlight into a moving web of bright lines. You can see these caustics on the bottom of a swimming pool.","Brighten the lines in B. Watch them move across the tiles while the straight lines between tiles stay still.","Even light","Focused sunlight","Line brightness"],
 ["Water scatters and absorbs light. A nearby post can look clear underwater while a distant one fades into blue.","Make the water murkier. The smaller posts on the left fade first in B. Look at how much of the nearest post remains.","Clear water","Murky water","Murkiness"],
 ["Light bends when it crosses between water and air. A straight straw in a glass can look bent at the waterline.","Increase the bending. Follow one post down to the surface in B. Its lower half shifts sideways and wobbles with the water.","Straight posts","Light bends","Bending"],
 ["Breaking water traps tiny air bubbles. Together they form the bright white foam on top of a wave.","Increase the foam. Look away from the sun’s reflection for white patches moving across the waves in B.","No foam","Foam on waves","Foam amount"],
 ["Near a beach each wave pushes water up the sand, then the water drains back.","Follow the thin white edge in B. Turn up the wave reach and see how much sand it covers before pulling back.","Fixed shoreline","Waves on sand","Wave reach"],
 ["A flow map gives water a direction at each spot. A river can run straight along a bank and curl into a whirlpool nearby.","Follow the white arrows. A flows to the right. Increase the swirl and watch the small streaks curve around the middle of B.","One direction","Local directions","Swirl strength"],
 ["Shallow water lets you see more of the sand underneath. Deeper water can look darker and bluer.","Increase the depth in B. Start at the pale water beside the beach and follow the color out toward the deep water.","One color","Color follows depth","Water depth"],
 ["Water acts like a moving mirror. A post above the surface can leave a broken, upside-down copy on the water.","Find the orange streak beneath each post in B. Make the water rougher to break each copy into wider zigzags.","No reflection","Reflected posts","Water roughness"],
 ["A wet surface often looks darker and shinier at once. Think of a brick path just after rain.","Increase the wetness. The bricks in B darken. Look near the right side for little flecks of reflected light.","Dry bricks","Wet bricks","Wetness"],
 ["A drop hitting still water sends rings outward. The rings spread and fade, even after the drop is gone.","Follow one ring in B as it expands. Make the ripples stronger and look where rings from two drops cross.","Still water","Spreading rings","Ripple strength"]
], water)

Atlas.add(8, [
 ["A plant looks alive when its stem sways in the wind. The root stays fixed while the top moves farther.","Increase the breeze and watch the very top leaf in B. Compare how far it moves with the bottom of the stem.","Still plant","Swaying plant","Wind strength"],
 ["A vertex is a point on a model. Wind can bend a plant by moving the points near its tip more than the ones near its root.","Follow the green dots. Increase the wind in B. Points at the bottom barely shift while those near the top travel in a wide arc.","Points at rest","Points move","Wind strength"],
 ["Pivot Painter stores the hinge points of a plant’s parts. A leaf can turn where it joins a twig while the twig itself bends.","Look for the gold marks in B. Increase the wind. Each leaf swings around its own attachment as the whole stem sways.","Fixed leaves","Leaves turn at joints","Wind strength"],
 ["A game can grow a meadow by reusing one grass design thousands of times. Each copy gets its own position and size.","A shows one enlarged blade. Increase the density in B and watch copies of that shape fill the field.","One blade","Many copies","Grass density"],
 ["Grass can respond to what touches it. Imagine a football rolling through long grass and pushing the blades aside.","Follow the orange ball at 3.5 s. A hides it behind the grass. In B the blades bend away. Widen the area that reacts.","Grass stays up","Grass bends away","Reach of the ball"],
 ["A distant tree can be a flat picture. At the far end of a forest you may barely notice the missing branches.","Move farther away. Green frames in B mark the flat pictures. Compare the tree outlines with A as they get smaller.","Tree shapes","Picture cards","Distance"],
 ["Leaves let some light pass through their thin surfaces. A canopy can glow green when you look up through it.","Increase the light passing through B. The broad parts of the leaves brighten while the veins stay easy to see.","Light blocked","Light passes through","Light passing through"],
 ["Put the light behind a leaf and its veins stand out like dark lines on a tiny lampshade.","Turn up the light behind B. Compare the dark veins against the bright yellow-green leaf with the pale veins on A.","Lit from the front","Lit from behind","Backlight"],
 ["A leaf edge may cover only part of a pixel. Alpha-to-coverage keeps some of the tiny samples in that pixel to soften the edge.","Enlarge the squares. A gives each one all green or no green. In B the squares along the edge can be partly green.","All or nothing","Partial coverage","Pixel size"],
 ["A tree can switch to a simpler model a few dots at a time. That hides the sudden jump you might notice as you walk away.","Slide slowly past the middle. A drops the small branches all at once. B replaces them in scattered dots.","Sudden swap","Gradual swap","Distance"],
 ["Rules can plant a forest for you. Vary spacing and size so the trees look less like rows in an orchard.","Change the starting number. B gets a different mix of heights and positions. A stays in rows.","Neat rows","Scattered trees","Starting number"],
 ["A biome is a place with its own growing conditions. A game might allow tall trees in a valley and only shrubs higher up.","Move the tree line. In B low shrubs replace the trees toward the mountains. A allows tall trees everywhere.","Trees everywhere","Trees below the line","Tree line"],
 ["Ground cover is the small stuff growing under larger plants, like grass and wildflowers beneath trees.","Add ground cover to B. The trees stay where they are. Look between them for blades of grass and tiny flowers.","Bare ground","Grass and flowers","Ground cover"],
 ["A few clusters of stones and loose chips can break up a flat stretch of ground. A game can scatter them automatically.","Add rocks to B. Look around a large stone for the smaller pebbles grouped beside it.","Clear ground","Scattered rocks","Rock count"],
 ["Soil and grass rarely meet in a straight line. Blending lets one surface break into patches of the other.","Increase the overlap in B. The straight border in A becomes an uneven edge with grass poking into the dirt.","Straight border","Uneven mix","Overlap"],
 ["Landscape layers let an artist paint surfaces onto the same land. A grass layer can cover the soil while leaving a dirt path.","Move the slider. In B patches of green give way to brown soil. The outline of the land stays the same.","Soil only","Grass and soil","Soil coverage"]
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
function txt(c,x,y,s,color=white,size=23){c.font='500 '+size+'px system-ui,sans-serif';c.textAlign='center';c.fillStyle=color;c.fillText(s,x,y)}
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
function sphere(c,i,b,u){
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
    // Changing the amount of dirt, grain or relief should not move the pattern.
    let l=i===11||i===39?10+u*10:14, A=p*l+sin(q*5),B=q*l+sin(p*4),height=.5+.5*sin(A)*sin(B)
    let bump=0,detail=0,rough=.49,metal=0,show=1,base=[211,91,52],raw=false,coat=0,sheen=0,warm=0
    if(i===0){rough=u;show=+b}
    if(i===1||i===17||i===25||i===26){
      rough=i===17?.34:i===25?.4+.6*u:u
      metal=i===1?+b:i===26?0:1
      if(i===26)show=+b
    }
    if(i===2){
      base=[140+91*sin(u*tau),139+92*sin(u*tau+2.1),140+90*sin(u*tau+4.2)]
      raw=!b
    }
    if([3,4,5,6,11,16,24,38,39].includes(i))base=[67,155,168]
    if(i===3||i===4||i===6||i===38||i===39)bump=(i===3&&!b)?0:i===4||i>=38?.48:u
    if(i===4&&b)detail=.6*u
    if(i===5)rough=b?sat(.54+(v-.5)*4*u):.54
    if(i===6&&!b){base=Array(3).fill(24+212*height);raw=true}
    if(i===39&&b){
      // Signed curvature of a sinusoidal ridge in a cross section.
      const bend=sin(A)/pow(1+4*cos(A)**2,1.5)
      base=Array(3).fill(128+121*bend);raw=true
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
        if(!b){base=[231-192*f,165-35*f,65+158*f];raw=true}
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
      if(i===27){
        const scale=193-167*u
        detail=b?.27:0
        if(b)base=base.map(n=>n*(.73+.54*noise(x*scale,y*scale)))
      }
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
        if(b){const f=abs(sin((q+.38*p+v*2.5)*(12-10*u)))
          base=base.map(n=>n*(.66+.44*sqrt(f))*(f<.07?.68:1))}
        detail=.025;rough=.32
      }
    }
    if(i===38&&b){let f=sat((u-height)*5)*.79;base=base.map((n,j)=>mix(n,67-22*j,f));rough+=.45*f}
    if(bump||detail){
      let dx=-cos(A)*sin(B)*bump+grain*detail,dy=-sin(A)*cos(B)*bump+(hash(k+7)-.5)*detail
      if(i===39){dx=-.9*cos(A);dy=dx*5*cos(q*5)/l}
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
  if(i===14)for(let j=-1;j<2;j++)for(let h=-1;h<2;h++){
    oval(c,X+j*123,Y+h*123,8,8,'#222c35');oval(c,X+j*123,Y+h*123,5,5,h>0?amber:h<0?sky:mint)
  }
}

function relief(c,i,b,u){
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
      path(c,color,[...p,...q,...r,...s]);path(c,grid?'#092739':color,[...p,...q,...r,...s,...p,...r],grid?1.45:1)
    }
  }
}

function panels(c,i,b,u){
  let N=3+floor(u*5),w=648/N
  shadow(c,480,445,411,55)
  if(i===28){
    const palette=['#56bead','#db9b55','#709ae6','#db7565']
    for(let j=0;j<4;j++){
      const x=480+(j%2-.5)*(148+(b?0:157*u)),y=253+(floor(j/2)-.5)*(148+(b?0:50*u))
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
      if(i===35)for(let y of [148-h/2-6,148+h/2+6])rect(c,0,y,300,3,mint)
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
function drawGeometry(c,i,b,t,u){
  studio(c)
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
      const wire=i===0||i===11
      path(c,wire?'#0b243998':s,[...P,...Q,...R,...S,...P,...R],wire?.88:1.4)
    }
    let top=point(0,levels)
    oval(c,480,top[1],480-top[0],(480-top[0])*.15,'#accfcd')
    if(i===0||i===11)txt(c,480,488,levels*N*2+' side triangles',mint)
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
    if(i===1)txt(c,480,482,proxy?'1 skyline':'8 buildings',mint)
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
    // The forest should look identical. Make the change in work visible above it.
    const steps=i===4
      ? b?['CPU sends rules','GPU picks '+N,'Draw '+N]:['CPU picks '+N,'Send list','GPU draws '+N]
      : i===5
      ? b?['Read count','Memory = '+N,'Draw '+N]:['Draw '+N+' trees','Count = '+N,'Draw '+N]
      : b?['One tree','1 instruction',N+' copies']:['One tree',N+' instructions',N+' trees']
    for(let k=0;k<3;k++){
      let x=194+k*286
      rect(c,x-123,94,246,63,k===1?'#365361':'#142534')
      txt(c,x,134,steps[k],k===1?mint:white,24)
      if(k<2)txt(c,x+143,134,'→',amber,27)
    }
    for(let j=0;j<N;j++){
      let x=141+(j%8)*96,y=274+70*floor(j/8)
      shadow(c,x,y,61,12);pine(c,x,y,73+hash(j+17)*30)
    }
    return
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

function atmosphere(c,i,b,t,u){
  const night=i===13||i===14,dusk=i===9,storm=i===15&&b,wind=i===17&&b,dust=i===18&&b
  const sx=i===12?220+520*u:645,sy=i===0?290-230*u:night?132:dusk?231:152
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
    if(i===5){
      // In the side view, equal rises reduce density by the same fraction.
      const fog=c.createLinearGradient(0,0,0,540)
      for(let j=0;j<=32;j++){
        const density=b?exp(-(1-j/32)*u*8):1
        fog.addColorStop(j/32,'rgba(213,231,255,'+(.43*density)+')')
      }
      rect(c,0,0,960,540,fog)
    }else if(i===4&&b||i>=6&&i<=8){
      let high=i===4?448-278*u:158
      c.globalAlpha=i===4?.58:.19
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
      rect(c,x,y,n-(i===7&&b?2:0),n-(i===7&&b?2:0),dusk?'#ffc06b':'#ffe6ad')
    }
    c.restore()
  }
  if(i===12&&b){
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
function water(c,i,b,t,u){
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
        if(j===37&&a%40===0)crests.push(x,Y)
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
          if(i!==4||b)rect(c,x+dist*17,y,11+39*hash(y+j),1,'#c3f1ed55')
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
    for(let j=0;j<5;j++)for(let k=0;k<8;k++){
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
function leaves(c,b,u,i){
  studio(c)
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
function drawFoliage(c,i,b,t,u){
  if(i===6||i===7){leaves(c,b,u,i);return}
  if(i<3){
    studio(c)
    let x=480,y=453,ang=0
    shadow(c,x,y,228,29)
    const wind=b?u*(.42*sin(3.142*t)+.21*cos(5.236*t)):0
    for(let j=0;j<7;j++){
      ang=wind*(.5+.26*j)+.16*cos(j)
      let X=x+48*sin(ang),Y=y-48*cos(ang)
      path(c,'#91a960',[x,y,X,Y],10-j)
      let branch=(j%2?1:-1)*1.12+ang+(i===2&&b?u*.44*sin(4*t+j):0)
      leaf(c,X,Y,65,100+j*4,branch,false,1)
      if(i!==0){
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
  if(i===14||i===15){
    for(let j=0;j<80;j++)for(let h=0;h<240;h++){
      let x=h*4,y=220+4*j,v=rock(x/93,y/51)
      let n=i===14?x-480+(b?(v-.5)*u*860:0):(v-u)*910
      const w=b?sat(-n/131+.5):i===15?1:+(n<0)
      rect(c,x,y,4,4,'hsl('+(90-65*w)+' 34% '+(26+36*v)+'%)')
    }
    return
  }
  if(i===3&&!b){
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
      for(let j=0;j<(i===3?14+132*u:i===12?95*u:82);j++){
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
    if(i===5&&b&&u>.17){c.strokeStyle=mint;c.lineWidth=1;c.strokeRect(x-h*.32,y-h,h*.64,h)}
    shadow(c,x,y,72,14);pine(c,x,y,h)
  }
}
})();

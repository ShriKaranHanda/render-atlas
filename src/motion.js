// Illustrated studies of motion, effects and sound. All timings come from the
// player clock, so both views stay aligned while scrubbing in either direction.
(() => {
  const mint='#a6f4ca', cyan='#71d8ff', gold='#ffc277', coral='#ff866f', ink='#101722', ice='#e3eef6'
  const {sin,cos,PI,abs,pow,max,min,floor,sqrt,hypot,atan2}=Math
  const tau=2*PI, clamp=x=>min(1,max(0,x)), fract=x=>x-floor(x), rand=x=>fract(sin(83.2*x+24)*9841.31)
  const ease=x=>clamp(x)**2*(3-2*clamp(x)), mix=(x,y,u)=>x+u*(y-x)
  const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
  let g
  function paint(fill,stroke,w=1){
    if(fill){g.fillStyle=fill;g.fill()}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
  }
  function rect(x,y,w,h,fill,r=0,stroke,lw){
    g.beginPath();g.roundRect(x,y,w,h,r);paint(fill,stroke,lw)
  }
  function oval(x,y,r,fill,ry=r,stroke,lw){
    g.beginPath();g.ellipse(x,y,r,ry,0,0,tau);paint(fill,stroke,lw)
  }
  function line(pts,c,w=2,fill){
    g.beginPath(); for(const a of pts)g.lineTo(...a)
    if(fill)g.closePath()
    paint(fill,c,w)
  }
  function curve(a,b,d,c,w=2){
    g.beginPath();g.moveTo(...a);g.quadraticCurveTo(...b,...d); paint(null,c,w)
  }
  function note(text,x,y,c=ice,size=18,align='center'){
    g.textAlign=align;g.font='600 '+size+'px system-ui,sans-serif'
    g.fillStyle=c;g.fillText(text,x,y)
  }
  function gradient(v,...colors){
    colors.forEach((c,j)=>v.addColorStop(j/(colors.length-1),c));return v
  }
  const lin=(x,y,a,b,...c)=>gradient(g.createLinearGradient(x,y,a,b),...c)
  function glow(x,y,r,c){
    oval(x,y,r,gradient(g.createRadialGradient(x,y,0,x,y,r),c,c.slice(0,7)+'00'))
  }
  function light(x,y,r,c){
    glow(x,y,6*r,c+'66');oval(x,y,r,c)
  }
  function sphere(x,y,r,c=mint,s='#15495e'){
    oval(x,y,r,gradient(g.createRadialGradient(x-r*.36,y-r*.5,r*.03,x,y,r),'#ffffff',c,s,'#122231','#40707d'))
  }
  function start(ctx,h=390,tint='#28465a'){
    g=ctx;g.lineJoin=g.lineCap='round'
    rect(0,0,960,540,lin(0,0,0,540,'#0e1521','#1b2a3f','#101b29'))
    glow(480,h-90,510,tint)
    if(h>535)return
    rect(0,h,960,540-h,lin(0,h,0,540,'#07142180','#121d2d'))
    for(let j=-15;j<=15;j++)line([[480+j*48,h],[480+j*144,540]],'#aadaff12',1)
    for(let y=1;y<=140;y*=1.65)line([[0,h+y],[960,h+y]],'#9dd7ff16',1)
    for(let j=0;j<50;j++)oval(960*rand(j),rand(j+51)*h,rand(j+42)*1.8,'#b9dbf536')
  }
  function shadow(x,y,w){
    g.save();g.translate(x,y);g.scale(1,.15);glow(0,0,w,'#050814ed');g.restore()
  }
  function pad(x,y,w){
    rect(x,y,w,112,lin(x,y,x,y+112,'#416679','#1e364a','#112032'),5)
    rect(x,y,w,6,'#9ce3dd',4)
    for(let j=15;j<w-7;j+=24)line([[x+j,y+13],[x+j-5,y+20]],'#0a162492',3)
  }
  function arrows(x,y,r,c=mint){
    oval(x,y,r,null,r,c,2)
    for(let j=0;j<4;j++){
      let a=j*PI/2
      line([[x+(r-4)*cos(a),y+(r-4)*sin(a)],[x+(r+7)*cos(a),y+(r+7)*sin(a)]],c,2)
    }
  }
  // Solve the elbow or knee of a two-link chain in the plane.
  function bend([x,y],b,l,side){
    const a=atan2(b[1]-y,b[0]-x)+side*Math.acos(clamp(dist([x,y],b)/(2*l)))
    return [x+l*cos(a),y+l*sin(a)]
  }
  function limb(a,b,far,r){
    const d=dist(a,b)
    g.save();g.translate(...a);g.rotate(atan2(b[1]-a[1],b[0]-a[0]))
    rect(-r,-r,d+r*2,r*2,'#09111e',r)
    rect(3,1-r,max(d-6,2),2*r-2,far?'#485c74':lin(0,-r,0,r,'#f7ffff','#b3c5ce','#506681'),r*.6)
    rect(d*.24,2-r,d*.5,3,far?'#63768a':'#ffffffa8',2)
    oval(0,0,r*.87,ink);oval(0,0,r*.46,far?'#57778e':mint)
    g.restore()
  }
  function robot(x,y,cycle,amplitude,lean,targets={},mode=''){
    const hip=[x,y], neck=[x+lean,y-88], head=[neck[0]+4,neck[1]-29]
    const limbs=[], effort=amplitude
    for(let k of [1,-1]){
      const a=cycle+(k<0?PI:0)
      const foot=targets[k===1?'backFoot':'foot']||[x-13*k+sin(a)*effort*56,y+114-max(0,cos(a))*32*effort]
      const hand=targets[k===1?'backHand':'hand']||[neck[0]+5-27*k-sin(a)*effort*62,neck[1]+96-abs(sin(a))*effort*18]
      const shoulder=[neck[0]-8*k,neck[1]+17]
      const knee=bend(hip,foot,62,-1),elbow=bend(shoulder,hand,53,1)
      if(k===1){
        limb(shoulder,elbow,true,12);limb(elbow,hand,true,11);sphere(...hand,13,'#7893a8')
      }
      limb(hip,knee,k===1,17);limb(knee,foot,k===1,13)
      rect(foot[0]-16,foot[1]-6,46,21,k===1?'#465c74':ice,10)
      rect(foot[0]-15,foot[1]+8,45,8,ink,4)
      limbs.push([hip,knee,foot],[shoulder,elbow,hand])
    }
    limb(hip,neck,false,21)
    g.save();g.translate(...neck);g.rotate(atan2(lean,88))
    rect(-35,2,74,57,lin(-30,0,39,0,'#5c708d','#cddded','#ffffff','#7da4b6'),18,ink,3)
    rect(-11,10,43,18,ink,7);rect(-6,14,27,6,mint,3)
    g.restore()
    const [s,e,w]=limbs[3]
    limb(s,e,false,14);limb(e,w,false,12);sphere(...w,15,'#b8cdd3')
    const [hx,hy]=head
    rect(hx-39,hy-35,82,69,lin(hx-15,hy-35,hx-15,hy+36,'#ffffff','#b5ceda','#53748b'),26,ink,3)
    rect(hx-22,hy-19,71,41,lin(hx,hy-15,hx,hy+20,'#253e54','#071220'),18,'#6086a3',2)
    for(const d of [13,35])rect(hx+d-3,hy-8,7,17,mint,4)
    sphere(hx-30,hy+5,14,mint)
    if(mode==='bones'){
      for(const chain of [[hip,neck,head],...limbs]){
        line(chain,'#111724db',8);line(chain,gold,4)
        for(const p of chain)oval(...p,5,gold,5,ink,2)
      }
    }
    if(mode==='controls'){
      for(const p of [head,hip,...limbs.map(j=>j[2])])arrows(...p,25,gold)
      line([[x-55,y],[x+55,y]],gold,2)
    }
    return head
  }
  const anim=[
    ['A skeleton is a chain of joints that moves the visible model.','The golden skeleton reveals how one shoulder turn carries the elbow and wrist with it.','Surface','Show bones','Stride'],
    ['A control rig gives animators handles for posing many joints at once.','Watch the ring on the wrist guide the reach. The rig calculates the elbow bend.','Joint rotations','Rig handles','Reach'],
    ['Inverse kinematics solves joint angles backwards from a target position.','As the target rises, the wrist stays centered on it only with IK.','Fixed pose','Follow target','Target height'],
    ['Full-body IK distributes a reach across the spine, hips and limbs.','The hand alone falls short. Leaning the torso closes the gap while the feet stay planted.','Arm only','Whole body','Reach'],
    ['Foot IK places the feet on detected ground and bends the legs to fit.','The raised step swallows a rigidly animated foot. Watch the knee lift to compensate.','Flat pose','Adapt to step','Step height'],
    ['Motion matching searches recorded poses for a good fit to the current pose and intended path.','The lit pose shows the closest example from a tiny library of strides. Compare the body lean.','Fixed walk','Match stride','Desired speed'],
    ['Animation blending mixes joint poses from two or more clips.','The hard cut from rest to a long stride becomes a gradual change in arm and leg swing.','Switch clips','Blend clips','Stride'],
    ['A blend space uses inputs such as speed and direction to mix nearby animations.','The dot moves between samples. Compare the abrupt pose changes with the blended motion.','Nearest clip','Blend space','Speed'],
    ['A state machine selects a clip and changes state when a condition is met.','Follow the active state as the character starts to move and leaves the ground.','Only idle','Idle → run → jump','Jump height'],
    ['Root motion uses movement stored in the clip to move the character through the scene.','Look at the marker beneath the hips. Without root travel, the running cycle stays in place.','In place','Apply travel','Stride length'],
    ['Motion warping adjusts a recorded move to reach a particular spot.','The original dash ends short of the ring. Warping stretches its travel to match the goal.','Original dash','Warp to goal','Goal distance'],
    ['Procedural animation calculates movement from rules while the scene runs.','The feet and hips respond to a changing floor without needing a separate clip for each height.','Fixed clip','Follow terrain','Terrain relief'],
    ['Additive animation layers a change in pose over another animation.','The wave changes one arm while the walking legs continue their cycle.','Walk','Walk + wave','Wave height'],
    ['A ragdoll lets linked body parts fall under gravity and collide.','Compare a rigid fall with a tumble where the knees and elbows fold separately.','Rigid fall','Loose joints','Impulse'],
    ['Physical animation combines dynamic forces with a pull back toward an animated pose.','After a shove, a spring-like correction brings the character back upright.','Limp','Recover pose','Push strength'],
    ['Cloth simulation allows fabric points to move while keeping neighboring points connected.','The top corner stays pinned. A wave travels down the loose edge of the fabric.','Rigid sheet','Flexible cloth','Wind'],
    ['A groom defines the placement, length and direction of hair.','A few gold guide curves organize many fine fibers into locks.','Guide curves','Full groom','Curl'],
    ['Strand rendering represents hairs as separate fine curves.','Look at the rim. Individual hairs break up the solid outline and catch slivers of light.','Solid locks','Strands','Spread'],
    ['Facial animation drives coordinated movement in the eyes, brows, cheeks and mouth.','Watch the brows lift and the eyes narrow as the smile forms.','Rest','Expression','Expression strength'],
    ['A morph target stores another shape of the same mesh. A weight moves vertices toward it.','Follow each small marker along the mouth as the face slides into its smile.','Base mesh','Blend toward smile','Blend weight'],
    ['Eye shading models a colored iris under a glossy curved surface.','A bright reflection moves over the iris texture while a dark rim gives the eye depth.','Flat iris','Corneal highlight','Light position'],
    ['Skin shading combines surface reflections with light scattered beneath the skin.','A warm, soft transition replaces the hard boundary on the shadow side of the face.','Opaque surface','Scattered light','Light angle'],
    ['Secondary motion is a delayed response to a larger movement.','The antenna trails each sway and keeps swinging after the body changes direction.','Fixed antenna','Flexible antenna','Sway'],
    ['Retargeting transfers motion between skeletons with different proportions.','The smaller rig copies the larger walker’s joint angles while keeping its own limb lengths.','Original rig','Transfer motion','Stride']
  ]
  function flag(t,u,on,finished=false){
    rect(206,81,10,386,lin(206,0,216,0,'#536877',ice,'#5a6a7e'),3);sphere(211,79,10,gold)
    function p(j,k){
      const x=j/50,y=k/16,a=x*10+y*2-t*tau
      return [216+x*535+(on?u*x*29*cos(a):0),110+y*285+(on?x*(40+u*56*sin(a)+u*24*cos(7*x-PI*t)):0)]
    }
    for(let j=0;j<50;j++)for(let k=0;k<16;k++){
      let shade=on?55+27*cos(j*.2+k*.125-t*tau):64
      const color=Math.abs(k-7.5)+abs((j-24.5)*.7)<5.2||k===1||k===14?'hsl(32,90%,'+min(shade+15,92)+'%)':'hsl(165,49%,'+shade+'%)'
      line([p(j,k),p(j+1,k),p(j+1,k+1),p(j,k+1)],color,.9,color)
      if(!finished&&j%4===0)line([p(j,k),p(j,k+1)],'#13243242',1)
      if(!finished&&k%2===0)line([p(j,k),p(j+1,k)],'#13243242',1)
    }
  }
  function hair(i,on,t,u){
    oval(480,276,127,'#1a1822',169)
    for(let n=0;n<14;n++){
      const x=(n-6.5)*19,base=116+x*x*.005,k=i===16&&!on
      for(let j=0;j<(on?30:1);j++){
        const r=n*99+j,v=on?(rand(r)-.5)*(6+u*76):0
        const a=x+v, wave=sin(t*PI+n*.6)*15
        g.beginPath();g.moveTo(480+a*.46,base)
        g.bezierCurveTo(485+a*1.45+u*54,base+86,480+a*.77-u*45,333,480+a*1.5+wave+45*u,451+rand(r+16)*35)
        paint(null,k?gold:lin(0,base,0,482,'#221621','#aa5935','#ffdb8b','#633027',on&&j%3?'#da754a':'#57271a'),on?rand(r*2)*2+.55:k?3:36)
        if(k)oval(480+a*.46,base,4,ice)
      }
    }
  }
  function face(i,on,t,u,finished=false){
    const eye=i===20, skin=i===21, a=t*PI
    if(eye){
      oval(480,279,237,'#492f33',137)
      oval(480,282,223,on?lin(0,158,0,390,'#745b65','#f0f2eb','#b6b9be'):'#e1e6e6',121)
      oval(480,282,112,on?'#0c2633':'#3a9b9b')
      if(on)for(let n=0;n<330;n++){
        const b=n*2.4,r=92+rand(n)*14
        line([[480+44*cos(b),282+44*sin(b)],[480+r*cos(b),282+r*sin(b)]],['#3e8e8e','#338988','#8bc6ae','#385573','#cabc7b'][n%5],2)
      }
      oval(480,282,47,'#051423')
      if(on){
        const x=414+u*122+sin(a)*42
        glow(x,223,77,'#dcfbff96');rect(x-17,205,36,32,'#ffffffef',7);oval(x+34,211,6,ice)
        curve([409,351],[475,418],[558,350],'#ccffff65',6)
      }
      return
    }
    const smile=on?(i===18||i===19?(1-cos(a))*.5*u:0):0
    const cut=clamp(.25+.46*u+.18*sin(a))
    const fill=skin?g.createLinearGradient(310,225,650,320):'#e5a075'
    if(skin){
      fill.addColorStop(max(0,cut-(on?.33:.015)),'#ffc990'); fill.addColorStop(cut,on?'#da735e':'#d49b71')
      fill.addColorStop(min(1,cut+(on?.33:.015)),on?'#774451':'#443239');fill.addColorStop(1,on?'#71404e':'#443239')
    }
    rect(420,385,120,145,'#ad644d',35)
    for(let x of [318,642])oval(x,295,26,skin?fill:'#bb654d',50)
    oval(480,260,165,skin?fill:lin(0,124,0,465,'#c77655','#f8bd87','#df895d'),202)
    if(skin&&on){glow(366+u*90,194,89,'#fff4d771');glow(450,300,35,'#fffaf586')}
    for(let sign of [-1,1]){
      const x=480+sign*73,y=229-smile*24
      curve([x-42,y],[x,y-30],[x+42,y+sign*6],'#492933',12)
      oval(x,266,21,ink,27-smile*22)
      oval(x-5,259+smile*6,6,ice,6-smile*4)
      glow(x+sign*17,318-smile*12,44,'#fb6a5baa')
    }
    curve([470,299],[447,332],[491,322],'#9a483e',5)
    curve([410,366-smile*27],[480,370+57*smile],[550,366-smile*27],'#692d32',12)
    if(i===19&&!finished){
      for(let j=0;j<=10;j++){
        const k=j/10
        oval(410+140*k,366-smile*27+2*k*(1-k)*(4+84*smile),5,mint,5,ink,2)
      }
    }
  }
  function characters(ctx,i,on,t,u,backdrop){
    if(backdrop)backdrop()
    else start(ctx, i>14&&i<22?550:402)
    if(i===15)return flag(t,u,on)
    if(i===16||i===17)return hair(i,on,t,u)
    if(i>=18&&i<=21)return face(i,on,t,u)
    const p=t%4,a=t*tau,steps=24+u*32
    let x=480,y=310,amp=0,lean=0,targets={},mode='',phase=a
    if(i<2){amp=.35+u*.62;mode=on?(i?'controls':'bones'):'';if(i&&on)targets.hand=[550+50*u,235+55*cos(a/2)]}
    if(i===2||i===3){
      let hand=i===2?[539+20*sin(a/2),268-u*91+26*cos(a/2)]:[594+44*u,234+34*cos(a/2)]
      if(i===3)lean=on?hand[0]-572:0
      if(on)targets.hand=hand
      else if(i===3)targets.hand=[585,238]
      arrows(...hand,27,gold);note('Target',hand[0]+87,hand[1]+6,gold)
    }
    if(i===4||i===11){
      const h=22+u*49
      const dy=i===4?h:h*(.5+.5*sin(a/2)),d=i===4?0:h-dy
      pad(267,440-d,203);pad(473,440-dy,209)
      targets.backFoot=[430,424-(on?d:0)]
      targets.foot=[534,424-(on?dy:0)]
      if(on)y-=min(d,dy)+6
    }
    if(i===5||i===7){
      const speed=clamp(.1+.8*u+.23*sin(a/2))
      amp=i===5?(on?Math.round(speed*2)/2:.35):(on?speed:Math.round(speed*2)/2)
      lean=amp*39;x=402
      for(let n=0;n<3;n++){
        const v=n*88+630
        g.save();g.translate(v,244);g.scale(.248,.248)
        robot(0,0,a,n*.5,n*20);g.restore()
        if(i===5&&on&&n===Math.round(speed*2))rect(v-37,185,74,104,null,12,gold,2)
        note(['Idle','Walk','Run'][n],v,316,ice,16)
      }
      line([[630,343],[806,343]],'#8098a4',3);light(630+176*speed,343,7,gold)
    }
    if(i===6){amp=(on?.5-.5*cos(a/2):+(cos(a/2)<0))*(.55+.45*u);lean=amp*34}
    if(i===8){
      let state=!on||p<1||p>3?0:p<2?1:2
      amp=state?.9:0;lean=amp*19
      y-=state===2?(60+60*u)*sin(PI*p):0
      x=416
      for(let j=0;j<3;j++){
        rect(650,146+j*81,136,50,j===state?mint:ink,10,'#79889d')
        note(['Idle','Run','Jump'][j],718,178+j*81,j===state?ink:ice)
        if(j<2)line([[718,196+j*81],[718,225+j*81]],ice)
      }
    }
    if(i===9||i===10){
      const travel=i===9?steps*9:315+u*220,f=p/4
      x=235+ease(f*1.75)*(on?travel:i===9?0:248)
      amp=(.35+.6*u)*(1-ease((f-.45)*9));lean=amp*27
      oval(235+travel,442,59,null,14,gold,3)
      if(i===9){arrows(x,457,11,mint);line([[x,445],[x,310]],mint)}
    }
    if(i===12){amp=.7; if(on)targets.hand=[552+20*sin(a),214-69*u]}
    if(i===13||i===14){
      const fall=ease((p-.45)/.69), recover=i===14&&on?ease((p-1.15)/1.05):0
      const angle=fall*(1-recover)*(i===14&&on?.74:1.36)
      const loose=i===13?on:true
      const k=fall*(1-recover)
      x+=k*(41+145*u)
      y+=k*(loose?81:73)
      if(loose){
        targets.hand=[518+(x-480)+k*23,y-7+k*60]
        targets.backHand=[x-79,y-49-42*k]
        targets.foot=[x+14-k*31,y+112-14*k]
        targets.backFoot=[x-14-38*k,y+110-43*k]
      }
      shadow(x,444,190)
      g.save();g.translate(x,y);g.rotate(angle);g.translate(-x,-y);robot(x,y,a,0,0,targets);g.restore()
      if(p<1.15)sphere(220+ease(p/.55)*195,261,24,coral,'#973740')
      return
    }
    if(i===22){lean=sin(a/2)*60*u; x+=sin(a/2)*64*u}
    if(i===23){
      x=350;amp=.42+.58*u
      if(on){
        g.save();g.translate(647,353);g.scale(.71,.71)
        robot(0,0,phase,amp,0,{},'bones');g.restore()
      }
      mode='bones'
    }
    shadow(x,445,146)
    const [hx,hy]=robot(x,y,phase,amp,lean,targets,mode)
    if(i===22){
      const tip=[hx+22+(on?u*72*sin(a/2-1.34):0),hy-76]
      curve([hx,hy-31],[hx,hy-67],tip,ice,4);light(...tip,8,gold)
    }
  }
  Atlas.add(11,anim,characters)

  const fx=[
    ['A particle system emits many small objects and updates their movement, color and lifetime.','One emitter gives rise to a whole fountain. Follow a spark as it shrinks and fades.','Source','Emitted sparks','Spread'],
    ['GPU particles run many updates in parallel on a graphics processor.','The denser plume illustrates a larger workload. Actual speed depends on the hardware.','80 sparks','1,600 sparks','Spread'],
    ['A modular effect can chain emitters using events such as collisions.','The primary drops trigger a second spray of sparks on contact with the floor.','Single emitter','Collision events','Spread'],
    ['A flipbook plays successive squares of an image sheet as an animation on a surface.','One tile at a time lights up in the sheet. Its image becomes the larger puff.','Still frame','Play tiles','Puff size'],
    ['Soft particles fade near opaque surfaces using the distance between two depths.','Watch the straight seam where mist meets the ledge soften into a gradual fade.','Hard cut','Depth fade','Fade width'],
    ['A fluid simulation evolves a flow field as neighboring regions push on one another.','Streamlines illustrate how flow bends around the obstruction and curls in its wake.','Straight flow','Flow around rock','Wake'],
    ['Fire and smoke simulations move heat, fuel and soot through rising air.','A hot core cools to orange and then dark smoke. The plume curls as it rises.','Straight plume','Rising vortices','Turbulence'],
    ['Destruction changes a solid object into movable pieces after a force or impact.','The first wall remains intact. In the other view the blocks separate and fall.','Intact wall','Break apart','Impulse'],
    ['Fracture divides a mesh into smaller pieces along break lines.','Look at the angled surfaces along each cut as the pieces separate.','Solid slab','Exploded pieces','Separation'],
    ['Rigid bodies move and rotate under forces and collisions while keeping their shape.','The box bounces off the floor and settles instead of passing through it.','Gravity only','Collision','Bounce'],
    ['Vehicle physics models wheels, tire contact and suspension forces.','Compare the axle movement with the chassis over bumps. A suspension softens each jolt.','Rigid chassis','Suspension','Bump height'],
    ['Soft bodies deform under force and can spring back toward their original shape.','The ball flattens against the floor and wobbles as it rebounds.','Rigid body','Soft body','Elasticity'],
    ['Debris is the small loose material thrown off by a larger event.','Small chips spread outward from the landing point and settle across the floor.','Landing','Flying chips','Impulse'],
    ['Impact effects mark a collision with cues like flashes, sparks and expanding rings.','Look for the precise moment the sphere touches down and a ring bursts outward.','Contact','Flash + ring','Burst radius'],
    ['A screen-space effect works with the image seen by the camera.','The scan tint crosses objects and background together. It stays fixed to the display as the scene pans.','Scene','Screen overlay','Scan width']
  ]
  function sparks(x,y,count,q,u,kind=0){
    for(let j=0;j<count;j++){
      let a=rand(j)*tau,speed=rand(j+100)*(.35+u)*300
      const dx=cos(a)*q*speed,dy=sin(a)*q*speed*.63-265*q+510*q*q
      let px=x+dx,py=y+min(0,dy)
      g.save();g.globalAlpha=clamp(3-3*q)
      if(kind){
        g.translate(px,py);g.rotate(a+q*11);rect(-4,-6,6+rand(j)*7,11,rand(j*7)>.5?'#8aa6b4':'#475864',2,ink)
      }else if(dy<0){
        line([[px,py],[px-.04*speed*cos(a),py+.04*(265-sin(a)*speed*.63-1020*q)]],j%2?gold:coral,2)
        oval(px,py,1.8,ice)
      }
      g.restore()
    }
  }
  function puff(x,y,r,p){
    for(let j=0;j<14;j++){
      const a=j*tau/14,d=r*p*(.42+rand(j)*.5)
      glow(x+cos(a)*d,y+sin(a)*d,r*(.28+p*.33),p<.4?'#ffae48db':'#d99f846e')
    }
    glow(x,y,r*.67,'#ffe396a8')
  }
  function physics(ctx,i,on,t,u,backdrop){
    if(backdrop)backdrop()
    else start(ctx,401,i===6?'#462533':'#28465a')
    const q=t%2/2,f=t%3,a=t*PI
    if(i<3){
      const count=i===1?(on?1600:80):i===2?26:on?184:0
      shadow(480,450,200)
      for(let j=0;j<count;j++){
        let phase=fract(t*.5+rand(j)), d=(rand(j+300)-.5)*(174+485*u)
        let x=480+d*phase,y=411-(980+rand(j+17)*380)*phase*(1-phase)
        if(i===2&&on&&phase<.22)sparks(480+d,413,19,phase*2.8,u*.36)
        const c=i===2?cyan:j%5===0?gold:mint
        g.save();g.globalAlpha=i===2?1:clamp(3-3*phase)
        if(i===1)oval(x,y,1.2+rand(j+1)*1.7,c)
        else light(x,y,1+(1-phase)*3,c)
        g.restore()
      }
      oval(480,430,57,'#0f1923',18,cyan,2)
      oval(480,412,57,'#294962',18,ice,2)
      oval(480,412,35,mint,11);glow(480,396,94,'#8fffc77e')
    }else if(i===3){
      const index=on?floor(q*16):2
      for(let j=0;j<16;j++){
        const x=145+(j%4)*79,y=121+floor(j/4)*79
        rect(x,y,73,73,ink,6,index===j?mint:'#567085',index===j?3:1)
        puff(x+36,y+36,16+8*u,j/16)
      }
      puff(681,276,95+u*72,index/16)
    }else if(i===4){
      pad(189,336,582);g.save()
      g.beginPath();g.rect(0,0,960,336);g.clip()
      for(let j=0;j<64;j++){
        let x=478+370*(rand(j)-.5)+32*sin(a+rand(j+5)*tau)
        glow(x,302+100*(rand(j+200)-.5),55+76*rand(j+36),'#b9e0f432')
      }
      if(on){
        const k=30+112*u
        rect(0,336-k,960,k,lin(0,336-k,0,336,'#1c2b4000','#1c2b40'))
      }
      g.restore()
    }else if(i===5){
      function stream(x,j){
        const k=x-412,z=j*18+8
        const b=on?Math.sign(z)*max(0,111-abs(z)*.62)*Math.exp(-(k*k)/12000):0
        return 267+z+b+(on?ease((k-95)/122)*(1-abs(z)/185)*u*61*sin(k*.03-a):0)
      }
      for(let j=-10;j<10;j++){
        const pts=[]
        for(let x=0;x<=960;x+=5)pts.push([x,stream(x,j)])
        line(pts,'#77d3fa53')
        for(let p=0;p<9;p++){
          const x=960*fract(rand(j*20+p)+t/4)
          line([[x-18,stream(x-18,j)],[x,stream(x,j)]],p===4?mint:cyan,3)
        }
      }
      sphere(412,267,94,'#7794a7','#243745')
    }else if(i===6){
      shadow(480,433,180)
      for(let n=130;n>0;n--){
        const v=fract(t*.5+n/130)
        const x=480+(rand(n)-.5)*75+(on?(28+u*76)*v*sin(v*10-a)+cos(v*11+rand(n)*tau)*u*53:0)
        const r=23+v*62
        g.save();g.globalAlpha=clamp(3.8-4*v)
        glow(x,426-v*370,r,v>.47?'#71738183':v>.27?'#ed522480':'#ffaf339f')
        g.restore()
      }
      glow(480,403,118,'#ff8d26af');glow(480,395,62,'#fff9cb')
      for(let j=0;j<30;j++){
        const y=fract(t+rand(j))
        oval(480+(rand(j+11)-.5)*224*y,428-295*y,3-2*y,gold)
      }
    }else if(i===7){
      const p=clamp((f-1)*.8)
      shadow(480,445,370)
      for(let j=0;j<35;j++){
        const dx=(j%7-3)*65,dy=floor(j/7)*61
        const x=480+dx+(on?(dx+rand(j)*56)*p*(.7+u):0)
        const y=on?min(403+36*rand(j),166+dy-(100+rand(j)*320)*p+780*p*p):166+dy
        g.save();g.translate(x,y);if(on)g.rotate((rand(j)-.5)*p*13)
        rect(-31,-29,62,58,lin(0,-29,0,30,'#829bb1','#425874'),5,'#1c2636',2)
        rect(-27,-26,54,5,'#b2c3c6',3);g.restore()
      }
      sphere(56+min(1,f)*346,288+min(126,p*p*650),35,gold,'#a54229')
    }else if(i===8){
      const d=on?(10+48*u)*(.75+.25*sin(a)):0
      const corners=[[-225,-150],[0,-150],[225,-150],[225,0],[225,150],[0,150],[-225,150],[-225,0]]
      for(let j=0;j<8;j++){
        const pts=[corners[j],corners[(j+1)%8],[-30,-14]]
        const dx=(pts[0][0]+pts[1][0])/2,dy=(pts[0][1]+pts[1][1])/2
        g.save();g.translate(480+d*dx/200,268+d*dy/150)
        line(pts,'#2a5668',2,'#2a5668');g.translate(-12,-12)
        const fill=on?lin(0,-150,0,150,j%2?'#b9e1e2':'#a4cbcb','#507587'):'#8eb6c9'
        line(pts,on?ice:fill,1.2,fill);g.restore()
      }
    }else if(i===10){
      const floorY=x=>368+(13+31*u)*sin(x*.025-a*2)
      let base=[]
      for(let x=0;x<=960;x+=4)base.push([x,floorY(x)])
      line([...base,[960,540],[0,540]],'#345568',2,'#163347');line(base,mint,4)
      let front=floorY(608)-48,rear=floorY(352)-48
      let height=on?310:(front+rear)/2-10
      for(const [x,y] of [[352,rear],[608,front]]){
        line([[x,height-78],[x,y]],gold,11)
        oval(x,y,49,ink,49,'#52667c',4);sphere(x,y,27,'#c5eeea')
      }
      g.save();g.translate(480,height);g.rotate(atan2(front-rear,256)*(on?.17:1))
      line([[-148,-34],[-85,-124],[36,-124],[105,-35]],'#092335',9,'#64acbc')
      rect(-186,-65,372,62,lin(0,-65,0,-4,'#edfcff','#82a4ae'),16,ink,4)
      rect(-23,-124,9,60,ink);rect(143,-54,38,14,gold,6);rect(-185,-53,20,14,coral,4);g.restore()
    }else if(i===14){
      for(let n=-2;n<3;n++){
        const x=480+n*187+94*sin(a/2)
        shadow(x,434,122);sphere(x,355-n*n*21,76,n%2?gold:mint)
      }
      if(on){
        let y=260+(u+.1)*102
        rect(0,260,960,y-260,'#37eabc59')
        line([[0,260],[960,260]],mint,3)
        for(let j=261;j<y;j+=5)line([[0,j],[960,j]],'#e8fff738',1)
      }
    }else{
      let d=f-.83, bounce=max(0,1-abs(2*d-1))
      let y=d<=0?140+234*(f/.83)**2:374-(.35+.65*u)*153*(bounce*(2-bounce))
      if(!on&&i===9)y=140+234*(f/.83)**2
      let sy=i===11&&on?1-(.12+.35*u)*(d<0?Math.exp(35*d):Math.exp(-5*d)*cos(22*d)):1
      shadow(480,438,150)
      g.save();g.translate(480,y+(1-sy)*58);g.scale(1/sqrt(sy),sy)
      if(i===9){
        g.rotate(.6*max(0,1-f/.83))
        rect(-57,-57,114,114,lin(-54,-54,54,54,ice,mint,'#27838f'),12,ink,4)
        rect(-37,-37,74,74,null,6,'#275c67',4)
      }else sphere(0,0,58)
      g.restore()
      if(on&&i>=12&&d>0&&d<1){
        sparks(480,434,74,d,u,i===12)
        if(i===13){
          glow(480,427,240*(1-d),'#ffdb817f')
          g.save();g.globalAlpha=(1-d)**2
          oval(480,435,d*(210+230*u),null,d*66,gold,6);g.restore()
        }
      }
    }
  }
  Atlas.add(12,fx,physics)

  const feel=[
    ['Hit stop holds the simulation for a few frames at the moment of contact.','The ball briefly freezes at the crystal. The delay emphasizes the instant they touch.','Keep moving','Pause on contact','Pause duration'],
    ['Screen shake moves the camera briefly to communicate force.','Watch the whole platform shake on impact, then settle as the oscillation fades.','Steady view','Kick on impact','Shake strength'],
    ['Camera lag smooths changes in position by following a target over time.','The ball stays centered in the rigid view. The smooth camera trails it during reversals.','Locked camera','Smooth follow','Lag'],
    ['Camera look-ahead shifts framing toward the direction of travel.','Look at the gap between the ball and the center tick. Moving the ball back reveals more of the route ahead.','Centered','Look ahead','Offset'],
    ['Coyote time lets a character jump for a short interval after leaving a ledge.','The same late press misses in one view and launches the ball in the other. Increase the delay to miss both.','Strict jump','Grace period','Input delay'],
    ['An input buffer remembers a recent action until it becomes possible.','The jump button flashes before landing. A buffered jump happens on the first grounded frame.','Discard early press','Remember press','How early'],
    ['Canceling lets a new action interrupt a move before its recovery animation ends.','A dash cuts short the landing recovery. Compare when the ball starts moving again.','Finish recovery','Cancel into dash','Recovery time'],
    ['Juice combines small sensory responses to make an action feel satisfying.','The same pickup gets sparks, a pop of light and a floating score.','Plain pickup','Layered feedback','Burst size'],
    ['Haptics use physical feedback such as controller vibrations to communicate events.','The trace shows the rumble pulse after landing. This example only visualizes the vibration.','Silent motor','Rumble signal','Rumble strength'],
    ['Responsive controls reduce the delay between a command and its visible result.','Compare the rising ball with the button flash at the bottom. Added delay makes them feel disconnected.','Delayed input','Immediate input','Added delay'],
    ['Easing curves specify how far something moves at each point in time.','The ball covers equal distances each beat in one view. In the other it slows near the ends.','Linear','Ease in and out','Curve strength'],
    ['Squash and stretch exaggerate force by changing the shape while preserving apparent volume.','Watch the ball elongate in flight and spread wide against the ground.','Round','Deform','Deformation'],
    ['Anticipation prepares the viewer for an action by signaling it just before it starts.','The ball leans back and compresses before it springs across the gap.','Instant dash','Wind up','Wind-up depth'],
    ['Follow-through lets attached parts keep moving after the main object stops.','The ribbon swings forward and settles after the ball brakes.','Rigid ribbon','Overrun','Flexibility']
  ]
  function game(ctx,i,on,t,u,backdrop){
    g=ctx;g.save()
    rect(0,0,960,540,'#0e1521')
    const p=t%3,d=p-1.2,k=u*.8+.2,hit=i===0||i===1||i===7
    let x=480,y=360,scale=1,cam=0,press=null,passed=false
    if(hit){
      const hold=i===0&&on?.48*k:0
      x=180+250*(p-max(0,min(hold,d)))
      if(i===1&&on&&d>0)g.translate(34*k*sin(81*d)*Math.exp(-5*d),24*k*cos(65*d)*Math.exp(-7*d))
      passed=d>hold
    }
    if(i===2||i===3){
      x=480-396*cos(t*tau/3)
      cam=on?i===2?396*cos(t*tau/3-k*.62):480-x-k*182*sin(t*tau/3):480-x
    }
    if(i===4){
      const dt=u*.4+.04
      press=d-dt;x=174+255*p
      y+=on&&dt<.32&&press>0?min(0,440*press*(press-1.23)+340*dt*dt):340*max(0,d)**2
    }
    if(i===5||i===6||i===8||i===9||i===11){
      const delay=i===9&&!on?.5*k:0
      const b=i===9?d-delay:d
      if(i!==9)y-=242*(1-(p/1.2)**2)*+(d<0)
      if(i===5)press=d+.04+.29*u
      if(i===9)press=d
      if(i===9||i===11||i===5&&on&&u<.74)y+=min(0,520*b*(b-1.22))*+(b>0)
      if(i===6){press=d+.04;x=382+400*ease((d-(on?0:.18+.69*u))/.66)}
      if(i===11&&on)scale=1+k*(.28*sin(PI*clamp(abs(d)/1.22))-.47*Math.exp(-19*abs(d)))
    }
    if(i===10){
      const f=abs(1-t%4/2)
      x=162+636*(on?mix(f,ease(f),k):f)
    }
    if(i>=12){
      x=170+500*ease(d/.64)
      if(i===12){
        const pull=on&&d<0?k*ease((d+.48)/.43):0
        x-=78*pull*(1-ease((d+.12)/.12));scale-=.5*pull*(1-ease((d+.15)/.15))
        y-=147*sin(PI*clamp(d/.64))
      }
    }
    if(backdrop)backdrop(cam)
    else start(ctx,455,'#263c57')
    g.translate(cam,0)
    if(!backdrop)for(let l=-4;l<=11;l++){
      const z=l*142,top=100+rand(l)*230
      rect(z,top,113,410-top,'#2b425a',8)
      for(let n=top+13;n<380;n+=27){
        rect(z+12,n,16,10,'#456882',3);rect(z+39,n,16,10,'#203953',3)
      }
    }
    if(!backdrop){
      if(i===4){pad(-60,398,507);pad(656,398,420)}
      else pad(-710,398,2400)
    }
    if(hit&&!passed){
      glow(536,361,78,'#f8c37291')
      line([[536,333],[556,357],[536,384],[516,357]],ice,2,gold)
      line([[536,333],[536,384],[516,357]],null,0,'#de7448')
    }
    if(i===7&&on&&passed&&d<1){
      sparks(536,355,44,d*.77,k)
      glow(536,355,120*(1-d),'#ffdb9399')
      note('+100',536,298-98*d,gold,33)
    }
    if(!backdrop&&(i===8||i===10)){
      rect(267,94,426,148,'#0a1220cb',15,'#587487')
      const pts=[]
      for(let j=0;j<=360;j++){
        const f=j/360,b=f*3-1.2
        const signal=on&&b>0?k*cos(b*76)*Math.exp(-3.2*b):0
        pts.push([300+j,i===8?169+57*signal:218-101*(on?mix(f,ease(f),k):f)])
      }
      line(pts,mint,3)
      const marker=i===8?p*120:360*abs(1-t%4/2)
      light(...pts[floor(marker)],6,gold)
    }
    if(i===13){
      const s=max(0,d-.64),end=on&&d>.64?1.38*k*Math.exp(-2.88*s)*sin(10*s):0
      const pts=[]
      for(let j=0;j<=25;j++){
        const m=j/25
        pts.push([x-8-m*127*cos(end*2),y-9-(30+end*94)*m+7*sin(m*9)])
      }
      line(pts,coral,14);line(pts,gold,5)
    }
    if(y<=366)shadow(x,400,99)
    g.save();g.translate(x,y+38-38*scale);g.scale(1/scale,scale)
    sphere(0,0,38,mint)
    for(const n of [3,20])rect(n,-12,6,15,ink,3)
    g.restore()
    if(press!==null){
      const down=press>=0&&press<.27
      rect(363,447,234,41,down?gold:ink,12,down?ice:'#67869b',2)
      note((i===6?'Dash':'Jump')+(down?' pressed':''),480,474,down?ink:ice,19)
    }
    g.restore()
    if(!backdrop&&(i===2||i===3))line([[467,276],[480,291],[493,276]],gold,4)
  }
  Atlas.add(13,feel,game)

  const sound=[
    ['Spatial audio places a sound source in relation to a listener.','Try headphones. The same pulses move between ears as the source travels from side to side.','Mono','Stereo pan','Width'],
    ['A head-related transfer function models how the head and ears filter sound arriving from each direction.','Use headphones. Listen for changes in tone and direction as the source circles behind you.','Centered','Binaural HRTF','Orbit radius'],
    ['Obstacles block part of a sound path. High frequencies often become quieter first.','Listen for the crisp buzz becoming quieter and duller behind the barrier.','Open path','Behind wall','Wall thickness'],
    ['A reverb zone applies reflections and decay associated with a location.','The ringing pulses move from open air into a simulated hall halfway through the clip.','Open air','Enter hall','Decay time'],
    ['Convolution reverb filters a sound through a recorded or synthesized impulse response.','Each short chime acquires a tail from a synthetic room response. Look for the fading spikes.','Dry chime','Room response','Tail length'],
    ['Ambisonics represents a sound field with directional channels that can be rotated and decoded for playback.','A first-order example combines a common signal W with horizontal components X and Y. Listen to the stereo image turn.','Fixed field','Rotate field','Rotation'],
    ['Procedural audio generates sound from rules and parameters.','The second sequence varies the pitch of each synthesized ping.','One note','Generated pattern','Pitch range'],
    ['Adaptive music changes its arrangement in response to events.','As the scene intensifies halfway through, a bass pulse joins the melody.','Melody','Add rhythm','Bass level'],
    ['Dynamic mixing adjusts the levels of sounds as their importance changes.','The backing tone ducks around the two high cues, making space for them.','Constant bed','Ducked bed','Ducking'],
    ['Footstep surface detection selects a sound based on the ground under the foot.','Halfway across the path, low wooden knocks switch to gritty crunches.','Same sound','Wood to gravel','Gravel texture'],
    ['The Doppler effect changes the pitch you hear when distance to the source changes rapidly.','The passing tone rises above its normal pitch on approach and drops below it as the source recedes.','Fixed pitch','Passing source','Speed'],
    ['An ambient soundscape layers environmental sounds to establish a sense of place.','Listen for scattered bird calls above a continuous bed of filtered wind.','Wind','Wind + birds','Bird level']
  ]
  function audioDiagram(ctx,i,on,t,u){
    start(ctx,550)
    const f=t%4/4,a=f*tau,k=.25+u*.75
    if(i===3||i===4){
      const length=(.4+u*1.26)*(i===4?1:.53)
      for(let j=0;j<4;j++){
        const x=150+j*184
        const wet=on&&(i===4||j>=2)
        rect(x-15,147,176,253,wet?'#345064':'#172637',13,'#5b7788')
        line([[x,271],[x+147,271]],'#658498')
        for(let n=0;n<72;n++){
          const amp=n===0?90:wet?rand(n)*80*Math.exp(-n/(28*length)):0
          line([[x+n*2,271-amp],[x+n*2,271+amp]],n?mint:gold,2)
        }
        note(wet?'Reflections':'Dry',x+73,434)
      }
      line([[135+736*f,126],[135+736*f,394]],gold,2)
    }else if(i===6||i===7||i===8||i===11){
      const base=i===6?265:348
      rect(124,129,712,284,'#0c1929',16,'#4b6879')
      for(let j=0;j<16;j++){
        const x=147+j*42
        line([[x,147],[x,395]],'#244456',1)
        if(i===6||i===7){
          const h=i===6?on?rand(j)*155*k:0:[0,45,84,45,61,89,119,89][j%8]
          rect(x,base-h-(i===7?51:0),37,19,mint,6)
          if(i===7&&on&&j>=8)rect(x,369-k*24,30,24*k,gold,5)
        }
      }
      if(i===8||i===11){
        const pts=[]
        for(let j=0;j<672;j++){
          const z=j/672*4,r=z%2
          const duck=i===8&&on&&r>.83&&r<1.43?1-u*.88:1
          pts.push([147+j,320+duck*(i===8?41*sin(z*61):rand(j)*74-37)])
        }
        line(pts,cyan,2)
        if(i===8)for(let x of [315,651])rect(x,193,58,25,gold,9)
        if(i===11&&on)for(let j=0;j<8;j++){
          const x=147+84*j,y=258-rand(j)*69
          curve([x,y],[x+24,y-71*k],[x+47,y-9],gold,5)
        }
      }
      line([[147+672*f,123],[147+672*f,422]],ice,2)
      note(i===6?'Pitch':i===7?'Melody  /  rhythm':i===8?'Cue  /  background':'Birds  /  wind',480,462)
    }else if(i===9){
      for(let j=0;j<8;j++){
        const x=131+88*j
        rect(x,161,83,221,lin(x,161,x+79,161,'#b97e5d','#815343'),6)
        if(j>=4)for(let n=0;n<122;n++)oval(x+9+66*rand(n+j*4),172+199*rand(n*2),5+rand(n*4)*6,n%2?'#667681':'#899298',5)
        g.save();g.translate(x+42,254+(j%2)*43);g.rotate(j%2?.14:-.14)
        const c=floor(f*8)===j?ice:j>floor(f*8)?'#11172275':mint
        oval(9,0,26,c,19);rect(-30,-13,18,26,c,6);g.restore()
      }
      note('Wood',305,428);note('Gravel',656,428)
      for(let j=0;j<8;j++){
        const x=138+88*j, gritty=on&&j>=4
        for(let n=0;n<25;n++){
          const h=gritty?(2+rand(j*28+n)*24*k):18*Math.exp(-n/7)*abs(cos(n*.6))
          line([[x+n*3,120-h],[x+n*3,120+h]],gritty?gold:mint,2)
        }
      }
    }else{
      const px=480,py=280,r=95+u*85
      for(let j=1;j<=4;j++)oval(px,py,49*j,null,49*j,'#7395a855')
      let x=480+sin(a)*283*k,y=151
      if(i===1||i===5){
        const phase=i===5?on?a*k:0:a
        x=480+sin(phase)*r;y=py-cos(phase)*r
      }
      if(i===2)x=737,y=275
      if(i===10)x=116+728*f,y=178
      const pos=on||i===10||i===2
      if(!pos)x=480,y=121
      if(i===5){
        line([[219,py],[746,py]],cyan)
        line([[480,73],[480,490]],gold)
        note('Y',772,py+7,cyan);note('X',505,93,gold);note('W',524,378)
      }
      const center=i===2?234:px
      line([[center,py],[x,y]],'#b2d4dd73',2)
      for(let j=0;j<5;j++){
        let m=fract(f*4+j/5)
        const w=i===10&&on?38*m*k:0
        g.save();g.globalAlpha=1-m
        oval(x-w,y,24+m*91,null,24+m*91,gold,3)
        g.restore()
      }
      if(i===2&&on)rect(445-u*29,105,70+58*u,341,lin(402,0,554,0,'#7c8596','#444c5b'),7,ice)
      sphere(x,y,21,gold,'#975833')
      oval(center,py,40,'#c3d8e7',48,ink,3)
      rect(center-51,py-14,15,34,mint,7);rect(center+36,py-14,15,34,mint,7)
      curve([center-46,py],[center,py-85],[center+46,py],ink,8)
      line([[center-9,py-56],[center,py-70],[center+9,py-56]],null,0,mint)
      note('L',center-70,py+6,mint);note('R',center+70,py+6,mint)
    }
  }
  Atlas.add(14,sound,audioDiagram)
  // The applied scenes use the same character art and motion timing as the close-ups.
  Atlas.motionArt={
    bind(ctx){g=ctx;g.lineCap=g.lineJoin='round'},
    robot,shadow,face,hair,flag,characters,physics,game,sparks,puff,sphere
  }
  // Synthesize short, local examples only after an explicit playback request.
  let audio
  window.playExample=(i,on,u)=>{
    const ac=audio||(audio=new AudioContext())
    ac.resume()
    const now=ac.currentTime+.025,k=.25+.75*u
    const gain=ac.createGain()
    gain.connect(ac.destination)
    gain.gain.setValueAtTime(.32,now)
    gain.gain.setValueAtTime(.32,now+3.87)
    gain.gain.linearRampToValueAtTime(0,now+4)
    const sources=[]
    const route=(node,dest)=>{node.connect(dest);return node}
    function emit(source,dest,t,d,v,fade=.008){
      const env=route(ac.createGain(),dest),a=now+t
      env.gain.setValueAtTime(0,a);env.gain.linearRampToValueAtTime(v,a+fade)
      env.gain.exponentialRampToValueAtTime(.001,a+d)
      source.connect(env);source.start(a);source.stop(a+d+.02);sources.push(source)
    }
    function tone(t,h,d=.23,v=.4,type='sine',dest=gain,end=h){
      const osc=ac.createOscillator();osc.type=type
      osc.frequency.setValueAtTime(h,now+t)
      if(end!==h)osc.frequency.exponentialRampToValueAtTime(end,now+t+d)
      emit(osc,dest,t,d,v)
    }
    function noise(d,decay=0){
      const buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*d),ac.sampleRate)
      const arr=buf.getChannelData(0)
      let seed=151
      for(let n=0;n<arr.length;n++){
        seed=seed*16807%2147483647
        arr[n]=(seed/1073741824-1)*pow(1-n/arr.length,decay)
      }
      return buf
    }
    function lowpass(freq,dest){
      const f=route(ac.createBiquadFilter(),dest);f.frequency.value=freq;return f
    }
    function stereo(pan){
      const s=route(ac.createStereoPanner(),gain);s.pan.value=pan;return s
    }
    if(i===0||i===1){
      const out=on?route(i?ac.createPanner():ac.createStereoPanner(),gain):gain
      if(on&&i){out.panningModel='HRTF';out.rolloffFactor=.28}
      if(on)for(let n=0;n<=64;n++){
        const a=n*tau/64,t=now+n/16
        if(i===0)out.pan.linearRampToValueAtTime(k*sin(a),t)
        else{
          out.positionX.linearRampToValueAtTime((1+u)*sin(a),t)
          out.positionZ.linearRampToValueAtTime(-(1+u)*cos(a),t)
        }
      }
      for(let j=0;j<24;j++)tone(j/6,280,.17,.31,'sawtooth',out,370)
    }else if(i===2){
      const out=on?lowpass(940-730*u,gain):gain
      for(let j=0;j<8;j++)tone(j/2,255,.44,on?.22:.34,'sawtooth',out,205)
    }else if(i===3||i===4){
      const input=route(ac.createGain(),gain)
      if(on){
        const wet=route(ac.createGain(),gain);wet.gain.value=1.4
        const room=route(ac.createConvolver(),wet)
        room.buffer=noise(.4+1.26*u,2.2);input.connect(room)
      }
      for(let j=0;j<4;j++){
        const out=i===3&&j<2?gain:input
        for(let m=1;m<=4;m++)tone(j,440*m,.23,.55/m,'sine',out)
      }
    }else if(i===5){
      // Basic horizontal first-order encoder and two virtual cardioid speakers.
      for(let j=0;j<24;j++){
        const angle=on?tau*j*k/24:0
        const w=Math.SQRT1_2,x=cos(angle),y=sin(angle)
        for(let side of [-1,1]){
          const v=.23*(w*Math.SQRT1_2+.5*(x*.5+side*y*Math.sqrt(.75)))
          tone(j/6,j%2?550:330,.27,v,'triangle',stereo(side))
        }
      }
    }else if(i===6||i===7){
      for(let j=0;j<16;j++){
        const h=i===6?on?300+rand(j)*590*k:350:[330,392,494,392,440,494,660,494][j%8]
        tone(j/4,h,.35,.4,'triangle')
        if(i===7&&on&&j>=8)tone(j/4,j%2?164:110,.34,.65*k,'triangle',gain,75)
      }
    }else if(i===8){
      const bed=route(ac.createGain(),gain)
      for(let n=0;n<16;n++)tone(n/4,220,.48,.35,'triangle',bed)
      for(let j of [1,3]){
        if(on){
          bed.gain.setValueAtTime(1,now+j-.17)
          bed.gain.linearRampToValueAtTime(1-.95*u,now+j-.04)
          bed.gain.setValueAtTime(1-.95*u,now+j+.29)
          bed.gain.linearRampToValueAtTime(1,now+j+.55)
        }
        tone(j,790,.43,.23);tone(j+.11,960,.35,.2)
      }
    }else if(i===9){
      for(let j=0;j<8;j++){
        const out=stereo(j%2?.31:-.31)
        tone(j/2,158,.16,.59,'triangle',out,72)
        if(on&&j>=4)for(let m=0;m<10;m++){
          const src=ac.createBufferSource();src.buffer=noise(.075)
          emit(src,lowpass(930+u*4910,out),j/2+rand(m+j)*.12,.067,.33)
        }else tone(j/2,368,.17,.24,'sine',out,322)
      }
    }else if(i===10){
      const osc=ac.createOscillator(),pan=stereo(-1),vol=route(ac.createGain(),pan)
      osc.type='triangle';osc.connect(vol)
      for(let j=0;j<=80;j++){
        const x=j/40-1,t=now+j/20
        pan.pan.linearRampToValueAtTime(x,t)
        vol.gain.linearRampToValueAtTime(.45/(1+15*x*x),t)
        osc.frequency.linearRampToValueAtTime(390/(1+(on?.26*k:0)*x/hypot(x,.19)),t)
      }
      osc.start(now);osc.stop(now+4);sources.push(osc)
    }else{
      const src=ac.createBufferSource();src.buffer=noise(4)
      const wind=lowpass(640,gain);wind.frequency.linearRampToValueAtTime(1130,now+4)
      src.connect(wind);src.start(now);sources.push(src)
      if(on)for(let j=0;j<8;j++){
        const out=stereo(rand(j)-.5)
        tone(j/2,1140+rand(j)*552,.24,.3*k,'sine',out,2510)
        tone(j/2+.112,1610,.2,.21*k,'sine',out,1240)
      }
    }
    let ended=false
    function stop(){
      if(ended)return
      ended=true
      gain.gain.cancelScheduledValues(ac.currentTime)
      gain.gain.setTargetAtTime(0,ac.currentTime,.009)
      setTimeout(()=>{gain.disconnect();sources.forEach(src=>src.stop())},65)
    }
    setTimeout(stop,4200)
    return stop
  }
})()

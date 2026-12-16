// Illustrative work schedules and resource counts. No claim of hardware timings.
(() => {
  const mint='#a6f4ca', blue='#81c8ff', violet='#b9a6ff', gold='#ffca82', red='#ff8b77'
  const ice='#e2eff9', pale='#9eb2c6', navy='#0d1622', grid='#2d4052', panel='#162636'
  const series=[blue,mint,gold,violet]
  const rows=[
    ["To show 60 pictures a second, a game has about 16.7 milliseconds to draw each one. That time limit is its frame budget.","The white line is the deadline. Shrink the orange part of each bar. A frame finishes on time when its bar ends before the line.","More shading work","Less shading work","Shading time"],
    ["Profiling is timing each job the graphics chip does. If lighting takes half the time, that’s a good place to look for a speedup.","Both views show the same total time. Turn up the lighting time. B shows exactly which bar grows.","Total time","Time per job","Lighting time"],
    ["One draw call is one instruction to draw something. Send one instruction for a row of crates and save two calls.","Count the arrows. For nine crates, A sends nine instructions. B sends three, one for each row. Try adding another row.","One per crate","One per row","Crate count"],
    ["Independent jobs can run together on the graphics chip, like cooking rice while a sauce simmers.","Follow the blue and orange bars. B works on shadows and fog at the same time. Lighting starts once both are ready.","One at a time","Work overlaps","Fog time"],
    ["A shader is a small drawing program. Save the prepared program for glass and the next window can reuse it.","Red bars mean a wait. Find the second blue block. In B the first blue block already did the work, so the wait is gone.","Prepare every time","Save and reuse","Setup time"],
    ["A PSO bundles a drawing program with its settings. Preparing likely bundles while the level loads can prevent pauses during play.","Look at the red bars under Play. In B the setup work moves to Load, so each new color is ready when it appears.","Set up during play","Set up at load","Setup time"],
    ["Nearby pixels can share one color calculation. A game might keep a face sharp and do less work on a distant wall.","Look outside the white circle in B. Bigger squares share one calculation. Shrink the circle and watch the count drop.","Every pixel","Groups at the edges","Circle size"],
    ["Drawing a mountain behind a nearer hill can waste work. Draw the hill first and skip the parts it hides.","The landscape looks the same. In the strip below it, red means five layers were drawn in one spot. Green means just one.","Draw every layer","Skip hidden layers","Overlap"],
    ["A game can free memory by keeping only nearby pieces of a map ready. As you move, new pieces replace old ones.","Each bright tile uses 4 MB. A keeps all 72 tiles. Shrink the area around the gold dot and watch B use less memory.","Entire map","Nearby tiles","Load distance"],
    ["Give the graphics chip a numbered list of images. Each crate can pick its own by number without a separate setup step.","Follow the moving dot. A sets up each image in turn. In B the outlined box holds the whole list, ready to use.","One at a time","One shared list","Image count"],
    ["A render graph is a plan for drawing a picture. Its arrows show which jobs need results from earlier jobs.","Find Lighting in B. Two arrows point to it because it needs both the surfaces and their shadows before it can start.","Job list","What needs what","Lighting time"]
  ]
  const {sin,cos,PI,round,ceil,max,min,floor,hypot}=Math
  let c
  function paint(fill,stroke,w=1){
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
  }
  function box(x,y,w,h,fill,r=9,stroke,width=1){
    c.beginPath();c.roundRect(x,y,w,h,r);paint(fill,stroke,width)
  }
  function circle(x,y,r,fill){
    c.beginPath();c.arc(x,y,r,0,2*PI);paint(fill)
  }
  function path(points,stroke,width=2,fill){
    c.beginPath();points.forEach(p=>c.lineTo(...p))
    if(fill)c.closePath()
    paint(fill,stroke,width)
  }
  function text(str,x,y,col=ice,size=20,align='center'){
    c.textAlign=align;c.font='600 '+size+'px system-ui, sans-serif'
    c.fillStyle=col;c.fillText(str,x,y)
  }
  function pointer(x,y,color=mint){
    path([[x-9,y-6],[x,y+3],[x-9,y+12]],color,3)
  }
  function arrow(x,y,x2,y2,s,color=mint){
    const mid=(x+x2)/2
    c.beginPath();c.moveTo(x,y);c.bezierCurveTo(mid,y,mid,y2,x2,y2);paint(null,color+'96',2)
    pointer(x2,y2-3,color)
    const f=1-s
    circle(x*(f**3+1.5*s*f)+x2*(s**3+1.5*f*s),y*f*f*(1+2*s)+y2*s*s*(1+2*f),5,color)
  }
  function label(x,y,str,color){
    circle(x,y-7,7,color);text(str,x+17,y,pale,18,'left')
  }
  function canvas(ctx){
    c=ctx;c.lineJoin=c.lineCap='round'
    const bg=c.createRadialGradient(460,278,12,460,266,590)
    bg.addColorStop(0,'#21364b');bg.addColorStop(1,'#0c141e')
    box(0,0,960,540,bg,0)
    for(let x=10;x<960;x+=25)for(let y=20;y<540;y+=25)circle(x,y,1,'#95b9db1a')
  }
  function frame(on,f,u){
    const x=194,step=27
    for(let n=0;n<=6;n++){
      const a=x+4*step*n
      path([[a,134],[a,396]],grid)
      text(n*4+' ms',a,421,pale,17)
    }
    for(let j=0;j<4;j++){
      const y=155+60*j
      const cost=[3.1+j*.27,3.5,(on?3:8)+u*(on?2:5),1.8+sin(j)*.68]
      const total=cost.reduce((s,v)=>s+v)
      text('Frame '+(j+1),165,y+25,ice,19,'right')
      let v=x
      for(let n=0;n<4;n++){
        const w=cost[n]*step
        box(v,y,w-2,37,series[n],5);v+=w
      }
      text(total.toFixed(1),v+9,y+26,total>16.67?red:mint,18,'left')
      if(j===floor(f*4))circle(60,y+18,7,mint)
    }
    const limit=x+1000/60*step
    path([[limit,118],[limit,390]],ice,2)
    text('16.7 ms deadline',limit,103,ice,19)
    ;['Depth','Shadows','Shading','Post'].forEach((name,j)=>label(192+j*163,476,name,series[j]))
  }
  function profile(on,f,u){
    const times=[2.7,3.8,2+u*7,1.4],sum=times.reduce((a,b)=>a+b),step=686/sum
    text(sum.toFixed(1)+' ms',480,123,ice,32)
    let x=137
    for(let i=0;i<(on?4:1);i++){
      const w=on?times[i]*step:686
      box(x,150,w-2,58,on?series[i]:blue,6)
      x+=w
    }
    path([[137+686*f,142],[137+686*f,215]],ice,3)
    if(on)times.forEach((cost,j)=>{
      const y=245+57*j
      text(['Depth','Shadows','Lighting','Post'][j],218,y+24,ice,19,'right')
      box(244,y,473,34,navy,6);box(244,y,473*cost/9,34,series[j],6)
      text(cost.toFixed(1)+' ms',748,y+24,cost===Math.max(...times)?gold:ice,19,'left')
    })
    else{
      for(let j=0;j<12;j++){
        const h=113+26*sin(j)+u*70
        box(141+j*57,448-h,46,h,j===floor(f*12)?blue:'#477098',6)
      }
      text('Frame history',480,481,pale,18)
    }
  }
  function crate(x,y,r,color,pattern=0){
    c.save();c.translate(x,y);c.scale(r/40,r/40)
    path([[-41,-21],[0,-40],[41,-21],[0,0]],navy,2,color)
    path([[-41,-21],[0,0],[0,47],[-41,24]],navy,2,color)
    path([[41,-21],[0,0],[0,47],[41,24]],navy,2,color)
    path([[-41,-21],[0,0],[0,47],[-41,24]],null,0,'#0b1b3545')
    path([[41,-21],[0,0],[0,47],[41,24]],null,0,'#0b1b357f')
    if(pattern%3===0){
      path([[-36,-10],[-6,33]],navy,4);path([[-36,18],[-6,4]],navy,4)
    }else if(pattern%3===1){
      for(let n=0;n<3;n++)path([[-34,-10+n*11],[-7,3+n*11]],navy,4)
    }else{
      for(let n=0;n<3;n++)circle(-31+n*9,6+n*5,3.4,navy)
    }
    path([[12,4],[32,-6]],'#ffffff9e',4)
    c.restore()
  }
  function batching(on,f,u){
    const n=2+round(u*2),count=n*(on?1:3)
    text(count+' draw calls',263,102,mint,23)
    text(n*3+' crates',685,102,ice,23)
    for(let j=0;j<n;j++){
      const h=335/n,y=130+(j+.5)*h
      box(488,y-h*.45,373,h*.9,panel,12,grid)
      for(let k=0;k<3;k++)crate(569+k*102,y-3,min(39,h*.37),series[j])
      for(let k=0;k<(on?1:3);k++){
        const a=y+(on?0:(k-1)*h*.26)
        box(171,a-(on?19:h*.099),174,on?38:h*.198,series[j],5)
        if(on)text('Draw × 3',257,a+7,navy,18)
        arrow(346,a,476,a,f*4%1,series[j])
      }
    }
  }
  function asyncDemo(on,f,u){
    const w=2+u*4,end=on?9:9+w
    text(end.toFixed(1)+' ms to finish',490,122,on?mint:ice,27)
    const x=213,dx=42
    for(let j=0;j<=5;j++){
      const a=x+j*dx*3
      path([[a,166],[a,373]],grid)
      text(j*3+' ms',a,402,pale,18)
    }
    text('Graphics',187,231,ice,20,'right');text('Compute',187,330,ice,20,'right')
    function block(start,duration,y,str,color){
      box(x+start*dx,y,dx*duration-3,57,color,7)
      text(str,x+dx*(start+duration/2),y+35,navy,19)
    }
    block(0,6,195,'Shadows',blue)
    block(on?0:6,w,on?295:195,'Fog',gold)
    block(end-3,3,195,'Lighting',mint)
    if(on)path([[x+w*dx,323],[x+dx*6,323],[x+dx*6,266]],gold,3)
    path([[x+end*dx,167],[x+end*dx,380]],ice,2)
    const a=x+f*dx*15
    path([[a,177],[a,361]],'#e2eff995',3)
    text('Lighting needs both shadows and fog',480,470,pale,18)
  }
  function spikes(i,on,f,u){
    const pso=i===5,peak=68+98*u
    const pre=pso&&on
    const order=pso?[0,1,2,3,3,1,2,0]:[0,1,0,2,1,2,0,1]
    const x=250,base=357
    box(84,141,126,216,panel,9,grid)
    text('Load',146,395,ice,18)
    if(pre)for(let n=0;n<4;n++)box(94+n*28,base-peak-38,22,peak+38,series[n],4)
    for(let n=0;n<8;n++){
      const j=order[n],px=x+78*n
      const newEntry=order.indexOf(j)===n
      const spike=pso?newEntry&&!on:newEntry||!on
      box(px,base-40,57,40,series[j],4)
      if(spike)box(px,base-peak-44,57,peak,red,5)
      text('ABCD'[j],px+28,395,series[j],20)
      if(floor(f*8)===n)circle(px+28,419,6,ice)
    }
    path([[224,141],[224,363]],pale)
    text('Play',550,114,ice,22)
    series.forEach((col,n)=>circle(189+15*n,463,6,col))
    text('Draw material',256,470,pale,18,'left')
    label(500,470,'Waiting for setup',red)
  }
  function terrain(i,on,f,u){
    const shading=i===6,n=48,step=15,x0=120,y0=97
    const center=24+8*sin(2*PI*f),r=4+u*9
    let cost=0
    for(let y=0;y<22;y+=2)for(let x=0;x<n;x+=2){
      const coarse=shading&&on&&hypot(x+1-center,y+1-8)>r,s=coarse?2:1
      for(let j=0;j<2;j+=s)for(let k=0;k<2;k+=s){
        const a=x+j+s/2,b=y+k+s/2
        let col=b<4?'#1d375d':'#345e82',layers=1
        if(hypot(a-center,b-8)<4)col=gold
        if(b>10+4*sin(a*.205))col='#729bba',layers++
        const overlap=shading?.55:u
        if(b>13+overlap*2.4+2*cos(a*.28))col='#3d7485',layers++
        if(b>16-overlap*3+3*sin(a*.23))col='#204759',layers++
        if(b>20-overlap*5+1.4*cos(a*.55))col='#132c39',layers++
        const work=shading||on?1:layers
        cost+=work
        box(x0+(x+j)*step,y0+(y+k)*step,s*step-(shading?1:0),s*step-(shading?1:0),col,0)
        if(!shading&&b>15)box(x0+(x+j)*step,y0+(y+k)*step,step-1,step-1,[mint,blue,violet,gold,red][work-1],0)
      }
    }
    text(cost.toLocaleString('en-US')+' color calculations',shading?480:266,477,ice,23)
    if(shading){
      c.beginPath();c.arc(x0+step*center,y0+step*8,r*step,0,PI*2);paint(null,ice,2)
    }else{
      text('1 layer',524,476,pale,17)
      ;[mint,blue,violet,gold,red].forEach((v,j)=>box(568+j*32,458,29,21,v,4))
      text('5 layers',780,476,pale,17)
    }
  }
  function streaming(on,f,u){
    const x=5.5-4.8*cos(f*PI*2),y=2.5+sin(f*PI*4),r=1.4+1.7*u
    let count=0
    for(let j=0;j<6;j++)for(let k=0;k<12;k++){
      const px=139+k*57,py=84+j*49
      const loaded=!on||hypot(x-k,y-j)<r
      count+=loaded
      box(px,py,53,45,loaded?'#396564':panel,5,loaded?'#639c96':grid)
      for(let n=0;n<1+((j+8)*k%4);n++){
        const a=px+15+21*(n%2),b=py+10+22*floor(n/2)
        path([[a-6,b+6],[a,b-6],[a+6,b+6]],null,0,loaded?mint:'#35495f')
      }
    }
    const px=166+57*x,py=106+49*y
    circle(px,py,13,navy);circle(px,py,9,gold)
    box(141,402,677,13,grid,7)
    box(141,402,677*count/72,13,mint,7)
    text(count+' tiles  ×  4 MB  =  '+count*4+' MB',480,466,ice,22)
  }
  function table(on,f,u){
    const n=3+round(u*4),active=floor(f*n)
    const colors=[...series,red,'#91daac','#f5acdf']
    text(on?'Set up the list once':'Set up '+n+' images separately',480,102,ice,24)
    if(on)box(135,135,690,108,panel,15,pale)
    for(let j=0;j<n;j++){
      const x=480+(j-(n-1)/2)*94
      const v=colors[j]
      box(x-33,153,66,66,v,9,active===j?ice:navy,active===j?4:1)
      text(String(j),x,195,navy,24)
      if(active===j||!on){
        path([[x,249],[x,322]],active===j?v:'#76869e',2)
        if(active===j)circle(x,249+73*(f*n%1),7,v)
      }
      crate(x,375,37,v,j)
    }
    text(on?'Pick image '+active+' from list':'Set up image '+active,480,467,colors[active],22)
  }
  function graph(on,f,u){
    const lengths=[1,2,2,2+3*u,1.4]
    const labels=['Depth','Shadows','Surfaces','Lighting','Tone map']
    const serial=lengths.map((_,j)=>lengths.slice(0,j).reduce((a,b)=>a+b,0))
    const starts=on?[0,0,1,3,3+lengths[3]]:serial
    const positions=on?[[153,180],[236,348],[368,180],[590,260],[797,260]]:labels.map((_,j)=>[480,113+j*76])
    const now=f*(starts[4]+lengths[4])
    if(on)for(const [a,b] of [[0,2],[1,3],[2,3],[3,4]]){
      arrow(positions[a][0]+80,positions[a][1],positions[b][0]-84,positions[b][1],f*4%1,now>=starts[b]?mint:pale)
    }
    for(let j=0;j<5;j++){
      const [x,y]=positions[j],progress=max(0,min(1,(now-starts[j])/lengths[j]))
      const w=on?154:322
      box(x-w/2,y-30,w,60,panel,11,progress>0?mint:grid,2)
      text(labels[j],x,y+4,ice,19)
      box(x-w/2+12,y+15,(w-24)*progress,5,mint,3)
    }
    if(on)text('Lighting waits for surfaces and shadows',480,456,pale,20)
  }
  Atlas.add(16,rows,(ctx,i,on,t,u)=>{
    canvas(ctx)
    const f=(t%4)/4
    if(i===0)frame(on,f,u)
    else if(i===1)profile(on,f,u)
    else if(i===2)batching(on,f,u)
    else if(i===3)asyncDemo(on,f,u)
    else if(i<6)spikes(i,on,f,u)
    else if(i<8)terrain(i,on,f,u)
    else if(i===8)streaming(on,f,u)
    else if(i===9)table(on,f,u)
    else graph(on,f,u)
  })
})()

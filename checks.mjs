import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

// Use the single-file edition for pixel reads. Sibling files on file:// can taint a canvas.
export async function checkExamples(page, phases=['practical','explain']){
 const count=await page.evaluate(async()=>{
   await Promise.all(Object.keys(window.photos).map(id=>Atlas.photo(id).decode()));
   await document.fonts.ready;
   return Atlas.groups.length;
 });
 const diagnostics=[];
 for(const phase of phases)for(let c=0;c<count;c++){
   const {sheet,results}=await page.evaluate(({c,phase})=>{
     const g=Atlas.groups[c],p=phase==='practical',w=180,h=101,stride=2*w+8;
     const f=document.createElement('canvas');f.width=960;f.height=540;
     const ctx=f.getContext('2d',{willReadFrequently:true});
     const show=document.createElement('canvas');show.width=stride*3;show.height=Math.ceil(g.rows.length/3)*(h+23);
     const d=show.getContext('2d');d.fillStyle='#18181f';d.fillRect(0,0,show.width,show.height);
     const results=[];
     for(const [i,row] of g.rows.entries()){
       const id=(c+1)+'-'+(i+1),name=terms[c][i+1],demo=g.examples[i];
       if(!demo?.tip||!demo.left||!demo.right||!row[0]||!row[1])throw new Error('Missing copy for '+id);
       const draw=p?demo.draw:g.draw;
       let hashes=[[],[]],peak=0,changed=0,first=0;
       // Include the soft-body impact, anticipation, jump and follow-through windows.
       const times=[p?Atlas.moment(id):1.45,.61,.83,1.06,1.63,2.06,4.5];
       for(const [k,t] of [...times,...times].entries()){
         let ref;
         for(let j=0;j<2;j++){
           ctx.reset();ctx.fillStyle='#000';ctx.fillRect(0,0,960,540);
           try{draw(ctx,i,!!j,t,k>=times.length?.92:.55)}
           catch(err){throw new Error([phase,id,name,err.message,err.stack].join(' '))}
           if(!k){
             const x=(i%3)*stride+w*j,y=Math.floor(i/3)*(h+23);
             d.drawImage(f,x,y,w,h);
             if(!j){d.fillStyle='white';d.font='13px sans-serif';d.fillText(id+'   '+name,x+4,y+h+16,2*w-4)}
           }
           const data=new Uint32Array(ctx.getImageData(0,0,960,540).data.buffer);
           let acc=0,delta=0,moved=0;
           for(let n=0;n<data.length;n+=41){
             const a=data[n];acc=Math.imul(acc^a,16777619);
             if(j){
               const b=ref[n],diff=(Math.abs((a&255)-(b&255))+Math.abs((a>>8&255)-(b>>8&255))+Math.abs((a>>16&255)-(b>>16&255)))/3;
               delta+=diff;if(diff>=8)moved++;
             }
           }
           if(!j)ref=data;
           else{
             delta*=41/data.length;
             if(k===0)first=delta;
             peak=Math.max(peak,delta);changed=Math.max(changed,moved*41/data.length)
           }
           hashes[j].push(acc);
         }
       }
       const same=hashes[0].join()===hashes[1].join();
       const fixed=hashes.every(a=>a.slice(0,times.length).every(v=>v===a[0]));
       const control=hashes.some(a=>a.slice(0,times.length).some((v,j)=>a[j+times.length]!==v));
       results.push({phase,id,name,same,fixed,control,signatures:hashes.map(a=>a.join()),expectedStatic:p?!!demo.fixed:null,slider:p?demo.control:row[4],peak,changed,first});
     }
     return {sheet:show.toDataURL('image/jpeg',.92).split(',')[1],results}
   },{c,phase});
   writeFileSync('.work/'+phase+'-'+(c+1)+'.jpg',Buffer.from(sheet,'base64'));
   diagnostics.push(...results);
 }
 writeFileSync('.work/checks.json',JSON.stringify(diagnostics,null,2));
 for(const phase of phases){
   const data=diagnostics.filter(x=>x.phase===phase);
   console.log(phase,data.length,'pairs. Identical:',data.filter(x=>x.same).map(x=>x.id));
   assert.equal(data.length,345);
 }
 if(phases.length===2){
   const initial=new Map(diagnostics.filter(x=>x.phase==='practical').map(x=>[x.id,x]));
   const repeated=diagnostics.filter(x=>x.phase==='explain'&&initial.get(x.id).signatures.join()===x.signatures.join());
   assert.deepEqual(repeated.map(x=>x.id),[],'Different visuals for the two steps');
 }
 const missed=diagnostics.filter(x=>x.phase==='practical'&&!x.first).map(x=>x.id);
 console.log('No visible difference at key moment',missed);
 assert.deepEqual(missed,[]);
 assert.deepEqual(diagnostics.filter(x=>!x.control).map(x=>[x.phase,x.id]),[],'All sliders affect their scenes');
 assert.deepEqual(diagnostics.filter(x=>x.same).map(x=>[x.id,x.name]),[]);
}

// A malformed glyph can pass all the video timing and frame checks. Compare
// the actual front triangles with the filled area of the original font path.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {titles} from './type.mjs';

const faces=JSON.parse(readFileSync('.work/prism/letters.json','utf8'));
const labels=titles(faces);
let checked=0;
for(const [weight,face] of Object.entries(faces)){
  for(const [c,[,edges,expected]] of Object.entries(face)){
    if(c===' ')continue;
    assert.ok(edges.length&&expected>0,'Regenerate letters.json with films/prism/letters.py');
    const line=labels.line(c,0,0,100,{weight:+weight});
    const geo=line.children[0].geometry;
    geo.computeBoundingBox();
    const front=geo.boundingBox.max.z,p=geo.attributes.position;
    let area=0;
    for(let i=0;i<p.count;i+=3){
      if(p.getZ(i)!==front||p.getZ(i+1)!==front||p.getZ(i+2)!==front)continue;
      const x=p.getX(i),y=p.getY(i);
      area+=Math.abs((p.getX(i+1)-x)*(p.getY(i+2)-y)-(p.getY(i+1)-y)*(p.getX(i+2)-x))/2;
    }
    // Quadratic curves become twelve line segments per arc in Three.js.
    const difference=Math.abs(area/expected-1);
    assert.ok(difference<.005,`Invalid mesh for ${c} at weight ${weight}. Area error ${(100*difference).toFixed(2)}%`);
    checked++;
    geo.dispose();
    line.removeFromParent();
  }
}
console.log('Verified',checked,'extruded letters, punctuation and digits against the font.');
for(const pair of ['ry','ff','rf']){
  const line=labels.line(pair,0,0,80,{span:0});
  const [left,right]=line.children;
  for(const m of line.children)m.geometry.computeBoundingBox();
  const gap=right.position.x+right.geometry.boundingBox.min.x-left.position.x-left.geometry.boundingBox.max.x;
  assert.ok(gap*line.scale.x>=1,'Touching letters in '+pair);
}

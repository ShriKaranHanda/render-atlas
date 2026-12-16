import {readFileSync} from 'node:fs';
import {DataUtils} from 'three';
import {RectAreaLightTexturesLib} from 'three/examples/jsm/lights/RectAreaLightTexturesLib.js';

// The two area-light tables contain 32,768 decimal literals. Encode the
// exact float bits, grouping byte planes of neighbouring RGBA texels so
// normal HTTP compression can exploit their repeated high bytes.
function pack(data){
  const words=new Uint32Array(data.buffer,data.byteOffset,data.length);
  const bytes=Buffer.alloc(data.byteLength);
  let p=0;
  for(let channel=0;channel<4;channel++)for(let shift=0;shift<32;shift+=8){
    for(let i=channel;i<words.length;i+=4)bytes[p++]=(words[i]-(words[i-4]||0))>>>shift;
  }
  return bytes.toString('base64');
}

// Emitted into the bundle. Only runs when the first area light is needed.
function unpackAreaTable(encoded){
  const bytes=atob(encoded),words=new Uint32Array(bytes.length/4);
  let p=0;
  for(let channel=0;channel<4;channel++)for(let shift=0;shift<32;shift+=8){
    for(let i=channel;i<words.length;i+=4)words[i]|=bytes.charCodeAt(p++)<<shift;
  }
  for(let i=4;i<words.length;i++)words[i]+=words[i-4];
  return new Float32Array(words.buffer);
}

export const packAreaLights={
  name:'pack-area-lights',
  setup(build){
    build.onLoad({filter:/\/RectAreaLightTexturesLib\.js$/},({path})=>{
      const source=readFileSync(path,'utf8');
      const arrays=/const LTC_MAT_([12])\s*=\s*\[[^\]]+\];/g;
      // Leave future Three.js releases alone if the table format changes.
      if(source.match(arrays)?.length!==2)return;
      const tables=RectAreaLightTexturesLib.init();
      const body=source.replace(arrays,(_,id)=>{
        const floats=tables['LTC_FLOAT_'+id].image.data;
        const halves=tables['LTC_HALF_'+id].image.data;
        const encoded=pack(floats),decoded=unpackAreaTable(encoded);
        if(decoded.length!==floats.length||decoded.some((v,i)=>
          !Object.is(v,floats[i])||DataUtils.toHalfFloat(v)!==halves[i])){
          throw Error('Area light texture mismatch at table '+id);
        }
        return 'const LTC_MAT_'+id+'=unpackAreaTable("'+encoded+'");';
      });
      return {contents:unpackAreaTable.toString()+'\n'+body,loader:'js'};
    });
  }
};

// Only the web build uses this catalog. Keep all captions and control defaults
// available for search, keyboard navigation and layout before loading meshes.
import {lighting} from './lighting.mjs';
import {shadows} from './shadows.mjs';
import {captions} from './kit.mjs';

export const chapters={1:lighting,2:shadows};
for(const [n,rows] of Object.entries(LATER_LESSONS)){
  chapters[n]=rows.map(([auto,value,start,note,...labels])=>({
    auto,value,start,note:note??undefined,text:captions(labels),make:null
  }));
}

const middle=()=>import('./chapters-3-11.mjs');
const last=()=>import('./chapters-12-17.mjs');
const pending=new Map();
export function prepareChapter(n){
  if(!chapters[n]||chapters[n][0].make)return null;
  const load=n<12?middle:last;
  if(!pending.has(load)){
    // Move the dormant links once. A cold jump then fetches the common
    // scene helpers in parallel with the chapter that imports them.
    const hints=document.getElementById('scene-imports');
    if(hints){document.head.append(hints.content);hints.remove()}
    const request=load().then(({default:group})=>{
      // Cards and the focused viewer keep references to the original specs.
      for(const [c,lessons] of Object.entries(group)){
        lessons.forEach(({make},i)=>{chapters[c][i].make=make});
      }
    }).finally(()=>pending.delete(load));
    pending.set(load,request);
  }
  return pending.get(load);
}

// On deep links start the relevant download during WebGL initialization.
const direct=/^#(?:section-(\d+)|(\d+)-\d+)$/.exec(location.hash);
if(direct)prepareChapter(Number(direct[1]||direct[2]))?.catch(()=>{});

import type {Rect} from './layoutGeometry';

/** Attach a local fan to the nearest facing window edge, not the entire window width. */
export function projectionAttachment(source:{x:number;y:number},r:Rect,occluders:readonly Rect[]=[]){
  const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
  if(source.x<r.x||source.x>r.x+r.width){
    const x=source.x<r.x?r.x:r.x+r.width,y=clamp(source.y-80,r.y+65,r.y+r.height-65);
    return {a:{x,y:y-55},b:{x,y:y+55},center:{x,y}};
  }
  const y=r.y+r.height;
  const candidates=[clamp(source.x,r.x+110,r.x+r.width-110),...Array.from({length:9},(_,i)=>r.x+110+(r.width-220)*i/8)];
  // Choose a straight ownership ray that avoids unrelated blocks; never invent a routed tether.
  const blocked=(x:number)=>occluders.reduce((sum,o)=>sum+Array.from({length:39},(_,i)=>{
    const t=(i+1)/40,px=source.x+(x-source.x)*t,py=source.y+(y-source.y)*t;
    return px>o.x-24&&px<o.x+o.width+24&&py>o.y-24&&py<o.y+o.height+24?1:0;
  }).reduce<number>((a,b)=>a+b,0),0);
  const x=candidates.map(x=>({x,score:blocked(x)})).sort((a,b)=>a.score-b.score)[0].x;
  return {a:{x:x-105,y},b:{x:x+105,y},center:{x,y}};
}

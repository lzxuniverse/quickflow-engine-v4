import {nodeRects,intersects,type Rect} from './layoutGeometry';
import type {CalloutDef,WorkflowNodeDef} from './types';

export interface AnchoredProjection extends Rect { nodeId:string; callout:CalloutDef; anchorX:number; anchorY:number }

/** One window per entity, not one window per scene. Explicit cues override only their own entity. */
export function activeEntityCallouts(callouts:CalloutDef[],frame:number,sceneId:string):CalloutDef[] {
  const byNode=new Map<string,CalloutDef>();
  for(const cue of callouts) {
    if(frame<cue.frameRange[0]||frame>cue.frameRange[1]) continue;
    const previous=byNode.get(cue.nodeId);
    const explicit=!cue.id.startsWith(`${sceneId}-`), previousExplicit=previous && !previous.id.startsWith(`${sceneId}-`);
    if(!previous || explicit && !previousExplicit || explicit===previousExplicit && cue.frameRange[0]>=previous.frameRange[0]) byNode.set(cue.nodeId,cue);
  }
  return [...byNode.values()].sort((a,b)=>a.nodeId.localeCompare(b.nodeId));
}

/** Local popover placement. Windows do not participate in diagram layout or topology. */
export function placeAnchoredProjections(callouts:CalloutDef[],nodes:WorkflowNodeDef[],width:number,height:number, options?: {windowWidth:number;windowHeight:number;allowShrink?:boolean}):AnchoredProjection[] {
  const portrait=height>width;
  const safe={x:28,y:portrait?250:190,width:width-56,height:height-(portrait?570:370)};
  const requested=callouts.filter(c=>nodes.some(n=>n.id===c.nodeId));
  if(!requested.length) return [];
  const obstacles=nodes.flatMap(n=>{const r=nodeRects(n);return [r.tile,r.label];});
  const maxDistance=portrait?660:660;
  // Try full local windows first, then smaller windows when several entities are active.
  for(const factor of options?.allowShrink===false?[1]:[1,0.92,0.84,0.76]) {
    const w=(options?.windowWidth ?? (portrait?(requested.length>=3?320:520):560))*factor;
    const h=(options?.windowHeight ?? (portrait?(requested.length>=3?235:270):240))*factor;
    const candidates=requested.map(callout=>{
      const node=nodes.find(n=>n.id===callout.nodeId)!;
      const box=nodeRects(node).tile;
      const desiredY=box.y-h-20;
      const offsets=[0,-32,32,-80,80,-160,160,-240,240,-320,320,-440,440];
      const choices:AnchoredProjection[]=[];
      const xx=[...offsets.map(dx=>node.x-w/2+dx),...obstacles.flatMap(r=>[r.x-w-20,r.x+r.width+20])];
      const yy=[...offsets.map(dy=>desiredY+dy),...obstacles.flatMap(r=>[r.y-h-20,r.y+r.height+20])];
      for(const rawY of yy) for(const rawX of xx) {
        const x=Math.max(safe.x,Math.min(safe.x+safe.width-w,rawX));
        const y=Math.max(safe.y,Math.min(safe.y+safe.height-h,rawY));
        const rect={x,y,width:w,height:h};
        if(Math.hypot(x+w/2-node.x,y+h/2-node.y)>maxDistance) continue;
        if(obstacles.some(r=>intersects(rect,r,16))) continue;
        choices.push({...rect,nodeId:node.id,callout,anchorX:node.x,anchorY:box.y});
      }
      return choices.sort((a,b)=>{
        const cost=(r:Rect)=>Math.hypot(r.x+r.width/2-node.x,r.y+r.height/2-node.y)+(r.y+r.height>box.y?160:0);
        return cost(a)-cost(b);
      }).filter((r,i,all)=>all.findIndex(p=>p.x===r.x&&p.y===r.y)===i).slice(0,200);
    });
    const order=requested.map((_,i)=>i).sort((a,b)=>candidates[a].length-candidates[b].length);
    let budget=20000;
    const search=(depth:number,placed:AnchoredProjection[]):AnchoredProjection[]|undefined=>{
      if(depth===order.length) return placed;
      if(--budget<0) return;
      for(const candidate of candidates[order[depth]]) {
        if(placed.some(p=>intersects(p,candidate,18))) continue;
        const result=search(depth+1,[...placed,candidate]);
        if(result) return result;
      }
    };
    const result=search(0,[]);
    if(result) return result;
  }
  throw new Error(`No collision-free anchored windows for ${requested.map(c=>c.nodeId).join(', ')} (${width}x${height})`);
}

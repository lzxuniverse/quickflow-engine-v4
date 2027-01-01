import {getPortPoint, getNodeDims, type PortSide} from './nodeGeometry';
import {nodeRects,segmentHitsRect,type Rect} from './layoutGeometry';
import type {WorkflowEdgeDef,WorkflowNodeDef} from './types';

/** Visibility-grid routing; every segment is tested against tile AND label bounds. */
export function routeDiagramEdge(edge:WorkflowEdgeDef,nodes:WorkflowNodeDef[],width:number,height:number, ports?:{from:PortSide;to:PortSide}):WorkflowEdgeDef {
  const from=nodes.find(n=>n.id===edge.from),to=nodes.find(n=>n.id===edge.to);
  if(!from||!to) return edge;
  const portrait=height>width;
  const fromPort:PortSide=ports?.from ?? (portrait ? from.labelPlacement==='right'?'bottom':'left' : 'right');
  const toPort:PortSide=ports?.to ?? (portrait?'top':'left');
  const start=getPortPoint(from,fromPort),end=getPortPoint(to,toPort);
  const stub=(p:typeof start,side:PortSide)=>({x:p.x+(side==='left'?-20:side==='right'?20:0),y:p.y+(side==='top'?-20:side==='bottom'?20:0)});
  const a=stub(start,fromPort), b=stub(end,toPort);
  const obstacles:Rect[]=nodes.flatMap(n=>{const r=nodeRects(n);return[r.tile,r.label].map(v=>({x:v.x-8,y:v.y-8,width:v.width+16,height:v.height+16}));});
  const xs=[...new Set([a.x,b.x,28,width-28,...obstacles.flatMap(r=>[r.x-8,r.x+r.width+8])])].filter(x=>x>=20&&x<=width-20).sort((x,y)=>x-y);
  const ys=[...new Set([a.y,b.y,210,height-(portrait?320:180),...obstacles.flatMap(r=>[r.y-8,r.y+r.height+8])])].filter(y=>y===a.y||y===b.y||y>=200&&y<=height-(portrait?300:170)).sort((x,y)=>x-y);
  const points=xs.flatMap(x=>ys.map(y=>({x,y})));
  const index=(p:typeof a)=>xs.indexOf(p.x)*ys.length+ys.indexOf(p.y);
  if(index(a)<0||index(b)<0||!xs.includes(a.x)||!xs.includes(b.x)||!ys.includes(a.y)||!ys.includes(b.y))throw new Error(`Invalid route endpoints: ${edge.id}`);
  const initial=index(a),goal=index(b), distances=new Map<number,number>([[initial,0]]),previous=new Map<number,number>(),open=new Set([initial]);
  while(open.size) {
    let current=-1,best=Infinity;
    for(const i of open) if(distances.get(i)!<best){current=i;best=distances.get(i)!;}
    if(current===goal) break;
    open.delete(current);
    const xi=Math.floor(current/ys.length),yi=current%ys.length;
    for(const [nx,ny] of [[xi-1,yi],[xi+1,yi],[xi,yi-1],[xi,yi+1]]) {
      if(nx<0||nx>=xs.length||ny<0||ny>=ys.length) continue;
      const next=nx*ys.length+ny,p=points[current],q=points[next];
      if(obstacles.some(r=>segmentHitsRect(p,q,r))) continue;
      const parent=previous.get(current), pp=parent===undefined?undefined:points[parent];
      const turn=pp && (pp.x===p.x)!==(p.x===q.x) ? 36:0;
      const distance=best+Math.abs(p.x-q.x)+Math.abs(p.y-q.y)+turn;
      if(distance<(distances.get(next)??Infinity)){distances.set(next,distance);previous.set(next,current);open.add(next);}
    }
  }
  if(!distances.has(goal)) throw new Error(`No label-safe route for ${edge.id}`);
  const path=[b];let at=goal;
  while(at!==initial){at=previous.get(at)!;path.unshift(points[at]);}
  const full=[start,...path,end];
  const simplified=full.filter((p,i)=>i===0||i===full.length-1||!((full[i-1].x===p.x&&p.x===full[i+1].x)||(full[i-1].y===p.y&&p.y===full[i+1].y)));
  return {...edge,midX:undefined,fromPort,toPort,waypoints:simplified.slice(1,-1),style:edge.style==='stream'||edge.style==='token-burst'?'circuit':edge.style};
}

/** Compact radial links choose facing ports; never send a left-going edge out of the right side. */
export function routeRadialEdge(edge:WorkflowEdgeDef,nodes:WorkflowNodeDef[],width:number,height:number,occupied:readonly (readonly {x:number;y:number}[])[]=[]):WorkflowEdgeDef {
  const from=nodes.find(n=>n.id===edge.from),to=nodes.find(n=>n.id===edge.to);
  if(!from||!to) throw new Error(`Unknown radial edge endpoint: ${edge.id}`);
  const sides:PortSide[]=['left','right']; // Below-tile space belongs to the label.
  const obstacles=nodes.flatMap(n=>{const r=nodeRects(n);return [r.tile,r.label].map(v=>({x:v.x-10,y:v.y-10,width:v.width+20,height:v.height+20}));});
  const stub=(p:{x:number;y:number},side:PortSide)=>({x:p.x+(side==='left'?-24:side==='right'?24:0),y:p.y+(side==='top'?-24:0)});
  const choices:{cost:number;route:WorkflowEdgeDef}[]=[];
  // Different relationships must not merge into a long apparent junction. Shared port stubs are fine.
  const overlapCost=(points:readonly {x:number;y:number}[])=>{
    let cost=0;
    for(let i=1;i<points.length;i++)for(const other of occupied)for(let j=1;j<other.length;j++){
      const a=points[i-1],b=points[i],c=other[j-1],d=other[j];let overlap=0;
      if(a.y===b.y&&c.y===d.y&&Math.abs(a.y-c.y)<7)overlap=Math.min(Math.max(a.x,b.x),Math.max(c.x,d.x))-Math.max(Math.min(a.x,b.x),Math.min(c.x,d.x));
      if(a.x===b.x&&c.x===d.x&&Math.abs(a.x-c.x)<7)overlap=Math.min(Math.max(a.y,b.y),Math.max(c.y,d.y))-Math.max(Math.min(a.y,b.y),Math.min(c.y,d.y));
      cost+=Math.max(0,overlap-28)*8;
    }
    return cost;
  };
  for(const fromPort of sides) for(const toPort of sides) {
    const start=getPortPoint(from,fromPort),end=getPortPoint(to,toPort),a=stub(start,fromPort),b=stub(end,toPort);
    const candidates=[
      [a,{x:b.x,y:a.y},b], [a,{x:a.x,y:b.y},b],
      [a,{x:(a.x+b.x)/2,y:a.y},{x:(a.x+b.x)/2,y:b.y},b],
      [a,{x:a.x,y:(a.y+b.y)/2},{x:b.x,y:(a.y+b.y)/2},b],
    ];
    if(occupied.length&&Math.abs(a.y-b.y)>60){
      const f=nodeRects(from).bounds,t=nodeRects(to).bounds,midY=(a.y+b.y)/2;
      // Exit beyond complete label/identity bounds before turning into the inter-row lane.
      for(const rail of [Math.min(f.x,t.x)-24,Math.max(f.x+f.width,t.x+t.width)+24])candidates.push([a,{x:rail,y:a.y},{x:rail,y:midY},{x:b.x,y:midY},b]);
    }
    if(Math.abs(from.x-to.x)<60){
      const f=nodeRects(from).bounds,t=nodeRects(to).bounds;
      for(const rail of [Math.min(f.x,t.x)-24,Math.max(f.x+f.width,t.x+t.width)+24])candidates.push([a,{x:rail,y:a.y},{x:rail,y:b.y},b]);
    }
    for(const middle of candidates) {
      if(middle.some(p=>p.x<24||p.x>width-24||p.y<220||p.y>height-(height>width?300:175))) continue;
      if(middle.slice(1).some((p,i)=>obstacles.some(r=>segmentHitsRect(middle[i],p,r)))) continue;
      const raw=[start,...middle,end].filter((p,i,all)=>i===0||p.x!==all[i-1].x||p.y!==all[i-1].y);
      const points=raw.filter((p,i)=>i===0||i===raw.length-1||!((raw[i-1].x===p.x&&p.x===raw[i+1].x)||(raw[i-1].y===p.y&&p.y===raw[i+1].y)));
      const length=points.slice(1).reduce((sum,p,i)=>sum+Math.abs(p.x-points[i].x)+Math.abs(p.y-points[i].y),0);
      const narrowRail=points.slice(1).some((p,i)=>p.x===points[i].x&&(p.x<120||p.x>width-120));
      choices.push({cost:length+Math.max(0,points.length-2)*55+(narrowRail?160:0)+overlapCost(points),route:{...edge,fromPort,toPort,waypoints:points.slice(1,-1)}});
    }
  }
  if(!choices.length) {
    for(const fromPort of sides) for(const toPort of sides) {
      try {
        const route=routeDiagramEdge(edge,nodes,width,height,{from:fromPort,to:toPort});
        const points=[getPortPoint(from,fromPort),...(route.waypoints??[]),getPortPoint(to,toPort)];
        choices.push({cost:points.slice(1).reduce((sum,p,i)=>sum+Math.abs(p.x-points[i].x)+Math.abs(p.y-points[i].y),0)+points.length*55+overlapCost(points),route});
      } catch { /* Another port pair can have a clear route. */ }
    }
  }
  choices.sort((a,b)=>a.cost-b.cost);
  if(!choices.length) throw new Error(`No compact radial route: ${edge.id}`);
  return choices[0].route;
}

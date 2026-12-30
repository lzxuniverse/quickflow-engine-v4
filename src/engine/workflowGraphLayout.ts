import type {SequenceWorkflowConfig,SequenceBeat,SequenceActor,ProjectionCue,GraphPoint} from './sequenceWorkflow';
import type {WorkflowNodeDef} from './types';
import {routeRadialEdge} from './diagramRouting';
import {getPortPoint} from './nodeGeometry';
import {routePolyline} from './orthogonalRoute';
import {intersects,nodeRects,segmentHitsRect,labelLines} from './layoutGeometry';
import {glassWindowBounds} from './referenceGlass';

type GraphActor=SequenceActor&{x:number;y:number;pixels:number;tileHeight:number};
function buildGraph(width:number,height:number,config:SequenceWorkflowConfig,beat:SequenceBeat) {
  const portrait=height>width,key=portrait?'portrait':'landscape';
  const ids=beat.visibleActors??config.overviewActors??config.actors.map(a=>a.id);
  const columns=Math.max(1,Math.ceil(Math.sqrt(ids.length*width/height))),rows=Math.ceil(ids.length/columns);
  const actors:GraphActor[]=ids.map((id,i)=>{
    const actor=config.actors.find(a=>a.id===id);if(!actor)throw new Error(`Unknown graph actor: ${id}`);
    const point=beat.actorPositions?.[id]?.[key]??actor.position?.[key]??{x:.12+(i%columns)*.76/Math.max(1,columns-1),y:.48+Math.floor(i/columns)*.3/Math.max(1,rows-1)};
    return {...actor,x:point.x*width,y:point.y*height,pixels:portrait?140:actor.pixels??174,tileHeight:portrait?140:actor.pixels??174};
  });
  const nodes:WorkflowNodeDef[]=actors.map(a=>({id:a.id,x:a.x,y:a.y,icon:'iso-cube',label:a.label,sublabel:a.visual==='client'||a.visual==='server'?a.role:undefined,accent:'cyan',tilePixels:a.pixels,labelPlacement:'below',labelWidth:portrait?230:270,labelFontSize:portrait?29:31,labelSubfontSize:19}));
  const route=(from:string,to:string,id:string)=>{
    const a=nodes.find(n=>n.id===from),b=nodes.find(n=>n.id===to);if(!a||!b)throw new Error(`Unknown visible endpoint: ${from} -> ${to}`);
    const edge=routeRadialEdge({id,from,to,accent:'cyan',activeRange:[0,1]},nodes,width,height);
    const points=[getPortPoint(a,edge.fromPort!),...(edge.waypoints??[]),getPortPoint(b,edge.toPort!)];
    return {...routePolyline(points),points};
  };
  const connections=(config.connections??[]).filter(c=>ids.includes(c.from)&&ids.includes(c.to)).map((c,i)=>({...c,...route(c.from,c.to,`architecture-${i}`)}));
  const messages=beat.messages.map((message,i)=>{
    const path=route(message.from,message.to,`message-${i}`),middle=path.sample(.5);
    const label=message.labelPosition?.[key];
    const a=actors.find(n=>n.id===message.from)!,b=actors.find(n=>n.id===message.to)!;
    const aligned=Math.abs(a.y-b.y)<25;
    const labelWidth=aligned?Math.min(portrait?270:330,Math.max(140,Math.abs(a.x-b.x)-(a.pixels+b.pixels)/2-24)):portrait?270:330;
    const labelX=label?label.x*width:middle.x,labelTop=label?label.y*height:middle.y-75;
    const textHeight=labelLines(message.label,labelWidth-28,portrait?25:26)*(portrait?25:26)*1.25+12+6+labelLines(message.detail,labelWidth,portrait?22:21)*(portrait?22:21)*1.25+(message.technical?27:0);
    return {...message,path,startX:path.points[0].x,endX:path.points.at(-1)!.x,y:path.points[0].y,labelX,labelTop,labelWidth,textBounds:{x:labelX-labelWidth/2,y:labelTop,width:labelWidth,height:textHeight}};
  });
  return {actors,nodes,connections,rows:messages,portrait};
}

const cache=new WeakMap<SequenceWorkflowConfig,WeakMap<SequenceBeat,Map<string,ReturnType<typeof buildGraph>>>>();
export function layoutWorkflowGraph(width:number,height:number,config:SequenceWorkflowConfig,beat:SequenceBeat,elapsed=0) {
  let byBeat=cache.get(config);if(!byBeat){byBeat=new WeakMap();cache.set(config,byBeat);}
  let bySize=byBeat.get(beat);if(!bySize){bySize=new Map();byBeat.set(beat,bySize);}
  const size=`${width}x${height}`;
  let base=bySize.get(size);if(!base){base=buildGraph(width,height,config,beat);bySize.set(size,base);}
  const {actors,nodes,portrait}=base,key=portrait?'portrait':'landscape';
  const cues=beat.platforms??(beat.platform?[beat.platform]:[]);
  const activeAt=(time:number)=>{
    const active=new Map<string,ProjectionCue>();
    cues.filter(c=>time>=(c.start??0)&&time<(c.end??beat.end-beat.start)).sort((a,b)=>(a.start??0)-(b.start??0)).forEach(c=>active.set(c.entity,c));
    const count=active.size;if(!count)return [];
    const w=count===1?(portrait?860:690):Math.min(portrait?440:620,(width-128)/count);
    const h=count===1?(portrait?500:350):(portrait?330:320);
    const obstacles=[...nodes.flatMap(n=>{const r=nodeRects(n);return [r.tile,r.label];}),...base.rows.map(m=>m.textBounds)];
    const placed:{x:number;y:number;width:number;height:number;compact:boolean}[]=[];
    return [...active.values()].map(cue=>{
      const owner=actors.find(a=>a.id===cue.entity);if(!owner)throw new Error(`Projection owner not visible: ${cue.entity}`);
      const preferred=owner.windowAnchor?.[key]??{x:owner.x/width,y:(owner.y-owner.pixels/2-h/2-60)/height};
      const choices:GraphPoint[]=[];
      for(const dy of [0,-45,45,-100,100,-180,180])for(const dx of [0,-40,40,-100,100,-200,200])choices.push({x:Math.max(48,Math.min(width-w-48,preferred.x*width-w/2+dx)),y:Math.max(portrait?280:150,Math.min(height-h-260,preferred.y*height-h/2+dy))});
      const selected=choices.find(p=>{
        const box=glassWindowBounds({...p,width:w,height:h,compact:count>1});
        return !obstacles.some(o=>intersects(box,o,18))&&!placed.some(o=>intersects(box,glassWindowBounds(o),20));
      });
      if(!selected)throw new Error(`No readable platform placement for ${cue.entity}; author a focus layout for ${beat.id}`);
      const rect={...selected,width:w,height:h,compact:count>1};placed.push(rect);
      return {...rect,cue,anchorX:owner.x,anchorY:owner.y-owner.pixels/2};
    });
  };
  const boundary=Math.max(0,...cues.flatMap(c=>[c.start??0,c.end??beat.end-beat.start]).filter(t=>t<=elapsed));
  const previous=activeAt(boundary-.01),mix=Math.min(1,Math.max(0,(elapsed-boundary)/24));
  const projections=activeAt(elapsed).map(rect=>{
    const old=previous.find(p=>p.cue.entity===rect.cue.entity)??rect;
    const tween=(a:number,b:number)=>a+(b-a)*mix;
    const result={...rect,x:tween(old.x,rect.x),y:tween(old.y,rect.y),width:tween(old.width,rect.width),height:tween(old.height,rect.height)};
    const target={x:Math.max(result.x+20,Math.min(result.x+result.width-20,result.anchorX)),y:result.y+result.height};
    const blocked=nodes.filter(n=>n.id!==rect.cue.entity).some(n=>{const r=nodeRects(n);return segmentHitsRect({x:result.anchorX,y:result.anchorY},target,r.tile)||segmentHitsRect({x:result.anchorX,y:result.anchorY},target,r.label);});
    const owner=actors.find(a=>a.id===rect.cue.entity)!;
    const tether=blocked?[{x:owner.x+owner.pixels/2,y:owner.y},{x:width-20,y:owner.y},{x:width-20,y:result.y+result.height/2},{x:result.x+result.width,y:result.y+result.height/2}]:undefined;
    return {...result,tether};
  });
  return {...base,projections};
}

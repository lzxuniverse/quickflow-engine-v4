import {subjectIdentityMarks,subjectDisplayLabel} from './subjectIdentity';
import {entityProjectionCues} from './entityProjection';
import type {SequenceWorkflowConfig,SequenceBeat,SequenceActor,ProjectionCue,GraphPoint} from './sequenceWorkflow';
import type {WorkflowNodeDef} from './types';
import {routeRadialEdge} from './diagramRouting';
import {getPortPoint} from './nodeGeometry';
import {routePolyline} from './orthogonalRoute';
import {intersects,nodeRects,labelLines} from './layoutGeometry';
import {subjectPort} from './subjectGeometry';
import {glassWindowBounds} from './referenceGlass';
import {placeFlowAnnotation} from './flowAnnotations';
import {progressFooterGeometry} from './stageChromeGeometry';
import {subjectPresentationColor} from './presentationStyle';
import {subjectProjectionOffset} from './ReferenceSubjectArtwork';

type GraphActor=SequenceActor&{x:number;y:number;pixels:number;tileHeight:number};
function buildGraph(width:number,height:number,config:SequenceWorkflowConfig,beat:SequenceBeat) {
  const portrait=height>width,key=portrait?'portrait':'landscape';
  const ids=beat.visibleActors??config.overviewActors??config.actors.map(a=>a.id);
  const columns=Math.max(1,Math.ceil(Math.sqrt(ids.length*width/height))),rows=Math.ceil(ids.length/columns);
  const actors:GraphActor[]=ids.map((id,i)=>{
    const actor=config.actors.find(a=>a.id===id);if(!actor)throw new Error(`Unknown graph actor: ${id}`);
    const point=beat.actorPositions?.[id]?.[key]??actor.position?.[key]??{x:.12+(i%columns)*.76/Math.max(1,columns-1),y:.48+Math.floor(i/columns)*.3/Math.max(1,rows-1)};
    const pixels=portrait?(config.production?((beat.actorPixels??300)>=400?340:(beat.actorPixels??300)>=300?280:250):140):beat.actorPixels??actor.pixels??174;
    const baselineOffset=subjectPort(pixels,pixels,'left').y-pixels/2;
    const marks=subjectIdentityMarks(actor.semanticActor??actor.visual??actor.subject,actor.identityMarks);
    return {...actor,color:subjectPresentationColor(actor.semanticActor??actor.visual??actor.subject,actor.color),label:subjectDisplayLabel(actor.label,actor.semanticActor??actor.visual??actor.subject,marks),identityMarks:marks,x:point.x*width,y:point.y*height-baselineOffset,pixels,tileHeight:pixels};
  });
  const nodes:WorkflowNodeDef[]=actors.map(a=>({identityMarks:a.identityMarks,id:a.id,x:a.x,y:a.y,icon:'iso-cube',label:a.label,sublabel:a.visual==='client'||a.visual==='server'?a.role:undefined,accent:'cyan',tilePixels:a.pixels,labelPlacement:'below',labelWidth:portrait?(config.production?340:230):config.production?Math.max(270,a.pixels):270,labelFontSize:portrait?(config.production?38:29):(config.production?34:31),labelSubfontSize:19}));
  // Center the complete authored graph (including labels), independently of transient popup state.
  const bounds=nodes.map(n=>nodeRects(n).bounds);
  const left=Math.min(...bounds.map(r=>r.x)),right=Math.max(...bounds.map(r=>r.x+r.width));
  const bottom=Math.max(...bounds.map(r=>r.y+r.height));
  const contentBottom=config.production?progressFooterGeometry(width,height,config.chapters?.length??config.beats.length).top-24-(beat.groups?.length?16:0):height-(portrait?290:110);
  const shiftX=beat.presentation?0:width/2-(left+right)/2,shiftY=Math.min(0,contentBottom-bottom);
  nodes.forEach(n=>{n.x+=shiftX;n.y+=shiftY;});
  actors.forEach(a=>{a.x+=shiftX;a.y+=shiftY;if(a.windowAnchor)a.windowAnchor={...a.windowAnchor,[key]:{x:a.windowAnchor[key].x+shiftX/width,y:a.windowAnchor[key].y+shiftY/height}};});
  const groups=(beat.groups??[]).map(group=>{
    const members=nodes.filter(n=>group.actors.includes(n.id)).map(n=>nodeRects(n).bounds);
    if(!members.length)throw new Error(`Empty architecture group ${group.id}`);
    const x=Math.min(...members.map(r=>r.x))-18,y=Math.min(...members.map(r=>r.y))-48;
    const right=Math.max(...members.map(r=>r.x+r.width))+18,bottom=Math.max(...members.map(r=>r.y+r.height))+16;
    return {...group,rect:{x,y,width:right-x,height:bottom-y},header:{x,y,width:right-x,height:36}};
  });
  const pairRoutes=new Map<string,{x:number;y:number}[]>();
  const route=(from:string,to:string,id:string)=>{
    const pair=[from,to].sort(),key=JSON.stringify(pair);
    let canonical=pairRoutes.get(key);
    if(!canonical){
      const a=nodes.find(n=>n.id===pair[0]),b=nodes.find(n=>n.id===pair[1]);if(!a||!b)throw new Error(`Unknown visible endpoints: ${key}`);
      const edge=routeRadialEdge({id,from:pair[0],to:pair[1],accent:'cyan',activeRange:[0,1]},nodes,width,height,[...pairRoutes.values()]);
      canonical=[getPortPoint(a,edge.fromPort!),...(edge.waypoints??[]),getPortPoint(b,edge.toPort!)];pairRoutes.set(key,canonical);
    }
    const points=from===pair[0]?canonical:[...canonical].reverse();
    return {...routePolyline(points),points};
  };
  const connections=(beat.connections??config.connections??[]).filter(c=>ids.includes(c.from)&&ids.includes(c.to)).map((c,i)=>({...c,...route(c.from,c.to,`architecture-${i}`)}));
  const messages=beat.messages.map((message,i)=>{
    const path=route(message.from,message.to,`message-${i}`),middle=path.sample(.5);
    const annotation=config.production&&beat.presentation?placeFlowAnnotation(message.label,path,nodes,[...(beat.platforms??[]).flatMap(p=>p.placement?[p.placement[key]]:[]),...groups.map(g=>g.header)],connections,width,height,progressFooterGeometry(width,height,config.chapters?.length??config.beats.length).top-24):undefined;
    const label=message.labelPosition?.[key];
    const a=actors.find(n=>n.id===message.from)!,b=actors.find(n=>n.id===message.to)!;
    const aligned=Math.abs(a.y-b.y)<25;
    const labelWidth=config.production?(portrait?480:600):aligned?Math.min(portrait?270:330,Math.max(140,Math.abs(a.x-b.x)-(a.pixels+b.pixels)/2-24)):portrait?270:330;
    const labelX=label?label.x*width+(config.production?0:shiftX):middle.x,labelTop=label?label.y*height+(config.production?0:shiftY):middle.y-75;
    const badgeFont=portrait&&config.production?32:portrait?25:26,detailFont=portrait&&config.production?28:portrait?22:21;
    const textHeight=labelLines(message.label,labelWidth-28,badgeFont)*badgeFont*1.25+12+6+labelLines(message.detail,labelWidth,detailFont)*detailFont*1.25+(message.technical?27:0);
    return {...message,path,startX:path.points[0].x,endX:path.points.at(-1)!.x,y:path.points[0].y,labelX,labelTop,labelWidth,textBounds:{x:labelX-labelWidth/2,y:labelTop,width:labelWidth,height:textHeight},annotationLabel:undefined as string|undefined,annotationLines:undefined as string[]|undefined,annotationFont:undefined as number|undefined,...annotation};
  });
  return {actors,nodes,connections,rows:messages,portrait,groups};
}

const cache=new WeakMap<SequenceWorkflowConfig,WeakMap<SequenceBeat,Map<string,ReturnType<typeof buildGraph>>>>();
export function layoutWorkflowGraph(width:number,height:number,config:SequenceWorkflowConfig,beat:SequenceBeat,elapsed=0) {
  let byBeat=cache.get(config);if(!byBeat){byBeat=new WeakMap();cache.set(config,byBeat);}
  let bySize=byBeat.get(beat);if(!bySize){bySize=new Map();byBeat.set(beat,bySize);}
  const size=`${width}x${height}`;
  let base=bySize.get(size);if(!base){base=buildGraph(width,height,config,beat);bySize.set(size,base);}
  const {actors,nodes,portrait}=base,key=portrait?'portrait':'landscape';
  const cues=entityProjectionCues(config,beat);
  const activeAt=(time:number)=>{
    const active=new Map<string,ProjectionCue>();
    cues.filter(c=>time>=(c.start??0)&&time<(c.end??beat.end-beat.start)).sort((a,b)=>(a.start??0)-(b.start??0)).forEach(c=>active.set(c.entity,c));
    const count=active.size;if(!count)return [];
    const w=count===1?(portrait?860:690):Math.min(portrait?440:620,(width-128)/count);
    const h=count===1?(portrait?500:350):(portrait?330:320);
    const obstacles=[...nodes.flatMap(n=>{const r=nodeRects(n);return [r.tile,r.label];}),...base.groups.map(g=>g.header),...base.rows.map(m=>m.textBounds)];
    const placed:{x:number;y:number;width:number;height:number;compact:boolean}[]=[];
    return [...active.values()].map(cue=>{
      const owner=actors.find(a=>a.id===cue.entity);if(!owner)throw new Error(`Projection owner not visible: ${cue.entity}`);
      const preferred=owner.windowAnchor?.[key]??{x:owner.x/width,y:(owner.y-owner.pixels/2-h/2-60)/height};
      const choices:GraphPoint[]=[];
      for(const dy of [0,-45,45,-100,100,-180,180])for(const dx of [0,-40,40,-100,100,-200,200])choices.push({x:Math.max(48,Math.min(width-w-48,preferred.x*width-w/2+dx)),y:Math.max(portrait?280:125,Math.min(height-h-260,preferred.y*height-h/2+dy))});
      // Last-resort safe candidates support low/right/internal owners too; identity never selects a slot.
      for(const x of [preferred.x*width-w/2,48,width-w-48])choices.push({x:Math.max(48,Math.min(width-w-48,x)),y:portrait?280:125});
      const authored=cue.placement?.[key],windowWidth=authored?.width??w,windowHeight=authored?.height??h;
      const selected=(authored?[authored]:choices).find(p=>{
        const box=glassWindowBounds({...p,width:windowWidth,height:windowHeight,compact:count>1});
        if(box.x<20||box.x+box.width>width-20||box.y<120||box.y+box.height>height-180)return false;
        return !obstacles.some(o=>intersects(box,o,18))&&!placed.some(o=>intersects(box,glassWindowBounds(o),20));
      });
      if(!selected)throw new Error(`No readable platform placement for ${cue.entity}; author a focus layout for ${beat.id}`);
      const rect={x:selected.x,y:selected.y,width:windowWidth,height:windowHeight,compact:count>1};placed.push(rect);
      return {...rect,cue,anchorX:owner.x,anchorY:owner.y+subjectProjectionOffset(owner.semanticActor??owner.visual??owner.subject,owner.pixels)};
    });
  };
  const boundary=Math.max(0,...cues.flatMap(c=>[c.start??0,c.end??beat.end-beat.start]).filter(t=>t<=elapsed));
  const previous=activeAt(boundary-.01),mix=Math.min(1,Math.max(0,(elapsed-boundary)/24));
  const active=activeAt(elapsed);
  const projections=active.map(rect=>{
    const old=previous.find(p=>p.cue.entity===rect.cue.entity)??rect;
    const tween=(a:number,b:number)=>a+(b-a)*mix;
    const result={...rect,x:tween(old.x,rect.x),y:tween(old.y,rect.y),width:tween(old.width,rect.width),height:tween(old.height,rect.height)};
    const occluders=[...nodes.filter(n=>n.id!==rect.cue.entity).flatMap(n=>[nodeRects(n).tile,nodeRects(n).label]),...base.groups.map(g=>g.header),...active.filter(p=>p.cue.entity!==rect.cue.entity)];
    return {...result,occluders};
  });
  return {...base,projections};
}

import type {EntityProjectionCue} from './entityProjection';
import type {CalloutDef, NarrationSegment, WorkflowEdgeDef, WorkflowNodeDef} from './types';

export type SculptedSubject = 'traveler' | 'chat' | 'connector' | 'hotel' | 'ticket';
export interface RadialEntity {id:string; label:string; subject:SculptedSubject; color:string}
export interface RadialBeat {
  id:string; start:number; end:number; title:string; caption:string;
  focus?:string; companions?:string[];
  framing?:'workflow'|'interaction';
  active:string[];
  connections:[string,string][];
  projection?:EntityProjectionCue;
}
export interface RadialStoryConfig {
  title:string; durationInFrames:number; fps:number; center:string;
  entities:RadialEntity[]; beats:RadialBeat[]; narration:NarrationSegment[];
  sampleLabel:string;
}

/** Stable positions are authored independently from explicit workflow edges. */
export function layoutRadialStory(config:RadialStoryConfig,beat:RadialBeat,width:number,height:number):WorkflowNodeDef[] {
  const portrait=height>width;
  const ids=beat.focus?[beat.focus,...(beat.companions??[])]:[config.center,...config.entities.filter(n=>n.id!==config.center).map(n=>n.id)];
  return ids.map((id,i)=>{
    const entity=config.entities.find(e=>e.id===id);
    if(!entity) throw new Error(`Unknown radial entity: ${id}`);
    let x=width/2, y=portrait?900:540;
    if(beat.focus) {
      y=beat.framing==='workflow'?(portrait?850:510):(portrait?1160:730);
      if(i>0) {x=width*(i===1?0.22:0.78);y=beat.framing==='workflow'?(portrait?1250:690):(portrait?1480:750);}
    } else if(i>0) {
      const angle=(-135+(i-1)*90)*Math.PI/180;
      x+=Math.cos(angle)*(portrait?430:510);
      y+=Math.sin(angle)*(portrait?530:300);
    }
    return {id,label:entity.label,icon:'iso-cube',x,y,accent:'cyan',tilePixels:!beat.focus&&id===config.center?200:180,labelWidth:portrait?260:400,labelFontSize:portrait?34:30,labelSubfontSize:22,labelPlacement:'below'};
  });
}

export function storyCallouts(beat:RadialBeat):CalloutDef[] {
  const p=beat.projection;
  return p?[{id:beat.id,nodeId:p.entity,title:p.title??(p.kind==='chat'?'ChatGPT':p.kind==='hotel'?'Hotel system':p.application?.title??p.platform??'Workflow detail'),lines:[],accent:'cyan',frameRange:[beat.start,beat.end],platform:p.kind==='chat'?'chatgpt':p.kind==='hotel'?'booking':p.platform}]:[];
}

export function storyEdges(beat:RadialBeat):WorkflowEdgeDef[] {
  return beat.connections.map(([from,to],i)=>({id:`${beat.id}-${i}`,from,to,accent:i%2?'violet':'cyan',activeRange:[beat.start+15,beat.end-15],badge:'arrow'}));
}

import type {PlatformMockupKind,CalloutDef} from './types';
import type {SequenceBeat,SequenceWorkflowConfig} from './sequenceWorkflow';
import {chapterActorActivation} from './chapterActivation';
import type {NarrationCue} from './narrationTiming';

export interface ApplicationProjection {
  id:string;title:string;accent:string;domain?:string;
  layout:'table'|'editor'|'inbox'|'dashboard'|'form';
  headline?:string;tabs?:string[];columns?:string[];rows?:string[][];
  fields?:[string,string][];messages?:{author:string;text:string}[];actions?:string[];
}
export interface ProjectionContent {
  kind:'chat'|'hotel'|'platform'|'application'|'detail';
  platform?:PlatformMockupKind;application?:ApplicationProjection;title?:string;
  prompt?:string;answer?:string;status:string;action?:string;facts?:[string,string][];
  room?:{available:number;nightlyRate:string};platformMeta?:CalloutDef['platformMeta'];
  result?:{property:string;stay:string;guests:string;nightlyRate:string;total:string;available:number;nights?:number;state:'available'|'confirmed'|'unavailable'|'unknown';confirmation?:string};
  approvedAt?:number;
}
export type EntityProjectionCue=ProjectionContent&{entity:string;start?:number;end?:number;afterArrival?:boolean;readableAt?:NarrationCue;summary?:string;placement?:{landscape:{x:number;y:number;width:number;height:number};portrait:{x:number;y:number;width:number;height:number}}};
export interface ActorProjection {
  when:'authored'|'activation';durationFrames?:number;content:ProjectionContent;
}

/** Capability belongs to any actor; neither entity IDs nor icon geometry select a window. */
export function entityProjectionCues(config:SequenceWorkflowConfig,beat:SequenceBeat):EntityProjectionCue[]{
  const authored=beat.platforms??(beat.platform?[beat.platform]:[]);
  const result:EntityProjectionCue[]=[...authored];
  for(const actor of config.actors){
    const descriptor=actor.projection;
    if(!descriptor||descriptor.when!=='activation'||authored.some(c=>c.entity===actor.id)||!(beat.visibleActors??config.overviewActors??config.actors.map(a=>a.id)).includes(actor.id))continue;
    const at=chapterActorActivation(config,beat,actor.id);if(at===undefined||at>=beat.end)continue;
    const start=at-beat.start;
    result.push({...descriptor.content,entity:actor.id,start,end:Math.min(beat.end-beat.start,start+(descriptor.durationFrames??beat.end-beat.start))});
  }
  return result.map(cue=>{
    const actor=config.actors.find(a=>a.id===cue.entity);if(!actor)throw new Error(`Unknown projection entity: ${cue.entity}`);
    const resolved={...actor.projection?.content,...cue,platform:cue.platform??actor.platform??actor.projection?.content.platform};
    if(resolved.kind==='platform'&&!resolved.platform)throw new Error(`Platform projection for ${actor.id} needs a platform identifier`);
    if(resolved.kind==='application'&&!resolved.application)throw new Error(`Application projection for ${actor.id} needs an application definition`);
    if(resolved.application?.layout==='table'){
      if(!resolved.application.columns?.length)throw new Error(`Application table for ${actor.id} needs column headings`);
      if(resolved.application.rows?.some(row=>row.length!==resolved.application!.columns!.length))throw new Error(`Application table for ${actor.id} has mismatched columns`);
    }
    const duration=beat.end-beat.start;
    if((resolved.start??0)<0||(resolved.end??duration)>duration||(resolved.end??duration)<=(resolved.start??0))throw new Error(`Projection timing outside chapter: ${actor.id}`);
    return resolved;
  });
}

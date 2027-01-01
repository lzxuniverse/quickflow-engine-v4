import type {NarrationSegment,WorkflowSceneDef} from './types';
import type {SequenceBeat,SequenceWorkflowConfig} from './sequenceWorkflow';

import {signalTravelFrames} from './workflowTiming';
export {SIGNAL_TRAVEL_FRAMES} from './workflowTiming';
const clean=(text:string)=>text.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
export function narratedActivationFrames(aliases:readonly string[],narration:readonly NarrationSegment[],fps:number,start:number,end:number){
  const terms=[...new Set(aliases.map(clean).filter(Boolean))],events:number[]=[];
  for(const segment of narration){
    const words=segment.words??[];
    for(let i=0;i<words.length;i++)for(const term of terms){
      const length=term.split(' ').length;
      if(clean(words.slice(i,i+length).map(w=>w.text).join(' '))!==term)continue;
      const at=segment.startFrame+Math.round(words[i].startSeconds*fps);
      // Every chapter starts idle. Only events inside this chapter may latch it.
      if(at>start&&at<end)events.push(at);
    }
  }
  return events;
}
const cache=new WeakMap<SequenceWorkflowConfig,WeakMap<SequenceBeat,Map<string,number|undefined>>>();
export function chapterActorActivation(config:SequenceWorkflowConfig,beat:SequenceBeat,id:string){
  let chapters=cache.get(config);if(!chapters){chapters=new WeakMap();cache.set(config,chapters);}
  let actors=chapters.get(beat);if(!actors){actors=new Map();chapters.set(beat,actors);}
  if(actors.has(id))return actors.get(id);
  const actor=config.actors.find(a=>a.id===id);if(!actor)throw new Error(`Unknown chapter actor ${id}`);
  const aliases=actor.narrationAliases??[actor.label];
  const chapter=config.chapters?.find(c=>c.id===beat.chapterId),scope=chapter?config.beats.filter(b=>b.chapterId===chapter.id):[beat];
  const events=narratedActivationFrames(aliases,config.narration,config.fps,chapter?.start??beat.start,chapter?.end??beat.end);
  for(const scene of scope)for(const message of scene.messages){
    if(message.from===id)events.push(scene.start+Math.max(1,message.at));
    if(message.to===id)events.push(scene.start+message.at+signalTravelFrames(message));
  }
  for(const scene of scope)for(const event of scene.activationCues??[])if(event.entity===id)events.push(scene.start+Math.max(1,event.at));
  const first=events.length?Math.min(...events):undefined;actors.set(id,first);return first;
}
export function legacyChapterActivation(scene:WorkflowSceneDef,narration:readonly NarrationSegment[],fps:number,id:string){
  const node=scene.nodes.find(n=>n.id===id);if(!node)return undefined;
  const start=scene.frameRange[0],end=scene.frameRange[1];
  const events=narratedActivationFrames(node.narrationAliases??[node.label??'',node.platform??''],narration,fps,start,end);
  for(const edge of scene.edges){if(edge.from===id)events.push(Math.max(start+1,edge.activeRange[0]));if(edge.to===id)events.push(edge.activeRange[1]);}
  for(const cue of scene.activationCues??[])if(cue.nodeId===id)events.push(Math.max(start+1,cue.frame));
  const valid=events.filter(at=>at>start&&at<end&&at>=(node.enterFrame??start));
  return valid.length?Math.min(...valid):undefined;
}
/** One oscillator for all artwork; only the short activation ease depends on actor age. */
export function subjectMotionAt(frame:number,fps:number,firstAt:number|undefined){
  if(firstAt===undefined||frame<firstAt)return {y:0,glow:0};
  const t=Math.min(1,Math.max(0,(frame-firstAt)/24)),amount=t*t*(3-2*t);
  const phase=frame/Math.max(1,fps)*Math.PI*2/7;
  return {y:-2*(1-Math.cos(phase))*amount,glow:(.65+.25*Math.sin(phase))*amount};
}

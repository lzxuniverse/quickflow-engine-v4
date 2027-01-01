import type {ArchitectureWorkflowConfig,SequenceActor,SequenceBeat,ArchitectureChapterInfo,ArchitectureConnection,ProjectionCue,WorkflowMessage} from './sequenceWorkflow';
import type {NarrationSegment,BuildPromptVariant} from './types';
import {storyStage,type StoryStaging} from './storyStaging';
import {alignResultChain,narrationCueFrame,type NarrationCue} from './narrationTiming';
import {signalTravelFrames,PROJECTION_ASSEMBLY_FRAMES} from './workflowTiming';

interface AuthoredScene {id:string;title:string;caption:string;narration:string;actors:string[];connections?:ArchitectureConnection[];flow:{fromActor:string;toActor:string;label:string;detail:string;fraction:number;word?:string;timing?:NarrationCue&{phase?:'dispatch'|'arrival'}}[];projections:ProjectionCue[];staging?:StoryStaging;view?:'workflow'|'roadmap'|'build-ai';language?:string;promptPage?:string;portal?:'in'|'out'}
export interface AuthoredArchitectureEpisode {title:string;protocolVersion:string;fps:number;sampleLabel?:string;overviewActors?:string[];connections?:ArchitectureConnection[];chapters:{id:string;title:string;targetSeconds:number;scenes:AuthoredScene[]}[]}

/** Audio-first assembly: no narration speed-up, silent multi-minute slots, or episode-specific rendering code. */
export function compileArchitectureEpisode(script:AuthoredArchitectureEpisode,assets:{segments:NarrationSegment[]},actorLibrary:SequenceActor[],prompts:BuildPromptVariant[]):ArchitectureWorkflowConfig{
  const fps=script.fps,chapters:ArchitectureChapterInfo[]=[],beats:SequenceBeat[]=[],narration:NarrationSegment[]=[];
  let cursor=0;
  const raw=script.chapters.flatMap(c=>c.scenes),speechTotal=raw.reduce((sum,s)=>{const asset=assets.segments.find(a=>a.id===s.id);if(!asset?.audioDurationSeconds)throw new Error(`Missing measured voiceover: ${s.id}`);return sum+Math.ceil(asset.audioDurationSeconds*fps);},0);
  const minimum=raw.length*30,contentFrames=Math.max(720*fps,speechTotal+minimum),extra=Math.max(0,contentFrames-speechTotal-minimum);
  if(contentFrames+724>900*fps)throw new Error('Natural narration exceeds the production maximum; shorten the script, never accelerate speech.');
  for(const chapter of script.chapters){
    const chapterStart=cursor;
    for(const scene of chapter.scenes){
      const asset=assets.segments.find(a=>a.id===scene.id)!;
      const duration=Math.ceil(asset.audioDurationSeconds!*fps)+30+Math.floor(extra/raw.length),start=cursor;
      cursor+=duration;
      const view=scene.view??'workflow',ids=scene.actors;
      const stage=scene.staging??storyStage('architecture',ids,scene.projections.map(p=>p.entity));
      const positions=stage.positions;
      const platformCues=scene.projections.map((cue,i)=>{
        const owner=positions[cue.entity];if(!owner)throw new Error(`Projection owner ${cue.entity} absent in ${scene.id}`);
        const placement=cue.placement??stage.projections?.[cue.entity];
        return {...cue,start:cue.start??20,end:cue.end??duration-18,placement};
      });
      const messages:WorkflowMessage[]=scene.flow.map(flow=>{
        const word=flow.word?asset.words?.find(w=>w.text.toLowerCase().replace(/[^a-z0-9]/g,'')===flow.word!.toLowerCase()):undefined;
        const at=flow.timing?narrationCueFrame(asset,flow.timing,fps)-(flow.timing.phase==='arrival'?signalTravelFrames({}):0):Math.max(45,Math.min(duration-100,word?8+Math.round(word.startSeconds*fps):Math.round(duration*flow.fraction)));
        if(at<1||at+signalTravelFrames({})>=duration)throw new Error(`Narration event outside scene: ${scene.id}`);
        return {from:flow.fromActor,to:flow.toActor,label:flow.label,detail:flow.detail,at,
          kind:/result|confirm|available|unavailable|existing|answer/i.test(flow.label)?'result' as const:'request' as const,
          labelPosition:stage.annotation};
      });
      for(const cue of platformCues){
        if(cue.readableAt)alignResultChain(messages,cue.entity,narrationCueFrame(asset,cue.readableAt,fps));
      }
      for(const cue of platformCues){
        const incoming=messages.filter(m=>m.to===cue.entity);
        if((cue.result||cue.afterArrival)&&incoming.length){cue.start=Math.max(cue.start??0,...incoming.map(m=>m.at+signalTravelFrames(m)));if(cue.start>duration-150)throw new Error(`Insufficient result reading time in ${scene.id}; retime the actual flow instead of showing data early.`);}
        if(cue.readableAt&&cue.start+PROJECTION_ASSEMBLY_FRAMES!==narrationCueFrame(asset,cue.readableAt,fps))throw new Error(`Projection placement timing conflicts with spoken result in ${scene.id}`);
        if(cue.action){const approval=messages.find(m=>(m.to===cue.entity||m.from===cue.entity)&&/approv/i.test(m.label));cue.approvedAt=approval?Math.max(0,approval.at+signalTravelFrames(approval)-(cue.start??0)-PROJECTION_ASSEMBLY_FRAMES):undefined;}
      }
      const prompt=view==='build-ai'?prompts.find(p=>p.language===scene.language):undefined;
      const paragraphs=prompt?.prompt.split('\n\n')??[];
      const half=Math.ceil(paragraphs.length/2);
      beats.push({id:scene.id,chapterId:chapter.id,start,end:cursor,title:scene.title,caption:scene.caption,messages,view,visibleActors:ids,actorPositions:positions,platforms:platformCues,
        connections:scene.connections??scene.flow.map(f=>({from:f.fromActor,to:f.toActor})).filter((f,i,all)=>all.findIndex(a=>a.from===f.from&&a.to===f.to)===i),
        buildPrompt:prompt?{...prompt,prompt:(scene.promptPage==='verify'?paragraphs.slice(half):paragraphs.slice(0,half)).join('\n\n')}:undefined,
        portal:scene.portal,presentation:stage.presentation,focus:stage.focus,groups:stage.groups,actorPixels:stage.actorPixels,
      });
      narration.push({...asset,startFrame:start+8,windowFrames:duration-8});
    }
    chapters.push({id:chapter.id,title:chapter.title,start:chapterStart,end:cursor});
  }
  for(const beat of beats)if(beat.view==='roadmap')beat.roadmapItems=chapters.filter(c=>c.id!=='journey').map(c=>({id:c.id,title:c.title.replace(/^\d · /,''),outcome:script.chapters.find(s=>s.id===c.id)!.scenes[0].caption,frameRange:[0,beat.end-beat.start]}));
  return {production:true,closing:true,chapters,durationInFrames:cursor,fps,previewPlaybackRate:.75,actors:actorLibrary,overviewActors:script.overviewActors??actorLibrary.map(a=>a.id),connections:script.connections??[],beats,narration,sampleLabel:script.sampleLabel??'Illustrative example · sample data'};
}

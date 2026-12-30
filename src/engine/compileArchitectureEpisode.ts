import type {ArchitectureWorkflowConfig,SequenceActor,SequenceBeat,ArchitectureChapterInfo,OrientationPoints,ProjectionCue} from './sequenceWorkflow';
import type {NarrationSegment,BuildPromptVariant} from './types';

interface AuthoredScene {id:string;title:string;caption:string;narration:string;actors:string[];flow:{fromActor:string;toActor:string;label:string;detail:string;fraction:number}[];projections:ProjectionCue[];view?:'workflow'|'roadmap'|'build-ai';language?:string;promptPage?:string;portal?:'in'|'out'}
export interface AuthoredArchitectureEpisode {title:string;protocolVersion:string;fps:number;chapters:{id:string;title:string;targetSeconds:number;scenes:AuthoredScene[]}[]}
const pos=(x:number,y:number,px:number,py:number):OrientationPoints=>({landscape:{x,y},portrait:{x:px,y:py}});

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
      const hasProjection=scene.projections.length>0,two=scene.projections.length>1;
      const positions:Record<string,OrientationPoints>={};
      ids.forEach((id,i)=>{
        const x=ids.length===1?.5:.12+i*.76/(ids.length-1);
        const columns=hasProjection?(ids.length>3?2:Math.min(3,ids.length)):Math.min(2,ids.length),row=Math.floor(i/columns),rows=Math.ceil(ids.length/columns);
        const px=columns===1?.5:.18+(i%columns)*.64/(columns-1);
        const py=hasProjection?(rows>1?.60+row*.19:.78):(rows===1?.55:.34+row*.40/(rows-1));
        positions[id]=pos(x,hasProjection?.78:.55,px,py);
      });
      const platformCues=scene.projections.map((cue,i)=>{
        const owner=positions[cue.entity];if(!owner)throw new Error(`Projection owner ${cue.entity} absent in ${scene.id}`);
        const placement={
          landscape:{x:two?(i===0?70:1050):Math.max(64,Math.min(1056,owner.landscape.x*1920-400)),y:170,width:760,height:380},
          portrait:{x:90,y:two?(i===0?260:740):300,width:900,height:two?440:500},
        };
        return {...cue,start:cue.start??20,end:cue.end??duration-18,placement};
      });
      const messages=scene.flow.map((flow,i)=>({from:flow.fromActor,to:flow.toActor,label:flow.label,detail:flow.detail,at:Math.max(45,Math.min(duration-100,Math.round(duration*flow.fraction))),kind:/result|confirm|available|unavailable|existing|answer/i.test(flow.label)?'result' as const:'request' as const,
        labelPosition:pos(.5,hasProjection?.58:.41,.5,hasProjection?.68:.25),
      }));
      // Each route's annotation is authored above its own midpoint rather than stacked centrally.
      messages.forEach((message,i)=>{
        const a=positions[message.from],b=positions[message.to];
        message.labelPosition=pos(.5,hasProjection?.53:.28,.5,hasProjection?(two?.64:.45):.14);
      });
      const prompt=view==='build-ai'?prompts.find(p=>p.language===scene.language):undefined;
      const paragraphs=prompt?.prompt.split('\n\n')??[];
      const half=Math.ceil(paragraphs.length/2);
      beats.push({id:scene.id,chapterId:chapter.id,start,end:cursor,title:scene.title,caption:scene.caption,messages,view,visibleActors:ids,actorPositions:positions,platforms:platformCues,
        connections:scene.flow.map(f=>({from:f.fromActor,to:f.toActor})).filter((f,i,all)=>all.findIndex(a=>a.from===f.from&&a.to===f.to)===i),
        buildPrompt:prompt?{...prompt,prompt:(scene.promptPage==='verify'?paragraphs.slice(half):paragraphs.slice(0,half)).join('\n\n')}:undefined,
        portal:scene.portal,
      });
      narration.push({...asset,startFrame:start+8,windowFrames:duration-8});
    }
    chapters.push({id:chapter.id,title:chapter.title,start:chapterStart,end:cursor});
  }
  for(const beat of beats)if(beat.view==='roadmap')beat.roadmapItems=chapters.filter(c=>c.id!=='journey').map(c=>({id:c.id,title:c.title.replace(/^\d · /,''),outcome:script.chapters.find(s=>s.id===c.id)!.scenes[0].caption,frameRange:[0,beat.end-beat.start]}));
  return {production:true,closing:true,chapters,durationInFrames:cursor,fps,previewPlaybackRate:.75,actors:actorLibrary,overviewActors:['guest','chatgpt','server','api','hotel'],connections:[],beats,narration,sampleLabel:'Illustrative integration · fictional hotel and sample data'};
}

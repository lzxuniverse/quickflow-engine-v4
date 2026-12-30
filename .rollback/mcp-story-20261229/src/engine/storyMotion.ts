import type {AudienceStoryBeat,NarrationSegment} from './types';

export const unit=(value:number)=>Math.max(0,Math.min(1,value));
export const easeOut=(value:number)=>1-(1-unit(value))**3;
export const reveal=(frame:number,start:number,length=24)=>easeOut((frame-start)/Math.max(1,length));

/** Pure frame-based choreography: scrubbing and rendering produce identical actions. */
export function resolveStoryView(source:AudienceStoryBeat,sceneLocal:number,duration:number) {
  const steps=source.steps??[];
  const selected=steps.reduce<(typeof steps)[number]|undefined>((last,step)=>step.at*duration<=sceneLocal?step:last,undefined);
  const next=selected?steps.find(step=>step.at>selected.at):undefined;
  const offset=selected?Math.round(selected.at*duration):0;
  return {beat:selected?.beat??source,offset,local:sceneLocal-offset,
    duration:selected?Math.round(((next?.at??1)-selected.at)*duration):duration};
}

export function storyMotionState(beat:AudienceStoryBeat,local:number,duration:number,fps:number,
  narration?:NarrationSegment,sceneStart=0,offset=0) {
  const typingFrames=Math.min(fps*2.0,duration*0.24);
  const sendFrame=Math.round(typingFrames+8);
  const response=beat.assistantMessage??'';
  const replyLength=Math.max(1,Math.min(response.length*1.25,duration-sendFrame-32));
  const wordFrame=(terms:string[],fallback:number)=>{
    const match=narration?.words?.find(word=>terms.includes(word.text.toLowerCase().replace(/[^a-z0-9]/g,'')));
    const at=match&&narration?Math.round(narration.startFrame+match.startSeconds*fps)-sceneStart-offset:undefined;
    return at!==undefined&&at>=0&&at<duration-24?at:fallback;
  };
  const replyStart=Math.max(sendFrame+24,Math.min(wordFrame(['answer','reply','respond'],duration*.34),duration-replyLength-18));
  const roomStart=wordFrame(['three','available','availability'],36);
  const priceStart=Math.max(roomStart+20,Math.min(wordFrame(['eighty','price','prices'],Math.min(duration*.35,160)),duration-65));
  const confirmStart=Math.min(wordFrame(['confirm','confirmation'],Math.min(duration*.55,180)),duration-60);
  return {
    enter:reveal(local,0,24),exit:unit((local-(duration-16))/16),
    typing:unit(local/Math.max(1,typingFrames)),sendFrame,sent:local>=sendFrame,
    send:reveal(local,sendFrame,18),replyStart,reply:unit((local-replyStart)/replyLength),
    search:unit((local-sendFrame-12)/Math.max(45,Math.min(duration*.35,180))),
    room:reveal(local,roomStart,30),price:reveal(local,priceStart,36),
    confirm:reveal(local,confirmStart,24),confirmStart,
    flight:unit((local-(duration-23))/23),
  };
}

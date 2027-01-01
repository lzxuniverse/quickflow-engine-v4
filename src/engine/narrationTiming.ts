import type {NarrationSegment} from './types';
import type {WorkflowMessage} from './sequenceWorkflow';
import {PROJECTION_ASSEMBLY_FRAMES,SIGNAL_TRAVEL_FRAMES} from './workflowTiming';

export interface NarrationCue {phrase:string;occurrence?:number;offsetFrames?:number}
const tokens=(text:string)=>text.toLowerCase().match(/[a-z0-9]+/g)??[];
/** Resolve against measured words from the final audio asset; missing anchors fail compilation. */
export function narrationCueFrame(asset:NarrationSegment,cue:NarrationCue,fps:number){
  const words=(asset.words??[]).flatMap(w=>tokens(w.text).map(text=>({text,start:w.startSeconds})));
  const phrase=tokens(cue.phrase),matches:number[]=[];
  if(!phrase.length)throw new Error('Narration timing requires a nonempty phrase');
  for(let i=0;i<=words.length-phrase.length;i++)if(phrase.every((text,j)=>words[i+j].text===text))matches.push(words[i].start);
  const match=matches[(cue.occurrence??1)-1];
  if(match===undefined)throw new Error(`Narration phrase missing: ${cue.phrase} in ${asset.id}`);
  return 8+Math.round(match*fps)+(cue.offsetFrames??0);
}

/** Back-schedule a real, unbranched return path to make the result readable at its spoken cue. */
export function alignResultChain(messages:WorkflowMessage[],entity:string,readableAt:number){
  const chain:WorkflowMessage[]=[],seen=new Set<string>();let target=entity;
  while(true){
    if(seen.has(target))throw new Error('Narration-synchronized result path contains a cycle');
    seen.add(target);
    const incoming=messages.filter(m=>m.to===target);
    if(!incoming.length)break;
    if(incoming.length!==1)throw new Error('Narration-synchronized result path needs explicit unbranched dependencies');
    chain.unshift(incoming[0]);target=incoming[0].from;
  }
  if(!chain.length)throw new Error(`No incoming result path for ${entity}`);
  const arrival=readableAt-PROJECTION_ASSEMBLY_FRAMES;
  const travel=Math.min(SIGNAL_TRAVEL_FRAMES,Math.floor((arrival-1)/chain.length));
  if(travel<18)throw new Error('Narration cue leaves insufficient time for a readable causal result path');
  const start=arrival-chain.length*travel;
  chain.forEach((message,i)=>{message.at=start+i*travel;message.travelFrames=travel;});
}

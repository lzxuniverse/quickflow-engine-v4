import React from 'react';
import {VividSubjectIcon} from './VividSubjectIcon';
import {ProofArtwork,type ProofSubject} from './ProofArtwork';
import {proofTileMaterial} from './proofStyle';
import type {SequenceActor} from './sequenceWorkflow';

export const WorkflowSubjectTile:React.FC<{actor:SequenceActor;active:boolean;width:number;height:number}>=({actor,active,width,height})=>{
  const kind=actor.visual??({chat:'chatgpt',connector:'link',hotel:'hotel',ticket:'room-data',traveler:'user'} as const)[actor.subject];
  const native=['user','chatgpt','link','hotel','room-data'].includes(kind);
  return <div aria-label={actor.label} data-subject-style="proof-v1" style={{position:'relative',width,height,...(native?{}:proofTileMaterial(actor.color,active)),filter:active?`drop-shadow(0 0 12px ${actor.color}80)`:undefined}}>
    {native?<ProofArtwork subject={kind as ProofSubject} tile/>:<div style={{position:'absolute',inset:'8%'}}><VividSubjectIcon actor={actor}/></div>}
  </div>;
};

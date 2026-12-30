import {referenceSubjectActor} from './ReferenceSubjectArtwork';
import React from 'react';
import type {SequenceActor} from './sequenceWorkflow';
import {subjectActorForVisual} from './IsometricSubject';
import {SemanticActorArtwork} from './subjects/ActorArtwork';
export const VividSubjectIcon:React.FC<{actor:SequenceActor}>=({actor})=>{
  const kind=actor.visual??({chat:'chatgpt',connector:'link',hotel:'hotel',ticket:'room-data',traveler:'user'} as const)[actor.subject];
  return <svg viewBox="0 0 200 220" style={{width:'100%',height:'100%'}}><SemanticActorArtwork actor={referenceSubjectActor(actor.semanticActor??subjectActorForVisual[kind])} w={200} h={220} accent={actor.color}/></svg>;
};

import React from 'react';
import type {SequenceActor} from './sequenceWorkflow';
import {ProofArtwork,TechnicalArtwork,type ProofSubject} from './ProofArtwork';

/** Compatibility entrypoint: all artwork now comes from the owner-selected proof family. */
export const VividSubjectIcon:React.FC<{actor:SequenceActor}>=({actor})=>{
  const kind=actor.visual??({chat:'chatgpt',connector:'link',hotel:'hotel',ticket:'room-data',traveler:'user'} as const)[actor.subject];
  return ['user','chatgpt','link','hotel','room-data'].includes(kind)?<ProofArtwork subject={kind as ProofSubject}/>:<TechnicalArtwork kind={kind}/>;
};

import React from 'react';
import {IsometricSubject,subjectActorForVisual,type SubjectReceipt} from './IsometricSubject';
import type {SequenceActor} from './sequenceWorkflow';

export const WorkflowSubjectTile:React.FC<{actor:SequenceActor;active:boolean;width:number;height:number;frame?:number;fps?:number;activeSince?:number;receipts?:readonly SubjectReceipt[]}>=({actor,active,width,height,...motion})=>{
  const kind=actor.visual??({chat:'chatgpt',connector:'link',hotel:'hotel',ticket:'room-data',traveler:'user'} as const)[actor.subject];
  return <IsometricSubject id={actor.id} actor={actor.semanticActor??subjectActorForVisual[kind]} color={actor.color} active={active} width={width} height={height} {...motion}/>;
};

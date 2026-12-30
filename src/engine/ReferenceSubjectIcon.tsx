import React from 'react';
import type {SculptedSubject} from './radialStory';
import {SemanticActorArtwork} from './subjects/ActorArtwork';
const subjects:Record<SculptedSubject,string>={traveler:'human',chat:'ai-model',connector:'api-gateway',hotel:'booking-system',ticket:'database'};
export const ReferenceSubjectIcon:React.FC<{subject:SculptedSubject;color:string}>=({subject,color})=><svg viewBox="0 0 200 220" style={{width:'100%',height:'100%'}}><SemanticActorArtwork actor={subjects[subject]} w={200} h={220} accent={color}/></svg>;

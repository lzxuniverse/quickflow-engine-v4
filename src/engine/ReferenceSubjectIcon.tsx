import React from 'react';
import type {SculptedSubject} from './radialStory';
import {ProofArtwork,type ProofSubject} from './ProofArtwork';
const subjects:Record<SculptedSubject,ProofSubject>={traveler:'user',chat:'chatgpt',connector:'link',hotel:'hotel',ticket:'room-data'};
export const ReferenceSubjectIcon:React.FC<{subject:SculptedSubject;color:string}>=({subject})=><ProofArtwork subject={subjects[subject]}/>;

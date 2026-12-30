import React from 'react';
import type {SculptedSubject as Subject} from './radialStory';
import {WorkflowSubjectTile} from './WorkflowSubjectTile';
/** Compatibility adapter; rejected procedural models have been removed. */
export const SculptedSubject:React.FC<{subject:Subject;color:string;identity:string;active:boolean;pixels?:number}>=({subject,color,identity,active,pixels=180})=><WorkflowSubjectTile actor={{id:identity,label:identity,role:'',subject,color}} active={active} width={pixels} height={pixels}/>;

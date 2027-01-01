import React from 'react';
import {PRESENTATION_STYLE as style} from './presentationStyle';

/** Quiet, clearly visible relationship; only traveling packets convey direction. */
export const WorkflowConnection:React.FC<{d:string;dashed?:boolean}>=({d,dashed})=><g data-workflow-connection="packet-directed">
  <path d={d} fill="none" stroke={style.routeUnderlay} strokeWidth={style.routeWidth+4} strokeLinecap="round" strokeLinejoin="round"/>
  <path d={d} fill="none" stroke={style.route} strokeWidth={style.routeWidth} strokeOpacity={.92} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed?'8 6':undefined}/>
</g>;

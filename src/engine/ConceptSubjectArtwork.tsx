import React,{useId} from 'react';
import {staticFile} from 'remotion';
import {BrandSubject} from './MarketSubjectArtwork';
import sprite from '../../public/assets/quickflow/concept-v2/sprite-metadata.json';

/** Equal-cell, transparent subject atlas; no episode text, bases or diagram is baked in. */
export const CONCEPT_SUBJECTS:Record<string,number>={chatgpt:0,client:0,'mcp-client':1,mcp:1,'mcp-server':2,'api-gateway':3,'external-api':3,'booking-system':4,database:5};
/** Solid-alpha bounds measured from the source PNG, padded inside each isolated cell. */
export const CONCEPT_OBJECT_BOUNDS=sprite.objectBounds;
export const ConceptSubjectArtwork:React.FC<{actor:string;width:number;height:number}>=({actor,width,height})=>{
  const clip=`subject-cell-${useId().replace(/[^a-z0-9]/gi,'')}`;
  const index=CONCEPT_SUBJECTS[actor];
  if(index===undefined)return null;
  const bounds=CONCEPT_OBJECT_BOUNDS[index],x=index%3*512,y=Math.floor(index/3)*512;
  return <g data-concept-subject={actor} data-art-direction="approved-concepts">
    <svg x={width*.04} y={height*.06} width={width*.92} height={height*.72} viewBox={bounds.join(' ')} preserveAspectRatio="xMidYMax meet" overflow="hidden">
      <defs><clipPath id={clip}><rect x={x} y={y} width={512} height={512}/></clipPath></defs>
      <g clipPath={`url(#${clip})`}><image href={staticFile('assets/quickflow/concept-v2/subjects.png')} width={sprite.width} height={sprite.height}/></g>
    </svg>
    {(actor==='chatgpt'||actor==='client')&&<svg x={width*.30} y={height*.15} width={width*.56} height={height*.42} viewBox="0 0 112 84">
      <path d="M0 8L111 0V76L0 84Z" fill="#21162E"/>
      {[0,1,2].map(i=><circle key={i} cx={10+i*8} cy={14} r={2.5} fill={['#FF665E','#FFD445','#49ED91'][i]}/>)}
      <svg x={3} y={23} width={31} height={31} viewBox="32 13 136 128"><BrandSubject brand="chatgpt"/></svg>
      <text x={36} y={44} fill="#F0F2F3" fontFamily="Inter,Arial,sans-serif" fontSize={13} fontWeight={750}>ChatGPT</text>
      <rect x={8} y={58} width={96} height={23} rx={5} fill="#9D288A" stroke="#EE6DCE" strokeWidth={1.2}/>
      <path d="M17 66H90M17 74H65" stroke="#FFB2EE" strokeWidth={3} strokeLinecap="round"/>
    </svg>}
  </g>;
};

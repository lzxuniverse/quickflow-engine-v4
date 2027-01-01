import React from 'react';
/** Colored UI marks from the approved concept vocabulary, separate from diagram subjects. */
export const ConceptUiIcon:React.FC<{kind:'user'|'people'|'calendar'|'bed';size?:number;color?:string}>=({kind,size=24,color='#78FDEE'})=><svg width={size} height={size} viewBox="0 0 24 24" style={{display:'inline-block',flexShrink:0,verticalAlign:'middle'}} fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
  {kind==='user'?<><circle cx={12} cy={7} r={4}/><path d="M4 21V19C4 11 20 11 20 19V21Z"/></>:kind==='people'?<><circle cx={9} cy={7} r={3}/><circle cx={18} cy={7} r={2.5}/><path d="M2 21V18C2 12 16 12 16 18V21ZM17 13C22 13 23 16 23 20"/></>:kind==='calendar'?<><rect x={3} y={5} width={18} height={16} rx={2}/><path d="M3 10H21M7 2V7M17 2V7M8 14H9M15 14H16M8 18H9"/></>:<><path d="M3 20V8M21 20V12C21 10 19 9 17 9H10V15H21M3 15H21M3 18H21"/><rect x={4} y={8} width={5} height={6} rx={1}/></>}
</svg>;

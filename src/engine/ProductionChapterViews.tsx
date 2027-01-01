import React from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import type {BuildPromptVariant} from './types';
import {PROOF_STYLE} from './proofStyle';

/** Word-preserving pagination; complete prompts are never silently clipped to a fixed card. */
export function paginatePrompt(text:string,columns:number,linesPerPage:number){
  const lines:string[]=[];let line='';
  for(const paragraph of text.split('\n')){for(const word of paragraph.split(/\s+/).filter(Boolean)){if(line.length&&line.length+word.length+1>columns){lines.push(line);line='';}line+=(line?' ':'')+word;}if(line){lines.push(line);line='';}lines.push('');}
  const pages:string[]=[];for(let i=0;i<lines.length;i+=linesPerPage)pages.push(lines.slice(i,i+linesPerPage).join('\n'));return pages.length?pages:[''];
}
export const ProductionBuildView:React.FC<{prompt:BuildPromptVariant;duration:number}>=({prompt,duration})=>{
  const frame=useCurrentFrame(),{width,height}=useVideoConfig(),portrait=height>width;
  const pages=paginatePrompt(prompt.prompt,portrait?37:76,portrait?20:13),index=Math.min(pages.length-1,Math.floor(frame/duration*pages.length));
  return <div data-production-build={prompt.language} style={{position:'absolute',left:portrait?60:160,right:portrait?60:160,top:portrait?300:170,bottom:portrait?310:190,borderRadius:24,overflow:'hidden',border:'2px solid #5AE7D2',background:'linear-gradient(130deg,#0C263B,#051E37)',boxShadow:'0 0 20px #5AE7D233'}}>
    <div style={{padding:'18px 28px',display:'flex',justifyContent:'space-between',background:'linear-gradient(#17384C,#051E37)',fontSize:portrait?32:30,color:'#E9FFFF'}}><b>{prompt.language} · AI coding workspace</b><span>{index+1}/{pages.length}</span></div>
    <div style={{padding:portrait?'25px 24px':'24px 38px',fontFamily:'Consolas, monospace',fontSize:portrait?39:29,lineHeight:1.4,color:'#EAFDFF',whiteSpace:'pre-wrap'}}>{pages[index]}</div>
    <div style={{position:'absolute',left:28,bottom:18,fontSize:portrait?25:22,color:'#7CDDD1'}}>Full prompts: transcript and accompanying prompt file</div>
  </div>;
};

export const ArchitectureEndScreen:React.FC=()=>{
  const {width,height}=useVideoConfig(),portrait=height>width;
  return <AbsoluteFill style={{background:PROOF_STYLE.background,color:PROOF_STYLE.text,fontFamily:PROOF_STYLE.font,alignItems:'center',justifyContent:'center',gap:55}}>
    <div style={{fontSize:portrait?58:70,fontWeight:800,color:'#70DDEA'}}>Keep exploring with QuickFlow</div>
    <div style={{display:'flex',flexDirection:portrait?'column':'row',gap:40}}>{['Watch next','Explore the channel'].map(label=><div key={label} style={{width:portrait?800:610,height:portrait?330:340,borderRadius:30,border:'2px solid #638BCB',background:'linear-gradient(140deg,#132D5D,#08142E)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:40,color:'#B4CAF3'}}>{label}</div>)}</div>
  </AbsoluteFill>;
};

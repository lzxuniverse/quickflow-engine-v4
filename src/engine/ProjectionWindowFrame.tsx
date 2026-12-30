import React from 'react';
import {PROOF_STYLE} from './proofStyle';
import {ProofCrop} from './ProofArtwork';

/** A 680-unit design canvas. Scale the complete UI together, never its chrome and content independently. */
export const ProjectionWindowFrame:React.FC<{children:React.ReactNode;accent:string;chat:boolean;compact:boolean;title:string;context?:string;designHeight?:number}>=({children,accent,chat,title,designHeight=350})=><div data-qf-material="proof-window-v2" style={{height:designHeight,width:680,boxSizing:'border-box',borderRadius:34,overflow:'hidden',background:'radial-gradient(ellipse at 45% 28%,#13284F,#030B24 85%)',border:`3px solid ${accent}`,boxShadow:`inset 0 2px 2px #C3FFFFAA,inset 0 -3px 3px #010624,0 0 15px ${accent}55`,position:'relative',fontFamily:PROOF_STYLE.font,color:PROOF_STYLE.text}}>
  <div style={{height:40,boxSizing:'border-box',display:'flex',alignItems:'center',gap:11,padding:'0 24px',background:chat?'linear-gradient(180deg,#244567,#101D37)':'linear-gradient(180deg,#1757BC,#061D56)',borderBottom:'1px solid #6D9BB866'}}>{['#FF5D63','#FFCE35','#14EB4D'].map(color=><span key={color} style={{height:22,width:22,borderRadius:'50%',background:`radial-gradient(circle at 35% 20%,#E4F5F088,transparent 70%),${color}`,border:'1px solid #CDF5FF88',boxShadow:'0 3px 3px #01051D88'}}/>)}</div>
  <div style={{height:76,boxSizing:'border-box',display:'flex',alignItems:'center',gap:20,padding:'0 28px',background:chat?'linear-gradient(90deg,#030B20,#08132D)':'linear-gradient(105deg,#0861F3,#0033B5)',borderBottom:`1px solid ${accent}44`,fontSize:42,lineHeight:1,fontWeight:750,letterSpacing:-.6}}>
    <span style={{display:'block',width:62,height:62,flexShrink:0}}><ProofCrop crop={chat?[190,127,68,66]:[944,130,69,58]} label={chat?'ChatGPT logo':'Hotel symbol'}/></span>{title}
  </div>
  <div style={{position:'absolute',top:116,bottom:0,left:0,right:0}}>{children}</div>
</div>;

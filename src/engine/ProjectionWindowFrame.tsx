import React from 'react';
import {PRESENTATION_STYLE as palette} from './presentationStyle';
import {PROOF_STYLE} from './proofStyle';
import {BrandSubject} from './MarketSubjectArtwork';
import {ConceptUiIcon} from './ConceptUiIcon';
export const CONCEPT_HEADER_HEIGHT=54;

/** Rounded beveled glass chrome, sampled from the owner's four concept images. */
export const ProjectionWindowFrame:React.FC<{children:React.ReactNode;accent:string;chat:boolean;compact:boolean;title:string;context?:string;designHeight?:number}>=({children,accent,chat,title,designHeight=400})=><div data-qf-material="approved-concept-glass" style={{height:designHeight,width:680,boxSizing:'border-box',borderRadius:26,overflow:'hidden',background:'radial-gradient(ellipse at 8% 2%,#23344688,transparent 55%),linear-gradient(125deg,#0D2331,#051725)',border:`2px solid ${accent}`,boxShadow:`inset 0 2px 2px #EFFAFFBB,inset 5px 0 3px ${chat?'#D6B4FF66':'#BAF6FF66'},inset -3px -3px 3px #56DFFF44,0 0 0 1px ${accent}88,0 0 15px ${accent}55`,position:'relative',fontFamily:PROOF_STYLE.font,color:palette.text}}>
  <div style={{height:CONCEPT_HEADER_HEIGHT,boxSizing:'border-box',display:'flex',justifyContent:'center',alignItems:'center',gap:12,padding:'0 20px',position:'relative',background:chat?'radial-gradient(ellipse at 50% -80%,#B07BED88,transparent 75%),linear-gradient(#24263E,#141937)':'radial-gradient(ellipse at 90% 0%,#1F8CBD77,transparent 55%),linear-gradient(#17384C,#051E37)',borderBottom:'1px solid #71BDCB66',boxShadow:`inset 0 3px 5px ${accent}55`}}>
    <span style={{position:'absolute',left:24,display:'flex',gap:7}}>{['#FF665E','#FFD445','#49ED91'].map(color=><span key={color} style={{height:13,width:13,borderRadius:'50%',background:color,boxShadow:'inset 0 1px 2px #F7FBFF88,0 1px 2px #010B1C'}}/>)}</span>
    {chat?<svg width={39} height={39} viewBox="32 13 136 128"><BrandSubject brand="chatgpt"/></svg>:<ConceptUiIcon kind="bed" size={30} color="#49EDFF"/>}
    <strong style={{fontSize:30,letterSpacing:-.4,textShadow:'0 2px 3px #0008'}}>{title}</strong>
  </div>
  <div style={{position:'absolute',top:CONCEPT_HEADER_HEIGHT,bottom:0,left:0,right:0}}>{children}</div>
</div>;

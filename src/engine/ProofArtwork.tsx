import React from 'react';
import {staticFile} from 'remotion';

export type ProofSubject='user'|'chatgpt'|'link'|'hotel'|'room-data';
type Crop=readonly [number,number,number,number];
/** Read directly from the approved artwork. No redrawing, recoloring or generated logo approximation. */
export const PROOF_CROPS:Record<ProofSubject,{tile:Crop;object:Crop}>={
  user:{tile:[85,450,203,185],object:[121,476,135,136]},
  chatgpt:{tile:[399,450,204,185],object:[425,468,151,144]},
  link:{tile:[739,450,212,185],object:[766,478,159,132]},
  hotel:{tile:[1288,450,229,185],object:[1304,461,197,151]},
  'room-data':{tile:[1288,718,229,151],object:[1316,735,179,114]},
};

export const ProofCrop:React.FC<{crop:Crop;label:string;rounded?:boolean}>=({crop,label,rounded=false})=><svg aria-label={label} data-proof-artwork="mcp-style-proof-v1" viewBox={crop.join(' ')} preserveAspectRatio="none" style={{display:'block',width:'100%',height:'100%',overflow:'hidden',borderRadius:rounded?'22%':0}}><image href={staticFile('assets/quickflow/style-proof-v1.png')} width="1672" height="941"/></svg>;
export const ProofArtwork:React.FC<{subject:ProofSubject;tile?:boolean}>=({subject,tile=false})=><ProofCrop crop={PROOF_CROPS[subject][tile?'tile':'object']} label={subject} rounded={tile}/>;

export const TECHNICAL_ART_NAMES=['ai-core','flowchart','checklist','search','database','gear','code','globe','chart','shield','store','package','card','bell','spark','bolt','report','calendar','dollar','iso-cube','handshake','mail','sheets','monitor-alert'] as const;
export const TechnicalArtwork:React.FC<{kind:string}>=({kind})=>{
  const aliases:Record<string,string>={'chat-symbol':'ai-core','chat-window':'ai-core',pipeline:'flowchart','warehouse-cube':'package',client:'ai-core',server:'database'};
  const index=TECHNICAL_ART_NAMES.indexOf((aliases[kind]??kind) as typeof TECHNICAL_ART_NAMES[number]);
  if(index<0)throw new Error(`Missing QuickFlow sculpted artwork: ${kind}`);
  // Uniform generated atlas; 6 columns × 4 rows. SVG viewport selects one cell without modifying the raster.
  return <svg aria-label={kind} data-proof-artwork="technical-atlas-v1" viewBox={`${index%6} ${Math.floor(index/6)} 1 1`} style={{display:'block',width:'100%',height:'100%',borderRadius:'22%',overflow:'hidden'}}><image href={staticFile('assets/quickflow/technical-atlas-v1.png')} width="6" height="4" preserveAspectRatio="none"/></svg>;
};

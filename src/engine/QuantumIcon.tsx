import {MarketSubjectArtwork} from './MarketSubjectArtwork';
import React from 'react';
import type {QuantumIconKind} from './types';
import {SemanticActorArtwork} from './subjects/ActorArtwork';
import {subjectActorForIcon} from './IsometricSubject';
/** Semantic isometric assemblies share their construction with the diagram subjects. */
export const QuantumIcon:React.FC<{kind:QuantumIconKind;uid:string;isActive?:boolean}>=({kind})=>{
  const actor=subjectActorForIcon[kind],market=['chatgpt','mcp','human','booking-system','database'].includes(actor);
  return <svg viewBox={market?'0 0 200 155':'0 0 200 220'} style={{display:'block',width:'100%',height:'100%'}}>{market?<MarketSubjectArtwork actor={actor}/>:<SemanticActorArtwork actor={actor} w={200} h={220}/>}</svg>;
};

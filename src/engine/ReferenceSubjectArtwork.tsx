import React from 'react';
import {activeArtworkAt} from '../style2/activity';
import {PlatformSubjectArtwork,PLATFORM_SUBJECTS} from './PlatformSubjectArtwork';
import {MarketSubjectArtwork} from './MarketSubjectArtwork';
import {PRESENTATION_STYLE} from './presentationStyle';
import {SemanticActorArtwork} from './subjects/ActorArtwork';
import {referenceBlockActor} from './referenceBlockStyle';
import {ConceptSubjectArtwork,CONCEPT_SUBJECTS} from './ConceptSubjectArtwork';

/** One shared adapter for platform-inspired assemblies and semantic fallbacks. */
export const referenceSubjectActor=referenceBlockActor;

/** Compact semantic assemblies sit lower than the full-height concept subjects. */
export function subjectProjectionOffset(actor:string,pixels:number){
  return CONCEPT_SUBJECTS[referenceSubjectActor(actor)]!==undefined?-.20*pixels:.08*pixels;
}

/** Identical pose/normalization formula to reference IsoNode + artworkPoseAt. */
export function referenceSubjectPose(width:number,height:number,frame:number,fps:number,firstAt:number|undefined,active:boolean){
  const live=activeArtworkAt(frame,fps,active?firstAt:undefined,active?1:0),cx=width/2,cy=height*.45;
  return {...live,transform:`translate(0 ${-height*.03+live.y}) translate(${cx} ${cy}) scale(${live.scale}) translate(${-cx} ${-cy})`};
}
export function conceptSubjectPose(frame:number,fps:number,firstAt:number|undefined,active:boolean,renderPixels=200){
  const live=activeArtworkAt(frame,fps,active?firstAt:undefined,active?1:0);
  const scale=.96+.04*Math.max(0,Math.min(1,(live.scale-.88)/.18));
  return {scale,y:live.y*.28*200/renderPixels,glow:live.glow,transform:`translate(0 ${live.y*.28*200/renderPixels}) translate(100 156) scale(${scale}) translate(-100 -156)`};
}
export const ReferenceSubjectArtwork:React.FC<{actor:string;color:string;width:number;height:number;frame:number;fps:number;firstAt?:number;active:boolean;renderPixels?:number}>=({actor,color,width,height,frame,fps,firstAt,active,renderPixels=200})=>{
  const subject=referenceSubjectActor(actor),pose=referenceSubjectPose(width,height,frame,fps,firstAt,active);
  if(CONCEPT_SUBJECTS[subject]!==undefined){const motion=conceptSubjectPose(frame,fps,firstAt,active,renderPixels);return <g data-reference-pose="IsoNode" data-artwork-normalization={PLATFORM_SUBJECTS.has(subject)?'platform-200':'solid-alpha-bounds'} data-reference-emphasis={active?'active':'inactive'} transform={motion.transform}><g data-subject-fit={PRESENTATION_STYLE.subjectFit} transform={`translate(100 156) scale(${PRESENTATION_STYLE.subjectFit}) translate(-100 -156)`}>{PLATFORM_SUBJECTS.has(subject)?<PlatformSubjectArtwork actor={subject}/>:<ConceptSubjectArtwork actor={subject} width={width} height={height}/>}</g></g>;}
  return <g data-reference-subject={subject} data-reference-pose="IsoNode" transform={pose.transform}>
    <g data-reference-normalization="200x220" transform={`scale(${width/200} ${height/220})`}>
      {subject==='human'?<MarketSubjectArtwork actor="human"/>:<SemanticActorArtwork actor={subject} w={width} h={height} accent={color}/>}
    </g>
  </g>;
};

import React from 'react';
import {activeArtworkAt} from '../style2/activity';
import {SemanticActorArtwork} from './subjects/ActorArtwork';
import {referenceBlockActor} from './referenceBlockStyle';

/** Only responsibility aliases differ; the reference assemblies themselves are used unchanged. */
export const referenceSubjectActor=referenceBlockActor;

/** Identical pose/normalization formula to reference IsoNode + artworkPoseAt. */
export function referenceSubjectPose(width:number,height:number,frame:number,fps:number,firstAt:number|undefined,active:boolean){
  const live=activeArtworkAt(frame,fps,active?firstAt:undefined,active?1:0),cx=width/2,cy=height*.45;
  return {...live,transform:`translate(0 ${-height*.03+live.y}) translate(${cx} ${cy}) scale(${live.scale}) translate(${-cx} ${-cy})`};
}
export const ReferenceSubjectArtwork:React.FC<{actor:string;color:string;width:number;height:number;frame:number;fps:number;firstAt?:number;active:boolean}>=({actor,color,width,height,frame,fps,firstAt,active})=>{
  const subject=referenceSubjectActor(actor),pose=referenceSubjectPose(width,height,frame,fps,firstAt,active);
  return <g data-reference-subject={subject} data-reference-pose="IsoNode" transform={pose.transform}>
    <g data-reference-normalization="200x220" transform={`scale(${width/200} ${height/220})`}>
      <SemanticActorArtwork actor={subject} w={width} h={height} accent={color}/>
    </g>
  </g>;
};

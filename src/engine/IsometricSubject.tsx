import {referenceBlockFrame,referenceBlockColor,REFERENCE_BLOCK_STYLE} from './referenceBlockStyle';
import {ReferenceSubjectArtwork,referenceSubjectPose,conceptSubjectPose} from './ReferenceSubjectArtwork';
import React from 'react';
import {IsoPlatform} from '../style2/IsoPlatform';
import {receiveAt} from '../style2/activity';
import type {QuantumIconKind} from './types';
import {subjectPresentationColor} from './presentationStyle';
import {CONCEPT_SUBJECTS} from './ConceptSubjectArtwork';
import {SUBJECT_FOUNDATION_DEPTH,unprojectFoundationPoint} from './subjectGeometry';

export const subjectActorForVisual:Record<string,string>={user:'human',chatgpt:'chatgpt',link:'mcp',hotel:'booking-system','room-data':'database',client:'mcp-client',server:'mcp-server'};

export interface SubjectReceipt {id:string;at:number;port:{x:number;y:number}}
export const subjectActorForIcon:Record<QuantumIconKind,string>={
  'chat-window':'chatgpt','chat-symbol':'chatgpt','ai-core':'mcp-client',flowchart:'load-balancer',checklist:'file-system',search:'search-engine',database:'database',gear:'worker',code:'client',globe:'external-api',chart:'monitoring-service',shield:'authentication-service',store:'booking-system',package:'object-storage',card:'payment-system',bell:'notification-service',spark:'ai-model',bolt:'worker',report:'file-system',calendar:'calendar',user:'human',dollar:'payment-system','iso-cube':'mcp-server','warehouse-cube':'object-storage',handshake:'api-gateway',mail:'email-service',sheets:'database',pipeline:'message-queue','monitor-alert':'monitoring-service',
};
export {subjectPort} from './subjectGeometry';

/** The plinth stays fixed; bounded artwork motion never moves ports, labels or routing. */
export const IsometricSubject:React.FC<{id:string;actor:string;color:string;active:boolean;width:number;height:number;frame?:number;fps?:number;activeSince?:number;receipts?:readonly SubjectReceipt[]}>=({id,actor,color,active,width,height,frame=0,fps=30,activeSince=0,receipts=[]})=>{
  const box=referenceBlockFrame(),accent=subjectPresentationColor(actor,referenceBlockColor(actor,color));
  const live=referenceSubjectPose(box.width,box.height,frame,fps,activeSince,active);
  const activation=active?Math.min(1,Math.max(0,(frame-activeSince)/24)):0;
  const incoming=receipts.filter(r=>frame>=r.at&&frame<r.at+16).map(r=>{const p=unprojectFoundationPoint({x:r.port.x*200/width,y:r.port.y*200/height});return {id:r.id,port:{x:(p.x-box.x)/box.scale,y:(p.y-box.y)/box.scale},receive:receiveAt(frame,r.at)};});
  const flash=Math.max(0,...incoming.map(r=>r.receive.intensity));
  const concept=CONCEPT_SUBJECTS[actor==='chatgpt'?'client':actor==='mcp'?'mcp-client':actor]!==undefined;
  const conceptLive=conceptSubjectPose(frame,fps,activeSince,active,width);
  const foundationTransform=`translate(0 ${(200-box.y)/box.scale*(1-SUBJECT_FOUNDATION_DEPTH)}) scale(1 ${SUBJECT_FOUNDATION_DEPTH})`;
  return <svg aria-label={id} data-subject-style="isometric-plinth" data-subject-active={active} viewBox="0 0 200 200" width={width} height={height} style={{display:'block',overflow:'hidden'}}>
    <g data-reference-block-dimensions="260x230" transform={`translate(${box.x} ${box.y}) scale(${box.scale})`}>
      <g transform={foundationTransform}><IsoPlatform width={box.width} height={box.height} accent={REFERENCE_BLOCK_STYLE.platformAccent} focus={activation} receive={flash} incoming={incoming}/></g>
      {!concept&&<g data-subject-artwork={actor} data-reference-actor-color={accent} transform="translate(0 34)" style={{filter:`brightness(1) saturate(1) ${active&&live.glow>0?`drop-shadow(0 0 ${5+9*live.glow}px ${REFERENCE_BLOCK_STYLE.artworkGlow})`:''}`}}>
        <ReferenceSubjectArtwork actor={actor} color={accent} width={box.width} height={box.height} frame={frame} fps={fps} firstAt={activeSince} active={active}/>
      </g>}
    </g>
    {concept&&<g data-subject-artwork={actor} data-reference-actor-color={accent} style={{filter:`brightness(1) saturate(1) ${active?`drop-shadow(0 0 ${3+conceptLive.glow*6}px ${accent}99)`:''}`}}><ReferenceSubjectArtwork actor={actor} color={accent} width={200} height={200} frame={frame} fps={fps} firstAt={activeSince} active={active} renderPixels={width}/></g>}
    {receipts.filter(r=>frame>=r.at&&frame<r.at+16).map(r=>{const pulse=receiveAt(frame,r.at),x=r.port.x*200/width,y=r.port.y*200/height;return <g key={r.id} data-port-receipt={r.id} opacity={pulse.intensity}><circle cx={x} cy={y} r={3+pulse.port*5} fill="#56CFFF"/><circle cx={x} cy={y} r={6+pulse.travel*12} fill="none" stroke="#4DE2FF" strokeWidth={1.4} opacity={1-pulse.travel}/></g>;})}
  </svg>;
};

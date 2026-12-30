import {referenceBlockFrame,referenceBlockColor,REFERENCE_BLOCK_STYLE} from './referenceBlockStyle';
import {ReferenceSubjectArtwork,referenceSubjectPose} from './ReferenceSubjectArtwork';
import React from 'react';
import {IsoPlatform} from '../style2/IsoPlatform';
import {receiveAt} from '../style2/activity';
import type {QuantumIconKind} from './types';

export const subjectActorForVisual:Record<string,string>={user:'human',chatgpt:'chatgpt',link:'mcp',hotel:'booking-system','room-data':'database',client:'mcp-client',server:'mcp-server'};

export interface SubjectReceipt {id:string;at:number;port:{x:number;y:number}}
export const subjectActorForIcon:Record<QuantumIconKind,string>={
  'chat-window':'chatgpt','chat-symbol':'chatgpt','ai-core':'mcp-client',flowchart:'load-balancer',checklist:'file-system',search:'search-engine',database:'database',gear:'worker',code:'client',globe:'external-api',chart:'monitoring-service',shield:'authentication-service',store:'booking-system',package:'object-storage',card:'payment-system',bell:'notification-service',spark:'ai-model',bolt:'worker',report:'file-system',calendar:'calendar',user:'human',dollar:'payment-system','iso-cube':'mcp-server','warehouse-cube':'object-storage',handshake:'api-gateway',mail:'email-service',sheets:'database',pipeline:'message-queue','monitor-alert':'monitoring-service',
};
export {subjectPort} from './subjectGeometry';

/** The plinth stays fixed; bounded artwork motion never moves ports, labels or routing. */
export const IsometricSubject:React.FC<{id:string;actor:string;color:string;active:boolean;width:number;height:number;frame?:number;fps?:number;activeSince?:number;receipts?:readonly SubjectReceipt[]}>=({id,actor,color,active,width,height,frame=0,fps=30,activeSince=0,receipts=[]})=>{
  const box=referenceBlockFrame(),accent=referenceBlockColor(actor,color);
  const live=referenceSubjectPose(box.width,box.height,frame,fps,activeSince,active);
  const activation=active?Math.min(1,Math.max(0,(frame-activeSince)/24)):0;
  const incoming=receipts.filter(r=>frame>=r.at&&frame<r.at+16).map(r=>({id:r.id,port:{x:(r.port.x*200/width-box.x)/box.scale,y:(r.port.y*200/height-box.y)/box.scale},receive:receiveAt(frame,r.at)}));
  const flash=Math.max(0,...incoming.map(r=>r.receive.intensity));
  return <svg aria-label={id} data-subject-style="isometric-plinth" data-subject-active={active} viewBox="0 0 200 200" width={width} height={height} style={{display:'block',overflow:'hidden'}}>
    <g data-reference-block-dimensions="260x230" transform={`translate(${box.x} ${box.y}) scale(${box.scale})`} opacity={REFERENCE_BLOCK_STYLE.idleOpacity+REFERENCE_BLOCK_STYLE.activeOpacity*Math.max(activation,flash)} style={{filter:activation>0?`drop-shadow(0 0 ${7*activation}px color-mix(in srgb, ${REFERENCE_BLOCK_STYLE.artworkGlow} ${33*activation}%, transparent))`:undefined}}>
      <IsoPlatform width={box.width} height={box.height} accent={REFERENCE_BLOCK_STYLE.platformAccent} focus={activation} receive={flash} incoming={incoming}/>
      <g data-subject-artwork={actor} data-reference-actor-color={accent} opacity={.88+.12*activation} style={{filter:active&&live.glow>0?`drop-shadow(0 0 ${5+9*live.glow}px ${REFERENCE_BLOCK_STYLE.artworkGlow})`:undefined}}>
        <ReferenceSubjectArtwork actor={actor} color={accent} width={box.width} height={box.height} frame={frame} fps={fps} firstAt={activeSince} active={active}/>
      </g>
    </g>
  </svg>;
};

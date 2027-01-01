import {SubjectIdentityRow} from './SubjectIdentityRow';
import {subjectIdentityMarks,subjectDisplayLabel} from './subjectIdentity';
import {IsometricSubject,subjectActorForIcon,subjectPort} from './IsometricSubject';
import {hologramState} from './HolographicProjection';
import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { QUICKFLOW_THEME, getAccentHex } from '../theme/quickflowTheme';
import { getNodeDims } from './nodeGeometry';
import type { AnchoredProjection } from './anchoredProjections';
import { nodeRects } from './layoutGeometry';
import { getPlatformAppearance } from './platformAppearance';
import { PlatformMockup25D } from './PlatformMockup25D';
import type { CalloutDef, WorkflowNodeDef } from './types';

interface WorkflowNodeCardProps {
  node: WorkflowNodeDef;
  isActive: boolean;
}

export const WorkflowNodeCard: React.FC<WorkflowNodeCardProps> = ({ node, isActive }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (node.enterFrame !== undefined && frame < node.enterFrame) return null;
  if (node.exitFrame !== undefined && frame > node.exitFrame) return null;

  const enterScale =
    node.enterFrame !== undefined
      ? spring({ frame: frame - node.enterFrame, fps, config: { damping: 16, stiffness: 150 } })
      : 1;
  const exitOpacity =
    node.exitFrame !== undefined
      ? interpolate(frame, [node.exitFrame - 12, node.exitFrame], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  const dims = getNodeDims(node);
  const accent = node.platform==='chatgpt'?'#13F59B':getAccentHex(node.accent);


  return (
    <div
      data-qf-node={node.id}
      style={{
        position: 'absolute',
        left: node.x,
        top: node.y,
        width: dims.w,
        height: dims.h,
        opacity: Math.min(enterScale, exitOpacity),
        transform: 'translate(-50%, -50%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <IsometricSubject id={node.id} actor={node.semanticActor??(node.platform==='chatgpt'?'chatgpt':node.platform==='booking'?'booking-system':subjectActorForIcon[node.icon])} color={accent} active={isActive} width={dims.w} height={dims.h} frame={frame} fps={fps} activeSince={node.activationFrame??node.enterFrame??0} receipts={(node.signalArrivals??[]).map((receipt,i)=>({id:`${node.id}-${i}`,at:receipt.at,port:subjectPort(dims.w,dims.h,receipt.side)}))}/>


      {node.label && (
        <div data-qf-label={node.id} style={{ position:'absolute',
          left: node.labelPlacement === 'right' ? dims.w + 18 : '50%',
          top: node.labelPlacement === 'right' ? '50%' : dims.h + 12,
          transform: node.labelPlacement === 'right' ? 'translateY(-50%)' : 'translateX(-50%)',
          width:node.labelWidth ?? 300,
          textAlign:node.labelPlacement === 'right' ? 'left' : 'center', pointerEvents:'none' }}>
          <div
            style={{
              fontSize: node.labelFontSize ?? 30,
              fontWeight: 700,
              color: isActive ? QUICKFLOW_THEME.colors.textPrimary : '#E2E8F0',
              textShadow: '0 2px 12px rgba(0,0,0,0.95)',
              letterSpacing: 0.2,
              lineHeight: 1.2,
            }}
          >
            {subjectDisplayLabel(node.label,node.semanticActor??node.platform??node.icon,subjectIdentityMarks(node.semanticActor??node.platform??node.icon,node.identityMarks))}
          </div>
          {node.sublabel && (
            <div style={{ fontSize: node.labelSubfontSize ?? 22, lineHeight: 1.2, fontWeight: 500, color: '#CBD5E1', marginTop: 5 }}>
              {node.sublabel}
            </div>
          )}
          <SubjectIdentityRow marks={subjectIdentityMarks(node.semanticActor??node.platform??node.icon,node.identityMarks)} align={node.labelPlacement==='right'?'left':'center'}/>
        </div>
      )}
    </div>
  );
};

interface CalloutCardProps {
  callout: CalloutDef;
  node: WorkflowNodeDef;
  nodes?: WorkflowNodeDef[];
  placement: AnchoredProjection;
}

export const CalloutCard: React.FC<CalloutCardProps> = ({callout,node,nodes=[node],placement}) => {
  const frame=useCurrentFrame();
  const {fps,width,height}=useVideoConfig();
  const [start,end]=callout.frameRange;
  if(frame<start||frame>end) return null;
  const assemblyFrames=Math.min(66,(end-start)*.3);
  const activation=hologramState((frame-start)*66/Math.max(1,assemblyFrames),end-frame);
  const enter=activation.assembly;
  const exit=interpolate(frame,[Math.max(start,end-10),end],[1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  const accent=callout.platform?getPlatformAppearance(callout.platform).accent:getAccentHex(callout.accent);
  const maskId=`projection-mask-${callout.id}`;
  const cx=placement.x+placement.width/2,cy=placement.y+placement.height/2;
  const above=cy<node.y;
  const origin={x:node.x,y:node.y+(above?-1:1)*getNodeDims(node).h/2};
  const target={x:Math.max(placement.x+20,Math.min(placement.x+placement.width-20,node.x)),y:above?placement.y+placement.height:placement.y};
  const midY=(origin.y+target.y)/2;
  return <div data-qf-projection={node.id} style={{position:'absolute',inset:0,pointerEvents:'none',opacity:exit}}>
    <svg width={width} height={height} style={{position:'absolute',inset:0,overflow:'visible'}}>
      <defs><mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={width} height={height}>
        <rect width={width} height={height} fill="white" />
        {nodes.flatMap(n=>{const r=nodeRects(n);return [r.tile,r.label];}).map((r,i)=><rect key={i} x={r.x-6} y={r.y-6} width={r.width+12} height={r.height+12} rx={8} fill="black" />)}
      </mask></defs>
      <path d={`M${origin.x-12} ${origin.y}L${placement.x+25} ${above?placement.y+placement.height:placement.y}L${placement.x+placement.width-25} ${above?placement.y+placement.height:placement.y}L${origin.x+12} ${origin.y}Z`} fill={accent} opacity={activation.beam*.16} mask={`url(#${maskId})`}/>
      <ellipse cx={origin.x} cy={origin.y} rx={30+activation.energy*15} ry={5} fill={accent} opacity={activation.beam*.8}/>
      <path d={`M ${origin.x} ${origin.y} V ${midY} H ${target.x} V ${target.y}`} stroke={accent} strokeWidth={1.5} opacity={0.42} fill="none" mask={`url(#${maskId})`} />
      <circle cx={target.x} cy={target.y} r={3} fill={accent} />
    </svg>
    <div data-qf-window={node.id} style={{position:'absolute',left:cx,top:cy,width:placement.width,height:placement.height,
      clipPath:enter<1?`inset(${(1-enter)*100}% 0 0 0 round 24px)`:'none',transform:`translate(-50%, -50%) perspective(1500px) rotateX(${(1-enter)*8}deg)`,transformOrigin:'center',display:'flex',alignItems:'center',justifyContent:'center'}}>
      {enter>0&&enter<1&&<div style={{position:'absolute',left:0,right:0,top:`${(1-enter)*100}%`,height:2,background:accent,boxShadow:`0 0 18px ${accent}`,zIndex:2}}/>}
      <PlatformMockup25D callout={callout} width={placement.width} height={placement.height} />
    </div>
  </div>;
};

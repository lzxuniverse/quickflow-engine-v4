import React from 'react';
import {interpolate} from 'remotion';
import {EntityPlatformWindow} from './EntityPlatformWindow';
import type {ProjectionCue} from './sequenceWorkflow';
import {projectionTilt,REFERENCE_GLASS as glass} from './referenceGlass';
import {projectionAttachment} from './projectionAttachment';
import type {Rect} from './layoutGeometry';
import {PROJECTION_ASSEMBLY_FRAMES} from './workflowTiming';

const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
export function hologramState(age:number,remaining:number) {
  const energy=interpolate(age,[0,15,45],[0,1,.4],clamp);
  const beam=interpolate(age,[12,30],[0,1],clamp)*interpolate(remaining,[0,25],[0,1],clamp);
  const assembly=interpolate(age,[30,PROJECTION_ASSEMBLY_FRAMES],[0,1],clamp);
  const exit=interpolate(remaining,[0,28],[0,1],clamp);
  return {energy,beam,assembly,exit,contentAge:Math.max(0,age-PROJECTION_ASSEMBLY_FRAMES)};
}

export const HolographicProjection:React.FC<{rect:{x:number;y:number;width:number;height:number;anchorX:number;anchorY:number;compact:boolean;occluders?:Rect[]};cue:ProjectionCue;elapsed:number;end:number;color:string;portrait:boolean;canvasWidth:number;canvasHeight:number}>=({rect:r,cue,elapsed,end,color,portrait,canvasWidth,canvasHeight})=>{
  const age=elapsed-(cue.start??0),remaining=(cue.end??end)-elapsed;
  const s=hologramState(age,remaining),bottom=r.y+r.height;
  s.beam*=s.assembly<1?1:.78;
  const scanY=bottom-r.height*s.assembly;
  const tilt=projectionTilt(r.compact),angle=tilt*Math.PI/180;
  const attachment=projectionAttachment({x:r.anchorX,y:r.anchorY},r,r.occluders),left=attachment.a,right=attachment.b;
  const maskId=`projection-mask-${cue.entity}-${cue.start??0}`;
  const beamId=`projection-volume-${cue.entity}-${cue.start??0}`,haloId=`projection-halo-${cue.entity}-${cue.start??0}`,softId=`projection-soft-${cue.entity}-${cue.start??0}`;
  return <>
    <svg width={canvasWidth} height={canvasHeight} style={{position:'absolute',inset:0,pointerEvents:'none'}}>
      <defs><filter id={softId} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.3"/></filter><linearGradient id={beamId} gradientUnits="userSpaceOnUse" x1={r.anchorX} y1={r.anchorY} x2={attachment.center.x} y2={attachment.center.y}><stop stopColor={color} stopOpacity=".92"/><stop offset=".24" stopColor={color} stopOpacity=".5"/><stop offset="1" stopColor={color} stopOpacity=".18"/></linearGradient><radialGradient id={haloId}><stop stopColor="#81E9F0" stopOpacity=".42"/><stop offset="1" stopColor="#4DCDDA" stopOpacity="0"/></radialGradient><mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={canvasWidth} height={canvasHeight}><rect width={canvasWidth} height={canvasHeight} fill="rgb(255 255 255)"/>{r.occluders?.map((o,i)=><rect key={i} x={o.x-8} y={o.y-8} width={o.width+16} height={o.height+16} fill="black"/>)}</mask></defs><g mask={`url(#${maskId})`}>
      <path data-projection-spine={cue.entity} d={`M${r.anchorX} ${r.anchorY}L${attachment.center.x} ${attachment.center.y}`} fill="none" stroke={color} strokeWidth={4} opacity={s.beam*.75}/>
      <path d={`M${r.anchorX} ${r.anchorY}L${attachment.center.x} ${attachment.center.y}`} fill="none" stroke="#6DEAFF" strokeWidth={1.3} opacity={s.beam*.65}/>
      <ellipse cx={r.anchorX} cy={r.anchorY-3} rx={32+s.energy*12} ry={12} fill={`url(#${haloId})`} opacity={s.beam}/>
      {<><path d={`M${r.anchorX-20} ${r.anchorY}L${left.x} ${left.y}L${right.x} ${right.y}L${r.anchorX+20} ${r.anchorY}Z`} fill={`url(#${beamId})`} opacity={s.beam} filter={`url(#${softId})`}/><path d={`M${r.anchorX-8} ${r.anchorY}L${left.x+(right.x-left.x)*.25} ${left.y+(right.y-left.y)*.25}L${right.x-(right.x-left.x)*.25} ${right.y-(right.y-left.y)*.25}L${r.anchorX+8} ${r.anchorY}Z`} fill={`url(#${beamId})`} opacity={s.beam*.7}/></>}
      <ellipse cx={r.anchorX} cy={r.anchorY} rx={30+s.energy*8} ry={4} fill={color} opacity={(s.energy*.4+.25)*s.beam}/>
      <ellipse data-projection-emitter={cue.entity} cx={r.anchorX} cy={r.anchorY} rx={15+s.energy*3} ry={3} fill="#6DEAFF" opacity={s.beam*.9}/>
      {[-1,0,1].map(i=>{const t=(i+1)/2,target={x:left.x+(right.x-left.x)*t,y:left.y+(right.y-left.y)*t};return <line key={i} x1={r.anchorX+i*9} y1={r.anchorY} x2={target.x} y2={target.y} stroke={i===0?glass.cyan:color} strokeWidth={i===0?1.3:.7} opacity={s.beam*(i===0?.28:.13)}/>;})}
      {age<70&&[0,1,2,3,4].map(i=>{
        const t=Math.max(0,Math.min(1,(age-14-i*5)/48));
        return <circle key={i} cx={r.anchorX+(left.x+(right.x-left.x)*i/4-r.anchorX)*t} cy={r.anchorY+(left.y+(right.y-left.y)*i/4-r.anchorY)*t} r={2.2} fill={color} opacity={t>0&&t<1?.65:0}/>;
      })}
    </g></svg>
    {age>=15&&age<PROJECTION_ASSEMBLY_FRAMES&&[0,1].map(layer=><div key={layer} style={{position:'absolute',left:r.x,top:r.y,width:r.width,height:r.height,boxSizing:'border-box',border:`1px solid ${color}`,borderRadius:20,opacity:Math.min(1,(age-15)/15)*(1-s.assembly)*.35,transform:`perspective(1500px) rotateX(${(1-s.assembly)*9}deg) translate(${(1-s.assembly)*(layer?12:-9)}px,${(1-s.assembly)*(layer?-15:10)}px)`,boxShadow:`inset 0 0 22px ${color}18`}}/>)}
    <div data-platform-projection={cue.entity} style={{position:'absolute',left:r.x,top:r.y,width:r.width,height:r.height,opacity:s.exit,transform:`perspective(1500px) rotateZ(${tilt}deg) rotateX(${(1-s.assembly)*9}deg) translateY(${(1-s.exit)*40}px)`,transformOrigin:'50% 50%',clipPath:s.assembly<1||s.exit<1?`inset(${(1-s.assembly*s.exit)*100}% 0 0 0 round 24px)`:'none',filter:'drop-shadow(0 0 12px #61B6CB20)'}}>
      <EntityPlatformWindow cue={cue} elapsed={s.contentAge} portrait={portrait} width={r.width} height={r.height}/>
    </div>
    {age>=30&&age<PROJECTION_ASSEMBLY_FRAMES&&<div style={{position:'absolute',left:r.x,top:scanY,width:r.width,height:2,background:color,boxShadow:`0 0 16px ${color}`,opacity:s.exit}}/>}
  </>;
};

import React from 'react';
import {interpolate} from 'remotion';
import {RadialPlatformWindow} from './RadialPlatformWindow';
import type {ProjectionCue} from './sequenceWorkflow';
import {projectionTilt,REFERENCE_GLASS as glass} from './referenceGlass';
import {routePolyline} from './orthogonalRoute';

const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
export function hologramState(age:number,remaining:number) {
  const energy=interpolate(age,[0,15,45],[0,1,.4],clamp);
  const beam=interpolate(age,[12,30],[0,1],clamp)*interpolate(remaining,[0,25],[0,1],clamp);
  const assembly=interpolate(age,[30,66],[0,1],clamp);
  const exit=interpolate(remaining,[0,28],[0,1],clamp);
  return {energy,beam,assembly,exit,contentAge:Math.max(0,age-66)};
}

export const HolographicProjection:React.FC<{rect:{x:number;y:number;width:number;height:number;anchorX:number;anchorY:number;compact:boolean;tether?:{x:number;y:number}[]};cue:ProjectionCue;elapsed:number;end:number;color:string;portrait:boolean;canvasWidth:number;canvasHeight:number}>=({rect:r,cue,elapsed,end,color,portrait,canvasWidth,canvasHeight})=>{
  const age=elapsed-(cue.start??0),remaining=(cue.end??end)-elapsed;
  const s=hologramState(age,remaining),bottom=r.y+r.height;
  const scanY=bottom-r.height*s.assembly;
  const tilt=projectionTilt(r.compact),angle=tilt*Math.PI/180;
  const rotate=(x:number,y:number)=>({x:r.x+r.width/2+(x-r.x-r.width/2)*Math.cos(angle)-(y-r.y-r.height/2)*Math.sin(angle),y:r.y+r.height/2+(x-r.x-r.width/2)*Math.sin(angle)+(y-r.y-r.height/2)*Math.cos(angle)});
  const left=rotate(r.x+20,bottom-2),right=rotate(r.x+r.width-20,bottom-2);
  const beamId=`projection-volume-${cue.entity}-${cue.start??0}`,haloId=`projection-halo-${cue.entity}-${cue.start??0}`,softId=`projection-soft-${cue.entity}-${cue.start??0}`;
  return <>
    <svg width={canvasWidth} height={canvasHeight} style={{position:'absolute',inset:0,pointerEvents:'none'}}>
      <defs><filter id={softId} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter><linearGradient id={beamId} gradientUnits="userSpaceOnUse" x1={r.anchorX} y1={r.anchorY} x2={r.anchorX} y2={bottom}><stop stopColor={color} stopOpacity=".7"/><stop offset=".24" stopColor={color} stopOpacity=".24"/><stop offset="1" stopColor={color} stopOpacity=".035"/></linearGradient><radialGradient id={haloId}><stop stopColor="#81E9F0" stopOpacity=".42"/><stop offset="1" stopColor="#4DCDDA" stopOpacity="0"/></radialGradient></defs>
      <ellipse cx={r.anchorX} cy={r.anchorY-3} rx={80+s.energy*15} ry={25} fill={`url(#${haloId})`} opacity={s.beam}/>
      {!r.tether&&<><path d={`M${r.anchorX-20} ${r.anchorY}L${left.x} ${left.y}L${right.x} ${right.y}L${r.anchorX+20} ${r.anchorY}Z`} fill={`url(#${beamId})`} opacity={s.beam} filter={`url(#${softId})`}/><path d={`M${r.anchorX-8} ${r.anchorY}L${left.x+r.width*.27} ${left.y}L${right.x-r.width*.27} ${right.y}L${r.anchorX+8} ${r.anchorY}Z`} fill={`url(#${beamId})`} opacity={s.beam*.7}/></>}
      {r.tether&&<path d={routePolyline(r.tether).d} fill="none" stroke={color} strokeWidth="1.3" opacity={s.beam*.4}/>}
      <ellipse cx={r.anchorX} cy={r.anchorY} rx={30+s.energy*8} ry={4} fill={color} opacity={(s.energy*.4+.25)*s.beam}/>
      {!r.tether&&[-1,0,1].map(i=>{const target=rotate(r.x+r.width*(.5+i*.24),bottom);return <line key={i} x1={r.anchorX+i*9} y1={r.anchorY} x2={target.x} y2={target.y} stroke={i===0?glass.cyan:color} strokeWidth={i===0?1.3:.7} opacity={s.beam*(i===0?.28:.13)}/>;})}
      {age<70&&[0,1,2,3,4].map(i=>{
        const t=Math.max(0,Math.min(1,(age-14-i*5)/48));
        return <circle key={i} cx={r.anchorX+(r.x+r.width*(.2+i*.15)-r.anchorX)*t} cy={r.anchorY+(bottom-r.anchorY)*t} r={2.2} fill={color} opacity={t>0&&t<1?.65:0}/>;
      })}
    </svg>
    {age>=15&&age<66&&[0,1].map(layer=><div key={layer} style={{position:'absolute',left:r.x,top:r.y,width:r.width,height:r.height,boxSizing:'border-box',border:`1px solid ${color}`,borderRadius:20,opacity:Math.min(1,(age-15)/15)*(1-s.assembly)*.35,transform:`perspective(1500px) rotateX(${(1-s.assembly)*9}deg) translate(${(1-s.assembly)*(layer?12:-9)}px,${(1-s.assembly)*(layer?-15:10)}px)`,boxShadow:`inset 0 0 22px ${color}18`}}/>)}
    <div data-platform-projection={cue.entity} style={{position:'absolute',left:r.x,top:r.y,width:r.width,height:r.height,opacity:s.exit,transform:`perspective(1500px) rotateZ(${tilt}deg) rotateX(${(1-s.assembly)*9}deg) translateY(${(1-s.exit)*40}px)`,transformOrigin:'50% 50%',clipPath:s.assembly<1||s.exit<1?`inset(${(1-s.assembly*s.exit)*100}% 0 0 0 round 24px)`:'none',filter:'drop-shadow(0 0 12px #61B6CB20)'}}>
      <RadialPlatformWindow width={r.width} height={r.height} projection={cue} elapsed={s.contentAge} portrait={portrait} density={r.compact?(r.width<400?'mini':'compact'):'full'} summary={cue.summary}/>
    </div>
    {age>=30&&age<66&&<div style={{position:'absolute',left:r.x,top:scanY,width:r.width,height:2,background:color,boxShadow:`0 0 16px ${color}`,opacity:s.exit}}/>}
  </>;
};

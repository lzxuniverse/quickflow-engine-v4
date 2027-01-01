import React,{useId} from 'react';
import {useAppearance} from './appearance';
import {mixColor,type Point} from './tokens';
import type {ReceiveCue} from './activity';

const platformPose=(width:number,height:number)=>({scale:width*1.14/240,origin:{x:-width*.07,y:height-width*.49}});

/** Midpoints of the visible platform sidewalls, shared with actual connector ports. */
export const platformSideAnchor=(width:number,height:number,side:'left'|'right'|'top'|'bottom')=>{
 const {scale,origin}=platformPose(width,height);
 const p=side==='left'?{x:8,y:52}:side==='right'?{x:232,y:52}:side==='top'?{x:120,y:0}:{x:120,y:112};
 return {x:origin.x+p.x*scale,y:origin.y+p.y*scale};
};

/** Node-local pulse point heads from its physical input toward the fixed platform center. */
export const platformReceivePoint=(width:number,height:number,port:Point,travel:number):Point=>{
 const {scale,origin}=platformPose(width,height),center={x:origin.x+120*scale,y:origin.y+40*scale};
 const t=.2+.5*Math.max(0,Math.min(1,travel));
 return {x:port.x+(center.x-port.x)*t,y:port.y+(center.y-port.y)*t};
};
type PlatformInput={id:string;port:Point;receive:ReceiveCue};

/** Shared reference-directed layered foundation; fits inside node artwork bounds.
 * Accent and activity belong to the caller; no episode symbols or timing here.
 */
const IsoPlatformView:React.FC<{width:number;height:number;accent:string;hero?:boolean;focus?:number;processing?:number;receive?:number;incoming?:readonly PlatformInput[]}>=({width,height,accent,hero=false,focus=0,processing=0,receive=0,incoming=[]})=>{
 const id=`platform-${useId().replace(/[^a-zA-Z0-9_-]/g,'')}`;
 const {glow,outlines}=useAppearance();
 const deck='M16 28 L105 1 Q120 -4 135 1 L224 28 Q240 34 224 42 L135 77 Q120 83 105 77 L16 42 Q0 35 16 28Z';
 const rim=mixColor(accent,'#FFFFFF',.35);
 const flash=Math.max(0,Math.min(1,receive));
 const {scale,origin}=platformPose(width,height);
 return <g data-engine-platform="concept-isometric" data-platform-emphasis={hero?'hero':'compact'} transform={`translate(${origin.x} ${origin.y}) scale(${scale})`}>
  <defs>
   <clipPath id={`${id}-receive-clip`}><path d={deck}/></clipPath>
   <linearGradient id={`${id}-face`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#2459AE"/><stop offset=".55" stopColor="#154B8B"/><stop offset="1" stopColor="#056B94"/></linearGradient>
   <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#416EC0"/><stop offset=".45" stopColor="#244A8D"/><stop offset="1" stopColor="#142F58"/></linearGradient>
   <filter id={`${id}-bloom`} x="-40%" y="-70%" width="180%" height="240%"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>
  <ellipse cx="120" cy="112" rx="113" ry="10" fill="#01091D" opacity=".7"/>
  {hero&&<g data-platform-orbit="focus" fill="none" stroke={accent} strokeOpacity=".3">
   <ellipse cx="120" cy="45" rx="119" ry="54" strokeDasharray="3 5"/>
   <ellipse cx="120" cy="45" rx="110" ry="48" strokeOpacity=".16"/>
  </g>}
  <g data-concept-foundation="single-beveled-plinth">
   <path d="M8 35 V67 Q9 73 18 77 L105 112 Q120 118 135 112 L222 77 Q232 72 232 67 V35 L135 72 Q120 79 105 72Z" fill={`url(#${id}-face)`} stroke="#2876BA" strokeWidth="1"/>
   <path d={deck} fill={`url(#${id}-glass)`} stroke="#9EC8F4" strokeWidth="1.5"/>
   <path d={deck} fill="none" stroke="#45EDFF" strokeWidth={2.4+flash*1.4} strokeOpacity={Math.min(1,.88+flash*.12)}/>
   <path d="M9 66 Q10 71 19 75 L105 109 Q120 115 135 109 L221 75 Q231 70 231 66" fill="none" stroke="#1985B9" strokeOpacity=".55" strokeWidth="1.2"/>
  </g>
  <path d="M25 34 L108 7 Q120 3 132 7 L215 34 L132 68 Q120 73 108 68Z" fill="none" stroke={rim} strokeOpacity={Math.min(1,.35+flash*.65)} strokeWidth={1+flash*1.2}/>
  {glow&&<path data-platform-light="bloom" d="M12 49 L107 87 Q120 92 133 87 L228 49" fill="none" stroke={accent} strokeWidth={5+flash*3} opacity={Math.min(1,.42+focus*.2+flash*.35)} filter={`url(#${id}-bloom)`}/>}
  {flash>0&&<g data-platform-receive="true">
   {glow&&<path d={deck} fill="none" stroke={accent} strokeWidth="6" strokeOpacity={flash*.6} filter={`url(#${id}-bloom)`}/>}
   <path d={deck} fill="none" stroke={rim} strokeWidth="2.5" strokeOpacity={flash*.95}/>
  </g>}
  {incoming.length>0&&<g data-platform-input-pulses="true" clipPath={`url(#${id}-receive-clip)`}>
   {incoming.map(input=>{
    const point=platformReceivePoint(width,height,input.port,input.receive.travel);
    return <rect key={input.id} data-testid={input.id} data-receive-port={input.receive.portId} x={(point.x-origin.x)/scale-6.5/scale} y={(point.y-origin.y)/scale-4/scale} width={13/scale} height={8/scale} rx={3/scale} fill={rim} opacity={input.receive.intensity}/>;
   })}
  </g>}
  {processing>0&&<path data-platform-processing="true" d="M20 35 L108 2 Q120 -2 132 2 L220 35 L132 71 Q120 76 108 71Z" fill="none" stroke={accent} strokeWidth="2" pathLength="1" strokeDasharray=".18 .82" strokeDashoffset={-processing} opacity={processing}/>}
 </g>;
};

export const IsoPlatform=React.memo(IsoPlatformView);

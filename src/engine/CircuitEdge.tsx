import React from 'react';
import {useCurrentFrame} from 'remotion';
import {getAccentHex} from '../theme/quickflowTheme';
import {resolvePorts} from './nodeGeometry';
import {routePolyline,routeSegmentD} from './orthogonalRoute';
import {SignalPacket} from './SignalPacket';
import type {WorkflowEdgeDef,WorkflowNodeDef} from './types';

/** Reference-style circuit and data parcel, bound to the same physical plinth ports. */
export const CircuitEdge:React.FC<{edge:WorkflowEdgeDef;nodesById:Record<string,WorkflowNodeDef>}>=({edge,nodesById})=>{
  const frame=useCurrentFrame(),from=nodesById[edge.from],to=nodesById[edge.to];
  if(!from||!to||frame<(edge.enterFrame??-Infinity)||frame>(edge.exitFrame??Infinity))return null;
  const {start,end}=resolvePorts(from,to,edge.fromPort,edge.toPort),midX=edge.midX??(start.x+end.x)/2;
  const middle=edge.waypoints??(Math.abs(start.y-end.y)<.01?[]:[{x:midX,y:start.y},{x:midX,y:end.y}]);
  const route=routePolyline([start,...middle,end]);
  const [begin,finish]=edge.activeRange,progress=Math.max(0,Math.min(1,(frame-begin)/Math.max(1,finish-begin)));
  const moving=frame>=begin&&frame<finish,started=frame>=begin,color=getAccentHex(edge.accent);
  const pos=route.sample(progress);
  const arrivalAge=frame-finish,flash=arrivalAge>=0&&arrivalAge<16?Math.sin(arrivalAge/16*Math.PI):0;
  const previous=route.sample(.98),heading=Math.atan2(end.y-previous.y,end.x-previous.x)*180/Math.PI;
  const badge=route.sample(.45);
  return <g data-circuit-style="isometric-signal" opacity={Math.min(1,(frame-(edge.enterFrame??frame-12))/12)}>
    <path d={route.d} fill="none" stroke={color} strokeWidth={moving?8:3} strokeOpacity={moving?.13:.06}/>
    <path d={route.d} fill="none" stroke={color} strokeWidth={moving?3:2} strokeOpacity={moving?.9:started?.5:.3} strokeLinecap="round" strokeDasharray={edge.dashed?'7 6':undefined}/>
    {started&&<path d="M-12 -7L0 0L-12 7" transform={`translate(${end.x} ${end.y}) rotate(${heading})`} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round"/>}
    {moving&&<><path d={routeSegmentD(route,progress,Math.min(1,progress+22/Math.max(1,route.length)))} fill="none" stroke="#79E9F3" strokeWidth="4" strokeLinecap="round"/><SignalPacket x={pos.x} y={pos.y} color={color} opacity={Math.min(1,progress*12,(1-progress)*12)}/></>}
    {flash>0&&<circle cx={end.x} cy={end.y} r={8+arrivalAge} fill="none" stroke={color} strokeWidth="2" opacity={flash*.7}/>}
    {edge.style==='spike'&&started&&<path d="M-25 0L-14 0L-8 -9L0 11L8 -9L15 0L25 0" transform={`translate(${badge.x} ${badge.y})`} fill="none" stroke={color} strokeWidth="3"/>}
    {edge.badge&&<g transform={`translate(${badge.x} ${badge.y})`}><circle r="12" fill="#06112E" stroke={color} strokeWidth="1.5"/><text y="4" textAnchor="middle" fontSize="13" fontWeight="700" fill={color}>{edge.badge==='check'?'✓':edge.badge==='cross'?'×':'→'}</text></g>}
  </g>;
};

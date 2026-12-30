import React from 'react';

/** Reference-derived glass data parcel. Direction follows travel; identity is independent of orientation. */
export const SignalPacket:React.FC<{x:number;y:number;color:string;opacity?:number}>=({x,y,color,opacity=1})=><g data-packet-material="glass-data" transform={`translate(${x} ${y}) scale(.65)`} opacity={opacity} strokeLinejoin="round">
  <path d="M0 -19L21 -8L0 4L-21 -8Z" fill="#9ADCF3" stroke="#B7F3FF" strokeWidth="1.4"/>
  <path d="M-21 -8L0 4V21L-21 9Z" fill="#1682D3" stroke={color} strokeWidth="1.4"/>
  <path d="M0 4L21 -8V9L0 21Z" fill="#2451AD" stroke={color} strokeWidth="1.4"/>
  <path d="M-10 -8L0 -13L10 -8L0 -2Z" fill="#A7F5E8"/>
  <path d="M-15 1L-6 6M-15 6L-6 11" stroke="#8CE8ED" strokeWidth="1.5"/>
</g>;

import type {CSSProperties} from 'react';

/** Owner-selected art direction. Geometry/topology never belongs in this material contract. */
export const PROOF_STYLE = {
  id: 'mcp-style-proof-v1',
  background: 'radial-gradient(ellipse at 47% 67%,#10125C 0%,#030C32 46%,#010720 100%)',
  cyan: '#28E4FF', blue: '#168BFF', violet: '#BB58FF', green: '#13F59B',
  text: '#EAF3FF', muted: '#A8C2EB',
  font: 'Inter, "Segoe UI", Arial, sans-serif',
} as const;

export function proofTileMaterial(color:string, active=false):CSSProperties {
  return {
    borderRadius: '23%', boxSizing: 'border-box',
    background:`radial-gradient(ellipse at 40% 0%,${color}88,transparent 66%),linear-gradient(145deg,${color}35,#06133D 74%)`,
    border:`2px solid ${color}`,
    boxShadow:`inset 0 3px 3px #B3EEFF88,inset 0 -4px 6px #010628AA,0 6px 0 #010827,0 10px 20px #0005,0 0 ${active?30:16}px ${color}${active?'70':'30'}`,
  };
}

export function proofBadgeMaterial(result:boolean):CSSProperties {
  const color=result?PROOF_STYLE.green:PROOF_STYLE.violet;
  return {border:`2px solid ${color}`,borderRadius:999,
    background:result?'linear-gradient(180deg,#078B66,#013D39)':'linear-gradient(180deg,#7834BD,#361178)',
    boxShadow:`inset 0 2px 2px #D0EEFF88,0 0 13px ${color}66`,color:PROOF_STYLE.text,fontWeight:700};
}

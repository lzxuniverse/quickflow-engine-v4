import type {CSSProperties} from 'react';

/** Owner-selected art direction. Geometry/topology never belongs in this material contract. */
export const PROOF_STYLE = {
  id: 'approved-concepts-v7',
  background: 'radial-gradient(ellipse at 12% 65%,#252363 0%,transparent 48%),radial-gradient(ellipse at 85% 24%,#133A77 0%,transparent 55%),linear-gradient(125deg,#091A3B,#08142D)',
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
  const color=result?'#58F4B8':'#BF73FF';
  return {border:`2px solid ${color}`,borderRadius:999,
    background:result?'linear-gradient(180deg,#075137,#032B21)':'linear-gradient(180deg,#672EA5,#321257)',
    boxShadow:`inset 0 2px 2px #D0EEFF88,0 0 13px ${color}66`,color:result?'#BEFFE2':'#F0F2F3',fontWeight:700};
}

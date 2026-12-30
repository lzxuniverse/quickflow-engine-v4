export {mixColor} from '../../style2/tokens';
export type NodeRole='client'|'verifier'|'server';
export type ActorCategory='human'|'intelligence'|'communication'|'execution'|'data';
export const semanticActorPalette={human:'#E2E8F0',intelligence:'#A78BFA',communication:'#22D3EE',execution:'#FBBF24',data:'#60A5FA',fallback:'#94A3B8'} as const;

export const actorIdentityPalette={silver:'#E2E8F0',violet:'#A78BFA',cyan:'#22D3EE',amber:'#FBBF24',blue:'#60A5FA',green:'#34D399',orange:'#FB923C',neonGreen:'#A3E635',pink:'#F472B6',indigo:'#818CF8',teal:'#2DD4BF',fuchsia:'#E879F9',sky:'#38BDF8',rose:'#FB7185',gold:'#FACC15',mint:'#4ADE80'} as const;

import type {PlatformMockupKind} from './types';

/** Shared native platform palettes: colorful dark projections and legacy light compatibility. */
export interface PlatformAppearance {
  background:string;surface:string;sidebar:string;accent:string;text:string;border:string;
  muted:string;headerText:string;headerMuted:string;
}
export function getPlatformAppearance(kind:PlatformMockupKind):PlatformAppearance {return getDarkPlatformAppearance(kind);}

/** Native-brand dark surfaces for projected applications; legacy light callers remain compatible. */
export function getDarkPlatformAppearance(kind:PlatformMockupKind):PlatformAppearance {
  const brands:Record<PlatformMockupKind,[string,string,string,string]>={
    chatgpt:['#07122F','#173751','#07162F','#25EFAC'],
    booking:['#06143B','#142C68','#0648BD','#65CFFF'],
    claude:['#272421','#39332E','#1E1B18','#EDA07B'],
    gemini:['#17202D','#26334A','#101925','#94B9FF'],
    github:['#161B22','#26313D','#0D1117','#6BDC9B'],
    shopify:['#172C28','#26443B','#10201D','#7FE0AF'],
    postgres:['#17283D','#283E56','#102031','#8BC7EE'],
    cursor:['#202328','#323940','#17191E','#AFBDF5'],
    antigravity:['#1C223B','#303A57','#13192F','#A4BAFF'],
    stripe:['#25213C','#3A3155','#19162E','#B6A6FF'],
    gmail:['#252330','#393544','#1A1924','#FFA1AB'],
    sheets:['#162D27','#29473B','#10211C','#7BE0A5'],
    airtable:['#202B3F','#32435B','#172032','#8BC5FF'],
    'policy-hud':['#162E29','#25483D','#10221F','#75E6BD'],
    'analytics-hud':['#172A43','#293F5B','#102039','#8CCAFF'],
  };
  const [background,surface,sidebar,accent]=brands[kind];
  return {background,surface,sidebar,accent,text:'#E4EDF6',border:'#52647A',muted:'#AFBED0',headerText:'#E4EDF6',headerMuted:kind==='booking'?'#E1EEFF':'#AFBED0'};
}

export function colorContrast(foreground:string,background:string):number {
  const luminance=(hex:string)=>{
    const values=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(c=>c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4);
    return values[0]*0.2126+values[1]*0.7152+values[2]*0.0722;
  };
  const a=luminance(foreground),b=luminance(background);
  return (Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);
}
export function readableBrandText(background:string):string {
  return colorContrast('#FFFFFF',background)>=colorContrast('#141413',background)?'#FFFFFF':'#141413';
}

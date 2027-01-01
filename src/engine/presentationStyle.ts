/** Material colors sampled from the four owner-authorized concept images; do not reinterpret. */
export const PRESENTATION_STYLE={
  route:'#45EDFF',routeWidth:4.5,routeUnderlay:'#031026',
  text:'#F0F2F3',muted:'#C6DDEC',green:'#78FDEE',gold:'#FFD65B',cyan:'#49EDFF',orange:'#FFBC59',violet:'#CC8AFF',
  panel:'#051E37',field:'#06213D',fieldBorder:'#286D82',
  bubble:'#032B21',bubbleInk:'#F0F2F3',header:'#141937',composer:'#0B2630',
  subjectFit:.84,
} as const;

export function applicationFieldStyle(label:string,value:string){
  const text=`${label} ${value}`.toLowerCase();
  if(/denied|unavailable|unknown|failed|none|not approved/.test(text))return {background:'#3B240C',color:'#FFD65B',label:'#E7D4B0',border:'#DCA428'};
  if(/price|total|budget|rate|cost|\$/.test(text))return {background:'#06213D',color:'#F0F2F3',label:'#C6DDEC',border:'#286D82'};
  if(/approval|verified|available|remaining|success|confirmed/.test(text))return {background:'#032B21',color:'#78FDEE',label:'#D2F0E9',border:'#08AA7A'};
  return {background:'#06213D',color:'#F0F2F3',label:'#C6DDEC',border:'#286D82'};
}
export const applicationValueColor=(label:string,value:string)=>applicationFieldStyle(label,value).color;

export function subjectPresentationColor(actor:string,fallback:string){
  if(['chatgpt','client','ai-application','ai-host'].includes(actor))return '#F472D4';
  if(['mcp','mcp-client'].includes(actor))return '#A976FF';
  if(actor==='mcp-server')return '#FFAE50';
  if(['api-gateway','external-api'].includes(actor))return '#3AD9FF';
  if(actor==='booking-system')return '#FFC66E';
  if(actor==='database')return '#36E8C9';
  return fallback;
}

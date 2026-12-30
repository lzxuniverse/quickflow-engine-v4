/** Native qf4 block dimensions and visualDefaults from the explicitly authorized reference. */
export const REFERENCE_BLOCK_STYLE={
  width:260,height:230,platformAccent:'#56CFFF',artworkGlow:'#56CFFF',
  idleOpacity:.38,activeOpacity:.62,iconSize:36,iconGap:12,
} as const;
export const referenceBlockActor=(actor:string)=>actor==='chatgpt'?'client':actor==='mcp'?'mcp-client':actor;
/** Stable functional colors observed through the reference's complete qf4 actor roster. */
const colors:Record<string,string>={human:'#E2E8F0',client:'#F472B6','ai-model':'#A78BFA','mcp-client':'#60A5FA','mcp-server':'#FB923C','api-gateway':'#22D3EE','backend-service':'#FBBF24','booking-system':'#34D399','authorization-service':'#A3E635',database:'#60A5FA'};
export const referenceBlockColor=(actor:string,fallback:string)=>colors[referenceBlockActor(actor)]??fallback;

/** Fit the unchanged reference block into the existing node footprint as one unit. */
export function referenceBlockFrame(){
  const {width,height}=REFERENCE_BLOCK_STYLE,scale=200/(width*1.14);
  const x=width*.07*scale,y=200-(height-width*.49+116*width*1.14/240)*scale;
  return {width,height,scale,x,y};
}

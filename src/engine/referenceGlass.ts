/** Material specification derived from references/drafts/mcp-style-proof-v1.png, shared across subjects and projections. */
export const REFERENCE_GLASS={
  rim:'#268FFF',rimHighlight:'#6FEAFF',text:'#EAF3FF',muted:'#A8C2EB',
  cyan:'#28E4FF',green:'#13F59B',slateTop:'#17488F',slateBottom:'#07123C',
  tileSurface:'linear-gradient(145deg,#13458A,#06123B)',
  frameSurface:'linear-gradient(145deg,#137AE4,#081C57)',
  panelSurface:'linear-gradient(150deg,#112859,#050D29)',
} as const;

export function projectionTilt(_compact:boolean):number {return 0;}

/** Conservative footprint for the stable shallow reference tilt, including its rim. */
export function glassWindowBounds(rect:{x:number;y:number;width:number;height:number;compact:boolean}) {
  const radians=Math.abs(projectionTilt(rect.compact))*Math.PI/180;
  const w=rect.width*Math.cos(radians)+rect.height*Math.sin(radians);
  const h=rect.height*Math.cos(radians)+rect.width*Math.sin(radians);
  return {x:rect.x-(w-rect.width)/2-3,y:rect.y-(h-rect.height)/2-3,width:w+6,height:h+6};
}

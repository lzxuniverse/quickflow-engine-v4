/** Geometry of the unchanged canonical progress footer, including its painted backdrop. */
export function progressFooterGeometry(width:number,height:number,chapterCount:number){
  const total=chapterCount*96+Math.max(0,chapterCount-1)*20;
  const scale=Math.min(1,(width-144)/Math.max(1,total));
  return {top:height-85*scale,bottom:height,scale};
}

/** Center any incomplete row without changing card widths or the complete rows. */
export function centeredCardPlacement(index:number,total:number,columns=3){
  const row=Math.floor(index/columns),count=Math.min(columns,total-row*columns);
  return {gridRow:row+1,gridColumn:`${columns-count+(index%columns)*2+1} / span 2`};
}

/** Brief portal transition settles at 1x; never magnify a footer-adjacent group by 16%. */
export function storyPortalScale(frame:number,direction?:'in'|'out'){
  if(!direction)return 1;
  const p=Math.max(0,Math.min(1,frame/30)),ease=p*p*(3-2*p),start=direction==='in'?.96:1.02;
  return start+(1-start)*ease;
}

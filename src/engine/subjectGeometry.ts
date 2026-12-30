import {referenceBlockFrame} from './referenceBlockStyle';
/** Same source block frame for both rendered foundations and physical connector anchors. */
export function subjectPort(width:number,height:number,side:'left'|'right'|'top'|'bottom'){
  const frame=referenceBlockFrame(),scale=frame.width*1.14/240;
  const origin={x:-frame.width*.07,y:frame.height-frame.width*.49};
  const p=side==='left'?{x:8,y:52}:side==='right'?{x:232,y:52}:side==='top'?{x:120,y:0}:{x:120,y:112};
  return {x:(frame.x+(origin.x+p.x*scale)*frame.scale)*width/200,y:(frame.y+(origin.y+p.y*scale)*frame.scale)*height/200};
}

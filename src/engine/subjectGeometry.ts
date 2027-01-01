import {referenceBlockFrame} from './referenceBlockStyle';
export const SUBJECT_FOUNDATION_DEPTH=.68;
/** Compress only the plinth's depth around its fixed lower contact edge. */
export const foundationPoint=(p:{x:number;y:number})=>({x:p.x,y:200*(1-SUBJECT_FOUNDATION_DEPTH)+p.y*SUBJECT_FOUNDATION_DEPTH});
export const unprojectFoundationPoint=(p:{x:number;y:number})=>({x:p.x,y:(p.y-200*(1-SUBJECT_FOUNDATION_DEPTH))/SUBJECT_FOUNDATION_DEPTH});
/** Same source block frame for both rendered foundations and physical connector anchors. */
export function subjectPort(width:number,height:number,side:'left'|'right'|'top'|'bottom'){
  const frame=referenceBlockFrame(),scale=frame.width*1.14/240;
  const origin={x:-frame.width*.07,y:frame.height-frame.width*.49};
  const p=side==='left'?{x:8,y:52}:side==='right'?{x:232,y:52}:side==='top'?{x:120,y:0}:{x:120,y:112};
  const actual=foundationPoint({x:frame.x+(origin.x+p.x*scale)*frame.scale,y:frame.y+(origin.y+p.y*scale)*frame.scale});
  return {x:actual.x*width/200,y:actual.y*height/200};
}

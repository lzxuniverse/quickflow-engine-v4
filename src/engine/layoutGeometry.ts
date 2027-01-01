import {subjectIdentityMarks,subjectDisplayLabel} from './subjectIdentity';
import { getNodeDims } from './nodeGeometry';
import type { WorkflowNodeDef } from './types';

export interface Rect { x: number; y: number; width: number; height: number }
export const intersects = (a: Rect, b: Rect, gap = 0) =>
  a.x < b.x+b.width+gap && a.x+a.width+gap > b.x && a.y < b.y+b.height+gap && a.y+a.height+gap > b.y;
export function labelLines(text: string, width: number, fontSize: number) {
  // Deliberately conservative for the engine's sans-serif labels.
  let lines=1, used=0;
  for (const word of text.split(/\s+/)) {
    const size=(word.length+1)*fontSize*0.57;
    if (used && used+size>width) {lines++;used=0;}
    used+=size;
  }
  return lines;
}
export function nodeRects(node: WorkflowNodeDef): {tile:Rect; label:Rect; bounds:Rect} {
  const {w,h}=getNodeDims(node), font=node.labelFontSize??28, width=node.labelWidth??280;
  const subtitle=node.sublabel ? labelLines(node.sublabel,width,node.labelSubfontSize??22)*(node.labelSubfontSize??22)*1.2+5 : 0;
  const identity=subjectIdentityMarks(node.semanticActor??node.platform??node.icon,node.identityMarks).length?44:0;
  const labelHeight=labelLines(subjectDisplayLabel(node.label??'',node.semanticActor??node.platform??node.icon,subjectIdentityMarks(node.semanticActor??node.platform??node.icon,node.identityMarks)),width,font)*font*1.2+subtitle+identity;
  const tile={x:node.x-w/2,y:node.y-h/2,width:w,height:h};
  const label=node.labelPlacement==='right'
    ? {x:node.x+w/2+18,y:node.y-labelHeight/2,width,height:labelHeight}
    : {x:node.x-width/2,y:node.y+h/2+12,width,height:labelHeight};
  const x=Math.min(tile.x,label.x), y=Math.min(tile.y,label.y);
  return {tile,label,bounds:{x,y,width:Math.max(tile.x+w,label.x+width)-x,height:Math.max(tile.y+h,label.y+labelHeight)-y}};
}
export function segmentHitsRect(a:{x:number;y:number},b:{x:number;y:number},r:Rect) {
  const eps=0.01;
  if(a.x===b.x) return a.x>r.x+eps && a.x<r.x+r.width-eps && Math.max(a.y,b.y)>r.y+eps && Math.min(a.y,b.y)<r.y+r.height-eps;
  return a.y>r.y+eps && a.y<r.y+r.height-eps && Math.max(a.x,b.x)>r.x+eps && Math.min(a.x,b.x)<r.x+r.width-eps;
}

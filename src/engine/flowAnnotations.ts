import {intersects,nodeRects,segmentHitsRect,type Rect} from './layoutGeometry';
import type {WorkflowNodeDef} from './types';
import {cardLineWidth} from '../style2/presentation';

const short:Record<string,string>={'Availability result':'Rooms','Booking result':'Booking','Inventory result':'Rooms','Tool result':'Result','API result':'Result','Availability search':'Search','Reservation request':'Reserve',create_reservation:'Reserve','Read inventory':'Read','Read hotel records':'Read','Check stay':'Check','Recheck offer':'Recheck','Confirmed result':'Booked',Confirmed:'Booked','Reservation created':'Booked','Request timed out':'Timeout','Streamable HTTP':'HTTP','server/discover':'Discover','tools/list':'List tools','tools/call':'Tool call'};

/** Wrap whole words using the source's font advances; never split a word into a tall pill. */
export function flowLabelLines(text:string,width:number,font:number):string[]|undefined{
  const result:string[]=[];let line='';
  for(const word of text.split(/\s+/)){
    if(cardLineWidth(word,font,true)*1.1>width)return undefined;
    const candidate=line?`${line} ${word}`:word;
    if(line&&cardLineWidth(candidate,font,true)*1.1>width){result.push(line);line=word;}else line=candidate;
  }
  if(line)result.push(line);
  return result.length<=2?result:undefined;
}

/** The compact annotation belongs to the real route, never a free-floating screen corner. */
export function placeFlowAnnotation(label:string,path:{sample:(p:number)=>{x:number;y:number};points:{x:number;y:number}[]},nodes:WorkflowNodeDef[],windows:Rect[],routes:{points:{x:number;y:number}[]}[],width:number,height:number,contentBottom=height-95){
  const portrait=height>width,text=label==='Read context'?'Context':label==='Invoke operation'?'Call tool':label==='Host coordination'?'Host':label==='Actual outcome'?'Status':label==='Standard exchange'?'MCP':short[label]??label.replace(/_/g,' ');
  const obstacles=[...nodes.map(n=>nodeRects(n).bounds),...windows];
  for(const font of portrait?[28,26]:[26,24])for(const boxWidth of [portrait?300:280,240,216,200,160,136]){
    const lines=flowLabelLines(text,boxWidth-30,font);if(!lines)continue;
    const h=lines.length*font*1.25+14;
    for(const t of [.5,.375,.625,.35,.65,.2,.8,.1,.9,...Array.from({length:31},(_,i)=>(i+1)/32)]){
      const p=path.sample(t);
      for(const gap of [18,34,52])for(const [x,y] of [[p.x-boxWidth/2,p.y-h-gap],[p.x-boxWidth/2,p.y+gap],[p.x+gap,p.y-h/2],[p.x-boxWidth-gap,p.y-h/2]]){
        const box={x,y,width:boxWidth,height:h};
        if(x<32||x+boxWidth>width-32||y<220||y+h>contentBottom)continue;
        if(obstacles.some(r=>intersects(box,r,12)))continue;
        const corridor={x:x-20,y:y-20,width:boxWidth+40,height:h+40};
        if(routes.some(r=>r.points.slice(1).some((b,i)=>segmentHitsRect(r.points[i],b,corridor))))continue;
        return {labelX:x+boxWidth/2,labelTop:y,labelWidth:boxWidth,textBounds:box,annotationLabel:text,annotationLines:lines,annotationFont:font};
      }
    }
  }
  throw new Error(`No route-owned annotation space for ${label}; author a readable focus layout.`);
}

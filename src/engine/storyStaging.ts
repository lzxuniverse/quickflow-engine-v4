import type {ArchitectureGroup,OrientationPoints,ProjectionCue,StoryFocus,StoryPresentation} from './sequenceWorkflow';

export interface StoryStaging {
  presentation:StoryPresentation;
  positions:Record<string,OrientationPoints>;
  projections?:Record<string,NonNullable<ProjectionCue['placement']>>;
  annotation?:OrientationPoints;
  focus?:StoryFocus[];
  groups?:ArchitectureGroup[];
  actorPixels?:number;
}

/** Reusable framing defaults, never topology. Authored scenes can override every placement. */
export function storyStage(presentation:StoryPresentation,ids:string[],owners:string[]):StoryStaging {
  const point=(x:number,y:number,px:number,py:number):OrientationPoints=>({landscape:{x,y},portrait:{x:px,y:py}});
  const projected=owners.length>0;
  const positions:Record<string,OrientationPoints>={};
  ids.forEach((id,i)=>{
    const count=ids.length;
    // Spatial coverage is independent of windows; these are explicit framing presets.
    const x=count===1?.24:.14+i*.72/Math.max(1,count-1);
    const columns=count>1?2:1,row=Math.floor(i/columns),rows=Math.ceil(count/columns);
    positions[id]=point(x,projected?.84:.62,columns===1?.5:i%2===0?.23:.77,
      count===1?.83:projected?.60+row*.22:rows===1?.57:.32+row*.22);
    if(!projected&&count>4){const cols=Math.ceil(Math.sqrt(count*16/9)),r=Math.floor(i/cols),inRow=Math.min(cols,count-r*cols),col=i%cols;positions[id].landscape={x:.5+(col-(inRow-1)/2)*.76/Math.max(1,cols-1),y:.46+r*.32/Math.max(1,Math.ceil(count/cols)-1)};}
  });
  if(presentation==='experience'&&ids.length===1)positions[ids[0]]=point(.24,.84,.5,.83);
  const projections:StoryStaging['projections']={};
  owners.forEach((owner,i)=>{
    projections[owner]={
      landscape:owners.length>1?{x:65+i*970,y:190,width:810,height:350}:
        presentation==='experience'?{x:760,y:180,width:1100,height:520}:
        {x:Math.max(60,Math.min(980,(positions[owner]?.landscape.x??.5)*1920-440)),y:160,width:880,height:350},
      portrait:owners.length>1?{x:90,y:250+i*430,width:900,height:380}:{x:90,y:250,width:900,height:presentation==='experience'?620:500},
    };
  });
  return {presentation,positions,projections,actorPixels:ids.length===1?420:ids.length===2?380:ids.length===3?340:ids.length===4?300:270};
}
